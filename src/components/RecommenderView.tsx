import React, { useState } from "react";
import { CourseRecommendation, Student, Course } from "../types/sis";
import {
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  BookOpen,
  Calendar,
  Layers,
  ArrowRight,
  Flame,
  Award,
  Filter,
  Check,
} from "lucide-react";

interface RecommenderViewProps {
  recommendations: CourseRecommendation[];
  student: Student;
  proposedCourses: CourseRecommendation[];
  onToggleCourse: (course: CourseRecommendation) => void;
  onOpenCourseModal: (courseId: string) => void;
  onApplySchedule: () => void;
}

export const RecommenderView: React.FC<RecommenderViewProps> = ({
  recommendations,
  student,
  proposedCourses,
  onToggleCourse,
  onOpenCourseModal,
  onApplySchedule,
}) => {
  const [filter, setFilter] = useState<"all" | "core" | "elective" | "high">("all");

  const totalProposedCredits = proposedCourses.reduce((sum, c) => sum + c.credits, 0);
  const maxAllowedCredits = student.gpa < 2.0 ? 12 : student.gpa >= 3.6 ? 21 : 18;

  const filteredRecs = recommendations.filter((r) => {
    if (filter === "core") return r.is_core;
    if (filter === "elective") return !r.is_core;
    if (filter === "high") return r.match_percentage >= 85;
    return true;
  });

  return (
    <div className="p-4 space-y-4 max-w-5xl mx-auto w-full pb-8">
      {/* Title & Engine Explanation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <span>Explainable AI Course Recommender</span>
          </h2>
          <p className="text-xs text-slate-400 max-w-2xl mt-0.5">
            Multi-attribute decision optimization evaluating prerequisite DAGs, departmental alignment,
            standing constraints, and historical performance.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <button
            onClick={() => setFilter("all")}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-all shrink-0 ${
              filter === "all"
                ? "bg-indigo-600 text-white"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            All Matches ({recommendations.length})
          </button>
          <button
            onClick={() => setFilter("core")}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-all shrink-0 ${
              filter === "core"
                ? "bg-indigo-600 text-white"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            Major Core
          </button>
          <button
            onClick={() => setFilter("elective")}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-all shrink-0 ${
              filter === "elective"
                ? "bg-indigo-600 text-white"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            Electives
          </button>
          <button
            onClick={() => setFilter("high")}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-all shrink-0 ${
              filter === "high"
                ? "bg-indigo-600 text-white"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            Top Match (≥85%)
          </button>
        </div>
      </div>

      {/* 1. Proposed Schedule Builder Dock / Summary */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/30 to-slate-900 border border-indigo-500/30 p-4 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                Proposed Term Plan
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                Fall 2026 Registration
              </span>
            </div>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-xl font-bold font-mono text-white">
                {totalProposedCredits}{" "}
                <span className="text-xs text-slate-400 font-normal">
                  / {maxAllowedCredits} Max Credit Hours
                </span>
              </span>
              <span className="text-xs text-slate-400">
                ({proposedCourses.length} selected)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {proposedCourses.length > 0 && (
              <button
                onClick={onApplySchedule}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-600 hover:to-cyan-600 text-xs font-bold text-white shadow-md shadow-indigo-500/20 flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Calendar className="w-4 h-4" />
                <span>Apply to Timetable</span>
              </button>
            )}
          </div>
        </div>

        {/* Selected Course Chips */}
        {proposedCourses.length > 0 ? (
          <div className="mt-3 pt-3 border-t border-slate-800/80 flex flex-wrap gap-2">
            {proposedCourses.map((c) => (
              <span
                key={c.course_id}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs"
              >
                <strong className="font-mono">{c.course_id}</strong>
                <span className="max-w-[120px] truncate">{c.course_name}</span>
                <span className="text-[10px] text-indigo-400">({c.credits}cr)</span>
                <button
                  onClick={() => onToggleCourse(c)}
                  className="hover:text-rose-400 transition-colors cursor-pointer ml-1"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-xs text-slate-400 italic">
            Select courses from the AI recommendations below to assemble your upcoming semester schedule.
          </p>
        )}
      </div>

      {/* 2. Recommendation Cards List */}
      <div className="space-y-3">
        {filteredRecs.map((rec) => {
          const isSelected = proposedCourses.some((c) => c.course_id === rec.course_id);
          const isHighMatch = rec.match_percentage >= 85;

          return (
            <div
              key={rec.course_id}
              className={`rounded-2xl border p-4 transition-all duration-200 relative overflow-hidden ${
                isSelected
                  ? "bg-slate-900 border-indigo-500 shadow-lg shadow-indigo-500/10 ring-1 ring-indigo-500/50"
                  : "bg-slate-900 border-slate-800 hover:border-slate-700"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                {/* Course Details */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Match Badge */}
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-mono font-bold px-2.5 py-0.5 rounded-full ${
                        rec.match_percentage >= 90
                          ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                          : rec.match_percentage >= 75
                          ? "bg-indigo-500/15 text-indigo-300 border border-indigo-500/30"
                          : "bg-slate-800 text-slate-300 border border-slate-700"
                      }`}
                    >
                      <Sparkles className="w-3 h-3" />
                      {rec.match_percentage}% Match
                    </span>

                    <span className="font-mono font-bold text-white text-sm">
                      {rec.course_id}
                    </span>

                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                      {rec.credits} Credits
                    </span>

                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400">
                      Year {rec.year_level}
                    </span>

                    {rec.is_core ? (
                      <span className="text-[10px] px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 font-semibold">
                        Major Core
                      </span>
                    ) : (
                      <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 font-semibold">
                        Elective
                      </span>
                    )}

                    <span className="text-[10px] text-slate-400">
                      Difficulty: <strong className="text-slate-300">{rec.difficulty_rating}</strong>
                    </span>
                  </div>

                  {/* Course Title */}
                  <h3
                    onClick={() => onOpenCourseModal(rec.course_id)}
                    className="text-base font-bold text-white hover:text-indigo-400 cursor-pointer transition-colors mt-1.5 flex items-center gap-1.5"
                  >
                    <span>{rec.course_name}</span>
                    <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                  </h3>

                  <p className="text-xs text-slate-400 mt-0.5">
                    {rec.department_name}
                  </p>

                  {/* Explainability Rationale Chips */}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {rec.rationale.map((r, i) => (
                      <span
                        key={i}
                        className="text-[11px] px-2 py-0.5 rounded-md bg-slate-800/80 text-slate-300 border border-slate-700/60 flex items-center gap-1"
                      >
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span>{r}</span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Action Button */}
                <div className="shrink-0 flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800">
                  <div className="text-right hidden sm:block">
                    <span className="text-[10px] text-slate-500 block uppercase font-mono">
                      Algorithmic Score
                    </span>
                    <span className="font-mono text-sm font-bold text-indigo-300">
                      {rec.score} pts
                    </span>
                  </div>

                  <button
                    onClick={() => onToggleCourse(rec)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      isSelected
                        ? "bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 border border-rose-500/40"
                        : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20"
                    }`}
                  >
                    {isSelected ? (
                      <>
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Course</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
