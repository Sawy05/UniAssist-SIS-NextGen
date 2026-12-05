import fs from "fs";
import path from "path";
import zlib from "zlib";

export interface RawDepartment {
  department_id: string;
  department_name: string;
  code_prefix: string;
  dean: string;
  description: string;
  college_id: string | null;
}

export interface RawCourse {
  course_id: string;
  course_name: string;
  department_id: string;
  year_level: number;
  credits: number;
  prerequisite_course_id: string | null;
  description: string;
  course_type: string;
  is_required: number;
  study_year: number | null;
  has_lab: number;
}

export interface RawProgramCourse {
  department_id: string;
  year_level: number;
  course_id: string;
  course_type: string;
  is_required: number;
  is_shared: number;
  stream: string | null;
  course_block_id: string | null;
}

export interface RawInstructor {
  instructor_id: string;
  instructor_name: string;
  department_id: string;
  email: string;
  office_location: string;
  role: "Professor" | "TA" | string;
  max_weekly_slots: number;
}

export interface RawClassroom {
  room_id: string;
  building: string;
  room_number: string;
  capacity: number;
  room_type: string;
  is_expanded: number;
}

export interface RawTimeSlot {
  slot_id: number;
  day_of_week: string;
  start_time: string;
  end_time: string;
  period: string;
}

export interface RawCourseSection {
  section_id: string;
  course_id: string;
  section_number: string;
  instructor_id: string;
  max_capacity: number;
  enrolled_count: number;
  group_number: number | null;
  lab_subgroup: string | null;
  lecture_group_key: string | null;
  dept_scope: string | null;
  ta_instructor_id: string | null;
}

export interface RawTimetableSession {
  session_id: string;
  timetable_id: string;
  section_id: string;
  room_id: string;
  slot_id: number;
  session_type: string;
  instructor_id: string;
  lecture_group_key: string | null;
  lab_subgroup: string | null;
}

export interface RawPublishedTimetable {
  timetable_id: string;
  academic_year: string;
  semester: string;
  status: string;
  created_at: string;
  published_at: string | null;
  solver_status: string;
  objective_score: number | null;
  wall_time_ms: number | null;
  constraint_audit_passed: number;
}

export interface RawQAItem {
  qa_id: number;
  category: string;
  prompt: string;
  returnstring: string;
  mbti: string;
  learning: string;
  temperature: number;
  tags: string;
}

export interface RawStudent {
  student_id: string;
  student_name: string;
  email: string;
  department_id: string;
  year_level: number;
  gpa: number;
  academic_standing: string;
  mbti: string;
  learning_style: string;
  advising_notes: string;
  study_year: number | null;
  degree_completion_pct: number;
  home_group_number: number | null;
  home_lab_subgroup: string | null;
}

export interface RawSemesterSummary {
  semester: string;
  courses_completed: number;
  semester_gpa: number;
  semester_average: number;
  credits_attempted: number;
  credits_passed: number;
  failed_courses: number;
}

// Tuple: [course_id, semester, numeric_grade, letter_grade, credits, grade_points]
export type RawGradeTuple = [string, string, number, string, number, number];

export interface RawActivity {
  attendance_pct: number;
  study_hours_per_week: number;
  quiz_avg: number;
  assignment_completion_pct: number;
  late_submissions: number;
  lms_login_frequency_per_week: number;
  preferred_study_period: string;
}

export interface AssignmentRecord {
  assignment_id: string;
  course_id: string;
  instructor_id: string;
  title: string;
  description: string;
  assignment_type: "homework" | "quiz" | "project" | "lab" | "midterm";
  due_at: string;
  max_score: number;
  allow_late: boolean;
  status: "published" | "draft" | "closed";
  created_at: string;
  updated_at: string;
}

export interface AssignmentSectionLink {
  assignment_id: string;
  section_id: string;
}

export interface SubmissionRecord {
  submission_id: string;
  assignment_id: string;
  student_id: string;
  section_id: string;
  submission_text: string;
  submission_url: string;
  submitted_at: string;
  is_late: boolean;
  score: number | null;
  feedback: string;
  graded_at: string | null;
  graded_by: string | null;
  status: "submitted" | "late" | "graded";
}

export interface SectionMetadataRecord {
  section_id: string;
  notes: string;
  syllabus_url: string;
  office_hours: string;
  updated_at: string;
  updated_by: string;
}

interface LiveMutations {
  assignments: AssignmentRecord[];
  assignment_sections: AssignmentSectionLink[];
  assignment_submissions: SubmissionRecord[];
  section_metadata: Record<string, SectionMetadataRecord>;
  personal_timetables: Record<string, string[]>; // student_id -> section_ids
}

interface Phase3Dataset {
  meta: Record<string, number>;
  departments: RawDepartment[];
  courses: RawCourse[];
  program_courses: RawProgramCourse[];
  instructors: RawInstructor[];
  classrooms: RawClassroom[];
  time_slots: RawTimeSlot[];
  course_sections: RawCourseSection[];
  timetable_sessions: RawTimetableSession[];
  published_timetables: RawPublishedTimetable[];
  qa_knowledge_base: RawQAItem[];
  students: RawStudent[];
  registrations: [string, string, string][];
  semester_summaries: Record<string, RawSemesterSummary[]>;
  grades_by_student: Record<string, RawGradeTuple[]>;
  activity_by_student: Record<string, RawActivity>;
  assignments: AssignmentRecord[];
  assignment_sections: AssignmentSectionLink[];
  assignment_submissions: SubmissionRecord[];
  section_metadata: SectionMetadataRecord[];
}

const DATA_PATH = path.resolve(process.cwd(), "server-data", "sis_phase3.json.gz");
const MUTATIONS_PATH = path.resolve(process.cwd(), "server-data", "live_mutations.json");

const LETTER_GRADE_POINTS: Record<string, number> = {
  "A+": 4.0,
  A: 4.0,
  "A-": 3.7,
  "B+": 3.3,
  B: 3.0,
  "B-": 2.7,
  "C+": 2.3,
  C: 2.0,
  "C-": 1.7,
  "D+": 1.3,
  D: 1.0,
  F: 0.0,
};

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2);
}

class Phase3Store {
  public meta: Record<string, number>;
  public departments: RawDepartment[];
  public courses: RawCourse[];
  public programCourses: RawProgramCourse[];
  public instructors: RawInstructor[];
  public classrooms: RawClassroom[];
  public timeSlots: RawTimeSlot[];
  public courseSections: RawCourseSection[];
  public timetableSessions: RawTimetableSession[];
  public publishedTimetables: RawPublishedTimetable[];
  public qaKnowledgeBase: RawQAItem[];
  public students: RawStudent[];

