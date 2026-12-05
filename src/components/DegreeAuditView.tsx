import React, { useState } from "react";
import { DegreeAudit, PrerequisiteNode, Student } from "../types/sis";
import {
  GitFork,
  CheckCircle2,
  Clock,
  Lock,
  Unlock,
  GraduationCap,
  Calendar,
  AlertCircle,
  BookOpen,
  Layers,
  ChevronRight,
  TrendingUp,
} from "lucide-react";

interface DegreeAuditViewProps {
  degreeAudit: DegreeAudit | null;
  prerequisiteNodes: PrerequisiteNode[];
  student: Student;
  onOpenCourseModal: (courseId: string) => void;
}

export const DegreeAuditView: React.FC<DegreeAuditViewProps> = ({
  degreeAudit,
  prerequisiteNodes,
  student,
  onOpenCourseModal,
}) => {
  const [yearFilter, setYearFilter] = useState<number | null>(null);

  if (!degreeAudit) {
    return (
      <div className="p-8 text-center text-slate-400">
        <GitFork className="w-8 h-8 mx-auto animate-pulse text-indigo-400 mb-2" />
        <p>Loading Degree Audit & Prerequisite DAG...</p>
      </div>
    );
  }

  const filteredNodes = yearFilter
    ? prerequisiteNodes.filter((n) => n.year_level === yearFilter)
    : prerequisiteNodes;

  return (
    <div className="p-4 space-y-4 max-w-5xl mx-auto w-full pb-8">
      {/* Title */}
      <div>
        <h2 className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-2">
          <GitFork className="w-5 h-5 text-indigo-400" />
          <span>Degree Audit & Prerequisite Roadmap (DAG)</span>
        </h2>
        <p className="text-xs text-slate-400">
          Automated graduation clearance audit, credit benchmark milestones, and Directed Acyclic Graph.
        </p>
      </div>

      {/* 1. Graduation Readiness Card */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950/30 to-slate-900 border border-slate-800 p-4 sm:p-5 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Graduation Audit
              </span>
              <span
                className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${
                  degreeAudit.status_color === "emerald"
                    ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                    : degreeAudit.status_color === "amber"
                    ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                    : degreeAudit.status_color === "rose"
                    ? "bg-rose-500/15 text-rose-300 border-rose-500/30"
                    : "bg-indigo-500/15 text-indigo-300 border-indigo-500/30"
                }`}
              >
                {degreeAudit.status}
              </span>
            </div>

            <h3 className="text-xl sm:text-2xl font-extrabold text-white mt-1">
              {degreeAudit.total_earned_credits}{" "}
              <span className="text-sm font-normal text-slate-400">
                / {degreeAudit.total_required_credits} Required Credits ({degreeAudit.completion_pct}%)
              </span>
            </h3>

            <p className="text-xs text-slate-400 mt-1">
              Estimated <strong className="text-indigo-300">{degreeAudit.semesters_needed} semester(s)</strong> remaining to complete degree requirements.
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 text-center min-w-[90px]">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Remaining</span>
              <div className="text-lg font-mono font-bold text-white mt-0.5">
                {degreeAudit.remaining_credits} cr
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 text-center min-w-[90px]">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">In Progress</span>
              <div className="text-lg font-mono font-bold text-cyan-300 mt-0.5">
                {degreeAudit.in_progress_credits} cr
              </div>
            </div>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="mt-4">
          <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden p-0.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400 transition-all duration-500"
              style={{ width: `${degreeAudit.completion_pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* 2. Year Milestones Breakdown */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {Object.entries(degreeAudit.year_breakdown).map(([yearName, data]) => (
          <div
            key={yearName}
            className={`p-3.5 rounded-xl border flex flex-col justify-between ${
              data.is_completed
                ? "bg-slate-900 border-emerald-500/30"
                : "bg-slate-900 border-slate-800"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">{yearName}</span>
              {data.is_completed ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <Clock className="w-4 h-4 text-slate-500" />
              )}
            </div>

            <div className="mt-2 text-sm font-bold font-mono text-slate-200">
              {data.earned_credits} / {data.total_required_credits} cr
            </div>

            <div className="mt-2 w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  data.is_completed ? "bg-emerald-400" : "bg-indigo-500"
                }`}
                style={{ width: `${data.completion_pct}%` }}
              />
            </div>
            <span className="text-[10px] text-slate-400 mt-1">{data.completion_pct}% complete</span>
          </div>
        ))}
      </div>

      {/* 3. Interactive Prerequisite DAG Tree */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-400" />
              <span>Curriculum Directed Acyclic Graph (DAG)</span>
            </h3>
            <p className="text-xs text-slate-400">
              Visual prerequisite status across all academic years.
            </p>
          </div>

          {/* Year Level Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            <button
              onClick={() => setYearFilter(null)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                yearFilter === null
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              All Years ({prerequisiteNodes.length})
            </button>
            {[1, 2, 3, 4].map((yr) => (
              <button
                key={yr}
                onClick={() => setYearFilter(yr)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                  yearFilter === yr
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                Year {yr}
              </button>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 mb-4 pb-3 border-b border-slate-800">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span>Passed & Completed</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
            <span>In Progress</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
            <span>Prerequisites Met (Eligible)</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-600" />
            <span>Locked (Prerequisite Unmet)</span>
          </span>
        </div>

        {/* DAG Nodes Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {filteredNodes.map((node) => {
            const isCompleted = node.status === "completed";
            const isInProgress = node.status === "in_progress";
            const isUnlocked = node.status === "unlocked";
            const isLocked = node.status === "locked";

            return (
              <div
                key={node.course_id}
                onClick={() => onOpenCourseModal(node.course_id)}
                className={`p-3 rounded-xl border transition-all cursor-pointer hover:scale-[1.01] ${
                  isCompleted
                    ? "bg-slate-800/40 border-emerald-500/40 hover:border-emerald-500"
                    : isInProgress
                    ? "bg-slate-800/40 border-blue-500/40 hover:border-blue-500"
                    : isUnlocked
                    ? "bg-slate-800/40 border-purple-500/40 hover:border-purple-500"
                    : "bg-slate-800/20 border-slate-800 opacity-60 hover:opacity-100"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-xs font-bold text-white flex items-center gap-1">
                    {node.course_id}
                  </span>

                  {isCompleted ? (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold font-mono">
                      {node.grade} ({node.numeric_grade}%)
                    </span>
                  ) : isInProgress ? (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 font-semibold">
                      In Progress
                    </span>
                  ) : isUnlocked ? (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 font-semibold flex items-center gap-0.5">
                      <Unlock className="w-2.5 h-2.5" />
                      Eligible
                    </span>
                  ) : (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 flex items-center gap-0.5">
                      <Lock className="w-2.5 h-2.5" />
                      Locked
                    </span>
                  )}
                </div>

                <h4 className="text-xs font-bold text-slate-200 mt-1 truncate">
                  {node.course_name}
                </h4>

                <div className="mt-2 pt-2 border-t border-slate-700/30 flex items-center justify-between text-[10px] text-slate-400">
                  <span>Year {node.year_level} • {node.credits} cr</span>
                  {node.prerequisite_course_id ? (
                    <span className="font-mono text-indigo-400 truncate max-w-[100px]">
                      Req: {node.prerequisite_course_id}
                    </span>
                  ) : (
                    <span className="text-slate-500">No prereq</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
