import { GoogleGenerativeAI } from '@google/generative-ai';

let activeModelName: string | null = null;

export function getGeminiClient(customKey?: string) {
  const key = customKey || process.env.GEMINI_API_KEY;
  if (!key) return null;
  return new GoogleGenerativeAI(key);
}

export async function getActiveModel(genAIInstance: GoogleGenerativeAI, options = {}) {
  if (activeModelName) {
    return genAIInstance.getGenerativeModel({ model: activeModelName, ...options });
  }

  const candidates = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash'];
  for (const modelName of candidates) {
    try {
      console.log(`[Gemini AI] Testing model candidate: ${modelName}`);
      const model = genAIInstance.getGenerativeModel({ model: modelName });
      // Fast minimal test query
      await model.generateContent('ping');
      activeModelName = modelName;
      console.log(`[Gemini AI] Model auto-selected: ${activeModelName}`);
      return genAIInstance.getGenerativeModel({ model: activeModelName, ...options });
    } catch (err: any) {
      console.warn(`[Gemini AI] Model candidate ${modelName} failed test:`, err.message || err);
    }
  }

  // Fallback default
  activeModelName = 'gemini-2.5-flash';
  return genAIInstance.getGenerativeModel({ model: activeModelName, ...options });
}
