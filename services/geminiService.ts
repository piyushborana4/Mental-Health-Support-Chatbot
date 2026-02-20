import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey });

export const generateTherapeuticResponse = async (
  message: string,
  moodContext?: string
): Promise<string> => {
  if (!apiKey) return "Please configure your API Key to use the AI Assistant.";

  try {
    const systemPrompt = `You are MindWell, a compassionate, calming, and futuristic AI mental health companion. 
    Your tone should be soothing, empathetic, and grounded. 
    Keep responses concise (under 100 words) unless asked for details.
    Current user mood context: ${moodContext || 'Unknown'}.
    If the user seems in crisis, gently suggest professional help.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: message,
      config: {
        systemInstruction: systemPrompt,
      }
    });

    return response.text || "I'm having trouble connecting to my thoughts right now. Please try again.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "I'm currently offline. Please check your connection.";
  }
};

export const analyzeMoodPattern = async (moods: string[]): Promise<string> => {
    if (!apiKey) return "AI analysis unavailable.";
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Analyze this list of recent moods: ${moods.join(', ')}. Provide a 1-sentence insight about their emotional trend.`,
        });
        return response.text || "No trend detected.";
    } catch (e) {
        return "Unable to analyze trends.";
    }
}

export const analyzeJournalEntry = async (entry: string): Promise<string> => {
    if (!apiKey) return "AI Insight unavailable.";

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Analyze this journal entry. Provide a brief, supportive, psychological insight (max 2 sentences) that helps the user understand their feelings. Entry: "${entry}"`,
        });
        return response.text || "Keep writing to discover more.";
    } catch (e) {
        return "Unable to analyze entry.";
    }
}

export const getDailyQuote = async (): Promise<string> => {
    if (!apiKey) return "Breathe in deeply, breathe out slowly.";
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: "Give me a short, unique, calming affirmation or mantra for mental health.",
        });
        return response.text || "You are enough.";
    } catch (e) {
        return "You are enough.";
    }
}