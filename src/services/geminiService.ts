import { GoogleGenAI, Type } from "@google/genai";
import { PoemResponse } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generatePoetryFromImage(
  base64Image: string,
  mimeType: string
): Promise<PoemResponse> {
  try {
    const prompt = `Analyze this image deeply. Capture its essence, colors, composition, and hidden emotions. 
    Compose a meaningful, artistic poem based on the image. 
    The poem should be evocative and avoid being overly literal.
    Provide the response in JSON format including a title, the poem text, and a one-word mood.`;

    const imagePart = {
      inlineData: {
        data: base64Image.split(',')[1], // Remove prefix if present
        mimeType: mimeType,
      },
    };

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts: [imagePart, { text: prompt }] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            poem: { type: Type.STRING },
            mood: { type: Type.STRING },
          },
          required: ["title", "poem", "mood"],
        },
      },
    });

    if (!response.text) {
      throw new Error("Failed to generate poem content.");
    }

    return JSON.parse(response.text.trim()) as PoemResponse;
  } catch (error) {
    console.error("Gemini Service Error:", error);
    throw error;
  }
}
