import { GoogleGenAI } from "@google/genai";

export async function suggestSubjects(series: string): Promise<string[]> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY is not set");
    return [];
  }

  const ai = new GoogleGenAI({ apiKey });
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Liste les matières principales du BAC série "${series}" au Burkina Faso. 
      Retourne uniquement une liste de noms de matières séparés par des virgules, sans autre texte. 
      Exemple: Mathématiques, Physique-Chimie, Français`,
    });

    const text = response.text || "";
    return text.split(",").map(s => s.trim()).filter(s => s.length > 0);
  } catch (error) {
    console.error("Error suggesting subjects:", error);
    return [];
  }
}
