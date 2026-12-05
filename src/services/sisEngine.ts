import {
  Student,
  Course,
  CourseRecommendation,
  DegreeAudit,
  PrerequisiteNode,
  AcademicAnalyticsData,
  GPASimulationCourse,
  GPASimulationResult,
  TimetableSession,
  ChatMessage,
  AcademicStanding,
  GradeRecord,
} from "../types/sis";
import {
  STUDENTS,
  COURSES,
  STUDENT_GRADES_DATABASE,
  STUDENT_ACTIVITY_DATABASE,
  SEMESTER_SUMMARIES_DATABASE,
  MASTER_TIMETABLE_SESSIONS,
  KNOWLEDGE_BASE_ITEMS,
} from "../data/sisMockData";

export const GRADE_POINTS_MAP: Record<string, number> = {
  "A+": 4.0,
  A: 3.7,
  "A-": 3.4,
  "B+": 3.0,
  B: 2.7,
  "B-": 2.4,
  "C+": 2.0,
  C: 1.7,
  "C-": 1.4,
  D: 1.0,
  F: 0.0,
};

// 1. Get student profile
export function getStudentById(studentId: string): Student {
  const found = STUDENTS.find((s) => s.student_id === studentId);
  if (found) return found;
  return STUDENTS[0];
}

// 2. Multi-Attribute Course Recommendation Algorithm
// Score(c, s) = S_dept + S_year + S_prereq + S_load + S_hist + S_retake
export function calculateCourseRecommendations(
  studentId: string,
  topN: number = 6
): CourseRecommendation[] {
  const student = getStudentById(studentId);
  const grades = STUDENT_GRADES_DATABASE[studentId] || [];

  const passedCourses = new Set(
    grades.filter((g) => g.numeric_grade >= 60).map((g) => g.course_id)
  );
  const failedCourses = new Set(
    grades.filter((g) => g.numeric_grade < 60).map((g) => g.course_id)
  );

  // Department average numeric grade
  const deptGrades = grades
    .filter((g) => g.course_id.startsWith(student.department_id))
    .map((g) => g.numeric_grade);
  const deptAvg = deptGrades.length
    ? deptGrades.reduce((a, b) => a + b, 0) / deptGrades.length
    : 75;

  const results: CourseRecommendation[] = [];

  for (const course of COURSES) {
    const cid = course.course_id;
    const isDeptMatch = course.department_id === student.department_id;
    const prereq = course.prerequisite_course_id;

    // Disqualification: already passed with passing grade
    if (passedCourses.has(cid)) continue;

    // Disqualification: prerequisite unmet
    if (prereq && !passedCourses.has(prereq)) continue;

    // Disqualification: higher year level unless honors student
    const maxAllowedYear = student.year_level + (student.gpa >= 3.6 ? 1 : 0);
    if (course.year_level > maxAllowedYear) continue;

    let score = 0;
    const rationale: string[] = [];

    // S_dept
    if (isDeptMatch) {
      score += 50;
      rationale.push("Major Core Department Requirement (+50)");
    } else {
      score += 20;
      rationale.push("Approved Cross-Departmental Elective (+20)");
    }

    // S_year
    if (course.year_level === student.year_level) {
      score += 25;
      rationale.push(`Curriculum benchmark for Year ${student.year_level} (+25)`);
    } else if (course.year_level < student.year_level) {
      score += 15;
      rationale.push(`Foundation catch-up milestone (+15)`);
    } else if (student.gpa >= 3.6) {
      score += 10;
      rationale.push(`Honors acceleration course (+10)`);
    }

    // S_prereq
    if (prereq && passedCourses.has(prereq)) {
      score += 15;
      rationale.push(`Satisfied prerequisite: ${prereq} (+15)`);
    } else if (!prereq) {
      score += 10;
      rationale.push(`Direct entry module with zero prerequisite bottleneck (+10)`);
    }

    // S_load
    if (course.credits === 3) {
      score += 10;
      rationale.push("Standard 3-credit load balance (+10)");
    } else if (course.credits >= 4 && student.gpa < 2.0) {
      score -= 10;
      rationale.push("Heavy workload penalty for academic warning (-10)");
    }

    // S_hist
    if (deptAvg >= 78) {
      score += 10;
      rationale.push(`High departmental aptitude (Avg: ${deptAvg.toFixed(1)}%) (+10)`);
    }

    // S_retake
    if (failedCourses.has(cid)) {
      score += 45;
      rationale.push("Remedial Grade Recovery Priority (+45)");
    }

    // Calculate match percentage: min(99, max(50, floor(score / 125 * 100)))
    const matchPercentage = Math.min(99, Math.max(50, Math.floor((score / 125) * 100)));

    let difficulty: "Light" | "Moderate" | "Rigorous" = "Moderate";
    if (course.credits <= 2) difficulty = "Light";
    else if (course.year_level >= 3 || course.category === "Capstone") difficulty = "Rigorous";

    let urgency: "High" | "Medium" | "Recommended" = "Recommended";
    if (failedCourses.has(cid) || (isDeptMatch && course.year_level <= student.year_level)) {
      urgency = "High";
    } else if (isDeptMatch) {
      urgency = "Medium";
    }

    results.push({
      course_id: course.course_id,
      course_name: course.course_name,
      department_name: course.department_name,
      year_level: course.year_level,
      credits: course.credits,
      prerequisite_course_id: course.prerequisite_course_id,
      match_percentage: matchPercentage,
      score,
      is_core: course.is_core,
      rationale,
      difficulty_rating: difficulty,
      urgency,
    });
  }

  // Sort descending by score
  results.sort((a, b) => b.score - a.score);
  return results.slice(0, topN);
}

