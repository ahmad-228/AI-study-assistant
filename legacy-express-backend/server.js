require('dotenv').config();
const path = require('path');
const fs = require('fs');
const express = require('express');
const authRoutes = require('./routes/auth');
const indexRoutes = require('./routes/index');
const notesRoutes = require('./routes/notes');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = process.env.GEMINI_API_KEY ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;
let activeModelName = null;

async function getActiveModel(genAIInstance, options = {}) {
  if (activeModelName) {
    return genAIInstance.getGenerativeModel({ model: activeModelName, ...options });
  }
  const candidates = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash'];
  for (const modelName of candidates) {
    try {
      console.log(`[Gemini AI] Testing model: ${modelName}`);
      const model = genAIInstance.getGenerativeModel({ model: modelName });
      // Fast minimal test request
      await model.generateContent('ping');
      activeModelName = modelName;
      console.log(`[Gemini AI] Model auto-selected successfully: ${activeModelName}`);
      return genAIInstance.getGenerativeModel({ model: activeModelName, ...options });
    } catch (err) {
      console.warn(`[Gemini AI] Model ${modelName} failed test check:`, err.message || err);
    }
  }
  // Fallback default
  activeModelName = 'gemini-2.5-flash';
  return genAIInstance.getGenerativeModel({ model: activeModelName, ...options });
}

const app = express();
const PUBLIC_DIR = path.join(__dirname, 'public');
const VIEWS_DIR = path.join(__dirname, 'views');

app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use((req, res, next) => {
  console.log(`Incoming ${req.method} ${req.path}`);
  next();
});
app.use(express.static(PUBLIC_DIR));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/', indexRoutes);
app.use('/auth', authRoutes);
app.use('/notes', notesRoutes);

function shuffle(array) {
  return array.sort(() => Math.random() - 0.5);
}

function pickAnswerWord(sentence) {
  const stopWords = new Set(['the','and','that','with','this','from','which','when','where','what','how','are','for','was','were','will','would','can','could','should','a','an','in','on','of','to','is','as','by','be','or','it']);
  const words = sentence.replace(/[^a-zA-Z0-9\s]/g, '').split(/\s+/).filter(Boolean);
  // Keep candidates between 4 and 15 characters to filter out merged scrambled text
  const candidates = words.filter(word => word.length > 4 && word.length < 16 && !stopWords.has(word.toLowerCase()));
  if (candidates.length === 0) return null;
  return candidates.reduce((best, current) => current.length > best.length ? current : best);
}

function buildQuestionsFromText(text, count = 10) {
  // Limit sentence length to keep fallback questions concise and readable
  const sentences = text.split(/[.?!]\s+/).map(s => s.trim()).filter(s => s.length > 30 && s.length < 150);
  const wordPool = text.replace(/[^a-zA-Z\s]/g, '').split(/\s+/).filter(w => w.length > 3 && w.length < 16).map(w => w.toLowerCase());
  const uniquePool = Array.from(new Set(wordPool));
  const questions = [];
  const usedAnswers = new Set();

  for (let sentence of sentences) {
    if (questions.length >= count) break;
    const answer = pickAnswerWord(sentence);
    if (!answer || usedAnswers.has(answer.toLowerCase())) continue;
    usedAnswers.add(answer.toLowerCase());
    const wrongOptions = shuffle(uniquePool.filter(w => w !== answer.toLowerCase())).slice(0, 3);
    if (wrongOptions.length < 3) continue;
    const options = shuffle([answer, ...wrongOptions]);
    questions.push({ question: sentence, options, answer: options.findIndex(o => o === answer) });
  }

  return questions.slice(0, count);
}

