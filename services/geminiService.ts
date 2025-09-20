
import { GoogleGenAI } from "@google/genai";

if (!process.env.API_KEY) {
  console.warn("API_KEY environment variable not set. AI features will not work.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

export const generateBlogPost = async (prompt: string): Promise<string> => {
  if (!process.env.API_KEY) {
    throw new Error("Gemini API key is not configured.");
  }
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate a blog post based on the following prompt. The post should be well-structured with a clear introduction, body, and conclusion. Use Markdown for formatting (e.g., headings, bold text, lists). Do not include a title in the output, only the body content. Prompt: "${prompt}"`,
    });
    return response.text;
  } catch (error) {
    console.error("Error generating blog post with Gemini:", error);
    throw new Error("Failed to generate content. Please check your API key and network connection.");
  }
};
