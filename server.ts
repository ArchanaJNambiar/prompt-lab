import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());
const PORT = 3000;

// Lazy initialization of GoogleGenAI supporting request-scoped customer keys
let aiClient: GoogleGenAI | null = null;
function getGenAI(req?: express.Request): GoogleGenAI {
  const customKey = req?.header("X-API-Key") || req?.header("Authorization")?.replace("Bearer ", "");
  const apiKey = customKey || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("No Gemini API key was provided. Please configure one in Configuration Settings.");
  }
  
  // If request contains a user-specific custom key, instantiate dynamically for safety
  if (customKey) {
    return new GoogleGenAI({
      apiKey: customKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }

  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// --------------------------------------------------------------------------
// API ENDPOINT: HEALTH & APP CONFIGURATION
// --------------------------------------------------------------------------
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/config", (req, res) => {
  res.json({
    hasDefaultKey: !!process.env.GEMINI_API_KEY
  });
});

// --------------------------------------------------------------------------
// API ENDPOINT: OPTIMIZE PROMPT
// --------------------------------------------------------------------------
app.post("/api/optimize", async (req, res) => {
  try {
    const { systemInstruction, basePrompt } = req.body;

    if (!basePrompt) {
      return res.status(400).json({ error: "Base system prompt content is required" });
    }

    const ai = getGenAI(req);

    const optimizePrompt = `You are a Principal AI Prompt Engineer. 
Refine the following system instructions and draft prompt. 

SYSTEM DIRECTIVES AND GENERAL ROLE CONSTRAINTS:
${systemInstruction || "None"}

BASE PROMPT DRAFT:
${basePrompt}

Create an optimized system prompt that utilizes advanced instructions:
1. XML tags to clearly isolate sections, datasets, or inputs (e.g. <context>, <rules>, <input>).
2. Explicit formatting outputs (like forcing a specific JSON outline or markdown hierarchy).
3. Chain of Thought triggers or few-shot template placeholders where relevant.

Return ONLY the final refined prompt text. Do not include markdown wraps (like \`\`\`xml or \`\`\`markdown), explanation preambles, or conversational commentary. Just output the raw, engineered prompt.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: optimizePrompt,
    });

    res.json({ optimizedPrompt: response.text || "" });
  } catch (error: any) {
    console.error("Optimize Error:", error);
    res.status(500).json({ error: error.message || "Prompt optimization failed." });
  }
});

// --------------------------------------------------------------------------
// API ENDPOINT: EVALUATE TARGET TEST CASE
// --------------------------------------------------------------------------
app.post("/api/evaluate", async (req, res) => {
  try {
    const { systemInstruction, basePrompt, optimizedPrompt, input, expected } = req.body;

    if (!basePrompt || !optimizedPrompt) {
      return res.status(400).json({ error: "Both base and optimized prompts are required for evaluation." });
    }

    const ai = getGenAI(req);

    // 1. Generate Base Response
    const baseQuery = `You will interpret the following query using the Base Prompt and System Instructions provided.

SYSTEM INSTRUCTIONS:
${systemInstruction || "None"}

PROMPT:
${basePrompt}

USER INPUT:
${input}

Please write your response below:`;

    const baseResponseObj = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: baseQuery,
    });
    const baseResponse = baseResponseObj.text || "";

    // 2. Generate Optimized Response
    const optimizedQuery = `You will interpret the following query using the AI-Optimized Prompt and System Instructions provided.

SYSTEM INSTRUCTIONS:
${systemInstruction || "None"}

PROMPT:
${optimizedPrompt}

USER INPUT:
${input}

Please write your response below:`;

    const optimizedResponseObj = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: optimizedQuery,
    });
    const optimizedResponse = optimizedResponseObj.text || "";

    // 3. LLM-as-a-judge Scoring
    const judgePrompt = `You are an elite, objective AI Evaluation Judge benchmarking model responses.
Analyze carefully how well both responses fulfill the requests according to the expected criteria.

Review this metadata:
TEST INPUT:
${input}

EXPECTED CRITERIA:
${expected || "No reference answer"}

BASE RESPONSE TO SCORE:
${baseResponse}

OPTIMIZED RESPONSE TO SCORE:
${optimizedResponse}

Score both responses on a scale from 1.0 to 5.0 (decimals allowed, e.g. 4.2) on these 3 parameters:
1. Relevance: How accurately and directly the response answers the input query constraints.
2. Clarity: Readability, flow, structure, and formatting.
3. Conciseness: Density of useful details (scoring higher for directness and shorter outputs without losing vital information).

Return your scoring strictly in JSON. No other text.`;

    const judgeResponseObj = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: judgePrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            base: {
              type: Type.OBJECT,
              properties: {
                relevance: { type: Type.NUMBER },
                clarity: { type: Type.NUMBER },
                conciseness: { type: Type.NUMBER }
              },
              required: ["relevance", "clarity", "conciseness"]
            },
            optimized: {
              type: Type.OBJECT,
              properties: {
                relevance: { type: Type.NUMBER },
                clarity: { type: Type.NUMBER },
                conciseness: { type: Type.NUMBER }
              },
              required: ["relevance", "clarity", "conciseness"]
            }
          },
          required: ["base", "optimized"]
        }
      }
    });

    const scoresRaw = judgeResponseObj.text || "{}";
    const scores = JSON.parse(scoresRaw);

    res.json({
      baseResponse,
      optimizedResponse,
      scores
    });
  } catch (error: any) {
    console.error("Evaluate Error:", error);
    res.status(500).json({ error: error.message || "Evaluation execution error." });
  }
});

// --------------------------------------------------------------------------
// VITE CLIENT INTEGRATION & ROUTING
// --------------------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[PROMPT LAB SERVER] Running at http://localhost:${PORT}`);
  });
}

startServer();
