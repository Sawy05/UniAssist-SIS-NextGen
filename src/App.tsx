import React, { useState, useEffect } from "react";
import { Header } from "./components/Header";
import { BottomNav } from "./components/BottomNav";
import { PhoneBezel } from "./components/PhoneBezel";
import { HomeView } from "./components/HomeView";
import { AnalyticsView } from "./components/AnalyticsView";
import { RecommenderView } from "./components/RecommenderView";
import { TimetableModuleView } from "./components/TimetableModuleView";
import { DegreeAuditView } from "./components/DegreeAuditView";
import { GPASimulatorView } from "./components/GPASimulatorView";
import { ChatbotView } from "./components/ChatbotView";
import { StudentAssignmentsView } from "./components/StudentAssignmentsView";
import { InstructorPortalView } from "./components/InstructorPortalView";
import { AdminDashboardView } from "./components/AdminDashboardView";
import { StudentSwitcherModal } from "./components/StudentSwitcherModal";
import { CourseDetailModal } from "./components/CourseDetailModal";
import {
  Student,
  UserRole,
  StudentAssignment,
  CourseRecommendation,
  DegreeAudit,
  PrerequisiteNode,
  AcademicAnalyticsData,
  TimetableSession,
} from "./types/sis";
import {
  fetchStudentDetail,
  fetchRecommendations,
  fetchDegreeAudit,
  fetchPrerequisiteTree,
  fetchAnalytics,
  fetchPersonalTimetable,
  fetchStudentAssignments,
  submitStudentAssignment,
  applyPersonalSchedule,
} from "./services/apiClient";
import confetti from "canvas-confetti";

