import { GoogleGenAI, Type } from "@google/genai";
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "50mb" })); // For large image payloads

  app.post("/api/analyze-outfit", async (req, res) => {
    try {
      const { image, vibe, stylePreference, gender, bodyType, budget, climate, palette, modesty, skinTone } = req.body; // image is base64
      if (!image) {
        return res.status(400).json({ error: "No image provided" });
      }

      // Extract base64 data and mime type
      const match = image.match(/^data:(image\/\w+);base64,(.*)$/);
      if (!match) {
        return res.status(400).json({ error: "Invalid image format" });
      }
      const mimeType = match[1];
      const base64Data = match[2];

      let context = "";
      if (stylePreference && stylePreference !== "Anything goes") {
        context += `\nKeep in mind the user's target aesthetic is: ${stylePreference}.`;
      }
      if (gender && gender !== "Not specified") {
        context += `\nKeep in mind the user's fit category / gender presentation is: ${gender}.`;
      }
      if (bodyType && bodyType !== "Not specified") {
        context += `\nKeep in mind the user's body type is: ${bodyType}.`;
      }
      if (budget && budget !== "Not specified") {
        context += `\nKeep in mind the user's budget for recommendations is: ${budget}.`;
      }
      if (climate && climate !== "Not specified") {
        context += `\nKeep in mind the climate they are dressing for is: ${climate}.`;
      }
      if (palette && palette !== "No preference") {
        context += `\nKeep in mind their preferred colour palette is: ${palette}.`;
      }
      if (modesty && modesty !== "No preference") {
        context += `\nRespect this modesty requirement when suggesting changes: ${modesty}.`;
      }
      if (skinTone && skinTone !== "Not specified") {
        context += `\nTheir skin tone is ${skinTone} — use it when commenting on which colours suit them.`;
      }

      const prompt = `Analyze this outfit for a "${vibe}" vibe. Be brutally honest, like a tough fashion critic.${context}
Rate the overall outfit out of 10.
Rate the following sub-categories out of 10: Colors, Fit, Shoes.
Provide 1-2 brutal, specific critiques or suggestions (what to change).
Provide 1 positive point (what works).
Provide 1-2 specific recommendations of what they could add or buy to complete the look.

Your response must be in JSON format matching this schema.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: {
          parts: [
            { text: prompt },
            { inlineData: { mimeType, data: base64Data } },
          ],
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              overallScore: { type: Type.NUMBER, description: "Overall rating out of 10" },
              colorsScore: { type: Type.NUMBER, description: "Colors rating out of 10" },
              fitScore: { type: Type.NUMBER, description: "Fit rating out of 10" },
              shoesScore: { type: Type.NUMBER, description: "Shoes rating out of 10" },
              critiques: { type: Type.ARRAY, items: { type: Type.STRING }, description: "1-2 brutally honest critiques or suggestions" },
              positive: { type: Type.STRING, description: "1 positive thing about the outfit" },
              recommendations: { type: Type.ARRAY, items: { type: Type.STRING }, description: "1-2 specific recommendations of what to add or buy" },
            },
            required: ["overallScore", "colorsScore", "fitScore", "shoesScore", "critiques", "positive"],
          },
        },
      });

      const analysis = JSON.parse(response.text || "{}");
      res.json(analysis);
    } catch (error: any) {
      console.error("Error analyzing outfit:", error);
      res.status(500).json({ error: error.message || "Failed to analyze outfit" });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
