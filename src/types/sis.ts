export type AcademicStanding =
  | "Dean's List"
  | "Good Standing"
  | "Academic Warning"
  | "Academic Probation";

export type MBTIType =
  | "INTJ" | "INTP" | "ENTJ" | "ENTP"
  | "INFJ" | "INFP" | "ENFJ" | "ENFP"
  | "ISTJ" | "ISFJ" | "ESTJ" | "ESFJ"
  | "ISTP" | "ISFP" | "ESTP" | "ESFP";

export type LearningStyle =
  | "Visual"
  | "Kinesthetic"
  | "Auditory"
  | "Reading/Writing";

export interface Department {
  department_id: string;
  department_name: string;
  code_prefix: string;
  dean: string;
  total_enrolled: number;
  description: string;
}

export interface Course {
  course_id: string;
  course_name: string;
  department_id: string;
  department_name: string;
  year_level: number;
  credits: number;
  prerequisite_course_id: string | null;
  prerequisite_name?: string | null;
  syllabus_description: string;
  is_core: boolean;
  category: "Major Core" | "College Requirement" | "Elective" | "Capstone";
}

export interface GradeRecord {
  grade_id: string;
  student_id: string;
  course_id: string;
  course_name: string;
  semester: string;
  credits: number;
  quiz_score: number;
  assignment_score: number;
  midterm_score: number;
  final_exam_score: number;
  numeric_grade: number;
  letter_grade: string;
  grade_points: number;
}

export interface StudentActivity {
  activity_id: string;
  student_id: string;
  course_id: string;
  attendance_pct: number;
  study_hours_per_week: number;
  late_submissions: number;
  lms_login_frequency_per_week: number;
  preferred_study_period: "Morning" | "Afternoon" | "Evening" | "Night";
}

export interface SemesterSummary {
  summary_id: string;
  student_id: string;
  semester: string;
  semester_gpa: number;
  credits_attempted: number;
  credits_passed: number;
  failed_courses: number;
}

export interface Student {
  student_id: string;
  student_name: string;
  email: string;
  department_id: string;
  department_name: string;
  year_level: number;
  gpa: number;
  academic_standing: AcademicStanding;
  mbti: MBTIType;
  learning_style: LearningStyle;
  advising_notes: string;
  completed_credits: number;
  avatar_url?: string;
  phone?: string;
  advisor_name?: string;
}

export interface CourseRecommendation {
  course_id: string;
  course_name: string;
  department_name: string;
  year_level: number;
  credits: number;
  prerequisite_course_id: string | null;
  match_percentage: number;
  score: number;
  is_core: boolean;
  rationale: string[];
  difficulty_rating: "Light" | "Moderate" | "Rigorous";
  urgency: "High" | "Medium" | "Recommended";
}

export interface DegreeAudit {
  student_id: string;
  student_name: string;
  department_name: string;
  year_level: number;
  cgpa: number;
  academic_standing: AcademicStanding;
  total_required_credits: number;
  total_earned_credits: number;
  in_progress_credits: number;
  remaining_credits: number;
  completion_pct: number;
  semesters_needed: number;
  status: string;
  status_color: "emerald" | "blue" | "amber" | "rose" | "indigo";
  year_breakdown: Record<
    string,
    {
      total_required_credits: number;
      earned_credits: number;
      completion_pct: number;
      is_completed: boolean;
    }
  >;
  passed_courses: {
    course_id: string;
    course_name: string;
    letter_grade: string;
    numeric_grade: number;
    credits: number;
  }[];
  unmet_prerequisites: string[];
}

export type PrerequisiteNodeStatus = "completed" | "in_progress" | "unlocked" | "locked";

export interface PrerequisiteNode {
  course_id: string;
  course_name: string;
  year_level: number;
  credits: number;
  department_id: string;
  prerequisite_course_id: string | null;
  status: PrerequisiteNodeStatus;
  grade?: string;
  numeric_grade?: number;
  syllabus: string;
}

export interface TimetableSession {
  session_id: string;
  session_type: "Lecture" | "Lab" | "Tutorial";
  course_id: string;
  course_name: string;
  credits: number;
  year_level: number;
  department_id: string;
  department_name: string;
  section_number: number;
  room_number: string;
  building: string;
  day_of_week: "Sunday" | "Monday" | "Tuesday" | "Wednesday" | "Thursday";
  period: 1 | 2 | 3 | 4;
  start_time: string;
  end_time: string;
  instructor_name: string;
  is_enrolled?: boolean;
}

export interface AcademicAnalyticsData {
  student: Student;
  summaries: SemesterSummary[];
  distribution: Record<string, number>;
  metrics: {
    total_credits_attempted: number;
    total_credits_passed: number;
    overall_avg_numeric: number;
    avg_attendance: number;
    avg_study_hrs: number;
    total_late_submissions: number;
    avg_lms_logins: number;
    preferred_study_period: string;
  };
  early_warning: {
    risk_score: number; // 0 to 100
    risk_level: "Low Risk" | "Moderate Risk" | "High Risk" | "Critical Risk";
    risk_flags: string[];
    action_plan: string[];
    is_at_risk: boolean;
  };
  top_courses: {
    course_id: string;
    course_name: string;
    letter_grade: string;
    numeric_grade: number;
  }[];
}