export default function App() {
  const [studentId, setStudentId] = useState<string>("FCDS20260001");
  const [student, setStudent] = useState<Student | null>(null);
  const [analytics, setAnalytics] = useState<AcademicAnalyticsData | null>(null);
  const [recommendations, setRecommendations] = useState<CourseRecommendation[]>([]);
  const [degreeAudit, setDegreeAudit] = useState<DegreeAudit | null>(null);
  const [prerequisiteNodes, setPrerequisiteNodes] = useState<PrerequisiteNode[]>([]);
  const [personalSessions, setPersonalSessions] = useState<TimetableSession[]>([]);
  const [proposedCourses, setProposedCourses] = useState<CourseRecommendation[]>([]);

  const [activeRole, setActiveRole] = useState<UserRole>("student");
  const [studentAssignments, setStudentAssignments] = useState<StudentAssignment[]>([]);
  const [activeTab, setActiveTab] = useState<string>("home");
  const [isSwitcherOpen, setIsSwitcherOpen] = useState<boolean>(false);
  const [isExpandedView, setIsExpandedView] = useState<boolean>(false);
  const [inspectedCourseId, setInspectedCourseId] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Show transient notification toast
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Load active student data
  useEffect(() => {
    let isCurrent = true;

    async function loadData() {
      setLoading(true);
      try {
        const [s, a, r, d, p, t, asg] = await Promise.all([
          fetchStudentDetail(studentId),
          fetchAnalytics(studentId),
          fetchRecommendations(studentId, 8),
          fetchDegreeAudit(studentId),
          fetchPrerequisiteTree(studentId),
          fetchPersonalTimetable(studentId),
          fetchStudentAssignments(studentId).catch(() => []),
        ]);

        if (isCurrent) {
          setStudent(s);
          setAnalytics(a);
          setRecommendations(r);
          setDegreeAudit(d);
          setPrerequisiteNodes(p);
          setPersonalSessions(t);
          setStudentAssignments(asg);
          // auto-populate proposed courses with top 2 recommendations
          setProposedCourses(r.slice(0, 2));
        }
      } catch (err) {
        console.error("Error loading student profile:", err);
      } finally {
        if (isCurrent) setLoading(false);
      }
    }

    loadData();

    return () => {
      isCurrent = false;
    };
  }, [studentId]);

  // Toggle course in proposed schedule
  const handleToggleCourse = (course: CourseRecommendation) => {
    setProposedCourses((prev) => {
      const exists = prev.some((c) => c.course_id === course.course_id);
      if (exists) {
        showToast(`Removed ${course.course_id} from proposed schedule`);
        return prev.filter((c) => c.course_id !== course.course_id);
      } else {
        showToast(`Added ${course.course_id} (${course.credits}cr) to proposed schedule`);
        return [...prev, course];
      }
    });
  };

  // Apply proposed courses to timetable
  const handleApplySchedule = async () => {
    try {
      const updated = await applyPersonalSchedule(
        studentId,
        proposedCourses.map((c) => c.course_id)
      );
      setPersonalSessions(updated);
    } catch {
      // keep existing UI behavior
    }
    showToast(`Successfully registered ${proposedCourses.length} courses for Fall 2026!`);
    try {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 },
      });
    } catch (err) {}
    setActiveTab("timetable");
  };

  const handleRefreshStudentAssignments = async () => {
    const updated = await fetchStudentAssignments(studentId).catch(() => []);
    setStudentAssignments(updated);
  };

  const handleSubmitStudentAssignment = async (
    assignmentId: string,
    payload: { submission_text: string; submission_url?: string }
  ) => {
    await submitStudentAssignment(studentId, assignmentId, payload);
    showToast("Assignment submitted!");
    await handleRefreshStudentAssignments();
  };

  if (!student || loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-300 p-4">
        <div className="w-12 h-12 rounded-2xl bg-indigo-600 animate-pulse flex items-center justify-center text-white font-bold text-xl mb-4 shadow-xl shadow-indigo-500/20">
          U
        </div>
        <p className="text-sm font-semibold tracking-wide text-slate-200">
          UniAssist SIS Engine Initializing...
        </p>
        <p className="text-xs text-slate-500 mt-1">
          Loading student record, Directed Acyclic Graph, and academic analytics...
        </p>
      </div>
    );
  }

  return (
    <PhoneBezel
      isExpandedView={isExpandedView}
      onToggleExpandedView={() => setIsExpandedView(!isExpandedView)}
    >
      <div className="min-h-full flex flex-col bg-slate-950 text-slate-100 relative">
        {/* Toast Alert */}
        {toastMessage && (
          <div className="absolute top-14 left-1/2 -translate-x-1/2 z-50 bg-indigo-600 text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-xl shadow-indigo-600/30 border border-indigo-400/40 animate-in fade-in slide-in-from-top-2 duration-200 pointer-events-none">
            {toastMessage}
          </div>
        )}

        {/* Top Header */}
        <Header
          student={student}
          activeRole={activeRole}
          onChangeRole={(role) => {
            setActiveRole(role);
            if (role !== "student") setIsExpandedView(true);
          }}
          onOpenSwitcher={() => setIsSwitcherOpen(true)}
          isExpandedView={isExpandedView}
          onToggleExpandedView={() => setIsExpandedView(!isExpandedView)}
          onSelectTab={setActiveTab}
        />

        {/* Main Content Views */}
        <main className="flex-1 overflow-y-auto">
          {activeRole === "instructor" ? (
            <InstructorPortalView onToast={showToast} />
          ) : activeRole === "admin" ? (
            <AdminDashboardView />
          ) : (
            <>
              {activeTab === "home" && (
                <HomeView
                  student={student}
                  degreeAudit={degreeAudit}
                  analytics={analytics}
                  onSelectTab={setActiveTab}
                  onOpenSwitcher={() => setIsSwitcherOpen(true)}
                />
              )}

              {activeTab === "analytics" && (
                <AnalyticsView analytics={analytics} student={student} />
              )}

              {activeTab === "recommender" && (
                <RecommenderView
                  recommendations={recommendations}
                  student={student}
                  proposedCourses={proposedCourses}
                  onToggleCourse={handleToggleCourse}
                  onOpenCourseModal={(cid) => setInspectedCourseId(cid)}
                  onApplySchedule={handleApplySchedule}
                />
              )}

              {activeTab === "timetable" && (
                <TimetableModuleView
                  student={student}
                  personalSessions={personalSessions}
                  proposedCourses={proposedCourses}
                />
              )}

              {activeTab === "tasks" && (
                <StudentAssignmentsView
                  studentId={student.student_id}
                  assignments={studentAssignments}
                  onRefresh={handleRefreshStudentAssignments}
                  onSubmitAssignment={handleSubmitStudentAssignment}
                />
              )}

              {activeTab === "roadmap" && (
                <DegreeAuditView
                  degreeAudit={degreeAudit}
                  prerequisiteNodes={prerequisiteNodes}
                  student={student}
                  onOpenCourseModal={(cid) => setInspectedCourseId(cid)}
                />
              )}

              {activeTab === "simulator" && <GPASimulatorView student={student} />}

              {activeTab === "chat" && <ChatbotView student={student} />}
            </>
          )}
        </main>

        {/* Bottom Floating Navigation (Student Mode) */}
        {activeRole === "student" && (
          <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />
        )}

        {/* Student Switcher Modal */}
        <StudentSwitcherModal
          isOpen={isSwitcherOpen}
          onClose={() => setIsSwitcherOpen(false)}
          activeStudentId={student.student_id}
          onSelectStudent={(id) => setStudentId(id)}
        />

        {/* Course Syllabus Modal */}
        <CourseDetailModal
          courseId={inspectedCourseId}
          onClose={() => setInspectedCourseId(null)}
        />
      </div>
    </PhoneBezel>
  );
}
