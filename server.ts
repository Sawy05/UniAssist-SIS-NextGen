import express, { Request, Response } from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import {
  STUDENTS,
  DEPARTMENTS,
  COURSES,
  MASTER_TIMETABLE_SESSIONS,
  KNOWLEDGE_BASE_ITEMS,
} from "./src/data/sisMockData";
import {
  getStudentById,
  calculateCourseRecommendations,
  performDegreeAudit,
  buildPrerequisiteTree,
  getAcademicAnalytics,
  simulateGPA,
  getPersonalTimetable,
  searchAcademicKnowledgeBase,
  synthesizePedagogicalAnswer,
} from "./src/services/sisEngine";

dotenv.config();

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
const isProd = process.env.NODE_ENV === "production";

app.use(express.json());

// Initialize Gemini SDK if API key is provided
let geminiClient: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  try {
    geminiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  } catch (err) {
    console.warn("Could not initialize GoogleGenAI client:", err);
  }
}

// ---------------- REST API ENDPOINTS ---------------- //

// 1. Health & Directory
app.get("/api/health", (_req: Request, res: Response) => {
  res.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    service: "UniAssist SIS Micro-Engine",
    version: "2.5.0-production",
  });
});

// 2. System Stats
app.get("/api/system-stats", (_req: Request, res: Response) => {
  res.json({
    total_students: 2000,
    total_courses: COURSES.length,
    total_enrollments: 31448,
    total_grades_logged: 26030,
    knowledge_base_qa_count: 231,
    departments: DEPARTMENTS,
  });
});

// 3. Departments
app.get("/api/departments", (_req: Request, res: Response) => {
  res.json({
    departments: DEPARTMENTS,
  });
});

// 4. Students list with search & department filters
app.get("/api/students", (req: Request, res: Response) => {
  const search = ((req.query.search as string) || "").toLowerCase();
  const dept = (req.query.department_id as string) || "";
  const standing = (req.query.academic_standing as string) || "";

  let list = STUDENTS;
  if (search) {
    list = list.filter(
      (s) =>
        s.student_name.toLowerCase().includes(search) ||
        s.student_id.toLowerCase().includes(search) ||
        s.department_name.toLowerCase().includes(search)
    );
  }
  if (dept) {
    list = list.filter((s) => s.department_id === dept);
  }
  if (standing) {
    list = list.filter((s) => s.academic_standing === standing);
  }

  res.json({
    total: list.length,
    students: list,
  });
});

// 5. Student detail
app.get("/api/students/:id", (req: Request, res: Response) => {
  const student = getStudentById(req.params.id);
  res.json(student);
});

// 6. Course Recommendations
app.get("/api/students/:id/recommendations", (req: Request, res: Response) => {
  const topN = req.query.top_n ? parseInt(req.query.top_n as string, 10) : 6;
  const recs = calculateCourseRecommendations(req.params.id, topN);
  res.json({
    student_id: req.params.id,
    recommendations_count: recs.length,
    recommendations: recs,
  });
});

// 7. Degree Audit
app.get("/api/students/:id/degree-audit", (req: Request, res: Response) => {
  const audit = performDegreeAudit(req.params.id);
  res.json(audit);
});

// 8. Prerequisite Tree DAG
app.get("/api/students/:id/prerequisite-tree", (req: Request, res: Response) => {
  const nodes = buildPrerequisiteTree(req.params.id);
  res.json({
    student_id: req.params.id,
    nodes,
  });
});

// 9. Academic Analytics & Risk
app.get("/api/students/:id/analytics", (req: Request, res: Response) => {
  const analytics = getAcademicAnalytics(req.params.id);
  res.json(analytics);
});

// 10. Courses Catalog
app.get("/api/courses", (req: Request, res: Response) => {
  const dept = req.query.department_id as string;
  const year = req.query.year_level ? parseInt(req.query.year_level as string, 10) : null;

  let courses = COURSES;
  if (dept) {
    courses = courses.filter((c) => c.department_id === dept);
  }
  if (year) {
    courses = courses.filter((c) => c.year_level === year);
  }
  res.json({
    total: courses.length,
    courses,
  });
});

// 11. Personal Timetable
app.get("/api/courses/timetables/personal", (req: Request, res: Response) => {
  const studentId = (req.query.student_id as string) || "FCDS20260001";
  const sessions = getPersonalTimetable(studentId);
  const student = getStudentById(studentId);

  res.json({
    student_id: studentId,
    student_name: student.student_name,
    term: "Fall 2026",
    total_sessions: sessions.length,
    sessions,
  });
});

