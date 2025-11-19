import { GoogleGenAI } from "@google/genai";
import { Expense } from '../types';

let ai: GoogleGenAI | null = null;

const getAiClient = () => {
  if (ai) return ai;

  // Robustly check for API key availability
  const apiKey = (typeof process !== 'undefined' && process.env) ? process.env.API_KEY : undefined;

  if (!apiKey) {
    console.warn("API_KEY environment variable is not set. AI features will not work.");
    return null;
  }

  try {
    ai = new GoogleGenAI({ apiKey });
  } catch (error) {
    console.error("Failed to initialize GoogleGenAI client:", error);
  }
  return ai;
};

export const analyzeExpenses = async (expenses: Expense[]): Promise<string> => {
  const client = getAiClient();
  if (!client) {
    return "AI analysis is unavailable because the API key is not configured.";
  }
  
  const model = 'gemini-2.5-flash';
  
  const expenseSummary = expenses.map(e => `- ${e.date}: ${e.category} - ${e.amount.toFixed(2)} BDT`).join('\n');

  const prompt = `
    You are a friendly and insightful financial assistant for a user in Bangladesh.
    Analyze the following list of expenses for the current month and provide a summary of spending habits and actionable savings tips.
    The response should be in Bengali (Bangla) and formatted in simple markdown.

    Your analysis should include:
    1.  A brief, encouraging opening.
    2.  Identification of the top 2-3 spending categories.
    3.  A percentage breakdown of the main categories.
    4.  At least 3 practical and specific tips for reducing expenses in the highest spending categories, tailored for someone living in Bangladesh.
    5.  A concluding motivational sentence.

    Here are the expenses:
    ${expenseSummary}

    Provide the response in clear, easy-to-understand Bengali.
  `;

  try {
    const response = await client.models.generateContent({
      model: model,
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to generate analysis from AI model.");
  }
};