  private deptMap = new Map<string, RawDepartment>();
  private courseMap = new Map<string, RawCourse>();
  private instructorMap = new Map<string, RawInstructor>();
  private roomMap = new Map<string, RawClassroom>();
  private slotMap = new Map<number, RawTimeSlot>();
  private sectionMap = new Map<string, RawCourseSection>();
  private studentMap = new Map<string, RawStudent>();
  private semesterSummaries: Record<string, RawSemesterSummary[]>;
  private gradesByStudent: Record<string, RawGradeTuple[]>;
  private activityByStudent: Record<string, RawActivity>;

  private studentSections = new Map<string, Set<string>>();
  private sectionStudents = new Map<string, Set<string>>();
  private sessionsBySection = new Map<string, RawTimetableSession[]>();
  private instructorSections = new Map<string, RawCourseSection[]>();
  private unlockedByCourse = new Map<string, string[]>();
  private programCoursesByDept = new Map<string, RawProgramCourse[]>();

  private mutations: LiveMutations;

  constructor() {
    if (!fs.existsSync(DATA_PATH)) {
      throw new Error(`Missing Phase 3 dataset at ${DATA_PATH}`);
    }
    const gz = fs.readFileSync(DATA_PATH);
    const jsonStr = zlib.gunzipSync(gz).toString("utf-8");
    const raw: Phase3Dataset = JSON.parse(jsonStr);

    this.meta = raw.meta || {};
    this.departments = raw.departments || [];
    this.courses = raw.courses || [];
    this.programCourses = raw.program_courses || [];
    this.instructors = raw.instructors || [];
    this.classrooms = raw.classrooms || [];
    this.timeSlots = raw.time_slots || [];
    this.courseSections = raw.course_sections || [];
    this.timetableSessions = raw.timetable_sessions || [];
    this.publishedTimetables = raw.published_timetables || [];
    this.qaKnowledgeBase = raw.qa_knowledge_base || [];
    this.students = raw.students || [];
    this.semesterSummaries = raw.semester_summaries || {};
    this.gradesByStudent = raw.grades_by_student || {};
    this.activityByStudent = raw.activity_by_student || {};

    for (const d of this.departments) this.deptMap.set(d.department_id, d);
    for (const c of this.courses) {
      this.courseMap.set(c.course_id, c);
      if (c.prerequisite_course_id) {
        const list = this.unlockedByCourse.get(c.prerequisite_course_id) || [];
        list.push(c.course_id);
        this.unlockedByCourse.set(c.prerequisite_course_id, list);
      }
    }
    for (const pc of this.programCourses) {
      const list = this.programCoursesByDept.get(pc.department_id) || [];
      list.push(pc);
      this.programCoursesByDept.set(pc.department_id, list);
    }
    for (const inst of this.instructors) this.instructorMap.set(inst.instructor_id, inst);
    for (const r of this.classrooms) this.roomMap.set(r.room_id, r);
    for (const sl of this.timeSlots) this.slotMap.set(sl.slot_id, sl);

    for (const sec of this.courseSections) {
      this.sectionMap.set(sec.section_id, sec);
      if (sec.instructor_id) {
        const arr = this.instructorSections.get(sec.instructor_id) || [];
        arr.push(sec);
        this.instructorSections.set(sec.instructor_id, arr);
      }
      if (sec.ta_instructor_id && sec.ta_instructor_id !== sec.instructor_id) {
        const arr = this.instructorSections.get(sec.ta_instructor_id) || [];
        arr.push(sec);
        this.instructorSections.set(sec.ta_instructor_id, arr);
      }
    }

    for (const st of this.students) this.studentMap.set(st.student_id, st);

    for (const [studentId, sectionId] of raw.registrations || []) {
      let sSet = this.studentSections.get(studentId);
      if (!sSet) {
        sSet = new Set();
        this.studentSections.set(studentId, sSet);
      }
      sSet.add(sectionId);

      let rSet = this.sectionStudents.get(sectionId);
      if (!rSet) {
        rSet = new Set();
        this.sectionStudents.set(sectionId, rSet);
      }
      rSet.add(studentId);
    }

    for (const sess of this.timetableSessions) {
      const arr = this.sessionsBySection.get(sess.section_id) || [];
      arr.push(sess);
      this.sessionsBySection.set(sess.section_id, arr);
    }

    // Load live mutations or seed from DB baseline
    this.mutations = this.loadMutations(raw);
    console.log(
      `[Phase3Store] Loaded ${this.students.length} students, ${this.courses.length} courses, ${this.instructors.length} instructors, ${this.courseSections.length} sections, ${this.timetableSessions.length} sessions, ${this.qaKnowledgeBase.length} QA items.`
    );
  }

