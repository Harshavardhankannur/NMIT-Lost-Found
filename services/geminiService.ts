import { GoogleGenAI } from "@google/genai";
import { Item, ItemStatus } from '../types';

// Initialize Gemini
const apiKey = process.env.API_KEY || ''; // In a real app, ensure this is handled securely
const ai = new GoogleGenAI({ apiKey });

/**
 * Uses Gemini to compare a specific lost item against a list of found items
 * to find potential matches based on semantic similarity.
 */
export const findSmartMatches = async (targetItem: Item, candidates: Item[]): Promise<string[]> => {
  if (!apiKey) {
    console.warn("Gemini API Key missing. Returning empty matches.");
    return [];
  }

  // Filter candidates to only opposite status (Lost vs Found) and same category to save tokens/time
  const relevantCandidates = candidates.filter(
    c => c.category === targetItem.category && 
         c.status !== targetItem.status &&
         c.id !== targetItem.id
  );

  if (relevantCandidates.length === 0) return [];

  const candidatesText = relevantCandidates.map(c => 
    `ID: ${c.id}, Title: ${c.title}, Desc: ${c.description}, Loc: ${c.location}`
  ).join('\n');

  const prompt = `
    I am looking for a match for this item:
    Title: ${targetItem.title}
    Description: ${targetItem.description}
    Location: ${targetItem.location}

    Here is a list of potential candidates:
    ${candidatesText}

    Analyze the semantic similarity. Return a JSON array of strings containing ONLY the IDs of the top 3 matches that are highly likely to be the same item. If none, return [].
    Do not return markdown formatting, just the raw JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    const text = response.text || "[]";
    // Cleanup potential markdown code blocks
    const cleanJson = text.replace(/```json|```/g, '').trim();
    return JSON.parse(cleanJson);
  } catch (error) {
    console.error("AI Matching failed:", error);
    return [];
  }
};

/**
 * Generates a helpful description for a post based on a few keywords.
 */
export const generateItemDescription = async (keywords: string, type: 'LOST' | 'FOUND'): Promise<string> => {
  if (!apiKey) return `A ${type.toLowerCase()} item regarding: ${keywords}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Write a clear, concise, and helpful 2-sentence description for a ${type} item report. Key details: ${keywords}.`,
    });
    return response.text || "";
  } catch (e) {
    return keywords;
  }
}
