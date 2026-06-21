import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
import { getGeminiClient, getActiveModel } from '@/lib/gemini';

// Define global DOMMatrix stub before pdf-parse requires it
if (typeof global.DOMMatrix === 'undefined') {
  // @ts-ignore
  global.DOMMatrix = class DOMMatrix {};
}

async function extractTextFromFile(fileName: string) {
  const uploadsDir = path.join(process.cwd(), 'uploads');
  const targetPath = path.join(uploadsDir, path.basename(fileName));

  if (!fs.existsSync(targetPath)) {
    return '';
  }

  const ext = path.extname(fileName).toLowerCase();
  if (ext === '.txt') {
    return fs.promises.readFile(targetPath, 'utf8');
  }

  if (ext === '.pdf') {
    const buffer = await fs.promises.readFile(targetPath);
    const workerFile = path.join(process.cwd(), 'node_modules', 'pdfjs-dist', 'legacy', 'build', 'pdf.worker.mjs');
    const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
    const { Worker } = await import('node:worker_threads');
    if (typeof globalThis.Worker === 'undefined') {
      // @ts-ignore
      globalThis.Worker = Worker;
    }
    pdfjs.GlobalWorkerOptions.workerSrc = pathToFileURL(workerFile).href;

    const loadingTask = pdfjs.getDocument({ data: new Uint8Array(buffer) });
    const pdfDocument = await loadingTask.promise;

    let text = '';
    for (let pageNum = 1; pageNum <= pdfDocument.numPages; pageNum++) {
      const page = await pdfDocument.getPage(pageNum);
      const content = await page.getTextContent();
      const pageText = content.items.map((item: any) => item.str ?? '').join(' ');
      text += pageText + '\n\n';
      page.cleanup();
    }

    await pdfDocument.destroy();
    return text;
  }

  return '';
}

// Fisher-Yates shuffle algorithm for reliable random distribution
function shuffle<T>(array: T[]): T[] {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickAnswerWord(sentence: string) {
  const stopWords = new Set(['the','and','that','with','this','from','which','when','where','what','how','are','for','was','were','will','would','can','could','should','a','an','in','on','of','to','is','as','by','be','or','it']);
  const words = sentence.replace(/[^a-zA-Z0-9\s]/g, '').split(/\s+/).filter(Boolean);
  const candidates = words.filter(word => word.length > 4 && word.length < 16 && !stopWords.has(word.toLowerCase()));
  if (candidates.length === 0) return null;
  return candidates.reduce((best, current) => current.length > best.length ? current : best);
}

function buildQuestionsFromText(text: string, count = 10) {
  const sentences = text.split(/[.?!]\s+/).map(s => s.trim()).filter(s => s.length > 30 && s.length < 150);
  const wordPool = text.replace(/[^a-zA-Z\s]/g, '').split(/\s+/).filter(w => w.length > 3 && w.length < 16).map(w => w.toLowerCase());
  const uniquePool = Array.from(new Set(wordPool));
  const questions: any[] = [];
  const usedAnswers = new Set();

  for (let sentence of sentences) {
    if (questions.length >= count) break;
    const answer = pickAnswerWord(sentence);
    if (!answer || usedAnswers.has(answer.toLowerCase())) continue;
    usedAnswers.add(answer.toLowerCase());
    const wrongOptions = shuffle(uniquePool.filter(w => w !== answer.toLowerCase())).slice(0, 3);
    if (wrongOptions.length < 3) continue;
    const options = shuffle([answer, ...wrongOptions]);
    
    // Replace the answer word in the sentence with blanks
    const maskedQuestion = sentence.replace(new RegExp(`\\b${answer}\\b`, 'i'), '__________');
    questions.push({
      question: maskedQuestion,
      options,
      answer: options.findIndex(o => o === answer)
    });
  }

  return questions.slice(0, count);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const fileName = body.fileName || body.filename;
    const count = parseInt(body.count || 10, 10);

    if (!fileName) {
      return NextResponse.json({ error: 'fileName required' }, { status: 400 });
    }

    let text = '';
    try {
      text = await extractTextFromFile(fileName);
    } catch (readErr: any) {
      console.error('Error reading study file:', readErr);
      return NextResponse.json({ error: 'Failed to parse file: ' + readErr.message }, { status: 400 });
    }

    if (!text || text.trim().length === 0) {
      return NextResponse.json({ error: 'No usable text could be extracted from the uploaded file. Please use a readable text file or PDF.' }, { status: 400 });
    }

    const customKey = request.headers.get('x-gemini-key') || undefined;
    const genAI = getGeminiClient(customKey);

    if (genAI) {
      try {
        console.log(`[Gemini AI] Generating ${count} quiz questions for:`, fileName);
        const model = await getActiveModel(genAI);
        const prompt = `
You are an expert academic quiz creator. Your task is to generate a high-quality practice quiz based ONLY on the facts, concepts, and definitions present in the provided text.
Generate exactly ${count} multiple-choice questions.
Each question must test a different, important concept or fact from the text.
Each question must have exactly 4 plausible option choices, with only one correct choice.
The answer index must point to the correct choice.

Respond ONLY with a valid JSON object matching this schema (do not output any other text or explanation, and do not wrap in markdown tags like \`\`\`json):
{
  "questions": [
    {
      "question": "Clear, specific question directly about content in the text?",
      "options": ["Option A text", "Option B text", "Option C text", "Option D text"],
      "answer": 1 // 0-based index of the correct option in the options array (0 to 3)
    }
  ]
}

Text:
${text.substring(0, 20000)}
`;
        const result = await model.generateContent(prompt);
        let cleaned = result.response.text().trim();
        if (cleaned.startsWith('```')) {
          cleaned = cleaned.replace(/^```(json)?/, '').replace(/```$/, '').trim();
        }
        const quizData = JSON.parse(cleaned);
        if (quizData && Array.isArray(quizData.questions) && quizData.questions.length > 0) {
          // Slice just in case Gemini generates more or less
          return NextResponse.json({ questions: quizData.questions.slice(0, count) });
        }
      } catch (geminiError) {
        console.error('[Gemini AI] Quiz generation failed, falling back to local generator:', geminiError);
      }
    }

    // Fallback: Local rule-based generation
    console.log(`[Local Quiz] Generating ${count} questions using local rule-based extractor`);
    const questions = buildQuestionsFromText(text, count);
    if (questions.length === 0) {
      return NextResponse.json({ error: 'Not enough text content to generate quiz questions' }, { status: 400 });
    }

    return NextResponse.json({ questions });
  } catch (err: any) {
    console.error('Quiz API Error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