  private loadMutations(raw: Phase3Dataset): LiveMutations {
    if (fs.existsSync(MUTATIONS_PATH)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(MUTATIONS_PATH, "utf-8"));
        return {
          assignments: parsed.assignments || [],
          assignment_sections: parsed.assignment_sections || [],
          assignment_submissions: parsed.assignment_submissions || [],
          section_metadata: parsed.section_metadata || {},
          personal_timetables: parsed.personal_timetables || {},
        };
      } catch {
        // Fallback to raw seed below
      }
    }

    const metaRecord: Record<string, SectionMetadataRecord> = {};
    for (const m of raw.section_metadata || []) {
      metaRecord[m.section_id] = m;
    }
    const baseAssignments: AssignmentRecord[] = (raw.assignments || []).map((a: any) => ({
      assignment_id: String(a.assignment_id),
      course_id: a.course_id,
      instructor_id: a.instructor_id,
      title: a.title,
      description: a.description || "",
      assignment_type: a.assignment_type || "homework",
      due_at: a.due_at || new Date(Date.now() + 7 * 86400000).toISOString(),
      max_score: Number(a.max_score || 100),
      allow_late: a.allow_late !== 0 && a.allow_late !== false,
      status: a.status || "published",
      created_at: a.created_at || new Date().toISOString(),
      updated_at: a.updated_at || new Date().toISOString(),
    }));
    const baseLinks: AssignmentSectionLink[] = (raw.assignment_sections || []).map((l: any) => ({
      assignment_id: String(l.assignment_id),
      section_id: l.section_id,
    }));

    return {
      assignments: baseAssignments,
      assignment_sections: baseLinks,
      assignment_submissions: (raw.assignment_submissions || []) as SubmissionRecord[],
      section_metadata: metaRecord,
      personal_timetables: {},
    };
  }

  private saveMutations(): void {
    try {
      fs.writeFileSync(MUTATIONS_PATH, JSON.stringify(this.mutations, null, 2), "utf-8");
    } catch (err) {
      console.warn("[Phase3Store] Could not persist live_mutations.json:", err);
    }
  }

  private enrichStudent(st: RawStudent) {
    const dept = this.deptMap.get(st.department_id);
    const grades = this.gradesByStudent[st.student_id] || [];
    let completedCredits = 0;
    for (const g of grades) {
      if (g[2] >= 50 || g[3] !== "F") {
        completedCredits += g[4];
      }
    }
    return {
      ...st,
      department_name: dept?.department_name || st.department_id,
      completed_credits: completedCredits,
      remaining_credits: Math.max(0, 132 - completedCredits),
    };
  }

  private enrichSession(sess: RawTimetableSession) {
    const sec = this.sectionMap.get(sess.section_id);
    const course = sec ? this.courseMap.get(sec.course_id) : undefined;
    const dept = course ? this.deptMap.get(course.department_id) : undefined;
    const inst = this.instructorMap.get(sess.instructor_id || sec?.instructor_id || "");
    const room = this.roomMap.get(sess.room_id);
    const slot = this.slotMap.get(sess.slot_id);
    const startHour = parseInt((slot?.start_time || "09:00").split(":")[0], 10) || 9;
    const periodNum = startHour < 11 ? 1 : startHour < 13 ? 2 : startHour < 15 ? 3 : 4;
    const secNum = parseInt(String(sec?.section_number || "1").replace(/\D/g, ""), 10) || 1;
    return {
      session_id: sess.session_id,
      section_id: sess.section_id,
      course_id: sec?.course_id || "",
      course_name: course?.course_name || sec?.course_id || "",
      department_id: course?.department_id || "",
      department_name: dept?.department_name || course?.department_id || "",
      year_level: course?.year_level || 1,
      credits: course?.credits || 3,
      section_number: secNum,
      session_type: (sess.session_type as "Lecture" | "Lab" | "Tutorial") || "Lecture",
      day_of_week: (slot?.day_of_week as any) || "Monday",
      start_time: slot?.start_time || "09:00",
      end_time: slot?.end_time || "10:30",
      period: periodNum as 1 | 2 | 3 | 4,
      room_id: sess.room_id,
      building: room?.building || "Main",
      room_number: room?.room_number || sess.room_id,
      instructor_id: sess.instructor_id || sec?.instructor_id || "",
      instructor_name: inst?.instructor_name || "TBA",
      group_number: sec?.group_number ?? null,
      lab_subgroup: sess.lab_subgroup || sec?.lab_subgroup || null,
      lecture_group_key: sess.lecture_group_key || sec?.lecture_group_key || null,
      is_enrolled: true,
    };
  }

  public getSystemStats() {
    return {
      total_students: this.students.length,
      total_courses: this.courses.length,
      total_instructors: this.instructors.length,
      total_sections: this.courseSections.length,
      total_sessions: this.timetableSessions.length,
      total_registrations: this.meta.total_registrations || 30000,
      total_grades_logged: this.meta.total_grades_logged || 105025,
      knowledge_base_qa_count: this.qaKnowledgeBase.length,
      departments: this.departments,
      active_assignments: this.mutations.assignments.length,
    };
  }

  public getStudentsList(opts: {
    search?: string;
    department_id?: string;
    year_level?: number;
    standing?: string;
    limit?: number;
    offset?: number;
  }) {
    const q = (opts.search || "").trim().toLowerCase();
    const filtered = this.students.filter((s) => {
      if (opts.department_id && opts.department_id !== "ALL" && s.department_id !== opts.department_id) {
        return false;
      }
      if (opts.year_level && s.year_level !== opts.year_level) return false;
      if (opts.standing && opts.standing !== "ALL" && s.academic_standing !== opts.standing) {
        return false;
      }
      if (
        q &&
        !s.student_id.toLowerCase().includes(q) &&
        !s.student_name.toLowerCase().includes(q) &&
        !s.email.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    const offset = Math.max(0, opts.offset || 0);
    const limit = Math.min(200, Math.max(1, opts.limit || 25));
    return {
      total: filtered.length,
      students: filtered.slice(offset, offset + limit).map((s) => this.enrichStudent(s)),
    };
  }

  public getStudentDetail(studentId: string) {
    const raw = this.studentMap.get(studentId) || this.students[0];
    if (!raw) throw new Error("No students in dataset");
    const student = this.enrichStudent(raw);

    const grades = (this.gradesByStudent[raw.student_id] || []).map((g, idx) => {
      const course = this.courseMap.get(g[0]);
      return {
        grade_id: `${raw.student_id}-${g[0]}-${idx}`,
        student_id: raw.student_id,
        course_id: g[0],
        course_name: course?.course_name || g[0],
        semester: g[1],
        numeric_grade: g[2],
        letter_grade: g[3],
        credits: g[4],
        grade_points: g[5],
      };
    });

    const act = this.activityByStudent[raw.student_id] || {
      attendance_pct: 85,
      study_hours_per_week: 16,
      quiz_avg: 80,
      assignment_completion_pct: 88,
      late_submissions: 1,
      lms_login_frequency_per_week: 6,
      preferred_study_period: "Morning",
    };

    const semesterHistory = (this.semesterSummaries[raw.student_id] || []).map((h) => ({
      ...h,
      student_id: raw.student_id,
    }));

    const enrolledSectionIds = Array.from(this.studentSections.get(raw.student_id) || []);
    const enrolledSections = enrolledSectionIds
      .map((secId) => {
        const sec = this.sectionMap.get(secId);
        if (!sec) return null;
        const c = this.courseMap.get(sec.course_id);
        const inst = this.instructorMap.get(sec.instructor_id);
        return {
          ...sec,
          course_name: c?.course_name || sec.course_id,
          credits: c?.credits || 3,
          instructor_name: inst?.instructor_name || "TBA",
        };
      })
      .filter(Boolean);

    return {
      student,
      grades,
      activity: {
        student_id: raw.student_id,
        ...act,
      },
      semester_history: semesterHistory,
      enrolled_sections: enrolledSections,
    };
  }

  public getStudentAnalytics(studentId: string) {
    const detail = this.getStudentDetail(studentId);
    const st = detail.student;
    const grades = detail.grades;
    const act = detail.activity;
    const hist = detail.semester_history;

    const distribution: Record<string, number> = {};
    let totalAttempted = 0;
    let totalPassed = 0;
    let numericSum = 0;
    for (const g of grades) {
      distribution[g.letter_grade] = (distribution[g.letter_grade] || 0) + 1;
      totalAttempted += g.credits;
      if (g.numeric_grade >= 50 && g.letter_grade !== "F") totalPassed += g.credits;
      numericSum += g.numeric_grade;
    }
    const overallAvgNumeric = grades.length > 0 ? Math.round((numericSum / grades.length) * 10) / 10 : 80;

    const riskFlags: string[] = [];
    const actionPlan: string[] = [];
    let riskScore = 10;

    if (st.gpa < 2.0) {
      riskScore += 45;
      riskFlags.push(`Cumulative GPA (${st.gpa.toFixed(2)}) is below 2.0 threshold`);
      actionPlan.push("Schedule mandatory advisor check-in and prioritize failed course retakes.");
    } else if (st.gpa < 2.5) {
      riskScore += 20;
      riskFlags.push(`Moderate academic margin (${st.gpa.toFixed(2)} GPA)`);
      actionPlan.push("Cap semester load at 12-15 credits and attend weekly TA office hours.");
    }

    if (act.attendance_pct < 75) {
      riskScore += 30;
      riskFlags.push(`Low lecture/lab attendance (${act.attendance_pct}%)`);
      actionPlan.push("Increase weekly attendance above 85% to stay eligible for final exams.");
    }

    if (act.late_submissions >= 3) {
      riskScore += 15;
      riskFlags.push(`${act.late_submissions} late assignment submissions logged`);
      actionPlan.push("Use the Tasks tab deadlines checklist to plan submissions 48h early.");
    }

    if (actionPlan.length === 0) {
      actionPlan.push("Maintain strong momentum; consider honors electives or research tracks.");
    }

    riskScore = Math.min(100, riskScore);
    const risk_level =
      riskScore >= 75
        ? "Critical Risk"
        : riskScore >= 50
        ? "High Risk"
        : riskScore >= 25
        ? "Moderate Risk"
        : "Low Risk";

    const top_courses = [...grades]
      .sort((a, b) => b.numeric_grade - a.numeric_grade)
      .slice(0, 5)
      .map((g) => ({
        course_id: g.course_id,
        course_name: g.course_name,
        letter_grade: g.letter_grade,
        numeric_grade: g.numeric_grade,
      }));

    return {
      student: st,
      summaries: hist,
      distribution,
      metrics: {
        total_credits_attempted: totalAttempted || st.completed_credits,
        total_credits_passed: totalPassed || st.completed_credits,
        overall_avg_numeric: overallAvgNumeric,
        avg_attendance: Math.round(act.attendance_pct),
        avg_study_hrs: Math.round(act.study_hours_per_week),
        total_late_submissions: act.late_submissions,
        avg_lms_logins: Math.round(act.lms_login_frequency_per_week),
        preferred_study_period: act.preferred_study_period || "Morning",
      },
      early_warning: {
        risk_score: riskScore,
        risk_level,
        risk_flags: riskFlags,
        action_plan: actionPlan,
        is_at_risk: riskScore >= 40,
      },
      top_courses,
    };
  }

  public getStudentRecommendations(studentId: string, targetCredits = 15) {
    const raw = this.studentMap.get(studentId) || this.students[0];
    const grades = this.gradesByStudent[raw.student_id] || [];
    const passedCourses = new Set<string>();
    const failedCourses = new Set<string>();
    for (const g of grades) {
      if (g[2] >= 50 && g[3] !== "F") passedCourses.add(g[0]);
      else failedCourses.add(g[0]);
    }

    const deptProgramCourses = new Set(
      (this.programCoursesByDept.get(raw.department_id) || []).map((pc) => pc.course_id)
    );

    const recommendations: any[] = [];
    for (const c of this.courses) {
      if (passedCourses.has(c.course_id)) continue;
      const prereqMet = !c.prerequisite_course_id || passedCourses.has(c.prerequisite_course_id);
      if (!prereqMet) continue;

      const isFailedRetake = failedCourses.has(c.course_id) && !passedCourses.has(c.course_id);
      const inDeptProgram = deptProgramCourses.has(c.course_id) || c.department_id === raw.department_id;
      if (!inDeptProgram && c.year_level > 1 && c.course_type === "Major") continue;

      const unlocked = this.unlockedByCourse.get(c.course_id) || [];
      const prereqScore = 25;
      const yearDiff = Math.abs(c.year_level - raw.year_level);
      const curriculumScore = c.year_level <= raw.year_level ? 35 : yearDiff === 1 ? 22 : 8;
      const retakeScore = isFailedRetake ? 35 : 0;
      const requiredScore = c.is_required ? 25 : 12;
      const deptScore = inDeptProgram ? 20 : 8;
      const unlockScore = Math.min(15, unlocked.length * 5);

      const totalScore = Math.min(
        155,
        prereqScore + curriculumScore + retakeScore + requiredScore + deptScore + unlockScore
      );

      const rationale: string[] = [];
      if (isFailedRetake) rationale.push("Priority retake for failed course");
      if (c.is_required) rationale.push("Core degree requirement");
      if (unlocked.length > 0) rationale.push(`Unlocks ${unlocked.length} downstream course(s)`);
      if (rationale.length === 0) rationale.push("Matches department curriculum progression");

      const dept = this.deptMap.get(c.department_id);
      recommendations.push({
        course_id: c.course_id,
        course_name: c.course_name,
        department_name: dept?.department_name || c.department_id,
        year_level: c.year_level,
        credits: c.credits,
        prerequisite_course_id: c.prerequisite_course_id,
        match_percentage: Math.min(99, Math.round((totalScore / 155) * 100)),
        score: totalScore,
        is_core: Boolean(c.is_required),
        rationale,
        difficulty_rating: c.year_level >= 3 ? "Rigorous" : c.year_level === 2 ? "Moderate" : "Light",
        urgency: isFailedRetake || c.is_required ? "High" : totalScore >= 95 ? "Recommended" : "Medium",
      });
    }

    recommendations.sort((a, b) => b.score - a.score);
    return {
      student_id: raw.student_id,
      target_credits: targetCredits,
      recommendations: recommendations.slice(0, 25),
    };
  }

  public getStudentDegreeAudit(studentId: string) {
    const raw = this.studentMap.get(studentId) || this.students[0];
    const dept = this.deptMap.get(raw.department_id);
    const grades = this.gradesByStudent[raw.student_id] || [];
    const passedMap = new Map<string, RawGradeTuple>();
    for (const g of grades) {
      if (g[2] >= 50 && g[3] !== "F") passedMap.set(g[0], g);
    }

    const enrolledCourseIds = new Set<string>();
    let inProgressCredits = 0;
    for (const secId of this.studentSections.get(raw.student_id) || []) {
      const sec = this.sectionMap.get(secId);
      if (sec && !enrolledCourseIds.has(sec.course_id)) {
        enrolledCourseIds.add(sec.course_id);
        if (!passedMap.has(sec.course_id)) {
          inProgressCredits += this.courseMap.get(sec.course_id)?.credits || 3;
        }
      }
    }

    const deptCourses = this.courses.filter(
      (c) =>
        c.department_id === raw.department_id ||
        (this.programCoursesByDept.get(raw.department_id) || []).some((pc) => pc.course_id === c.course_id)
    );

    const year_breakdown: Record<
      string,
      { total_required_credits: number; earned_credits: number; completion_pct: number; is_completed: boolean }
    > = {};
    for (const yr of [1, 2, 3, 4]) {
      const yrCourses = deptCourses.filter((c) => c.year_level === yr);
      const reqCr = yrCourses.reduce((s, c) => s + c.credits, 0) || 30;
      const earnCr = yrCourses
        .filter((c) => passedMap.has(c.course_id))
        .reduce((s, c) => s + c.credits, 0);
      const pct = Math.min(100, Math.round((earnCr / Math.max(1, reqCr)) * 100));
      year_breakdown[`Year ${yr}`] = {
        total_required_credits: reqCr,
        earned_credits: earnCr,
        completion_pct: pct,
        is_completed: pct >= 95,
      };
    }

    let earnedCredits = 0;
    const passed_courses: any[] = [];
    for (const [cid, g] of passedMap.entries()) {
      earnedCredits += g[4];
      passed_courses.push({
        course_id: cid,
        course_name: this.courseMap.get(cid)?.course_name || cid,
        letter_grade: g[3],
        numeric_grade: g[2],
        credits: g[4],
      });
    }

    const totalRequired = 132;
    const remainingCredits = Math.max(0, totalRequired - earnedCredits);
    const completionPct = Math.min(100, Math.round((earnedCredits / totalRequired) * 100));
    const unmet_prerequisites = deptCourses
      .filter((c) => c.prerequisite_course_id && !passedMap.has(c.prerequisite_course_id) && !passedMap.has(c.course_id))
      .map((c) => `${c.course_id} requires ${c.prerequisite_course_id}`)
      .slice(0, 8);

    return {
      student_id: raw.student_id,
      student_name: raw.student_name,
      department_name: dept?.department_name || raw.department_id,
      year_level: raw.year_level,
      cgpa: raw.gpa,
      academic_standing: raw.academic_standing,
      total_required_credits: totalRequired,
      total_earned_credits: earnedCredits,
      in_progress_credits: inProgressCredits,
      remaining_credits: remainingCredits,
      completion_pct: completionPct,
      semesters_needed: Math.max(1, Math.ceil(remainingCredits / 15)),
      status: completionPct >= 85 ? "Senior Standing / Graduating" : raw.academic_standing,
      status_color: raw.gpa >= 3.6 ? "emerald" : raw.gpa >= 2.0 ? "blue" : "amber",
      year_breakdown,
      passed_courses,
      unmet_prerequisites,
    };
  }

  public getPrerequisiteTree(studentId: string) {
    const raw = this.studentMap.get(studentId) || this.students[0];
    const grades = this.gradesByStudent[raw.student_id] || [];
    const passedSet = new Set<string>();
    const gradeMap = new Map<string, RawGradeTuple>();
    for (const g of grades) {
      gradeMap.set(g[0], g);
      if (g[2] >= 50 && g[3] !== "F") passedSet.add(g[0]);
    }

    const enrolledSet = new Set<string>();
    for (const secId of this.studentSections.get(raw.student_id) || []) {
      const sec = this.sectionMap.get(secId);
      if (sec) enrolledSet.add(sec.course_id);
    }

    const relevantCourses = this.courses.filter(
      (c) =>
        c.department_id === raw.department_id ||
        (this.programCoursesByDept.get(raw.department_id) || []).some((pc) => pc.course_id === c.course_id)
    );

    const nodes = relevantCourses.map((c) => {
      const prereqPassed = !c.prerequisite_course_id || passedSet.has(c.prerequisite_course_id);
      let status: "completed" | "in_progress" | "unlocked" | "locked" = "unlocked";
      if (passedSet.has(c.course_id)) status = "completed";
      else if (enrolledSet.has(c.course_id)) status = "in_progress";
      else if (!prereqPassed) status = "locked";

      const g = gradeMap.get(c.course_id);
      return {
        course_id: c.course_id,
        course_name: c.course_name,
        year_level: c.year_level,
        credits: c.credits,
        department_id: c.department_id,
        prerequisite_course_id: c.prerequisite_course_id,
        status,
        grade: g ? g[3] : undefined,
        numeric_grade: g ? g[2] : undefined,
        syllabus: c.description || "",
      };
    });

    return { student_id: raw.student_id, nodes };
  }

  public getPersonalTimetable(studentId: string) {
    const customSectionIds = this.mutations.personal_timetables[studentId];
    const sectionIds = customSectionIds || Array.from(this.studentSections.get(studentId) || []);
    const sessions: any[] = [];
    for (const secId of sectionIds) {
      for (const s of this.sessionsBySection.get(secId) || []) {
        sessions.push(this.enrichSession(s));
      }
    }
    return { student_id: studentId, sessions };
  }

  public applyPersonalTimetable(studentId: string, courseIds: string[]) {
    const selectedSections: string[] = [];
    const usedSlots = new Set<number>();

    for (const cid of courseIds) {
      const matching = this.courseSections.filter((sec) => sec.course_id === cid);
      let chosen: RawCourseSection | undefined;
      for (const sec of matching) {
        const sess = this.sessionsBySection.get(sec.section_id) || [];
        const hasConflict = sess.some((s) => usedSlots.has(s.slot_id));
        if (!hasConflict) {
          chosen = sec;
          break;
        }
      }
      if (!chosen && matching.length > 0) chosen = matching[0];
      if (chosen) {
        selectedSections.push(chosen.section_id);
        for (const s of this.sessionsBySection.get(chosen.section_id) || []) {
          usedSlots.add(s.slot_id);
        }
      }
    }

    this.mutations.personal_timetables[studentId] = selectedSections;
    this.saveMutations();
    return this.getPersonalTimetable(studentId);
  }

  public getGroupTimetable(departmentId = "DSAI", yearLevel = 1, groupId = 1) {
    const sessions: any[] = [];
    for (const sess of this.timetableSessions) {
      const sec = this.sectionMap.get(sess.section_id);
      if (!sec) continue;
      const course = this.courseMap.get(sec.course_id);
      if (!course) continue;
      if (departmentId !== "ALL" && course.department_id !== departmentId && sec.dept_scope !== departmentId) {
        continue;
      }
      if (yearLevel && course.year_level !== yearLevel) continue;
      if (groupId && sec.group_number && sec.group_number !== groupId) continue;
      sessions.push(this.enrichSession(sess));
      if (sessions.length >= 60) break;
    }
    return { department_id: departmentId, year_level: yearLevel, group_id: groupId, sessions };
  }

  public simulateGPA(
    studentId: string,
    simulatedCourses: { course_id: string; credits: number; expected_grade?: string; target_grade?: string }[]
  ) {
    const raw = this.studentMap.get(studentId) || this.students[0];
    const grades = this.gradesByStudent[raw.student_id] || [];
    let currentCredits = 0;
    let currentPoints = 0;
    for (const g of grades) {
      currentCredits += g[4];
      currentPoints += g[5] * g[4];
    }

    let simCredits = 0;
    let simPoints = 0;
    for (const sc of simulatedCourses) {
      const gradeKey = sc.target_grade || sc.expected_grade || "B";
      const pts = LETTER_GRADE_POINTS[gradeKey] ?? 3.0;
      simCredits += sc.credits;
      simPoints += pts * sc.credits;
    }

    const totalCredits = currentCredits + simCredits;
    const projectedGpa =
      totalCredits > 0 ? Number(((currentPoints + simPoints) / totalCredits).toFixed(2)) : raw.gpa;
    const semesterGpa = simCredits > 0 ? Number((simPoints / simCredits).toFixed(2)) : 0;

    return {
      student_id: raw.student_id,
      current_gpa: raw.gpa,
      current_credits: currentCredits,
      simulated_term_credits: simCredits,
      simulated_term_gpa: semesterGpa,
      projected_cumulative_credits: totalCredits,
      projected_cumulative_gpa: projectedGpa,
      gpa_delta: Number((projectedGpa - raw.gpa).toFixed(2)),
      projected_standing:
        projectedGpa >= 3.6
          ? "Dean's List"
          : projectedGpa >= 2.0
          ? "Good Standing"
          : "Academic Warning",
      honors_status: projectedGpa >= 3.6 ? "Dean's Honor Eligibility" : "Standard Track",
    };
  }

  public searchKnowledgeBase(query: string) {
    const qTokens = tokenize(query);
    if (qTokens.length === 0) return null;
    let best: { item: RawQAItem; score: number } | null = null;

    for (const item of this.qaKnowledgeBase) {
      const docTokens = new Set(tokenize(`${item.prompt} ${item.tags} ${item.category}`));
      let hits = 0;
      for (const t of qTokens) {
        if (docTokens.has(t)) hits++;
      }
      const score = hits / Math.max(2, qTokens.length);
      if (!best || score > best.score) {
        best = { item, score };
      }
    }
    return best;
  }

  // =========================================================================
  // PHASE 3: INSTRUCTOR & COURSEWORK METHODS
  // =========================================================================

  public getInstructorsList(opts?: { role?: string; department_id?: string; search?: string }) {
    const q = (opts?.search || "").trim().toLowerCase();
    return this.instructors
      .filter((inst) => {
        if (opts?.role && opts.role !== "ALL" && inst.role !== opts.role) return false;
        if (opts?.department_id && opts.department_id !== "ALL" && inst.department_id !== opts.department_id) {
          return false;
        }
        if (
          q &&
          !inst.instructor_name.toLowerCase().includes(q) &&
          !inst.instructor_id.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .map((inst) => ({
        ...inst,
        assigned_sections_count: (this.instructorSections.get(inst.instructor_id) || []).length,
      }));
  }

  private assertInstructorOwnsSection(instructorId: string, sectionId: string): RawCourseSection {
    const sec = this.sectionMap.get(sectionId);
    if (!sec) throw new Error(`Section ${sectionId} not found`);
    if (sec.instructor_id !== instructorId && sec.ta_instructor_id !== instructorId) {
      throw new Error(`Instructor ${instructorId} does not own section ${sectionId}`);
    }
    return sec;
  }

  public getInstructorDashboard(instructorId: string) {
    const inst = this.instructorMap.get(instructorId) || this.instructors[0];
    if (!inst) throw new Error("No instructors in dataset");

    const rawSections = this.instructorSections.get(inst.instructor_id) || [];
    const uniqueStudentIds = new Set<string>();

    const sections = rawSections.map((sec) => {
      const course = this.courseMap.get(sec.course_id);
      const enrolledSet = this.sectionStudents.get(sec.section_id) || new Set<string>();
      for (const sid of enrolledSet) uniqueStudentIds.add(sid);

      const sessions = (this.sessionsBySection.get(sec.section_id) || []).map((s) =>
        this.enrichSession(s)
      );
      const meta = this.mutations.section_metadata[sec.section_id] || null;
      return {
        ...sec,
        course_name: course?.course_name || sec.course_id,
        department_id: course?.department_id || "",
        year_level: course?.year_level || 1,
        credits: course?.credits || 3,
        actual_enrolled: enrolledSet.size,
        assignment_role: sec.instructor_id === inst.instructor_id ? "Lead Professor" : "Teaching Assistant",
        sessions,
        metadata: meta,
      };
    });

    const timetable_sessions = sections.flatMap((s) => s.sessions);
    const instructorAssignments = this.getInstructorAssignments(inst.instructor_id);

    return {
      instructor: inst,
      sections,
      timetable_sessions,
      stats: {
        total_sections: sections.length,
        total_students: uniqueStudentIds.size,
        total_weekly_sessions: timetable_sessions.length,
        total_assignments: instructorAssignments.length,
      },
    };
  }

  public updateSectionMetadata(
    instructorId: string,
    sectionId: string,
    payload: { notes?: string; syllabus_url?: string; office_hours?: string }
  ) {
    this.assertInstructorOwnsSection(instructorId, sectionId);
    const prev = this.mutations.section_metadata[sectionId];
    const updated: SectionMetadataRecord = {
      section_id: sectionId,
      notes: payload.notes ?? prev?.notes ?? "",
      syllabus_url: payload.syllabus_url ?? prev?.syllabus_url ?? "",
      office_hours: payload.office_hours ?? prev?.office_hours ?? "",
      updated_at: new Date().toISOString(),
      updated_by: instructorId,
    };
    this.mutations.section_metadata[sectionId] = updated;
    this.saveMutations();
    return updated;
  }

  public getInstructorRoster(instructorId: string, sectionId?: string) {
    const ownedSections = this.instructorSections.get(instructorId) || [];
    const targetSections = sectionId
      ? ownedSections.filter((s) => s.section_id === sectionId)
      : ownedSections;

    const rows: any[] = [];
    const seen = new Set<string>();
    for (const sec of targetSections) {
      const course = this.courseMap.get(sec.course_id);
      const stuSet = this.sectionStudents.get(sec.section_id) || new Set<string>();
      for (const sid of stuSet) {
        const key = `${sid}:${sec.section_id}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const st = this.studentMap.get(sid);
        if (!st) continue;
        const act = this.activityByStudent[sid];
        rows.push({
          student_id: st.student_id,
          student_name: st.student_name,
          email: st.email,
          department_id: st.department_id,
          year_level: st.year_level,
          gpa: st.gpa,
          academic_standing: st.academic_standing,
          section_id: sec.section_id,
          section_number: sec.section_number,
          course_id: sec.course_id,
          course_name: course?.course_name || sec.course_id,
          attendance_pct: act?.attendance_pct ?? 85,
          assignment_completion_pct: act?.assignment_completion_pct ?? 85,
          late_submissions: act?.late_submissions ?? 0,
        });
      }
    }
    return { instructor_id: instructorId, students: rows };
  }

  public getInstructorStudentProfile(instructorId: string, studentId: string) {
    const ownedSections = this.instructorSections.get(instructorId) || [];
    const sharedSections = ownedSections.filter((sec) =>
      this.sectionStudents.get(sec.section_id)?.has(studentId)
    );
    if (sharedSections.length === 0) {
      throw new Error(`Student ${studentId} is not enrolled in any section taught by ${instructorId}`);
    }
    const detail = this.getStudentDetail(studentId);
    const sharedCourseIds = new Set(sharedSections.map((s) => s.course_id));
    const instructorAssignments = this.getInstructorAssignments(instructorId);
    const studentSubs = this.mutations.assignment_submissions.filter(
      (sub) => sub.student_id === studentId
    );
    const assignmentProgress = instructorAssignments.map((a) => {
      const sub = studentSubs.find((s) => s.assignment_id === a.assignment_id);
      return {
        assignment_id: a.assignment_id,
        title: a.title,
        course_id: a.course_id,
        due_at: a.due_at,
        max_score: a.max_score,
        status: sub ? sub.status : "not_submitted",
        score: sub?.score ?? null,
        feedback: sub?.feedback ?? "",
        is_late: sub?.is_late ?? false,
      };
    });

    return {
      student: detail.student,
      activity: detail.activity,
      shared_sections: sharedSections.map((sec) => ({
        section_id: sec.section_id,
        course_id: sec.course_id,
        course_name: this.courseMap.get(sec.course_id)?.course_name || sec.course_id,
        section_number: sec.section_number,
      })),
      grades_in_instructor_courses: detail.grades.filter((g) => sharedCourseIds.has(g.course_id)),
      assignment_progress: assignmentProgress,
    };
  }

  public getInstructorAssignments(instructorId: string) {
    const ownedSectionIds = new Set(
      (this.instructorSections.get(instructorId) || []).map((s) => s.section_id)
    );

    const matching = this.mutations.assignments.filter((a) => {
      if (a.instructor_id === instructorId) return true;
      const linked = this.mutations.assignment_sections
        .filter((l) => l.assignment_id === a.assignment_id)
        .map((l) => l.section_id);
      return linked.some((sid) => ownedSectionIds.has(sid));
    });

    return matching.map((a) => {
      const sectionIds = this.mutations.assignment_sections
        .filter((l) => l.assignment_id === a.assignment_id)
        .map((l) => l.section_id);
      const targetStudents = new Set<string>();
      for (const sid of sectionIds) {
        for (const stId of this.sectionStudents.get(sid) || []) {
          targetStudents.add(stId);
        }
      }
      const subs = this.mutations.assignment_submissions.filter(
        (s) => s.assignment_id === a.assignment_id
      );
      const gradedCount = subs.filter((s) => s.status === "graded").length;
      const lateCount = subs.filter((s) => s.is_late).length;
      const course = this.courseMap.get(a.course_id);

      return {
        ...a,
        course_name: course?.course_name || a.course_id,
        section_ids: sectionIds,
        total_students: targetStudents.size,
        submitted_count: subs.length,
        graded_count: gradedCount,
        late_count: lateCount,
      };
    });
  }

  public createAssignment(
    instructorId: string,
    payload: {
      course_id: string;
      section_ids: string[];
      title: string;
      description?: string;
      assignment_type?: "homework" | "quiz" | "project" | "lab" | "midterm";
      due_at: string;
      max_score?: number;
      allow_late?: boolean;
    }
  ) {
    for (const sid of payload.section_ids) {
      this.assertInstructorOwnsSection(instructorId, sid);
    }
    const now = new Date().toISOString();
    const id = `ASG-${Date.now().toString(36).toUpperCase()}`;
    const record: AssignmentRecord = {
      assignment_id: id,
      course_id: payload.course_id,
      instructor_id: instructorId,
      title: payload.title,
      description: payload.description || "",
      assignment_type: payload.assignment_type || "homework",
      due_at: payload.due_at,
      max_score: Number(payload.max_score || 100),
      allow_late: payload.allow_late ?? true,
      status: "published",
      created_at: now,
      updated_at: now,
    };
    this.mutations.assignments.unshift(record);
    for (const sid of payload.section_ids) {
      this.mutations.assignment_sections.push({ assignment_id: id, section_id: sid });
    }
    this.saveMutations();
    return record;
  }

  public updateAssignment(
    instructorId: string,
    assignmentId: string,
    payload: Partial<AssignmentRecord> & { section_ids?: string[] }
  ) {
    const idx = this.mutations.assignments.findIndex((a) => a.assignment_id === assignmentId);
    if (idx === -1) throw new Error("Assignment not found");
    const existing = this.mutations.assignments[idx];
    if (existing.instructor_id !== instructorId) {
      const owned = new Set((this.instructorSections.get(instructorId) || []).map((s) => s.section_id));
      const linked = this.mutations.assignment_sections
        .filter((l) => l.assignment_id === assignmentId)
        .map((l) => l.section_id);
      if (!linked.some((sid) => owned.has(sid))) {
        throw new Error("Unauthorized to edit this assignment");
      }
    }

    const updated: AssignmentRecord = {
      ...existing,
      title: payload.title ?? existing.title,
      description: payload.description ?? existing.description,
      assignment_type: payload.assignment_type ?? existing.assignment_type,
      due_at: payload.due_at ?? existing.due_at,
      max_score: payload.max_score !== undefined ? Number(payload.max_score) : existing.max_score,
      allow_late: payload.allow_late ?? existing.allow_late,
      status: payload.status ?? existing.status,
      updated_at: new Date().toISOString(),
    };
    this.mutations.assignments[idx] = updated;

    if (payload.section_ids) {
      this.mutations.assignment_sections = this.mutations.assignment_sections.filter(
        (l) => l.assignment_id !== assignmentId
      );
      for (const sid of payload.section_ids) {
        this.assertInstructorOwnsSection(instructorId, sid);
        this.mutations.assignment_sections.push({ assignment_id: assignmentId, section_id: sid });
      }
    }

    this.saveMutations();
    return updated;
  }

  public deleteAssignment(instructorId: string, assignmentId: string) {
    const existing = this.mutations.assignments.find((a) => a.assignment_id === assignmentId);
    if (!existing) throw new Error("Assignment not found");
    this.mutations.assignments = this.mutations.assignments.filter(
      (a) => a.assignment_id !== assignmentId
    );
    this.mutations.assignment_sections = this.mutations.assignment_sections.filter(
      (l) => l.assignment_id !== assignmentId
    );
    this.mutations.assignment_submissions = this.mutations.assignment_submissions.filter(
      (s) => s.assignment_id !== assignmentId
    );
    this.saveMutations();
    return { deleted: true, assignment_id: assignmentId };
  }

  public getAssignmentSubmissions(instructorId: string, assignmentId: string) {
    const asg = this.mutations.assignments.find((a) => a.assignment_id === assignmentId);
    if (!asg) throw new Error("Assignment not found");

    const sectionIds = this.mutations.assignment_sections
      .filter((l) => l.assignment_id === assignmentId)
      .map((l) => l.section_id);
    const subMap = new Map<string, SubmissionRecord>();
    for (const s of this.mutations.assignment_submissions) {
      if (s.assignment_id === assignmentId) subMap.set(s.student_id, s);
    }

    const rosterRows: any[] = [];
    const seen = new Set<string>();
    for (const sid of sectionIds) {
      const sec = this.sectionMap.get(sid);
      for (const studentId of this.sectionStudents.get(sid) || []) {
        if (seen.has(studentId)) continue;
        seen.add(studentId);
        const st = this.studentMap.get(studentId);
        if (!st) continue;
        const sub = subMap.get(studentId);
        rosterRows.push({
          student_id: st.student_id,
          student_name: st.student_name,
          email: st.email,
          section_id: sid,
          section_number: sec?.section_number || sid,
          status: sub ? sub.status : "not_submitted",
          submission_id: sub?.submission_id || null,
          submission_text: sub?.submission_text || "",
          submission_url: sub?.submission_url || "",
          submitted_at: sub?.submitted_at || null,
          is_late: sub?.is_late || false,
          score: sub?.score ?? null,
          feedback: sub?.feedback || "",
          graded_at: sub?.graded_at || null,
        });
      }
    }

    return {
      assignment: asg,
      submissions: rosterRows,
    };
  }

  public gradeSubmission(
    instructorId: string,
    assignmentId: string,
    studentId: string,
    payload: { score: number; feedback?: string }
  ) {
    const asg = this.mutations.assignments.find((a) => a.assignment_id === assignmentId);
    if (!asg) throw new Error("Assignment not found");
    const score = Number(payload.score);
    if (Number.isNaN(score) || score < 0 || score > asg.max_score) {
      throw new Error(`Score must be between 0 and ${asg.max_score}`);
    }

    const idx = this.mutations.assignment_submissions.findIndex(
      (s) => s.assignment_id === assignmentId && s.student_id === studentId
    );
    const now = new Date().toISOString();

    if (idx >= 0) {
      const prev = this.mutations.assignment_submissions[idx];
      const updated: SubmissionRecord = {
        ...prev,
        score,
        feedback: payload.feedback ?? prev.feedback,
        graded_at: now,
        graded_by: instructorId,
        status: "graded",
      };
      this.mutations.assignment_submissions[idx] = updated;
      this.saveMutations();
      return updated;
    } else {
      const sectionIds = this.mutations.assignment_sections
        .filter((l) => l.assignment_id === assignmentId)
        .map((l) => l.section_id);
      const secId =
        sectionIds.find((sid) => this.sectionStudents.get(sid)?.has(studentId)) || sectionIds[0] || "";
      const created: SubmissionRecord = {
        submission_id: `SUB-${Date.now().toString(36).toUpperCase()}`,
        assignment_id: assignmentId,
        student_id: studentId,
        section_id: secId,
        submission_text: "(Graded directly by instructor)",
        submission_url: "",
        submitted_at: now,
        is_late: false,
        score,
        feedback: payload.feedback || "",
        graded_at: now,
        graded_by: instructorId,
        status: "graded",
      };
      this.mutations.assignment_submissions.push(created);
      this.saveMutations();
      return created;
    }
  }

  public getStudentAssignments(studentId: string) {
    const enrolledSections = this.studentSections.get(studentId) || new Set<string>();
    const result: any[] = [];

    for (const asg of this.mutations.assignments) {
      if (asg.status === "draft") continue;
      const linkedSections = this.mutations.assignment_sections
        .filter((l) => l.assignment_id === asg.assignment_id)
        .map((l) => l.section_id);
      const matchedSectionId = linkedSections.find((sid) => enrolledSections.has(sid));
      if (!matchedSectionId) continue;

      const sec = this.sectionMap.get(matchedSectionId);
      const course = this.courseMap.get(asg.course_id);
      const inst = this.instructorMap.get(asg.instructor_id);
      const sub = this.mutations.assignment_submissions.find(
        (s) => s.assignment_id === asg.assignment_id && s.student_id === studentId
      );

      result.push({
        ...asg,
        course_name: course?.course_name || asg.course_id,
        section_id: matchedSectionId,
        section_number: sec?.section_number || matchedSectionId,
        instructor_name: inst?.instructor_name || asg.instructor_id,
        submission_status: sub ? sub.status : "pending",
        submission_text: sub?.submission_text || "",
        submission_url: sub?.submission_url || "",
        submitted_at: sub?.submitted_at || null,
        is_late: sub?.is_late ?? new Date() > new Date(asg.due_at),
        score: sub?.score ?? null,
        feedback: sub?.feedback || "",
      });
    }

    result.sort((a, b) => new Date(a.due_at).getTime() - new Date(b.due_at).getTime());
    return { student_id: studentId, assignments: result };
  }

  public submitStudentAssignment(
    studentId: string,
    assignmentId: string,
    payload: { submission_text?: string; submission_url?: string }
  ) {
    const asg = this.mutations.assignments.find((a) => a.assignment_id === assignmentId);
    if (!asg) throw new Error("Assignment not found");

    const enrolledSections = this.studentSections.get(studentId) || new Set<string>();
    const linkedSections = this.mutations.assignment_sections
      .filter((l) => l.assignment_id === assignmentId)
      .map((l) => l.section_id);
    const matchedSectionId = linkedSections.find((sid) => enrolledSections.has(sid));
    if (!matchedSectionId) {
      throw new Error("Student is not enrolled in a section for this assignment");
    }

    const now = new Date();
    const isLate = now.getTime() > new Date(asg.due_at).getTime();
    if (isLate && !asg.allow_late) {
      throw new Error("Deadline passed and late submissions are disabled for this assignment");
    }

    const idx = this.mutations.assignment_submissions.findIndex(
      (s) => s.assignment_id === assignmentId && s.student_id === studentId
    );
    const record: SubmissionRecord = {
      submission_id:
        idx >= 0
          ? this.mutations.assignment_submissions[idx].submission_id
          : `SUB-${Date.now().toString(36).toUpperCase()}`,
      assignment_id: assignmentId,
      student_id: studentId,
      section_id: matchedSectionId,
      submission_text: payload.submission_text || "",
      submission_url: payload.submission_url || "",
      submitted_at: now.toISOString(),
      is_late: isLate,
      score: idx >= 0 ? this.mutations.assignment_submissions[idx].score : null,
      feedback: idx >= 0 ? this.mutations.assignment_submissions[idx].feedback : "",
      graded_at: idx >= 0 ? this.mutations.assignment_submissions[idx].graded_at : null,
      graded_by: idx >= 0 ? this.mutations.assignment_submissions[idx].graded_by : null,
      status: isLate ? "late" : "submitted",
    };

    if (idx >= 0) this.mutations.assignment_submissions[idx] = record;
    else this.mutations.assignment_submissions.push(record);

    this.saveMutations();
    return record;
  }

  public getAdminOverview() {
    const standings: Record<string, number> = {};
    const deptCounts: Record<string, number> = {};
    for (const s of this.students) {
      standings[s.academic_standing] = (standings[s.academic_standing] || 0) + 1;
      deptCounts[s.department_id] = (deptCounts[s.department_id] || 0) + 1;
    }

    const professors = this.instructors.filter((i) => i.role === "Professor").length;
    const tas = this.instructors.filter((i) => i.role === "TA").length;

    return {
      stats: this.getSystemStats(),
      standings,
      department_enrollment: deptCounts,
      instructor_breakdown: { professors, tas },
      published_timetables: this.publishedTimetables,
      assignments_count: this.mutations.assignments.length,
      submissions_count: this.mutations.assignment_submissions.length,
    };
  }
}

export const phase3Store = new Phase3Store();
