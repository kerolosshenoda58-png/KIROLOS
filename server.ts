import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.post("/api/gemini/suggestions", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
        return res.status(400).json({
          error: "Gemini API key is not configured. Please set your GEMINI_API_KEY in the Secrets panel in the AI Studio UI."
        });
      }

      const { GoogleGenAI } = await import("@google/genai");
      const ai = new GoogleGenAI({ 
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
      
      const { role } = req.body;
      const prompt = `You are an AI agent on a platform called CRYOVA, helping a ${role} optimize their profile to get more matches. Give 3 actionable, highly specific, and creative suggestions. Output the result in JSON format as an array of objects, each with a 'title' (string), 'description' (string), and 'icon' (a lucide-react icon name like 'Zap', 'Star', 'TrendingUp', 'Camera', 'Target', 'MessageSquare').`;
      
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      res.json(JSON.parse(response.text));
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error.message || "Failed to generate suggestions" });
    }
  });

  app.post("/api/gemini/compose-email", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
        return res.status(400).json({
          error: "Gemini API key is not configured. Please set your GEMINI_API_KEY in the Secrets panel in the AI Studio UI."
        });
      }

      const { GoogleGenAI } = await import("@google/genai");
      const ai = new GoogleGenAI({ 
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const { prompt, role, recipientName, campaignName } = req.body;
      const systemInstruction = `You are an elite marketing strategist and copywriter for CRYOVA, a premium platform connecting world-class brands with elite UGC (User Generated Content) creators. Create a high-converting, professional, and visually appealing campaign email.`;
      
      const userPrompt = `Compose an email from a ${role || "user"} to ${recipientName || "Recipient"} regarding the campaign "${campaignName || "Collaboration Opportunity"}". 
Additional instructions/context from the user: "${prompt || "Make it engaging, crisp, and professional."}".

Output the email in JSON format with exactly two properties:
1. "subject" (string): A short, punchy, high-open-rate subject line.
2. "body" (string): The HTML email body content. The body MUST use clean standard HTML formatting tags like <p>, <br>, <strong>, and <ul> for excellent rendering, and it should include a friendly sign-off placeholder. Use a modern, spacious, professional layout. Avoid styling tags like <style> or outer <html> body blocks—just return the inline/paragraph rich HTML.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: userPrompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
        },
      });

      res.json(JSON.parse(response.text));
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error.message || "Failed to compose email using AI" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