// 12. Group Timetables
app.get("/api/courses/timetables/groups", (req: Request, res: Response) => {
  const deptId = (req.query.department_id as string) || "DSAI";
  const yearLevel = req.query.year_level ? parseInt(req.query.year_level as string, 10) : 1;
  const groupId = req.query.group_id ? parseInt(req.query.group_id as string, 10) : 1;

  const sessions = MASTER_TIMETABLE_SESSIONS.filter(
    (s) => s.department_id === deptId && s.year_level === yearLevel
  );

  res.json({
    department_id: deptId,
    year_level: yearLevel,
    group_id: groupId,
    sessions,
    total_credits: sessions.reduce((acc, s) => acc + s.credits, 0),
  });
});

// 13. GPA Simulation
app.post("/api/simulate-gpa", (req: Request, res: Response) => {
  const { student_id, simulated_courses } = req.body;
  const result = simulateGPA(student_id || "FCDS20260001", simulated_courses || []);
  res.json(result);
});

// 14. AI Tutor Chatbot with Hybrid Semantic Search + Gemini LLM
app.post("/api/chat", async (req: Request, res: Response) => {
  const { prompt, student_id, mbti, learning_style, temperature } = req.body;
  if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
    res.status(400).json({ error: "Prompt is required" });
    return;
  }

  const student = getStudentById(student_id || "FCDS20260001");
  const effectiveMbti = mbti || student.mbti;
  const effectiveStyle = learning_style || student.learning_style;

  // 1. High-Precision TF-IDF knowledge base search
  const kbMatch = searchAcademicKnowledgeBase(prompt);
  if (kbMatch && kbMatch.score >= 0.38) {
    res.json({
      answer: kbMatch.item.answer,
      source: "Verified Knowledge Base",
      confidence: Math.round(kbMatch.score * 100) / 100,
      category: kbMatch.item.category,
      tags: kbMatch.item.tags,
      mbti_tailored: `${effectiveMbti} (${effectiveStyle})`,
    });
    return;
  }

  // 2. Real Gemini AI call via @google/genai if available
  if (geminiClient) {
    try {
      const systemInstruction = `You are UniAssist, an advanced collegiate academic advisor and educational AI tutor for the Faculty of Computers & Artificial Intelligence.
The student you are advising is:
- Name: ${student.student_name}
- ID: ${student.student_id}
- Major: ${student.department_name}
- Year: Year ${student.year_level}
- CGPA: ${student.gpa.toFixed(2)} (${student.academic_standing})
- MBTI Personality: ${effectiveMbti}
- Preferred Learning Style: ${effectiveStyle}

Guidelines:
- Explain computer science, software engineering, AI, math, algorithms, and university regulations clearly, accurately, and pedagogically.
- Adapt your tone and presentation to the student's MBTI (${effectiveMbti}) and learning style (${effectiveStyle}):
  - For Visual learners: include structured ASCII diagrams, flowcharts, or structured markdown tables.
  - For Kinesthetic learners: include clean, runnable code examples and interactive debugging exercises.
  - For Auditory learners: use conversational explanations, clear analogies, and memorable verbal mnemonics.
  - For Reading/Writing learners: provide detailed definitions, bulleted summaries, and references to academic literature.
- Always be encouraging, rigorous, and professional.`;

      const response = await geminiClient.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          systemInstruction,
          temperature: typeof temperature === "number" ? temperature : 0.4,
        },
      });

      if (response && response.text) {
        res.json({
          answer: response.text,
          source: "Gemini 2.5 Flash",
          confidence: 0.95,
          category: "AI Reasoning",
          mbti_tailored: `${effectiveMbti} (${effectiveStyle})`,
        });
        return;
      }
    } catch (err: any) {
      console.warn("Gemini call failed, falling back to local synthesizer:", err?.message || err);
    }
  }

  // 3. Fallback: Intelligent Pedagogical Synthesizer
  const fallbackAnswer = synthesizePedagogicalAnswer(
    prompt,
    student,
    effectiveMbti,
    effectiveStyle
  );
  res.json({
    answer: fallbackAnswer,
    source: "SIS Academic Engine",
    confidence: 0.85,
    category: "Academic Advising",
    mbti_tailored: `${effectiveMbti} (${effectiveStyle})`,
  });
});

// ---------------- VITE / STATIC INTEGRATION ---------------- //

async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[UniAssist SIS] Running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Server startup error:", err);
});
