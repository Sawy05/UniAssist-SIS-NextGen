import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { phase3Store } from "./src/services/phase3Store.js";

const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "2mb" }));

  // =========================================================================
  // SYSTEM & OVERVIEW
  // =========================================================================
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", phase: "Phase 3", timestamp: new Date().toISOString() });
  });

  app.get("/api/system-stats", (_req, res) => {
    res.json(phase3Store.getSystemStats());
  });

  app.get("/api/admin/overview", (_req, res) => {
    res.json(phase3Store.getAdminOverview());
  });

  // =========================================================================
  // STUDENT ENDPOINTS
  // =========================================================================
  app.get("/api/students", (req, res) => {
    const search = typeof req.query.search === "string" ? req.query.search : undefined;
    const department_id =
      typeof req.query.department_id === "string" ? req.query.department_id : undefined;
    const year_level = req.query.year_level ? Number(req.query.year_level) : undefined;
    const standing =
      typeof req.query.standing === "string"
        ? req.query.standing
        : typeof req.query.academic_standing === "string"
        ? req.query.academic_standing
        : undefined;
    const limit = req.query.limit ? Number(req.query.limit) : 25;
    const offset = req.query.offset ? Number(req.query.offset) : 0;

    res.json(
      phase3Store.getStudentsList({
        search,
        department_id,
        year_level,
        standing,
        limit,
        offset,
      })
    );
  });

  app.get("/api/students/:id", (req, res) => {
    try {
      res.json(phase3Store.getStudentDetail(req.params.id));
    } catch (err: any) {
      res.status(404).json({ error: err.message });
    }
  });

  app.get("/api/students/:id/analytics", (req, res) => {
    try {
      res.json(phase3Store.getStudentAnalytics(req.params.id));
    } catch (err: any) {
      res.status(404).json({ error: err.message });
    }
  });

  app.get("/api/students/:id/recommend", (req, res) => {
    try {
      const targetCredits = req.query.target_credits ? Number(req.query.target_credits) : 15;
      res.json(phase3Store.getStudentRecommendations(req.params.id, targetCredits));
    } catch (err: any) {
      res.status(404).json({ error: err.message });
    }
  });

  app.get("/api/students/:id/recommendations", (req, res) => {
    try {
      const targetCredits = req.query.target_credits ? Number(req.query.target_credits) : 15;
      res.json(phase3Store.getStudentRecommendations(req.params.id, targetCredits));
    } catch (err: any) {
      res.status(404).json({ error: err.message });
    }
  });

  app.get("/api/students/:id/degree-audit", (req, res) => {
    try {
      res.json(phase3Store.getStudentDegreeAudit(req.params.id));
    } catch (err: any) {
      res.status(404).json({ error: err.message });
    }
  });

  app.get("/api/students/:id/prerequisite-tree", (req, res) => {
    try {
      res.json(phase3Store.getPrerequisiteTree(req.params.id));
    } catch (err: any) {
      res.status(404).json({ error: err.message });
    }
  });

  app.get("/api/students/:id/assignments", (req, res) => {
    try {
      res.json(phase3Store.getStudentAssignments(req.params.id));
    } catch (err: any) {
      res.status(404).json({ error: err.message });
    }
  });

  app.post("/api/students/:id/assignments/:assignmentId/submit", (req, res) => {
    try {
      const record = phase3Store.submitStudentAssignment(
        req.params.id,
        req.params.assignmentId,
        req.body || {}
      );
      res.json({ submission: record });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  // =========================================================================
  // COURSES & TIMETABLE ENDPOINTS
  // =========================================================================
  app.get("/api/courses", (_req, res) => {
    res.json({ courses: phase3Store.courses });
  });

  app.get("/api/courses/timetables/personal", (req, res) => {
    const studentId = typeof req.query.student_id === "string" ? req.query.student_id : "FCDS20260001";
    res.json(phase3Store.getPersonalTimetable(studentId));
  });

  app.post("/api/courses/timetables/personal", (req, res) => {
    const { student_id, course_ids } = req.body || {};
    if (!student_id || !Array.isArray(course_ids)) {
      res.status(400).json({ error: "student_id and course_ids[] required" });
      return;
    }
    res.json(phase3Store.applyPersonalTimetable(student_id, course_ids));
  });

  app.get("/api/courses/timetables/groups", (req, res) => {
    const departmentId =
      typeof req.query.department_id === "string" ? req.query.department_id : "DSAI";
    const yearLevel = req.query.year_level ? Number(req.query.year_level) : 1;
    const groupId = req.query.group_id ? Number(req.query.group_id) : 1;
    res.json(phase3Store.getGroupTimetable(departmentId, yearLevel, groupId));
  });

  app.post("/api/simulate-gpa", (req, res) => {
    const { student_id, simulated_courses } = req.body || {};
    if (!student_id || !Array.isArray(simulated_courses)) {
      res.status(400).json({ error: "student_id and simulated_courses[] required" });
      return;
    }
    res.json(phase3Store.simulateGPA(student_id, simulated_courses));
  });

  // =========================================================================
  // INSTRUCTOR PORTAL ENDPOINTS (PHASE 3)
  // =========================================================================
  app.get("/api/instructors", (req, res) => {
    const role = typeof req.query.role === "string" ? req.query.role : undefined;
    const department_id =
      typeof req.query.department_id === "string" ? req.query.department_id : undefined;
    const search = typeof req.query.search === "string" ? req.query.search : undefined;
    res.json({ instructors: phase3Store.getInstructorsList({ role, department_id, search }) });
  });

  app.get("/api/instructor/:id/dashboard", (req, res) => {
    try {
      res.json(phase3Store.getInstructorDashboard(req.params.id));
    } catch (err: any) {
      res.status(404).json({ error: err.message });
    }
  });

  app.put("/api/instructor/:id/sections/:sectionId/metadata", (req, res) => {
    try {
      const updated = phase3Store.updateSectionMetadata(
        req.params.id,
        req.params.sectionId,
        req.body || {}
      );
      res.json({ metadata: updated });
    } catch (err: any) {
      res.status(403).json({ error: err.message });
    }
  });

  app.get("/api/instructor/:id/roster", (req, res) => {
    try {
      const sectionId = typeof req.query.section_id === "string" ? req.query.section_id : undefined;
      res.json(phase3Store.getInstructorRoster(req.params.id, sectionId));
    } catch (err: any) {
      res.status(403).json({ error: err.message });
    }
  });

  app.get("/api/instructor/:id/students/:studentId", (req, res) => {
    try {
      res.json(phase3Store.getInstructorStudentProfile(req.params.id, req.params.studentId));
    } catch (err: any) {
      res.status(403).json({ error: err.message });
    }
  });

  app.get("/api/instructor/:id/assignments", (req, res) => {
    try {
      res.json({ assignments: phase3Store.getInstructorAssignments(req.params.id) });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.post("/api/instructor/:id/assignments", (req, res) => {
    try {
      const created = phase3Store.createAssignment(req.params.id, req.body || {});
      res.status(201).json({ assignment: created });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.put("/api/instructor/:id/assignments/:assignmentId", (req, res) => {
    try {
      const updated = phase3Store.updateAssignment(
        req.params.id,
        req.params.assignmentId,
        req.body || {}
      );
      res.json({ assignment: updated });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.delete("/api/instructor/:id/assignments/:assignmentId", (req, res) => {
    try {
      res.json(phase3Store.deleteAssignment(req.params.id, req.params.assignmentId));
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.get("/api/instructor/:id/assignments/:assignmentId/submissions", (req, res) => {
    try {
      res.json(phase3Store.getAssignmentSubmissions(req.params.id, req.params.assignmentId));
    } catch (err: any) {
      res.status(404).json({ error: err.message });
    }
  });

  app.post(
    "/api/instructor/:id/assignments/:assignmentId/submissions/:studentId/grade",
    (req, res) => {
      try {
        const graded = phase3Store.gradeSubmission(
          req.params.id,
          req.params.assignmentId,
          req.params.studentId,
          req.body || {}
        );
        res.json({ submission: graded });
      } catch (err: any) {
        res.status(400).json({ error: err.message });
      }
    }
  );

  // =========================================================================
  // HYBRID GEMINI + 407-ITEM KNOWLEDGE BASE CHATBOT
  // =========================================================================
  app.post("/api/chat", async (req, res) => {
    const { prompt, student_id, mbti, learning_style, temperature } = req.body || {};
    if (!prompt || typeof prompt !== "string") {
      res.status(400).json({ error: "prompt is required" });
      return;
    }

    const detail = phase3Store.getStudentDetail(student_id || "FCDS20260001");
    const student = detail.student;
    const effMbti = mbti || student.mbti;
    const effStyle = learning_style || student.learning_style;

    // 1. Check verified 407-item QA Knowledge Base first
    const kbMatch = phase3Store.searchKnowledgeBase(prompt);
    if (kbMatch && kbMatch.score >= 0.45) {
      res.json({
        answer: kbMatch.item.returnstring,
        source: "Verified Knowledge Base",
        confidence: Math.min(0.99, Math.round(kbMatch.score * 100) / 100),
        category: kbMatch.item.category,
        tags: kbMatch.item.tags ? kbMatch.item.tags.split(",").map((t) => t.trim()) : [],
        mbti_tailored: `${effMbti} (${effStyle})`,
      });
      return;
    }

    // 2. Call Gemini 2.5 Flash if GEMINI_API_KEY is configured
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      try {
        const ai = new GoogleGenAI({ apiKey });
        const sysContext = `You are UniAssist AI Tutor for Faculty of Computers & Data Science (FCDS).
Student Context:
- Name: ${student.student_name} (${student.student_id})
- Department: ${student.department_name}, Year ${student.year_level}
- GPA: ${student.gpa} (${student.academic_standing})
- Completed Credits: ${student.completed_credits}
- Personality & Learning Style: ${effMbti} / ${effStyle}
${kbMatch ? `- Closest KB Note (${kbMatch.item.category}): ${kbMatch.item.returnstring}` : ""}
Adapt your explanation tone to match ${effMbti} and ${effStyle}. Keep it concise, accurate, and actionable.`;

        const response = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: prompt,
          config: {
            systemInstruction: sysContext,
            temperature: typeof temperature === "number" ? temperature : 0.4,
          },
        });

        const text = response.text || "I could not generate a response right now.";
        res.json({
          answer: text,
          source: "Gemini 2.5 Flash",
          confidence: 0.94,
          category: "AI Academic Advising",
          mbti_tailored: `${effMbti} (${effStyle})`,
        });
        return;
      } catch (err) {
        console.warn("[Gemini Chat Fallback]", err);
      }
    }

    // 3. Deterministic fallback grounded in real student data + KB
    const fallbackAnswer = kbMatch
      ? `${kbMatch.item.returnstring}\n\n_(Adapted for ${student.student_name} — ${student.department_id} Year ${student.year_level}, GPA ${student.gpa.toFixed(2)}, ${effMbti} • ${effStyle})_`
      : `Based on your ${student.department_name} (Year ${student.year_level}) record with ${student.gpa.toFixed(2)} GPA and ${student.completed_credits} completed credits, I recommend checking your Course Recommender tab for priority core/retake courses and your Tasks tab for upcoming deadlines.`;

    res.json({
      answer: fallbackAnswer,
      source: "SIS Academic Engine",
      confidence: 0.85,
      category: kbMatch?.item.category || "Academic Advising",
      mbti_tailored: `${effMbti} (${effStyle})`,
    });
  });

  // =========================================================================
  // VITE / STATIC SERVING
  // =========================================================================
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`UniAssist Phase 3 SIS Server running on http://localhost:${PORT}`);
  });
}

startServer();
