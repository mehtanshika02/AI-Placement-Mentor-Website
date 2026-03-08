import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import Groq from "groq-sdk";
import admin from "firebase-admin";
import fs from "fs";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { PDFParse } from "pdf-parse";
import rateLimit from "express-rate-limit";

dotenv.config();

const PORT = process.env.PORT || 5000;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GROQ_API_KEY = process.env.GROQ_API_KEY;

if (!GEMINI_API_KEY) {
  console.error("❌ GEMINI_API_KEY is not set in .env");
  process.exit(1);
}

if (!GROQ_API_KEY) {
  console.error("❌ GROQ_API_KEY is not set in .env");
  process.exit(1);
}

// --- 1. INITIALIZE FIREBASE ---
try {
  const serviceAccount = JSON.parse(
    fs.readFileSync("./serviceAccountKey.json", "utf8")
  );

  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
    console.log("✅ Firebase Connected Successfully");
  }
} catch (error) {
  console.error(
    "❌ Firebase Init Error: Ensure serviceAccountKey.json exists.",
    error.message
  );
}

const db = admin.firestore();

// --- 2. INITIALIZE AI CLIENTS ---
const groq = new Groq({ apiKey: GROQ_API_KEY });

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

const app = express();

// In-memory interview sessions (hackathon use)
const sessions = new Map();

function makeSessionId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

// --- 3. MIDDLEWARE & UPLOAD CONFIG ---
app.use(cors({ origin: "*" }));
app.use(express.json({ limit: "5mb" }));

const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  message: {
    error: "Too many requests. Please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(limiter);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") cb(null, true);
    else cb(new Error("Only PDF files are allowed"));
  },
});

// --- HELPERS ---
const buildPrompt = (resumeText, jobDescription) => `
You are an expert ATS (Applicant Tracking System) and technical recruiter.

Analyze the following candidate resume against the job description.

Return ONLY a valid JSON object with this exact structure and nothing else:
{
  "atsScore": number,
  "matchingKeywords": string[],
  "missingSkills": string[],
  "improvementSuggestions": string[]
}

Do NOT include any extra commentary or markdown.
Do NOT wrap the JSON in backticks or code fences.

--- RESUME START ---
${resumeText}
--- RESUME END ---

--- JOB DESCRIPTION START ---
${jobDescription}
--- JOB DESCRIPTION END ---
`;

function technicalSystemPrompt() {
  return `
You are a strict technical interviewer for a frontend/full-stack internship.

Rules:
- Ask ONE question at a time.
- Questions should progressively get harder.
- Focus: JavaScript, React, REST APIs, Node basics, DB basics, projects, debugging, DSA basics.
- After candidate answers: give feedback + next question.

Return ONLY JSON exactly:
{
  "score": number,
  "strengths": string[],
  "improvements": string[],
  "nextQuestion": string
}
`;
}

// 10 fallback interview questions with pre-written analysis (used when Gemini fails or quota exceeded)
const FALLBACK_INTERVIEW_STEPS = [
  {
    nextQuestion: "Tell me about yourself and your background in software development.",
    score: 70,
    strengths: ["Clear structure", "Good opening summary"],
    improvements: ["Add 1–2 specific technologies or projects", "Keep to under 2 minutes when speaking"],
  },
  {
    nextQuestion: "Explain the difference between let, const, and var in JavaScript. When would you use each?",
    score: 72,
    strengths: ["Clear structure", "Good use of examples"],
    improvements: ["Mention block scope and temporal dead zone for let/const", "Add a brief note on hoisting"],
  },
  {
    nextQuestion: "How does the React component lifecycle work? What are useEffect and useState used for?",
    score: 68,
    strengths: ["Understood hooks conceptually", "Mentioned re-renders"],
    improvements: ["Give a one-line example of useState", "Explain dependency array in useEffect"],
  },
  {
    nextQuestion: "Describe how you would design a REST API for a todo app. What endpoints and HTTP methods would you use?",
    score: 75,
    strengths: ["Good REST conventions", "Sensible resource naming"],
    improvements: ["Mention status codes (201, 404)", "Briefly touch on request/response body shape"],
  },
  {
    nextQuestion: "What is the difference between authentication and authorization? How would you implement JWT-based auth?",
    score: 70,
    strengths: ["Correct distinction between authn and authz", "Knew JWT basics"],
    improvements: ["Where to store tokens (e.g. httpOnly cookie vs localStorage)", "How to refresh tokens"],
  },
  {
    nextQuestion: "Explain event bubbling and event delegation in the DOM. Why is delegation useful?",
    score: 74,
    strengths: ["Accurate explanation of bubbling", "Good real-world use case"],
    improvements: ["Mention stopPropagation when relevant", "One code example of addEventListener on parent"],
  },
  {
    nextQuestion: "What are React keys and why are they important when rendering lists?",
    score: 78,
    strengths: ["Explained reconciliation and key role", "Gave a concrete example"],
    improvements: ["What happens if you use index as key and list order changes", "Stable IDs when possible"],
  },
  {
    nextQuestion: "How would you debug a slow API response in production? What tools or steps would you take?",
    score: 71,
    strengths: ["Mentioned logging, profiling, DB queries", "Systematic approach"],
    improvements: ["Caching strategies", "N+1 queries and how to spot them"],
  },
  {
    nextQuestion: "Describe a challenging bug you fixed. What was the root cause and how did you find it?",
    score: 76,
    strengths: ["Clear story", "Showed persistence and method"],
    improvements: ["Mention one specific tool (e.g. debugger, logs)", "What you’d do differently next time"],
  },
  {
    nextQuestion: "Where do you see yourself in two years, and how does this role fit into that plan?",
    score: 80,
    strengths: ["Honest and structured", "Tied technical growth to the role"],
    improvements: ["One specific skill you want to grow", "Ask a closing question about the team or product"],
  },
];

