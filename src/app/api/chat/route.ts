import { NextResponse } from 'next/server';
import { getGeminiClient, getActiveModel } from '@/lib/gemini';

function getLocalChatFallback(message: string): string {
  const query = message.toLowerCase();
  
  if (query.includes('photosynthesis')) {
    return `### Photosynthesis Overview
Photosynthesis is the biochemical process by which photoautotrophs (like green plants) convert light energy into chemical energy.

**Key Stages:**
1. **Light-Dependent Reactions:** Occur in the thylakoid membranes of chloroplasts. Chlorophyll absorbs solar energy to split water molecules (photolysis), releasing oxygen gas and generating energy carriers (ATP and NADPH).
2. **Calvin Cycle (Light-Independent):** Occurs in the stroma. Uses carbon dioxide along with ATP and NADPH to synthesize glucose.

**Chemical Equation:**
$$6CO_2 + 6H_2O + \\text{light} \\rightarrow C_6H_{12}O_6 + 6O_2$$`;
  }
  
  if (query.includes('mitochondria') || query.includes('cell')) {
    return `### Cell Mitochondria Structure & Function
Mitochondria are double-membraned organelles found in most eukaryotic organisms. They are commonly referred to as the **"powerhouses of the cell"**.

**Core Functions:**
- **ATP Generation:** Conducts the Citric Acid Cycle (Krebs Cycle) and Electron Transport Chain to produce ATP.
- **Cellular Respiration:** Converts glucose and oxygen into water, carbon dioxide, and energy.
- **Apoptosis:** Plays a key role in programmed cell death signals.`;
  }

  if (query.includes('calculus') || query.includes('integral') || query.includes('derivative') || query.includes('limit')) {
    return `### Fundamentals of Calculus
Calculus is the mathematical study of continuous change, divided into two main branches:

**1. Differential Calculus (Derivatives):**
- Measures the rate at which a quantity changes.
- Graphically represents the slope of a curve at a single point.
- Common rule: $\\frac{d}{dx}(x^n) = n \\cdot x^{n-1}$ (Power Rule).

**2. Integral Calculus (Integration):**
- Measures the accumulation of quantities, such as the area under a curve.
- Inverse operation of differentiation.
- Common formula: $\\int x^n dx = \\frac{x^{n+1}}{n+1} + C$.`;
  }

  if (query.includes('dna') || query.includes('gene')) {
    return `### Deoxyribonucleic Acid (DNA) Study Guide
DNA is the molecule that carries genetic instructions for the development, functioning, growth, and reproduction of all known organisms.

**Structural Elements:**
- **Double Helix:** Two polynucleotide chains coiled around a common axis, discovered by Watson and Crick.
- **Nucleotides:** Consist of a phosphate group, a deoxyribose sugar, and a nitrogenous base.
- **Base Pairing Rules:** Adenine (A) pairs with Thymine (T), and Cytosine (C) pairs with Guanine (G).`;
  }

  // General study layout fallback
  return `### Study Outline: ${message.substring(0, 50)}${message.length > 50 ? '...' : ''}

Here is a structured study framework to help you master this concept:

1. **Core Terminology:** Define the central vocabulary and main definitions related to this topic.
2. **Primary Abstractions:** Sketch a block diagram or concept map connecting the related mechanisms.
3. **Common Pitfalls:** Review the edge cases and typical exam mistakes students make on this topic.
4. **Self-Testing:** Convert your outline into flashcard definitions to verify your retention.

*Tip: To activate full real-time AI responses, go to the Settings tab in your sidebar and enter a custom Gemini API Key.*`;
}

export async function POST(request: Request) {
  try {
    const { message, history } = await request.json();

    if (!message) {
      return NextResponse.json({ error: 'Message required' }, { status: 400 });
    }

    // Read custom key if sent by client
    const customKey = request.headers.get('x-gemini-key') || undefined;
    const genAI = getGeminiClient(customKey);

    if (genAI) {
      try {
        const model = await getActiveModel(genAI, {
          systemInstruction: `You are an encouraging, professional, and knowledgeable academic study assistant and tutor. 
          Your goal is to help the student understand complex concepts, explain questions step-by-step, outline chapters, and prepare for exams.
          Respond in a direct, engaging manner using clear markdown styling. Keep responses conversational and structured.`
        });

        // Format history for Gemini API: role must be 'user' or 'model'
        let formattedHistory = (history || []).map((msg: any) => ({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text }]
        }));

        // Gemini requires the first message in chat history to be from the user
        while (formattedHistory.length > 0 && formattedHistory[0].role !== 'user') {
          formattedHistory.shift();
        }

        const chat = model.startChat({
          history: formattedHistory
        });

        const result = await chat.sendMessage(message);
        const responseText = result.response.text();

        return NextResponse.json({ response: responseText });
      } catch (geminiError: any) {
        console.error('Gemini chat API error:', geminiError);
        const isQuotaExceeded = geminiError.message?.includes('429') || geminiError.message?.includes('quota');
        
        let quotaWarning = "";
        if (isQuotaExceeded) {
          quotaWarning = `> [!WARNING]\n> **AI Free Quota Exceeded**: The server's shared Gemini API quota has been exceeded. Showing dynamic study fallback. Go to **Settings** in the sidebar to enter your own Gemini API Key for uninterrupted access!\n\n`;
        }

        const fallbackResponseText = getLocalChatFallback(message);
        return NextResponse.json({ response: quotaWarning + fallbackResponseText });
      }
    }

    // Fallback when no key is configured on server
    const fallbackResponseText = getLocalChatFallback(message);
    const notice = `> [!NOTE]\n> **Demonstration Mode**: GEMINI_API_KEY is not configured on the server. Showing dynamic local study fallback. Enter your own API key in **Settings** to unlock real AI answers!\n\n`;
    
    return NextResponse.json({ response: notice + fallbackResponseText });
  } catch (err: any) {
    console.error('API route error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