// 3. Degree Audit & Graduation Readiness
export function performDegreeAudit(studentId: string): DegreeAudit {
  const student = getStudentById(studentId);
  const grades = STUDENT_GRADES_DATABASE[studentId] || [];

  const passed = grades.filter((g) => g.numeric_grade >= 60);
  const passedCourseIds = new Set(passed.map((g) => g.course_id));
  const totalEarnedCredits = passed.reduce((sum, g) => sum + g.credits, 0);

  const totalRequired = 120;
  const remainingCredits = Math.max(0, totalRequired - totalEarnedCredits);
  const inProgressCredits = 15;
  const completionPct = Math.min(100, Math.round((totalEarnedCredits / totalRequired) * 100));

  const semestersNeeded = Math.max(0, Math.ceil(remainingCredits / 15));

  // Year breakdowns
  const deptCourses = COURSES.filter((c) => c.department_id === student.department_id);
  const yearBreakdown: DegreeAudit["year_breakdown"] = {};

  for (let yr = 1; yr <= 4; yr++) {
    const yrCourses = deptCourses.filter((c) => c.year_level === yr);
    const yrReq = yrCourses.reduce((sum, c) => sum + c.credits, 0) || 30;
    const yrPassed = passed.filter((g) => {
      const match = COURSES.find((c) => c.course_id === g.course_id);
      return match && match.year_level === yr;
    });
    const yrEarned = yrPassed.reduce((sum, g) => sum + g.credits, 0);

    yearBreakdown[`Year ${yr}`] = {
      total_required_credits: yrReq,
      earned_credits: yrEarned,
      completion_pct: Math.min(100, Math.round((yrEarned / yrReq) * 100)),
      is_completed: yrEarned >= yrReq,
    };
  }

  let status = "On Track for Graduation";
  let status_color: DegreeAudit["status_color"] = "emerald";

  if (student.academic_standing === "Academic Probation") {
    status = "Critical Advising Intervention Required (Probation)";
    status_color = "rose";
  } else if (student.academic_standing === "Academic Warning") {
    status = "Academic Warning (Restricted Credit Load)";
    status_color = "amber";
  } else if (student.year_level === 4 && remainingCredits <= 30) {
    status = "Senior Capstone & Final Clearance Track";
    status_color = "emerald";
  } else if (student.year_level === 1) {
    status = "Freshman Foundations & Orientation Phase";
    status_color = "indigo";
  }

  // Unmet prerequisites for courses in upcoming year
  const unmetPrereqs: string[] = [];
  const nextLevelCourses = COURSES.filter(
    (c) => c.department_id === student.department_id && c.year_level <= student.year_level + 1
  );
  for (const c of nextLevelCourses) {
    if (c.prerequisite_course_id && !passedCourseIds.has(c.prerequisite_course_id)) {
      if (!unmetPrereqs.includes(c.prerequisite_course_id)) {
        unmetPrereqs.push(c.prerequisite_course_id);
      }
    }
  }

  return {
    student_id: student.student_id,
    student_name: student.student_name,
    department_name: student.department_name,
    year_level: student.year_level,
    cgpa: student.gpa,
    academic_standing: student.academic_standing,
    total_required_credits: totalRequired,
    total_earned_credits: totalEarnedCredits,
    in_progress_credits: inProgressCredits,
    remaining_credits: remainingCredits,
    completion_pct: completionPct,
    semesters_needed: semestersNeeded,
    status,
    status_color,
    year_breakdown: yearBreakdown,
    passed_courses: passed.map((g) => ({
      course_id: g.course_id,
      course_name: g.course_name,
      letter_grade: g.letter_grade,
      numeric_grade: g.numeric_grade,
      credits: g.credits,
    })),
    unmet_prerequisites: unmetPrereqs,
  };
}