// --- 4. ROUTES ---

// Health routes
app.get("/", (req, res) => {
  res.json({
    status: "online",
    message: "AI Placement Mentor backend is working 🚀",
  });
});

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// Text resume analysis using Gemini
app.post("/analyze", async (req, res) => {
  try {
    const { resumeText, jobDescription } = req.body || {};

    if (!resumeText?.trim() || !jobDescription?.trim()) {
      return res.status(400).json({
        error:
          "Invalid request body. Provide non-empty 'resumeText' and 'jobDescription'.",
      });
    }

    const prompt = buildPrompt(resumeText, jobDescription);

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const rawText = response.text().trim();
    const cleanJsonText = rawText.replace(/```json|```/g, "").trim();

    let parsed;
    try {
      parsed = JSON.parse(cleanJsonText);
    } catch (parseError) {
      console.error("JSON Parse Error. Raw text was:", rawText);
      return res.status(502).json({
        error: "AI response was not valid JSON.",
        rawOutput: rawText,
      });
    }

    return res.json({
      success: true,
      data: parsed,
    });
  } catch (err) {
    console.error("Error in /analyze:", err);
    return res.status(500).json({
      error: "Internal server error.",
      message: err.message,
    });
  }
});

// PDF upload analysis using Groq + Firebase
app.post("/api/analyze-upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: "No file uploaded. Send a PDF file.",
      });
    }

    const jobDescription = req.body?.jobDescription?.trim();
    if (!jobDescription) {
      return res.status(400).json({
        error: "Missing 'jobDescription' in request body.",
      });
    }

    console.log(`📄 Processing PDF: ${req.file.originalname}`);

    const parser = new PDFParse({ data: req.file.buffer });
    const textResult = await parser.getText();
    const resumeText = textResult.text?.trim() || "";
    await parser.destroy();

    if (!resumeText) {
      return res.status(400).json({
        error: "Could not extract text from the PDF.",
      });
    }

    console.log("✅ PDF Text Extracted");

    const systemPrompt = `You are an expert ATS (Applicant Tracking System) and technical recruiter.
Analyze the resume against the job description. Return ONLY a valid JSON object matching this structure exactly:
{
  "atsScore": number,
  "matchingKeywords": string[],
  "missingSkills": string[],
  "improvementSuggestions": string[]
}`;

    const userPrompt = `--- RESUME START ---\n${resumeText}\n--- RESUME END ---\n\n--- JOB DESCRIPTION START ---\n${jobDescription}\n--- JOB DESCRIPTION END ---`;

    const chatCompletion = await groq.chat.completions.create({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      model: "llama-3.3-70b-versatile",
      response_format: { type: "json_object" },
    });

    const parsedData = JSON.parse(chatCompletion.choices[0].message.content);
    console.log("✅ Groq AI Analysis Complete");

    const snapshot = await db
      .collection("analyses")
      .orderBy("createdAt", "desc")
      .limit(5)
      .get();

    const trend = snapshot.docs.map((doc) => doc.data().atsScore || 0).reverse();
    trend.push(parsedData.atsScore);

    const finalDataToSave = {
      ...parsedData,
      performanceTrend: trend,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    await db.collection("analyses").add(finalDataToSave);
    console.log("✅ Results Saved to Firebase");

    return res.json({ success: true, data: finalDataToSave });
  } catch (err) {
    console.error("❌ Error in /api/analyze-upload:", err);
    return res.status(500).json({
      error: err.message || "Internal server error.",
    });
  }
});

