import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';

// Initialize the client
const ai = new GoogleGenAI({ apiKey });

export type SearchMode = 'none' | 'standard' | 'deep';

interface SendOptions {
  image?: string; // Base64 data URL
  searchMode?: SearchMode;
}

export async function* sendMessageStreamToGemini(
  prompt: string, 
  history: { role: string, parts: { text: string }[] }[] = [],
  options: SendOptions = {}
) {
  try {
    // Detect Image Generation Intent
    const imageGenRegex = /create|generate|draw|make/i;
    const imageObjectRegex = /image|picture|photo|painting|artwork|illustration/i;
    const isImageGen = imageGenRegex.test(prompt) && imageObjectRegex.test(prompt);

    let modelId = 'gemini-2.5-flash';
    let tools: any[] = [];
    let thinkingBudget = 0;

    // Select Model and Tools
    if (isImageGen) {
      modelId = 'gemini-2.5-flash-image';
    } else {
      if (options.searchMode === 'deep') {
        modelId = 'gemini-2.5-flash';
        tools = [{ googleSearch: {} }];
        thinkingBudget = 8192;
      } else if (options.searchMode === 'standard') {
        modelId = 'gemini-2.5-flash';
        tools = [{ googleSearch: {} }];
        thinkingBudget = 0;
      } else {
        modelId = 'gemini-2.5-flash';
        thinkingBudget = 0;
      }
    }

    const chatConfig: any = {
      systemInstruction: "You are PantaneA1, a helpful, intelligent, and aesthetically pleasing AI assistant. Keep responses concise unless asked for detail.",
      tools: tools,
    };

    if (!isImageGen) {
      chatConfig.thinkingConfig = { thinkingBudget };
    }

    const chat = ai.chats.create({
      model: modelId,
      config: chatConfig,
      history: history
    });

    let messageContent: string | any[] = prompt;

    if (options.image) {
      const match = options.image.match(/^data:(.*?);base64,(.*)$/);
      if (match) {
        const mimeType = match[1];
        const data = match[2];
        messageContent = [
          { text: prompt },
          { inlineData: { mimeType, data } }
        ];
      }
    }

    const result = await chat.sendMessageStream({ message: messageContent });
    
    let accumulatedText = "";
    const accumulatedImages: string[] = [];

    for await (const chunk of result) {
      const chunkText = chunk.text;
      if (chunkText) {
        accumulatedText += chunkText;
      }

      // Check for images in the chunk (often in candidates)
      const candidate = chunk.candidates?.[0];
      if (candidate?.content?.parts) {
        for (const part of candidate.content.parts) {
          if (part.inlineData) {
            accumulatedImages.push(`data:${part.inlineData.mimeType};base64,${part.inlineData.data}`);
          }
        }
      }

      yield { text: accumulatedText, images: accumulatedImages };
    }

  } catch (error) {
    console.error("Gemini API Error:", error);
    yield { 
      text: "I'm having trouble connecting to the neural network right now. Please check your connection or API key.",
      images: []
    };
  }
}