// 4. Prerequisite DAG Curriculum Visualizer
export function buildPrerequisiteTree(studentId: string): PrerequisiteNode[] {
  const student = getStudentById(studentId);
  const grades = STUDENT_GRADES_DATABASE[studentId] || [];

  const passedMap = new Map<string, GradeRecord>();
  const failedSet = new Set<string>();

  for (const g of grades) {
    if (g.numeric_grade >= 60) {
      passedMap.set(g.course_id, g);
    } else {
      failedSet.add(g.course_id);
    }
  }

  // Filter courses relevant to department or common college requirements
  const relevantCourses = COURSES.filter(
    (c) =>
      c.department_id === student.department_id ||
      c.department_id === "CS" ||
      c.category === "College Requirement"
  );

  return relevantCourses.map((c) => {
    const passed = passedMap.get(c.course_id);
    const prereq = c.prerequisite_course_id;
    const prereqPassed = !prereq || passedMap.has(prereq);

    let status: PrerequisiteNode["status"] = "locked";

    if (passed) {
      status = "completed";
    } else if (
      c.year_level === student.year_level &&
      prereqPassed &&
      !failedSet.has(c.course_id)
    ) {
      // simulate in_progress for 1 or 2 courses
      status = "in_progress";
    } else if (prereqPassed) {
      status = "unlocked";
    } else {
      status = "locked";
    }

    return {
      course_id: c.course_id,
      course_name: c.course_name,
      year_level: c.year_level,
      credits: c.credits,
      department_id: c.department_id,
      prerequisite_course_id: c.prerequisite_course_id,
      status,
      grade: passed ? passed.letter_grade : undefined,
      numeric_grade: passed ? passed.numeric_grade : undefined,
      syllabus: c.syllabus_description,
    };
  });
}

