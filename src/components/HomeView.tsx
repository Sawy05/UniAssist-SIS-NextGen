import React from "react";
import { Student, DegreeAudit, AcademicAnalyticsData } from "../types/sis";
import {
  Award,
  AlertTriangle,
  BookOpen,
  Calendar,
  Sparkles,
  GitFork,
  Calculator,
  MessageSquare,
  ArrowRight,
  TrendingUp,
  Brain,
  ShieldCheck,
  ChevronRight,
  Clock,
  MapPin,
  Flame,
} from "lucide-react";

interface HomeViewProps {
  student: Student;
  degreeAudit: DegreeAudit | null;
  analytics: AcademicAnalyticsData | null;
  onSelectTab: (tab: string) => void;
  onOpenSwitcher: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  student,
  degreeAudit,
  analytics,
  onSelectTab,
  onOpenSwitcher,
}) => {
  const isDean = student.academic_standing === "Dean's List";
  const isWarning = student.academic_standing === "Academic Warning";
  const isProbation = student.academic_standing === "Academic Probation";
  const isAtRisk = isWarning || isProbation;

  const earnedCredits = degreeAudit?.total_earned_credits ?? student.completed_credits;
  const targetCredits = degreeAudit?.total_required_credits ?? 120;
  const progressPct = Math.min(100, Math.round((earnedCredits / targetCredits) * 100));

  return (
    <div className="p-4 space-y-4 max-w-5xl mx-auto w-full pb-8">
      {/* 1. Student Hero Profile Card */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 shadow-xl p-4 sm:p-5">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            {/* Student Avatar */}
            <div className="relative shrink-0">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-500 flex items-center justify-center text-xl font-bold text-white shadow-lg shadow-indigo-500/20">
                {student.student_name
                  .split(" ")
                  .slice(0, 2)
                  .map((n) => n[0])
                  .join("")}
              </div>
              {isDean && (
                <div
                  title="Dean's Honor Scholar"
                  className="absolute -top-1.5 -right-1.5 p-1 rounded-full bg-amber-500 text-slate-950 shadow-md ring-2 ring-slate-900"
                >
                  <Award className="w-3.5 h-3.5" />
                </div>
              )}
            </div>

            {/* Profile Info */}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold text-white tracking-tight truncate">
                  {student.student_name}
                </h1>
                <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                  {student.student_id}
                </span>
              </div>

              <p className="text-xs text-indigo-300 font-medium mt-0.5">
                {student.department_name}
              </p>

              <div className="flex flex-wrap items-center gap-2 mt-2">
                {/* Academic Standing Badge */}
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                    isDean
                      ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                      : isProbation
                      ? "bg-rose-500/15 text-rose-300 border-rose-500/30"
                      : isWarning
                      ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                      : "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                  }`}
                >
                  {isAtRisk ? (
                    <AlertTriangle className="w-3 h-3 text-amber-400" />
                  ) : (
                    <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  )}
                  {student.academic_standing}
                </span>

                {/* Year Level */}
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700/80">
                  Year {student.year_level}
                </span>

                {/* MBTI & Learning Style */}
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 flex items-center gap-1">
                  <Brain className="w-3 h-3" />
                  {student.mbti} • {student.learning_style}
                </span>
              </div>
            </div>
          </div>

          {/* Switcher Button */}
          <button
            onClick={onOpenSwitcher}
            className="self-start sm:self-center px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-xs font-medium text-slate-200 border border-slate-700 transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <span>Change Student</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          </button>
        </div>

        {/* Advising Note */}
        {student.advising_notes && (
          <div className="mt-3 pt-3 border-t border-slate-800/80 text-xs text-slate-300 flex items-center gap-2">
            <span className="font-semibold text-slate-400 shrink-0">Advisor Note:</span>
            <span className="truncate italic text-slate-300">{student.advising_notes}</span>
          </div>
        )}
      </div>

      {/* 2. Critical Alert Banner (if at-risk) */}
      {isAtRisk && (
        <div className="rounded-xl bg-gradient-to-r from-amber-950/40 via-rose-950/30 to-amber-950/40 border border-amber-500/40 p-3.5 flex items-start gap-3">
          <div className="p-2 rounded-lg bg-amber-500/20 text-amber-400 shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider">
              Early Warning Academic Alert
            </h4>
            <p className="text-xs text-slate-300 mt-0.5">
              Cumulative GPA is {student.gpa.toFixed(2)}. Course registration is capped at 12–14
              credit hours. Immediate advisor consultation is recommended.
            </p>
            <button
              onClick={() => onSelectTab("analytics")}
              className="mt-2 text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1 cursor-pointer"
            >
              <span>View Risk Diagnostics & Recovery Plan</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {/* 3. GPA & Degree Progress Indicators */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Cumulative GPA Card */}
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 shadow-sm flex flex-col justify-between">
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
            Cumulative GPA
          </span>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span
              className={`text-2xl sm:text-3xl font-extrabold font-mono tracking-tight ${
                student.gpa >= 3.65
                  ? "text-emerald-400"
                  : student.gpa >= 2.0
                  ? "text-blue-400"
                  : "text-amber-400"
              }`}
            >
              {student.gpa.toFixed(2)}
            </span>
            <span className="text-xs text-slate-500">/ 4.00</span>
          </div>
          <div className="mt-2 text-[10px] text-slate-400 flex items-center gap-1">
            <TrendingUp className="w-3 h-3 text-emerald-400" />
            <span>Scale Standard (4.0)</span>
          </div>
        </div>

        {/* Degree Completion Card */}
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 shadow-sm flex flex-col justify-between">
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
            Degree Credits
          </span>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-2xl sm:text-3xl font-extrabold text-white font-mono">
              {earnedCredits}
            </span>
            <span className="text-xs text-slate-500">/ {targetCredits} cr</span>
          </div>
          <div className="mt-2 w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-gradient-to-r from-indigo-500 to-cyan-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Attendance Rate */}
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 shadow-sm flex flex-col justify-between">
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
            Avg Attendance
          </span>
          <div className="mt-2 flex items-baseline gap-1">
            <span
              className={`text-2xl sm:text-3xl font-extrabold font-mono ${
                (analytics?.metrics.avg_attendance ?? 85) >= 75
                  ? "text-emerald-400"
                  : "text-rose-400"
              }`}
            >
              {analytics?.metrics.avg_attendance ?? 85}%
            </span>
          </div>
          <span className="mt-2 text-[10px] text-slate-400">
            Min threshold: 75%
          </span>
        </div>

        {/* Academic Advisor */}
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 shadow-sm flex flex-col justify-between">
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
            Faculty Advisor
          </span>
          <div className="mt-2 text-xs font-semibold text-slate-200 truncate">
            {student.advisor_name || "Department Chair"}
          </div>
          <span className="mt-2 text-[10px] text-indigo-400">
            Office Hours: Mon/Wed
          </span>
        </div>
      </div>

      {/* 4. Quick Launch Modules Grid */}
      <div>
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5">
          Intelligent Academic Tools
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Recommender Card */}
          <div
            onClick={() => onSelectTab("recommender")}
            className="group p-4 rounded-xl bg-slate-900 hover:bg-slate-800/80 border border-slate-800 hover:border-indigo-500/40 transition-all duration-200 cursor-pointer shadow-sm flex items-start justify-between"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-indigo-500/15 text-indigo-400 group-hover:scale-105 transition-transform">
                  <Sparkles className="w-4 h-4" />
                </div>
                <h4 className="text-sm font-semibold text-white group-hover:text-indigo-300">
                  Course Recommender
                </h4>
              </div>
              <p className="text-xs text-slate-400">
                Multi-attribute AI scoring based on prerequisites, department core, and GPA standing.
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all shrink-0 mt-1" />
          </div>

          {/* Academic Analytics */}
          <div
            onClick={() => onSelectTab("analytics")}
            className="group p-4 rounded-xl bg-slate-900 hover:bg-slate-800/80 border border-slate-800 hover:border-blue-500/40 transition-all duration-200 cursor-pointer shadow-sm flex items-start justify-between"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-blue-500/15 text-blue-400 group-hover:scale-105 transition-transform">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <h4 className="text-sm font-semibold text-white group-hover:text-blue-300">
                  Performance & Risk
                </h4>
              </div>
              <p className="text-xs text-slate-400">
                GPA trajectories, letter grade histograms, and early-warning diagnostic metrics.
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-blue-400 group-hover:translate-x-1 transition-all shrink-0 mt-1" />
          </div>

          {/* Degree Audit & Prerequisite DAG */}
          <div
            onClick={() => onSelectTab("roadmap")}
            className="group p-4 rounded-xl bg-slate-900 hover:bg-slate-800/80 border border-slate-800 hover:border-purple-500/40 transition-all duration-200 cursor-pointer shadow-sm flex items-start justify-between"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-purple-500/15 text-purple-400 group-hover:scale-105 transition-transform">
                  <GitFork className="w-4 h-4" />
                </div>
                <h4 className="text-sm font-semibold text-white group-hover:text-purple-300">
                  Degree & Prerequisite Tree
                </h4>
              </div>
              <p className="text-xs text-slate-400">
                Graduation readiness audit and interactive prerequisite Directed Acyclic Graph (DAG).
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-purple-400 group-hover:translate-x-1 transition-all shrink-0 mt-1" />
          </div>

          {/* Weekly Timetable & Clashes */}
          <div
            onClick={() => onSelectTab("timetable")}
            className="group p-4 rounded-xl bg-slate-900 hover:bg-slate-800/80 border border-slate-800 hover:border-cyan-500/40 transition-all duration-200 cursor-pointer shadow-sm flex items-start justify-between"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-cyan-500/15 text-cyan-400 group-hover:scale-105 transition-transform">
                  <Calendar className="w-4 h-4" />
                </div>
                <h4 className="text-sm font-semibold text-white group-hover:text-cyan-300">
                  Timetable & Schedule
                </h4>
              </div>
              <p className="text-xs text-slate-400">
                Weekly lecture & lab schedule, hall room locator, and real-time conflict detector.
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all shrink-0 mt-1" />
          </div>

          {/* What-If GPA Simulator */}
          <div
            onClick={() => onSelectTab("simulator")}
            className="group p-4 rounded-xl bg-slate-900 hover:bg-slate-800/80 border border-slate-800 hover:border-emerald-500/40 transition-all duration-200 cursor-pointer shadow-sm flex items-start justify-between"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-emerald-500/15 text-emerald-400 group-hover:scale-105 transition-transform">
                  <Calculator className="w-4 h-4" />
                </div>
                <h4 className="text-sm font-semibold text-white group-hover:text-emerald-300">
                  What-If GPA Simulator
                </h4>
              </div>
              <p className="text-xs text-slate-400">
                Simulate planned course grades and model cumulative GPA changes with honors tracking.
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all shrink-0 mt-1" />
          </div>

          {/* AI Academic Tutor */}
          <div
            onClick={() => onSelectTab("chat")}
            className="group p-4 rounded-xl bg-slate-900 hover:bg-slate-800/80 border border-slate-800 hover:border-pink-500/40 transition-all duration-200 cursor-pointer shadow-sm flex items-start justify-between"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-pink-500/15 text-pink-400 group-hover:scale-105 transition-transform">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <h4 className="text-sm font-semibold text-white group-hover:text-pink-300">
                  AI Academic Tutor
                </h4>
              </div>
              <p className="text-xs text-slate-400">
                Educational doubt solver adapted to your {student.mbti} persona and {student.learning_style} learning style.
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-pink-400 group-hover:translate-x-1 transition-all shrink-0 mt-1" />
          </div>
        </div>
      </div>
    </div>
  );
};
