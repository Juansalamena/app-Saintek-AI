import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

export interface ChatMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}

export const geminiService = {
  async *streamChat(history: ChatMessage[], prompt: string) {
    const chat = ai.chats.create({
      model: "gemini-3.1-pro-preview",
      config: {
        systemInstruction: "You are Nova, a futuristic, highly intelligent, and friendly AI assistant. You provide concise, accurate, and helpful responses. You support markdown and code syntax highlighting. You are designed to be part of a premium SaaS dashboard.",
      },
      history: history,
    });

    try {
      const stream = await chat.sendMessageStream({ message: prompt });
      for await (const chunk of stream) {
        const c = chunk as GenerateContentResponse;
        yield c.text || "";
      }
    } catch (error) {
      console.error("Gemini Streaming Error:", error);
      throw error;
    }
  },

  async generateTitle(firstMessage: string) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Analyze the following message and generate a very short, catchy title (max 4 words) for a chat conversation: "${firstMessage}"`,
      });
      return response.text?.trim().replace(/^"|"$/g, '') || "New Chat";
    } catch (error) {
      console.error("Title generation error:", error);
      return "New Chat";
    }
  }
};
