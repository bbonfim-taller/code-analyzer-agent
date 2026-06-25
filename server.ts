import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import { z } from "zod";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
app.use(express.json({ limit: "10mb" })); // allow larger code files

const PORT = 3000;

// Initialize Gemini client lazily to prevent crashing immediately on startup if key is missing
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not defined. Please configure it in your Secrets settings.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Zod schema for input validation
const AnalyzeInputSchema = z.object({
  code: z.string().min(1, "Code cannot be empty"),
  language: z.string().default("plaintext"),
  analysisType: z.enum(["general", "security", "performance", "style", "all"]).default("all"),
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Analyze Code Endpoint
app.post("/api/analyze", async (req, res) => {
  try {
    const validationResult = AnalyzeInputSchema.safeParse(req.body);
    if (!validationResult.success) {
      res.status(400).json({
        success: false,
        error: "Validation error",
        details: validationResult.error.flatten(),
      });
      return;
    }

    const { code, language, analysisType } = validationResult.data;

    let ai;
    try {
      ai = getGeminiClient();
    } catch (err: any) {
      res.status(500).json({
        success: false,
        error: err.message || "Failed to initialize Gemini client.",
      });
      return;
    }

    // Fine-tune instructions based on the requested analysis type
    let focusInstruction = "";
    if (analysisType === "general") {
      focusInstruction = "Focus primarily on code quality, architectural patterns, clean code principles, naming consistency, potential logic bugs, and overall structural design.";
    } else if (analysisType === "security") {
      focusInstruction = "Focus heavily on security vulnerabilities. Search for injection risks (SQL, shell, HTML), cross-site scripting (XSS), insecure dependencies, credentials leakage, buffer overflows, broken access control, and other security risks.";
    } else if (analysisType === "performance") {
      focusInstruction = "Focus heavily on execution bottlenecks, algortihmic efficiency (Big O), heavy memory allocations, database query inefficiencies, race conditions, caching issues, or blockages.";
    } else if (analysisType === "style") {
      focusInstruction = "Focus primarily on style, formatting consistency, conventions (e.g. PEP 8, TS guidelines), descriptive naming, comment quality, and readability metrics.";
    } else {
      focusInstruction = "Provide a fully comprehensive analysis covering bug checks, security scans, performance audits, style checks, and maintainability metrics.";
    }

    const systemInstruction = `You are an elite, senior software engineer and cybersecurity inspector.
You analyze the provided code snippet written in "${language}" with extreme precision.
Your goal is to inspect the code and return structured JSON results detailing its qualities, issues, and specific suggestions.

Please focus your analysis on:
${focusInstruction}

Always output a JSON object adhering precisely to the specified schema.
Under 'issues', ensure the 'line' number matches the physical line in the code (1-indexed). Use 0 if the issue applies globally.
Under 'category', make sure to strictly use one of: 'bug', 'security', 'performance', 'style', or 'maintainability'.
Under 'severity', make sure to strictly use one of: 'high', 'medium', or 'low'.
For 'suggestion' and 'description', be highly technical, constructive, and descriptive. Provide short concrete code snippet fixes within the 'suggestion' if possible.`;

    const prompt = `Analyze this "${language}" code snippet:

\`\`\`${language}
${code}
\`\`\``;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description: "A 2-3 sentence overview summarizing the quality, main findings, and architectural health of the code snippet."
            },
            issues: {
              type: Type.ARRAY,
              description: "Specific issues found in the code snippet.",
              items: {
                type: Type.OBJECT,
                properties: {
                  severity: {
                    type: Type.STRING,
                    description: "Severity of the issue: 'high', 'medium', or 'low'."
                  },
                  line: {
                    type: Type.INTEGER,
                    description: "Physical line number starting from 1 where this issue resides. Use 0 if the issue is global."
                  },
                  category: {
                    type: Type.STRING,
                    description: "Category: 'bug', 'security', 'performance', 'style', or 'maintainability'."
                  },
                  description: {
                    type: Type.STRING,
                    description: "A professional and detailed description of the problem."
                  },
                  suggestion: {
                    type: Type.STRING,
                    description: "Practical fix or refactored code proposal."
                  }
                },
                required: ["severity", "line", "category", "description", "suggestion"]
              }
            },
            suggestions: {
              type: Type.ARRAY,
              description: "General best practices, comments, or architectural suggestions not tied to a single line.",
              items: {
                type: Type.STRING
              }
            },
            metrics: {
              type: Type.OBJECT,
              description: "High-level metrics rated as 'low', 'medium', or 'high'.",
              properties: {
                complexity: {
                  type: Type.STRING,
                  description: "Estimated cyclomatic/cognitive complexity ('low', 'medium', 'high')."
                },
                readability: {
                  type: Type.STRING,
                  description: "Readability and formatting quality ('low', 'medium', 'high')."
                },
                testCoverageEstimate: {
                  type: Type.STRING,
                  description: "Testing difficulty or estimated existing test quality ('low', 'medium', 'high')."
                }
              },
              required: ["complexity", "readability", "testCoverageEstimate"]
            }
          },
          required: ["summary", "issues", "suggestions", "metrics"]
        }
      }
    });

    const textResult = response.text;
    if (!textResult) {
      throw new Error("No analysis output received from Gemini API.");
    }

    const parsedData = JSON.parse(textResult.trim());
    res.json({
      success: true,
      data: parsedData,
    });
  } catch (error: any) {
    console.error("API Error:", error);
    res.status(500).json({
      success: false,
      error: "An unexpected error occurred during code analysis.",
      details: error.message || String(error),
    });
  }
});

// Serve frontend assets using Vite middleware or static files
async function startServer() {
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