// 5. Academic Analytics & Early-Warning Diagnostics
export function getAcademicAnalytics(studentId: string): AcademicAnalyticsData {
  const student = getStudentById(studentId);
  const summaries = SEMESTER_SUMMARIES_DATABASE[studentId] || [];
  const grades = STUDENT_GRADES_DATABASE[studentId] || [];
  const activities = STUDENT_ACTIVITY_DATABASE[studentId] || [];

  const totalCreditsAttempted = grades.reduce((acc, g) => acc + g.credits, 0);
  const totalCreditsPassed = grades
    .filter((g) => g.numeric_grade >= 60)
    .reduce((acc, g) => acc + g.credits, 0);
  const overallAvgNumeric = grades.length
    ? Math.round((grades.reduce((acc, g) => acc + g.numeric_grade, 0) / grades.length) * 10) / 10
    : 75.0;

  // Grade distribution histogram
  const distribution: Record<string, number> = {
    "A+": 0,
    A: 0,
    "A-": 0,
    "B+": 0,
    B: 0,
    "B-": 0,
    "C+": 0,
    C: 0,
    "C-": 0,
    D: 0,
    F: 0,
  };
  for (const g of grades) {
    if (distribution[g.letter_grade] !== undefined) {
      distribution[g.letter_grade]++;
    }
  }

  // Activity aggregates
  const avgAttendance = activities.length
    ? Math.round(
        (activities.reduce((acc, a) => acc + a.attendance_pct, 0) / activities.length) * 10
      ) / 10
    : 85.0;
  const avgStudyHrs = activities.length
    ? Math.round(
        (activities.reduce((acc, a) => acc + a.study_hours_per_week, 0) / activities.length) * 10
      ) / 10
    : 12.0;
  const totalLate = activities.reduce((acc, a) => acc + a.late_submissions, 0);
  const avgLMS = activities.length
    ? Math.round(
        (activities.reduce((acc, a) => acc + a.lms_login_frequency_per_week, 0) /
          activities.length) *
          10
      ) / 10
    : 14.0;
  const preferredStudy = activities.length ? activities[0].preferred_study_period : "Evening";

  // Early warning risk score calculation
  let riskScore = 0;
  const riskFlags: string[] = [];
  const actionPlan: string[] = [];

  if (student.gpa < 1.7) {
    riskScore += 50;
    riskFlags.push(`Critical GPA (${student.gpa.toFixed(2)}) is below Academic Probation floor (1.70)`);
    actionPlan.push("Mandatory weekly check-in with Department Head & Academic Counselor");
    actionPlan.push("Cap upcoming semester registration to 12 credit hours maximum");
  } else if (student.gpa < 2.0) {
    riskScore += 35;
    riskFlags.push(`Cumulative GPA (${student.gpa.toFixed(2)}) is below Good Standing minimum (2.00)`);
    actionPlan.push("Enact Remedial Grade Replacement for courses with grades of D or F");
    actionPlan.push("Limit semester registration to 14 credit hours");
  } else if (student.gpa < 2.5) {
    riskScore += 15;
    riskFlags.push(`Cumulative GPA (${student.gpa.toFixed(2)}) is in vulnerable zone (< 2.50)`);
    actionPlan.push("Recommend enrollment in faculty peer-tutoring circles for foundational math and code labs");
  }

  if (avgAttendance < 75) {
    riskScore += 30;
    riskFlags.push(`Low class attendance (${avgAttendance.toFixed(1)}%) breaches university 75% minimum`);
    actionPlan.push("Attendance warning letter issued; requires medical/excused documentation to avoid exam debarment");
  } else if (avgAttendance < 82) {
    riskScore += 10;
    riskFlags.push(`Attendance is dipping (${avgAttendance.toFixed(1)}%) in morning lab sessions`);
  }

  if (totalLate > 2) {
    riskScore += 15;
    riskFlags.push(`${totalLate} late assignment submissions recorded across active terms`);
    actionPlan.push("Refer student to Academic Skills Center for time-management & milestone planning");
  }

  const failedCount = grades.filter((g) => g.numeric_grade < 60).length;
  if (failedCount > 0) {
    riskScore += failedCount * 12;
    riskFlags.push(`${failedCount} course(s) with failing grades requiring prerequisite repeat`);
    actionPlan.push("Prioritize immediate retake in the next upcoming semester to restore CGPA");
  }

  riskScore = Math.min(100, riskScore);

  let riskLevel: AcademicAnalyticsData["early_warning"]["risk_level"] = "Low Risk";
  if (riskScore >= 60) riskLevel = "Critical Risk";
  else if (riskScore >= 40) riskLevel = "High Risk";
  else if (riskScore >= 20) riskLevel = "Moderate Risk";

  if (actionPlan.length === 0) {
    actionPlan.push("Maintain current positive trajectory and high attendance rate");
    actionPlan.push("Explore advanced departmental electives and undergraduate research assistantships");
  }

  // Top courses
  const sortedGrades = [...grades].sort((a, b) => b.numeric_grade - a.numeric_grade);
  const topCourses = sortedGrades.slice(0, 3).map((g) => ({
    course_id: g.course_id,
    course_name: g.course_name,
    letter_grade: g.letter_grade,
    numeric_grade: g.numeric_grade,
  }));

  return {
    student,
    summaries,
    distribution,
    metrics: {
      total_credits_attempted: totalCreditsAttempted,
      total_credits_passed: totalCreditsPassed,
      overall_avg_numeric: overallAvgNumeric,
      avg_attendance: avgAttendance,
      avg_study_hrs: avgStudyHrs,
      total_late_submissions: totalLate,
      avg_lms_logins: avgLMS,
      preferred_study_period: preferredStudy,
    },
    early_warning: {
      risk_score: riskScore,
      risk_level: riskLevel,
      risk_flags: riskFlags,
      action_plan: actionPlan,
      is_at_risk: riskScore >= 30,
    },
    top_courses: topCourses,
  };
}