export interface QAKnowledgeItem {
  qa_id: string;
  category: "Regulations" | "Algorithms" | "Database" | "AI & ML" | "Networks" | "Security" | "Graduation";
  prompt: string;
  answer: string;
  tags: string[];
}

export interface ChatMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
  timestamp: string;
  source?: "Verified Knowledge Base" | "Gemini 2.5 Flash" | "SIS Academic Engine";
  confidence?: number;
  category?: string;
  tags?: string[];
  mbti_tailored?: string;
}

export interface GPASimulationCourse {
  id: string;
  course_id: string;
  course_name: string;
  credits: number;
  target_grade: string; // "A+", "A", "B+", etc.
}

export interface GPASimulationResult {
  current_credits: number;
  current_gpa: number;
  simulated_term_credits: number;
  simulated_term_gpa: number;
  projected_cumulative_credits: number;
  projected_cumulative_gpa: number;
  gpa_delta: number;
  projected_standing: AcademicStanding;
  honors_status: string;
}

// ============================================================================
// PHASE 3: INSTRUCTOR, ASSIGNMENTS, GRADING & ADMIN TYPES
// ============================================================================

export type UserRole = "student" | "instructor" | "admin";

export interface Instructor {
  instructor_id: string;
  instructor_name: string;
  department_id: string;
  email: string;
  office_location: string;
  role: "Professor" | "TA" | string;
  max_weekly_slots: number;
  assigned_sections_count?: number;
}

export interface SectionMetadata {
  section_id: string;
  notes: string;
  syllabus_url: string;
  office_hours: string;
  updated_at: string;
  updated_by: string;
}

export interface InstructorSection {
  section_id: string;
  course_id: string;
  course_name: string;
  department_id: string;
  year_level: number;
  credits: number;
  section_number: string;
  instructor_id: string;
  ta_instructor_id: string | null;
  max_capacity: number;
  enrolled_count: number;
  actual_enrolled: number;
  group_number: number | null;
  lab_subgroup: string | null;
  assignment_role: "Lead Professor" | "Teaching Assistant";
  sessions: TimetableSession[];
  metadata: SectionMetadata | null;
}

export interface InstructorDashboardData {
  instructor: Instructor;
  sections: InstructorSection[];
  timetable_sessions: TimetableSession[];
  stats: {
    total_sections: number;
    total_students: number;
    total_weekly_sessions: number;
    total_assignments: number;
  };
}

export interface InstructorRosterStudent {
  student_id: string;
  student_name: string;
  email: string;
  department_id: string;
  year_level: number;
  gpa: number;
  academic_standing: string;
  section_id: string;
  section_number: string;
  course_id: string;
  course_name: string;
  attendance_pct: number;
  assignment_completion_pct: number;
  late_submissions: number;
}

export interface StudentAssignment {
  assignment_id: string;
  course_id: string;
  course_name: string;
  section_id: string;
  section_number: string;
  instructor_id: string;
  instructor_name: string;
  title: string;
  description: string;
  assignment_type: "homework" | "quiz" | "project" | "lab" | "midterm";
  due_at: string;
  max_score: number;
  allow_late: boolean;
  status: "published" | "draft" | "closed";
  submission_status: "pending" | "submitted" | "late" | "graded";
  submission_text: string;
  submission_url: string;
  submitted_at: string | null;
  is_late: boolean;
  score: number | null;
  feedback: string;
}

export interface InstructorAssignment {
  assignment_id: string;
  course_id: string;
  course_name: string;
  instructor_id: string;
  title: string;
  description: string;
  assignment_type: "homework" | "quiz" | "project" | "lab" | "midterm";
  due_at: string;
  max_score: number;
  allow_late: boolean;
  status: "published" | "draft" | "closed";
  section_ids: string[];
  total_students: number;
  submitted_count: number;
  graded_count: number;
  late_count: number;
  created_at: string;
  updated_at: string;
}

export interface AssignmentSubmissionRow {
  student_id: string;
  student_name: string;
  email: string;
  section_id: string;
  section_number: string;
  status: "not_submitted" | "submitted" | "late" | "graded";
  submission_id: string | null;
  submission_text: string;
  submission_url: string;
  submitted_at: string | null;
  is_late: boolean;
  score: number | null;
  feedback: string;
  graded_at: string | null;
}

export interface AdminOverviewData {
  stats: {
    total_students: number;
    total_courses: number;
    total_instructors: number;
    total_sections: number;
    total_sessions: number;
    total_registrations: number;
    total_grades_logged: number;
    knowledge_base_qa_count: number;
    active_assignments: number;
    departments: Department[];
  };
  standings: Record<string, number>;
  department_enrollment: Record<string, number>;
  instructor_breakdown: { professors: number; tas: number };
  published_timetables: Array<{
    timetable_id: string;
    academic_year: string;
    semester: string;
    status: string;
    solver_status: string;
    objective_score: number | null;
    wall_time_ms: number | null;
    constraint_audit_passed: number;
  }>;
  assignments_count: number;
  submissions_count: number;
}