app.post('/generate-quiz', async (req, res) => {
  res.type('application/json');
  const fileName = req.body.fileName || req.body.filename;
  console.log('POST /generate-quiz body:', req.body);
  console.log('generate-quiz request for fileName:', fileName);
  if (!fileName) {
    return res.status(400).json({ error: 'fileName required' });
  }

  const safeName = path.basename(fileName);
  const userId = req.headers['x-user-id'] || 'guest';
  const target = path.join(__dirname, 'uploads', userId.toString(), safeName);

  try {
    await fs.promises.access(target, fs.constants.R_OK);
  } catch (err) {
    console.error('File not accessible:', target, err && err.message);
    return res.status(404).json({ error: 'file not found' });
  }

  const ext = path.extname(safeName).toLowerCase();
  let text = '';

  try {
    if (ext === '.txt') {
      text = await fs.promises.readFile(target, 'utf8');
    } else if (ext === '.pdf') {
      let pdfParse;
      try {
        pdfParse = require('pdf-parse');
      } catch (e) {
        console.error('pdf-parse require failed', e && e.message);
        return res.status(500).json({ error: 'pdf-parse module not installed' });
      }
      const buffer = await fs.promises.readFile(target);
      const parsed = await pdfParse(buffer);
      text = parsed && parsed.text ? parsed.text : '';
    } else {
      return res.status(400).json({ error: 'unsupported file type' });
    }
  } catch (err) {
    console.error('Error reading file:', target, err && err.message);
    return res.status(500).json({ error: 'unable to read file' });
  }

  if (!text || text.trim().length === 0) {
    return res.status(400).json({ error: 'no text could be extracted from file' });
  }

  // Generate using Gemini if API key is present
  if (genAI) {
    try {
      console.log('Generating quiz using Gemini API for file:', safeName);
      const model = await getActiveModel(genAI);
      const prompt = `
You are an expert academic quiz creator. Your task is to generate a high-quality practice quiz based ONLY on the facts, concepts, and definitions present in the provided text.
Generate exactly 10 multiple-choice questions.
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
        console.log(`Successfully generated ${quizData.questions.length} questions using Gemini for ${safeName}`);
        return res.json({ questions: quizData.questions });
      }
    } catch (geminiError) {
      console.error('Gemini quiz generation failed, falling back to local generator:', geminiError && geminiError.message);
    }
  } else {
    console.warn('Warning: GEMINI_API_KEY is not defined. Using local generator fallback.');
  }

  // Fallback to local rule-based generation
  const questions = buildQuestionsFromText(text, 10);
  if (questions.length === 0) {
    return res.status(400).json({ error: 'not enough usable text to generate quiz' });
  }

  const responseQuestions = questions.map(q => ({
    question: q.question,
    options: q.options,
    answer: q.answer // return index (integer) instead of string to fix grading bug
  }));

  console.log(`Generated ${responseQuestions.length} questions locally for ${safeName}`);
  return res.json({ questions: responseQuestions });
});

app.post('/generate-viva', async (req, res) => {
  res.type('application/json');
  const { topic } = req.body;
  console.log('POST /generate-viva topic:', topic);
  if (!topic || topic.trim().length === 0) {
    return res.status(400).json({ error: 'topic required' });
  }

  if (genAI) {
    try {
      console.log('Generating viva questions using Gemini API for topic:', topic);
      const model = await getActiveModel(genAI);
      const prompt = `
Generate a set of viva-style oral exam questions with detailed answers on the topic: "${topic}".
Generate exactly 3 easy, 3 medium, and 3 hard questions.
Respond ONLY with a valid JSON object matching this schema:
{
  "questions": [
    {
      "level": "easy", // can be "easy", "medium", or "hard"
      "question": "The viva question text?",
      "answer": "A concise, clear answer explaining the concept."
    }
  ]
}
Do not include any markdown formatting (like \`\`\`json) in the response, just return the raw JSON string.
`;
      const result = await model.generateContent(prompt);
      let cleaned = result.response.text().trim();
      if (cleaned.startsWith('```')) {
        cleaned = cleaned.replace(/^```(json)?/, '').replace(/```$/, '').trim();
      }
      const data = JSON.parse(cleaned);
      if (data && Array.isArray(data.questions) && data.questions.length > 0) {
        console.log(`Successfully generated ${data.questions.length} viva questions using Gemini for topic: ${topic}`);
        return res.json({ questions: data.questions });
      }
    } catch (geminiError) {
      console.error('Gemini viva generation failed, falling back to local templates:', geminiError && geminiError.message);
    }
  } else {
    console.warn('Warning: GEMINI_API_KEY is not defined. Using local viva templates.');
  }

  // Fallback to local templates
  const questions = [];
  const localTemplates = {
    easy: [
      t => `What is ${t}?`,
      t => `Why is ${t} important in modern studies?`,
      t => `Name one basic use of ${t}.`
    ],
    medium: [
      t => `Explain the main advantage of using ${t}.`,
      t => `How do you compare ${t} with a related concept?`,
      t => `What are common challenges when working with ${t}?`
    ],
    hard: [
      t => `Describe an advanced scenario where ${t} is critical.`,
      t => `How would you solve a complex problem using ${t}?`,
      t => `What future developments can improve ${t}?`
    ]
  };

  Object.keys(localTemplates).forEach(level => {
    localTemplates[level].forEach(generator => {
      questions.push({
        level,
        question: generator(topic),
        answer: `Concept of ${topic} is fundamental to this subject area. Review the key terms, architectures, and standard practices associated with it.`
      });
    });
  });

  return res.json({ questions });
});

app.post('/viva-chat', async (req, res) => {
  res.type('application/json');
  const { topic, history, message } = req.body;
  console.log('POST /viva-chat topic:', topic, 'message:', message);
  if (!topic || topic.trim().length === 0) {
    return res.status(400).json({ error: 'topic required' });
  }
  if (!message || message.trim().length === 0) {
    return res.status(400).json({ error: 'message required' });
  }

  if (genAI) {
    try {
      console.log('Generating chatbot response using Gemini API for topic:', topic);
      const model = await getActiveModel(genAI, {
        systemInstruction: `You are an encouraging, professional, and knowledgeable academic viva (oral exam) examiner. The student is being tested on the topic: "${topic}". 
Ask challenging but fair viva questions one by one. 
Listen to the student's answer, evaluate it, provide quick feedback (what was correct, what they missed or could improve), and then ask the next question. 
Keep your responses conversational, concise, and direct. Do not speak in long paragraphs.`
      });

      // Format history:
      // Expecting array of { role: 'user' | 'model', parts: [{ text: string }] }
      const formattedHistory = (history || []).map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      }));

      const chat = model.startChat({
        history: formattedHistory
      });

      const result = await chat.sendMessage(message);
      const responseText = result.response.text();

      return res.json({ response: responseText });
    } catch (geminiError) {
      console.error('Gemini chatbot communication failed:', geminiError && geminiError.message);
      return res.status(500).json({ error: 'Chatbot error: ' + (geminiError.message || geminiError) });
    }
  } else {
    console.warn('Warning: GEMINI_API_KEY is not defined. Using fallback chat simulation.');
    return res.json({
      response: `[Simulated Chat] Since GEMINI_API_KEY is not defined, I am simulating the viva session. That is a great answer about "${topic}"! Can you tell me more about its fundamental components?`
    });
  }
});

app.post('*', (req, res) => {
  res.type('application/json');
  console.log(`POST unknown endpoint: ${req.path}`);
  return res.status(404).json({ error: 'POST endpoint not found' });
});

app.post('*', (req, res) => {
  res.type('application/json');
  res.status(404).json({ error: 'POST endpoint not found' });
});

app.get('*', (req, res) => {
  res.status(404).sendFile(path.join(VIEWS_DIR, '404.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