// 6. What-If GPA Simulator
export function simulateGPA(
  studentId: string,
  simulatedCourses: GPASimulationCourse[]
): GPASimulationResult {
  const student = getStudentById(studentId);
  const grades = STUDENT_GRADES_DATABASE[studentId] || [];

  const currentEarnedCredits = grades.reduce((acc, g) => acc + g.credits, 0) || 15;
  const currentTotalPoints = grades.reduce(
    (acc, g) => acc + g.credits * (GRADE_POINTS_MAP[g.letter_grade] || 2.5),
    0
  );
  const currentGpa = currentEarnedCredits > 0 ? currentTotalPoints / currentEarnedCredits : student.gpa;

  let simTermCredits = 0;
  let simTermPoints = 0;

  for (const c of simulatedCourses) {
    const pts = GRADE_POINTS_MAP[c.target_grade] ?? 3.0;
    simTermCredits += c.credits;
    simTermPoints += c.credits * pts;
  }

  const simTermGpa = simTermCredits > 0 ? simTermPoints / simTermCredits : 0.0;
  const newTotalCredits = currentEarnedCredits + simTermCredits;
  const newTotalPoints = currentTotalPoints + simTermPoints;
  const projectedGpa = newTotalCredits > 0 ? newTotalPoints / newTotalCredits : currentGpa;
  const delta = projectedGpa - currentGpa;

  let standing: AcademicStanding = "Good Standing";
  let honorsStatus = "Standard Academic Standing";

  if (projectedGpa >= 3.65) {
    standing = "Dean's List";
    honorsStatus = "🏆 High Honors / Dean's Honor Scholar Candidate";
  } else if (projectedGpa >= 2.0) {
    standing = "Good Standing";
    honorsStatus = "Regular Matriculation (Satisfies Graduation Standing)";
  } else if (projectedGpa >= 1.7) {
    standing = "Academic Warning";
    honorsStatus = "⚠️ Academic Warning (Advisor Monitoring Required)";
  } else {
    standing = "Academic Probation";
    honorsStatus = "🚨 Academic Probation (Registration Sanctions Apply)";
  }

  return {
    current_credits: currentEarnedCredits,
    current_gpa: Math.round(currentGpa * 100) / 100,
    simulated_term_credits: simTermCredits,
    simulated_term_gpa: Math.round(simTermGpa * 100) / 100,
    projected_cumulative_credits: newTotalCredits,
    projected_cumulative_gpa: Math.round(projectedGpa * 100) / 100,
    gpa_delta: Math.round(delta * 100) / 100,
    projected_standing: standing,
    honors_status: honorsStatus,
  };
}

