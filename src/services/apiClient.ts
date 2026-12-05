import {
  Student,
  CourseRecommendation,
  DegreeAudit,
  PrerequisiteNode,
  AcademicAnalyticsData,
  GPASimulationCourse,
  GPASimulationResult,
  TimetableSession,
  ChatMessage,
  Department,
  Course,
} from "../types/sis";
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
} from "./sisEngine";
import { STUDENTS, DEPARTMENTS, COURSES, MASTER_TIMETABLE_SESSIONS } from "../data/sisMockData";

const API_BASE = ""; // Relative paths match current server proxy

export async function fetchSystemStats(): Promise<{
  total_students: number;
  total_courses: number;
  total_enrollments: number;
  total_grades_logged: number;
  knowledge_base_qa_count: number;
  departments: Department[];
}> {
  try {
    const res = await fetch(`${API_BASE}/api/system-stats`);
    if (!res.ok) throw new Error("Backend offline");
    return await res.json();
  } catch (err) {
    return {
      total_students: 2000,
      total_courses: COURSES.length,
      total_enrollments: 31448,
      total_grades_logged: 26030,
      knowledge_base_qa_count: 231,
      departments: DEPARTMENTS,
    };
  }
}

export async function fetchStudents(
  search = "",
  departmentId = "",
  standing = ""
): Promise<Student[]> {
  try {
    const params = new URLSearchParams();
    if (search) params.append("search", search);
    if (departmentId) params.append("department_id", departmentId);
    if (standing) params.append("academic_standing", standing);

    const res = await fetch(`${API_BASE}/api/students?${params.toString()}`);
    if (!res.ok) throw new Error("Fetch failed");
    const data = await res.json();
    return data.students;
  } catch (err) {
    let list = STUDENTS;
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (s) =>
          s.student_name.toLowerCase().includes(q) ||
          s.student_id.toLowerCase().includes(q) ||
          s.department_name.toLowerCase().includes(q)
      );
    }
    if (departmentId) {
      list = list.filter((s) => s.department_id === departmentId);
    }
    if (standing) {
      list = list.filter((s) => s.academic_standing === standing);
    }
    return list;
  }
}

export async function fetchStudentDetail(studentId: string): Promise<Student> {
  try {
    const res = await fetch(`${API_BASE}/api/students/${studentId}`);
    if (!res.ok) throw new Error("Student not found");
    return await res.json();
  } catch (err) {
    return getStudentById(studentId);
  }
}

export async function fetchRecommendations(
  studentId: string,
  topN = 6
): Promise<CourseRecommendation[]> {
  try {
    const res = await fetch(`${API_BASE}/api/students/${studentId}/recommendations?top_n=${topN}`);
    if (!res.ok) throw new Error("Recs failed");
    const data = await res.json();
    return data.recommendations;
  } catch (err) {
    return calculateCourseRecommendations(studentId, topN);
  }
}

export async function fetchDegreeAudit(studentId: string): Promise<DegreeAudit> {
  try {
    const res = await fetch(`${API_BASE}/api/students/${studentId}/degree-audit`);
    if (!res.ok) throw new Error("Audit failed");
    return await res.json();
  } catch (err) {
    return performDegreeAudit(studentId);
  }
}

export async function fetchPrerequisiteTree(studentId: string): Promise<PrerequisiteNode[]> {
  try {
    const res = await fetch(`${API_BASE}/api/students/${studentId}/prerequisite-tree`);
    if (!res.ok) throw new Error("Tree failed");
    const data = await res.json();
    return data.nodes;
  } catch (err) {
    return buildPrerequisiteTree(studentId);
  }
}

export async function fetchAnalytics(studentId: string): Promise<AcademicAnalyticsData> {
  try {
    const res = await fetch(`${API_BASE}/api/students/${studentId}/analytics`);
    if (!res.ok) throw new Error("Analytics failed");
    return await res.json();
  } catch (err) {
    return getAcademicAnalytics(studentId);
  }
}

export async function fetchPersonalTimetable(studentId: string): Promise<TimetableSession[]> {
  try {
    const res = await fetch(`${API_BASE}/api/courses/timetables/personal?student_id=${studentId}`);
    if (!res.ok) throw new Error("Timetable failed");
    const data = await res.json();
    return data.sessions;
  } catch (err) {
    return getPersonalTimetable(studentId);
  }
}

export async function fetchGroupTimetable(
  departmentId = "DSAI",
  yearLevel = 1,
  groupId = 1
): Promise<TimetableSession[]> {
  try {
    const res = await fetch(
      `${API_BASE}/api/courses/timetables/groups?department_id=${departmentId}&year_level=${yearLevel}&group_id=${groupId}`
    );
    if (!res.ok) throw new Error("Group timetable failed");
    const data = await res.json();
    return data.sessions;
  } catch (err) {
    return MASTER_TIMETABLE_SESSIONS.filter(
      (s) => s.department_id === departmentId && s.year_level === yearLevel
    );
  }
}

export async function simulateGPAPrediction(
  studentId: string,
  simulatedCourses: GPASimulationCourse[]
): Promise<GPASimulationResult> {
  try {
    const res = await fetch(`${API_BASE}/api/simulate-gpa`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        student_id: studentId,
        simulated_courses: simulatedCourses,
      }),
    });
    if (!res.ok) throw new Error("Simulation failed");
    return await res.json();
  } catch (err) {
    return simulateGPA(studentId, simulatedCourses);
  }
}

export async function sendChatMessage(
  prompt: string,
  studentId: string,
  mbti?: string,
  learningStyle?: string,
  temperature = 0.4
): Promise<{
  answer: string;
  source: "Verified Knowledge Base" | "Gemini 2.5 Flash" | "SIS Academic Engine";
  confidence?: number;
  category?: string;
  tags?: string[];
  mbti_tailored?: string;
}> {
  try {
    const res = await fetch(`${API_BASE}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt,
        student_id: studentId,
        mbti,
        learning_style: learningStyle,
        temperature,
      }),
    });
    if (!res.ok) throw new Error("Chat service unavailable");
    return await res.json();
  } catch (err) {
    const student = getStudentById(studentId);
    const effMbti = mbti || student.mbti;
    const effStyle = learningStyle || student.learning_style;

    // Check offline knowledge base
    const match = searchAcademicKnowledgeBase(prompt);
    if (match && match.score >= 0.35) {
      return {
        answer: match.item.answer,
        source: "Verified Knowledge Base",
        confidence: Math.round(match.score * 100) / 100,
        category: match.item.category,
        tags: match.item.tags,
        mbti_tailored: `${effMbti} (${effStyle})`,
      };
    }

    const answer = synthesizePedagogicalAnswer(prompt, student, effMbti, effStyle);
    return {
      answer,
      source: "SIS Academic Engine",
      confidence: 0.88,
      category: "Academic Advising",
      mbti_tailored: `${effMbti} (${effStyle})`,
    };
  }
}