// Dashboard endpoint
app.get("/api/dashboard/latest", async (req, res) => {
  try {
    const snapshot = await db
      .collection("analyses")
      .orderBy("createdAt", "desc")
      .limit(1)
      .get();

    if (snapshot.empty) {
      return res.status(404).json({ error: "No data found" });
    }

    return res.json(snapshot.docs[0].data());
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Start Interview endpoint
app.post("/api/interview/start", async (req, res) => {
  const sessionId = makeSessionId();
  const first = FALLBACK_INTERVIEW_STEPS[0];

  try {
    const history = [
      { role: "user", parts: [{ text: technicalSystemPrompt() }] },
      {
        role: "user",
        parts: [
          {
            text: "Start the interview. Ask the FIRST question only in JSON with score=0, strengths=[], improvements=[], nextQuestion.",
          },
        ],
      },
    ];

    const chat = model.startChat({ history });
    const result = await chat.sendMessage("Go.");
    const rawText = result.response.text().trim();
    const clean = rawText.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(clean);

    sessions.set(sessionId, {
      history: [...history, { role: "model", parts: [{ text: rawText }] }],
      createdAt: Date.now(),
      fallbackQuestionIndex: null,
    });

    return res.json({ success: true, sessionId, data: parsed });
  } catch (err) {
    console.error("Start interview error, using fallback:", err.message);
    sessions.set(sessionId, {
      history: [],
      createdAt: Date.now(),
      fallbackQuestionIndex: 0,
    });
    return res.json({
      success: true,
      sessionId,
      data: {
        score: first.score,
        strengths: first.strengths || [],
        improvements: first.improvements || [],
        nextQuestion: first.nextQuestion,
      },
    });
  }
});

// Send Answer endpoint
app.post("/api/interview/message", async (req, res) => {
  try {
    const { sessionId, message } = req.body || {};

    if (!sessionId || !message?.trim()) {
      return res.status(400).json({
        success: false,
        error: "sessionId and message required",
      });
    }

    const session = sessions.get(sessionId);
    if (!session) {
      return res.status(404).json({
        success: false,
        error: "Session not found. Call /api/interview/start again.",
      });
    }

    // Use fallback questions if this session is in fallback mode
    if (session.fallbackQuestionIndex != null) {
      const idx = session.fallbackQuestionIndex;
      const step = FALLBACK_INTERVIEW_STEPS[idx];
      const nextIdx = idx + 1;
      const nextStep = FALLBACK_INTERVIEW_STEPS[nextIdx];
      session.fallbackQuestionIndex = nextIdx < FALLBACK_INTERVIEW_STEPS.length ? nextIdx : idx;

      return res.json({
        success: true,
        data: {
          score: step.score,
          strengths: step.strengths || [],
          improvements: step.improvements || [],
          nextQuestion: nextStep ? nextStep.nextQuestion : "You've completed the practice round. Great job!",
        },
      });
    }

    session.history.push({ role: "user", parts: [{ text: message.trim() }] });

    try {
      const chat = model.startChat({ history: session.history });
      const result = await chat.sendMessage(
        `Evaluate the candidate answer and return ONLY JSON in this format:
{"score":number,"strengths":string[],"improvements":string[],"nextQuestion":string}`
      );

      const rawText = result.response.text().trim();
      const clean = rawText.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);

      session.history.push({ role: "model", parts: [{ text: rawText }] });
      return res.json({ success: true, data: parsed });
    } catch (aiErr) {
      console.error("Interview AI error, using fallback:", aiErr.message);
      const idx = typeof session.fallbackQuestionIndex === "number" ? session.fallbackQuestionIndex : 0;
      const step = FALLBACK_INTERVIEW_STEPS[Math.min(idx, FALLBACK_INTERVIEW_STEPS.length - 1)];
      const nextStep = FALLBACK_INTERVIEW_STEPS[idx + 1];
      session.fallbackQuestionIndex = idx + 1;

      return res.json({
        success: true,
        data: {
          score: step.score,
          strengths: step.strengths || [],
          improvements: step.improvements || [],
          nextQuestion: nextStep ? nextStep.nextQuestion : "You've completed the practice round. Great job!",
        },
      });
    }
  } catch (err) {
    console.error("Interview error:", err);
    return res.status(500).json({
      success: false,
      error: err.message || "AI error in /api/interview/message",
    });
  }
});

// --- 5. START SERVER ---
const server = app.listen(PORT, () => {
  console.log(`🚀 AI Placement Mentor backend listening on port ${PORT}`);
});

server.on("error", (err) =>
  console.error("❌ Fatal Server Error:", err.message)
);