// 7. Personal & Recommended Timetable Filtering
export function getPersonalTimetable(studentId: string): TimetableSession[] {
  const student = getStudentById(studentId);
  const grades = STUDENT_GRADES_DATABASE[studentId] || [];
  const passedIds = new Set(grades.filter((g) => g.numeric_grade >= 60).map((g) => g.course_id));

  // Determine active courses for student
  return MASTER_TIMETABLE_SESSIONS.filter((s) => {
    // If student already passed it, don't show on active timetable
    if (passedIds.has(s.course_id)) return false;
    // Show matching year or department courses
    return (
      s.year_level === student.year_level &&
      (s.department_id === student.department_id || s.department_id === "CS")
    );
  });
}

// 8. Timetable Conflict Detection
export function detectTimetableConflicts(sessions: TimetableSession[]): {
  hasConflict: boolean;
  conflictingPairs: { s1: TimetableSession; s2: TimetableSession; reason: string }[];
} {
  const conflictingPairs: { s1: TimetableSession; s2: TimetableSession; reason: string }[] = [];

  for (let i = 0; i < sessions.length; i++) {
    for (let j = i + 1; j < sessions.length; j++) {
      const s1 = sessions[i];
      const s2 = sessions[j];

      if (s1.day_of_week === s2.day_of_week && s1.period === s2.period) {
        conflictingPairs.push({
          s1,
          s2,
          reason: `Simultaneous session clash on ${s1.day_of_week} Period ${s1.period} (${s1.start_time} - ${s1.end_time}): "${s1.course_name}" and "${s2.course_name}"`,
        });
      }
    }
  }

  return {
    hasConflict: conflictingPairs.length > 0,
    conflictingPairs,
  };
}

// 9. Semantic TF-IDF-like similarity matcher over verified Academic Knowledge Base
function computeWordOverlapSimilarity(query: string, doc: string): number {
  const normalize = (text: string) =>
    text
      .toLowerCase()
      .replace(/[^\w\s]/g, "")
      .split(/\s+/)
      .filter((w) => w.length > 2);

  const qTokens = new Set(normalize(query));
  const docTokens = normalize(doc);

  if (qTokens.size === 0 || docTokens.length === 0) return 0;

  let matches = 0;
  for (const token of docTokens) {
    if (qTokens.has(token)) matches++;
  }

  // Jaccard / Overlap harmonic score
  const score = matches / Math.sqrt(qTokens.size * docTokens.length);
  return Math.min(1.0, score);
}

export function searchAcademicKnowledgeBase(
  query: string
): { item: (typeof KNOWLEDGE_BASE_ITEMS)[0]; score: number } | null {
  let bestScore = 0;
  let bestItem = null;

  for (const item of KNOWLEDGE_BASE_ITEMS) {
    const promptScore = computeWordOverlapSimilarity(query, item.prompt);
    const tagScore = computeWordOverlapSimilarity(query, item.tags.join(" "));
    const totalScore = promptScore * 0.75 + tagScore * 0.25;

    if (totalScore > bestScore) {
      bestScore = totalScore;
      bestItem = item;
    }
  }

  if (bestScore >= 0.25 && bestItem) {
    return { item: bestItem, score: bestScore };
  }
  return null;
}

