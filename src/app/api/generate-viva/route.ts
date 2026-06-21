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

export async function POST(request: Request) {
  try {
    const { topic, fileName, count: rawCount } = await request.json();
    const count = parseInt(rawCount || 9, 10);

    if (!topic && !fileName) {
      return NextResponse.json({ error: 'Topic or fileName required' }, { status: 400 });
    }

    // Try to extract text context if fileName is provided
    let textContext = '';
    if (fileName) {
      try {
        textContext = await extractTextFromFile(fileName);
      } catch (fileErr) {
        console.error('Error reading study file context for Viva:', fileErr);
        return NextResponse.json({ error: 'Failed to read uploaded notes. Please upload a valid text or PDF document.' }, { status: 400 });
      }

      if (!textContext.trim()) {
        return NextResponse.json({ error: 'Unable to extract text from the uploaded notes. Please use a readable text file or PDF.' }, { status: 400 });
      }
    }

    const customKey = request.headers.get('x-gemini-key') || undefined;
    const genAI = getGeminiClient(customKey);

    if (genAI) {
      try {
        console.log(`[Gemini AI] Generating ${count} viva questions for topic: ${topic || fileName}`);
        const model = await getActiveModel(genAI);
        
        let prompt = '';
        if (textContext && textContext.trim().length > 0) {
          prompt = `
You are an expert academic oral exam viva examiner. Your task is to generate a set of viva-style oral exam questions with detailed answers based ONLY on the facts, concepts, and definitions present in the provided text.
Generate exactly ${count} questions distributed evenly as easy, medium, and hard.
Respond ONLY with a valid JSON object matching this schema (do not output any other text or explanation, and do not wrap in markdown tags like \`\`\`json):
{
  "questions": [
    {
      "level": "easy", // can be "easy", "medium", or "hard"
      "question": "The viva question text?",
      "answer": "A concise, clear answer explaining the concept."
    }
  ]
}

Text:
${textContext.substring(0, 20000)}
`;
        } else {
          prompt = `
Generate a set of viva-style oral exam questions with detailed answers on the topic: "${topic}".
Generate exactly ${count} questions distributed evenly as easy, medium, and hard.
Respond ONLY with a valid JSON object matching this schema (do not output any other text or explanation, and do not wrap in markdown tags like \`\`\`json):
{
  "questions": [
    {
      "level": "easy", // can be "easy", "medium", or "hard"
      "question": "The viva question text?",
      "answer": "A concise, clear answer explaining the concept."
    }
  ]
}
`;
        }

        const result = await model.generateContent(prompt);
        let cleaned = result.response.text().trim();
        if (cleaned.startsWith('```')) {
          cleaned = cleaned.replace(/^```(json)?/, '').replace(/```$/, '').trim();
        }
        const data = JSON.parse(cleaned);
        if (data && Array.isArray(data.questions) && data.questions.length > 0) {
          return NextResponse.json({ questions: data.questions.slice(0, count) });
        }
      } catch (geminiError) {
        console.error('[Gemini AI] Viva generation failed, falling back to local template:', geminiError);
      }
    }

    // Fallback: Local templates
    console.log(`[Local Viva] Generating ${count} questions using local templates`);
    const questions: any[] = [];
    const localTemplates = {
      easy: [
        (t: string) => `What is the fundamental concept behind ${t}?`,
        (t: string) => `Why is ${t} considered important in modern studies?`,
        (t: string) => `Can you name one basic application of ${t} in real-world scenarios?`
      ],
      medium: [
        (t: string) => `Explain the core mechanism or workflow of ${t}.`,
        (t: string) => `How would you compare ${t} with a closely related concept or framework?`,
        (t: string) => `What are the most common challenges faced when working with ${t}?`
      ],
      hard: [
        (t: string) => `Describe an advanced or complex scenario where ${t} becomes critical.`,
        (t: string) => `How would you troubleshoot or optimize a problem arising in ${t}?`,
        (t: string) => `What future advancements do you predict will change how we approach ${t}?`
      ]
    };

    const cleanTopic = topic || (fileName ? fileName.replace(/\.[^/.]+$/, "").replace(/[_-]/g, " ") : 'Notes');
    const levels: ('easy' | 'medium' | 'hard')[] = ['easy', 'medium', 'hard'];
    for (let i = 0; i < count; i++) {
      const level = levels[i % 3];
      // Select generator index (wrap around 3 since we have 3 questions per level)
      const generatorIndex = Math.floor(i / 3) % 3;
      const generator = localTemplates[level][generatorIndex];
      questions.push({
        level,
        question: generator(cleanTopic),
        answer: `The topic "${cleanTopic}" is fundamental to this subject area. In an oral exam, focus on explaining key definitions, system architectures, and standard methodologies related to this domain.`
      });
    }

    return NextResponse.json({ questions });
  } catch (err: any) {
    console.error('Viva API Error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
