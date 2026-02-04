import { GoogleGenAI } from "@google/genai";

// This simulates the AI scoring. In a real deployment, this would connect to the backend 
// or use the API_KEY if client-side calls were permitted (usually discouraged for security).
export const scoreReflection = async (reflectionText: string, behaviors: string[]): Promise<number> => {
    // In a production environment:
    // const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    // const model = 'gemini-3-flash-preview';
    // ... call ai.models.generateContent with prompt ...
    
    // Simulation Logic:
    // 1. Length check
    // 2. Keyword matching from behaviors
    
    await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate network delay

    if (reflectionText.length < 10) return 10;
    
    let score = 50; // Base score
    
    // Add points for length
    score += Math.min(20, reflectionText.length / 5);
    
    // Add points for matching keywords (simple heuristic for demo)
    const keywords = ["agile", "khách hàng", "giá trị", "thay đổi", "team", "tương tác", "sớm", "feedback", "phản hồi"];
    const lowerText = reflectionText.toLowerCase();
    
    let keywordMatches = 0;
    keywords.forEach(kw => {
        if (lowerText.includes(kw)) keywordMatches++;
    });
    
    score += Math.min(30, keywordMatches * 5);
    
    return Math.min(100, Math.floor(score));
};