// 10. MBTI and Learning Style Prompt Personalization
export function synthesizePedagogicalAnswer(
  prompt: string,
  student: Student,
  mbti: string,
  learningStyle: string
): string {
  const mbtiTone =
    mbti.startsWith("I") && mbti.includes("T")
      ? "Structured, analytical breakdown with precise algorithmic rationale:"
      : mbti.startsWith("E") && mbti.includes("F")
      ? "Collaborative, real-world context with practical team implications:"
      : "Step-by-step academic explanation with core principles:";

  const styleAddon =
    learningStyle === "Visual"
      ? "\n\n📊 **Visual Architecture Breakdown**:\n```\n[Input Data] ──> [Processing Logic] ──> [Verified Output]\n       │                 ▲\n       └── [Validation] ─┘\n```"
      : learningStyle === "Kinesthetic"
      ? "\n\n💻 **Hands-On Code Implementation**:\n```python\n# Practice exercise for verification\ndef execute_concept(sample_input):\n    \"\"\"Demonstrates core principle in action\"\"\"\n    validated = [x for x in sample_input if x > 0]\n    return sorted(validated, reverse=True)\n```"
      : learningStyle === "Auditory"
      ? "\n\n🎙️ **Advisory Dialogue & Key Takeaway**:\n'Remember to vocalize the invariant condition when presenting this in oral defense or lab interviews.'"
      : "\n\n📖 **Key Literature & Regulatory Reference**:\nReference Section 4.2 of Faculty Academic Regulations, accredited by Supreme Council of Universities.";

  return `${mbtiTone}\n\nRegarding **"${prompt}"**:\n\nIn collegiate computer science and software engineering curricula, this topic directly addresses foundational engineering trade-offs. Ensure all schema constraints, boundary cases, and asynchronous lifecycle operations are accounted for.${styleAddon}\n\n*Tailored for ${student.student_name} (${mbti} • ${learningStyle} Learner).*`;
}

// 11. iCalendar (.ics) Timetable Exporter
export function generateICalendarData(sessions: TimetableSession[], studentName: string): string {
  const now = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const dayOffsetMap: Record<string, number> = {
    Sunday: 0,
    Monday: 1,
    Tuesday: 2,
    Wednesday: 3,
    Thursday: 4,
  };

  let ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Faculty of Computers & AI//UniAssist SIS//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:UniAssist Schedule - ${studentName}`,
    "X-WR-TIMEZONE:Africa/Cairo",
  ];

  sessions.forEach((s, idx) => {
    const dayOffset = dayOffsetMap[s.day_of_week] || 0;
    const baseDate = new Date();
    // find next occurrence of the day
    const currentDay = baseDate.getDay();
    const distance = (dayOffset - currentDay + 7) % 7;
    const sessionDate = new Date(baseDate);
    sessionDate.setDate(baseDate.getDate() + distance);

    const [startH, startM] = s.start_time.split(":");
    const [endH, endM] = s.end_time.split(":");

    const startDateTime = new Date(sessionDate);
    startDateTime.setHours(parseInt(startH), parseInt(startM), 0);
    const dtStart =
      startDateTime.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

    const endDateTime = new Date(sessionDate);
    endDateTime.setHours(parseInt(endH), parseInt(endM), 0);
    const dtEnd =
      endDateTime.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

    ics.push(
      "BEGIN:VEVENT",
      `UID:uniassist-${s.session_id}-${idx}@fcds.edu`,
      `DTSTAMP:${now}`,
      `DTSTART:${dtStart}`,
      `DTEND:${dtEnd}`,
      `RRULE:FREQ=WEEKLY;UNTIL=20261231T235959Z`,
      `SUMMARY:${s.session_type.toUpperCase()}: ${s.course_id} - ${s.course_name}`,
      `DESCRIPTION:Instructor: ${s.instructor_name}\\nCredits: ${s.credits}\\nDepartment: ${s.department_name}`,
      `LOCATION:${s.room_number}, ${s.building}`,
      "STATUS:CONFIRMED",
      "END:VEVENT"
    );
  });

  ics.push("END:VCALENDAR");
  return ics.join("\r\n");
}
