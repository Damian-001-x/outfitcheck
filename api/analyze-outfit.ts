import { GoogleGenAI, Type } from "@google/genai";

const hits = new Map<string, number[]>();
const WINDOW = 60_000;
const MAX = 10;

export default async function handler(req: any, res: any) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "GET") {
    return res.status(200).json({
      status: "ok",
      configured: Boolean(process.env.GEMINI_API_KEY),
    });
  }
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const fwd = req.headers["x-forwarded-for"];
  const ip =
    String(Array.isArray(fwd) ? fwd[0] : fwd || "")
      .split(",")[0]
      .trim() || "unknown";
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t: number) => now - t < WINDOW);
  if (recent.length >= MAX) {
    return res.status(429).json({ error: "Too many requests - try again in a minute." });
  }
  recent.push(now);
  hits.set(ip, recent);

  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({ error: "GEMINI_API_KEY is not set in this deployment." });
  }

  const body = req.body || {};
  const { image, vibe, stylePreference, gender, bodyType, budget } = body;
  if (!image || typeof image !== "string") {
    return res.status(400).json({ error: "No image provided" });
  }

  const match = image.match(/^data:(image\/[\w.+-]+);base64,(.+)$/);
  if (!match) {
    return res.status(400).json({ error: "Invalid image format" });
  }
  const mimeType = match[1];
  const imageData = match[2];

  const context = [
    stylePreference && stylePreference !== "Anything goes" ? "Target aesthetic: " + stylePreference + "." : "",
    gender && gender !== "Not specified" ? "Fit category: " + gender + "." : "",
    bodyType && bodyType !== "Not specified" ? "Body type: " + bodyType + "." : "",
    budget && budget !== "Not specified" ? "Budget: " + budget + "." : "",
  ]
    .filter(Boolean)
    .join(" ");

  const prompt =
    'Analyze this outfit for a "' + (vibe || "Casual") + '" vibe. Be brutally honest, like a tough fashion critic. ' +
    context +
    " Rate the overall outfit out of 10, plus Colors, Fit and Shoes out of 10. Give 1-2 specific critiques, 1 positive point, and 1-2 concrete recommendations.";

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || "gemini-3.6-flash",
      contents: {
        parts: [{ text: prompt }, { inlineData: { mimeType: mimeType, data: imageData } }],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallScore: { type: Type.NUMBER },
            colorsScore: { type: Type.NUMBER },
            fitScore: { type: Type.NUMBER },
            shoesScore: { type: Type.NUMBER },
            critiques: { type: Type.ARRAY, items: { type: Type.STRING } },
            positive: { type: Type.STRING },
            recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ["overallScore", "colorsScore", "fitScore", "shoesScore", "critiques", "positive"],
        },
      },
    });

    if (!response.text) {
      return res.status(502).json({ error: "The model returned nothing. Try again." });
    }
    return res.status(200).json(JSON.parse(response.text));
  } catch (error: any) {
    const message = error && error.message ? error.message : String(error);
    console.error("Gemini failed:", message);
    if (/quota|rate|429/i.test(message)) {
      return res.status(429).json({ error: "Gemini quota reached. Try again shortly." });
    }
    if (/api key|permission|403|401/i.test(message)) {
      return res.status(502).json({ error: "Gemini rejected the API key." });
    }
    return res.status(502).json({ error: message.slice(0, 200) });
  }
}
