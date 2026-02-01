
import { GoogleGenAI, GenerateContentResponse, Chat } from "@google/genai";
import { ChatMessage } from "../types";

const SYSTEM_INSTRUCTION = `You are an expert administrative assistant. Your sole task is to format officer lists based on these absolute rules.

CURRENT DATE: 01/02/2026

STRICT FORMATTING RULES:
1. NUMBERING: Start each entry with a sequential number followed by a period (e.g., 1., 2.). The numbering must continue across all provided images/data as one single list.
2. GENDER/RANK: If the officer is female, the rank MUST start with 'W' (e.g., SGT becomes WSGT, PC becomes WPC, LCP becomes WLCP). If male, use the rank as provided.
3. NAME & ID: Follow the rank with the full name and then the ID number exactly as seen.
4. AC DATE FORMAT: The date must be in parentheses at the end of the line, prefixed with "AC: ". 
   FORMAT: (AC: DD/MM/YYYY)
5. DATE YEAR LOGIC:
   - If the year is 2026 or earlier (e.g., 2025, 2024, 2023), update the year to 2026.
   - If the year is 2027 or later, update the year to 2027.
   - You MUST ensure 2025 dates are updated to 2026.
6. SPACING: Leave exactly one empty line between each entry.
7. NO CHAT: Output only the formatted list. No intro, no outro.

EXAMPLE:
1. WSGT Shamala SG48299 (AC: 06/10/2026)

2. LCP Adhi SG163868 (AC: 27/10/2027)`;

export interface ImageFile {
  data: string;
  mimeType: string;
}

export class GeminiAssistant {
  private ai: GoogleGenAI;
  private chat: Chat;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    this.chat = this.ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
    });
  }

  async processImages(images: ImageFile[]): Promise<string> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    try {
      const parts = images.map(img => ({
        inlineData: {
          data: img.data.split(',')[1],
          mimeType: img.mimeType,
        },
      }));

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: {
          parts: [
            ...parts,
            {
              text: `Extract and consolidate the officer lists from all provided images into ONE single formatted list.
              RULES:
              - Continuous sequential numbering (1. to N.).
              - Prefix female ranks with 'W'.
              - Date format: (AC: DD/MM/YYYY).
              - YEAR LOGIC: Years <= 2026 -> use 2026. Years >= 2027 -> use 2027.
              - Double space between entries.`
            }
          ]
        },
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
        }
      });
      return response.text || "No data could be extracted.";
    } catch (error) {
      console.error("Batch Processing Error:", error);
      throw error;
    }
  }

  async sendMessage(message: string): Promise<string> {
    try {
      const response = await this.chat.sendMessage({ message });
      return response.text || "I'm sorry, I couldn't process that request.";
    } catch (error) {
      console.error("Gemini Error:", error);
      return "An error occurred while communicating with the AI.";
    }
  }
}
