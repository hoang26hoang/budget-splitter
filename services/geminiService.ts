
import { GoogleGenAI, Type } from "@google/genai";

if (!process.env.GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function convertVietnameseMoneyToNumber(text: string): Promise<number> {
  if (!text || text.trim() === '') {
    return 0;
  }

  const prompt = `Convert the following Vietnamese phrase into a number representing VND. The phrase is: "${text}". Provide the output as a JSON object with a single key "amount". For example, if the input is "một triệu", the output should be {"amount": 1000000}. If the input is not a valid currency amount, the output should be {"amount": 0}.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            amount: {
              type: Type.NUMBER,
              description: "The numerical value of the currency amount in VND."
            }
          },
        },
      },
    });
    
    const jsonString = response.text.trim();
    const result = JSON.parse(jsonString);
    
    return result.amount || 0;

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    return 0;
  }
}
