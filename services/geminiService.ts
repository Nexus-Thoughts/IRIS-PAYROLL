import { GoogleGenAI, Type } from "@google/genai";
import { ForecastResult } from "../types";

// Initialize Gemini Client
// In a real app, ensure process.env.API_KEY is available.
const apiKey = process.env.API_KEY || ''; 
const ai = new GoogleGenAI({ apiKey });

/**
 * Sends a chat message to the Gemini bot.
 * Uses gemini-3-pro-preview for general robust chat.
 */
export const sendChatMessage = async (
  message: string,
  history: { role: 'user' | 'model'; parts: { text: string }[] }[]
) => {
  try {
    const chat = ai.chats.create({
      model: 'gemini-3-pro-preview',
      config: {
        systemInstruction: "You are IRIS Assistant, an expert payroll and compliance assistant. Be concise, professional, and helpful.",
      },
      history: history,
    });

    const result = await chat.sendMessage({ message });
    return result.text;
  } catch (error) {
    console.error("Chat Error:", error);
    throw error;
  }
};

/**
 * Uses Gemini with Google Search Grounding to find latest regulations.
 * Model: gemini-3-flash-preview (fast + tools)
 */
export const searchRegulations = async (query: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: query,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answer: { type: Type.STRING },
            sources: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  url: { type: Type.STRING }
                }
              }
            }
          }
        }
      },
    });

    // Handle potential raw text or JSON response
    const text = response.text;
    if (!text) return { answer: "No data returned", sources: [] };
    
    try {
        return JSON.parse(text);
    } catch (e) {
        // Fallback if model refuses JSON
        return { answer: text, sources: [] };
    }

  } catch (error) {
    console.error("Search Error:", error);
    throw error;
  }
};

/**
 * Performs deep analysis on payroll data using Thinking capability.
 * Model: gemini-3-pro-preview with thinkingBudget.
 */
export const analyzePayrollAnomalies = async (payrollContext: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `Analyze this payroll run data for anomalies, compliance risks, and cost-saving opportunities: ${payrollContext}`,
      config: {
        thinkingConfig: {
          thinkingBudget: 32768, 
        },
      },
    });

    return response.text;
  } catch (error) {
    console.error("Analysis Error:", error);
    throw error;
  }
};

/**
 * Generates a 6-month payroll forecast.
 * Model: gemini-3-pro-preview (Needs reasoning for trends)
 */
export const generatePayrollForecast = async (historicalData: any[]): Promise<ForecastResult> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-preview',
            contents: `Analyze the provided historical payroll data. 
            Identify trends in headcount and salary growth.
            Forecast the payroll costs for the NEXT 6 months (starting from Nov 2023).
            Account for a potential 5% annual inflation adjustment in Jan 2024.
            Data: ${JSON.stringify(historicalData)}`,
            config: {
                thinkingConfig: {
                    thinkingBudget: 16384 // Medium budget for mathematical reasoning
                },
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        timeline: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    month: { type: Type.STRING },
                                    amount: { type: Type.NUMBER },
                                    isProjected: { type: Type.BOOLEAN },
                                    lowerBound: { type: Type.NUMBER },
                                    upperBound: { type: Type.NUMBER },
                                }
                            }
                        },
                        insights: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING }
                        },
                        riskScore: { type: Type.NUMBER },
                        projectedGrowth: { type: Type.NUMBER },
                        totalProjectedSpend: { type: Type.NUMBER }
                    }
                }
            }
        });

        const text = response.text;
        if (!text) throw new Error("No forecast generated");
        return JSON.parse(text) as ForecastResult;

    } catch (error) {
        console.error("Forecast Error:", error);
        throw error;
    }
}

/**
 * Fast check for basic queries using Flash Lite.
 */
export const quickCheck = async (prompt: string) => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-lite-latest',
            contents: prompt
        });
        return response.text;
    } catch (error) {
        console.error("Quick Check Error:", error);
        return "Service unavailable.";
    }
}