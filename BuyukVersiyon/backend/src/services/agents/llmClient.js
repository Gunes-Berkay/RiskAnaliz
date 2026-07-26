import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config();

const apiKey = process.env.GEMINI_API_KEY || "AQ.Ab8RN6L8K0i4zEv1SKvTxekmAeek9hxbOg6jSCkI4j9Vk09E-g";
const modelName = process.env.GEMINI_MODEL || "gemini-flash-latest";

const genAI = new GoogleGenerativeAI(apiKey);

/**
 * Gemini dil modeline yapılandırılmış JSON çıktısı almak üzere istek gönderir.
 */
export async function callGeminiJSON(prompt, systemInstruction = "") {
  try {
    const model = genAI.getGenerativeModel({
      model: modelName,
      systemInstruction: systemInstruction || "Sen kurumsal yapay zeka denetçisisin. Sadece geçerli ve eksiksiz bir JSON nesnesi döndür. Markdown kod blokları veya ekstra metin kullanma."
    });

    const response = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: "application/json"
      }
    });

    const text = response.response.text();
    const cleanText = text.replace(/```json/gi, '').replace(/```/g, '').trim();
    return JSON.parse(cleanText);
  } catch (err) {
    console.error(`[Gemini JSON Hatası (${modelName})]:`, err.message);
    throw err;
  }
}
