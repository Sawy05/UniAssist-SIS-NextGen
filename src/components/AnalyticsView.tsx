import React, { useState } from "react";
import { AcademicAnalyticsData, Student } from "../types/sis";
import {
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  BarChart2,
  Clock,
  BookOpen,
  Award,
  ShieldAlert,
  Flame,
  Activity,
  Layers,
  ChevronDown,
} from "lucide-react";

interface AnalyticsViewProps {
  analytics: AcademicAnalyticsData | null;
  student: Student;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ analytics, student }) => {
  const [completedActions, setCompletedActions] = useState<Record<number, boolean>>({});

  if (!analytics) {
    return (
      <div className="p-8 text-center text-slate-400">
        <Activity className="w-8 h-8 mx-auto animate-pulse text-indigo-400 mb-2" />
        <p>Loading academic analytics...</p>
      </div>
    );
  }

  const { summaries, distribution, metrics, early_warning, top_courses } = analytics;
  const toggleAction = (idx: number) => {
    setCompletedActions((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const maxGradeCount = Math.max(...Object.values(distribution), 1);

  return (
    <div className="p-4 space-y-4 max-w-5xl mx-auto w-full pb-8">
      {/* View Title */}
      <div>
        <h2 className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-2">
          <BarChart2 className="w-5 h-5 text-indigo-400" />
          <span>Academic Performance & Early-Warning Analytics</span>
        </h2>
        <p className="text-xs text-slate-400">
          In-depth telemetry across historical terms, LMS engagement, and risk mitigation.
        </p>
      </div>

      {/* 1. Early-Warning Risk Assessment Card */}
      <div
        className={`rounded-2xl border p-4 sm:p-5 relative overflow-hidden ${
          early_warning.risk_score >= 40
            ? "bg-gradient-to-br from-slate-900 via-rose-950/20 to-slate-900 border-rose-500/40"
            : early_warning.risk_score >= 20
            ? "bg-gradient-to-br from-slate-900 via-amber-950/20 to-slate-900 border-amber-500/40"
            : "bg-gradient-to-br from-slate-900 via-indigo-950/20 to-slate-900 border-slate-800"
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div
              className={`p-2.5 rounded-xl shrink-0 ${
                early_warning.risk_score >= 40
                  ? "bg-rose-500/20 text-rose-400"
                  : early_warning.risk_score >= 20
                  ? "bg-amber-500/20 text-amber-400"
                  : "bg-emerald-500/20 text-emerald-400"
              }`}
            >
              {early_warning.risk_score >= 30 ? (
                <ShieldAlert className="w-6 h-6" />
              ) : (
                <CheckCircle2 className="w-6 h-6" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Risk Diagnostic Engine
                </span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                    early_warning.risk_score >= 60
                      ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                      : early_warning.risk_score >= 40
                      ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                      : early_warning.risk_score >= 20
                      ? "bg-yellow-500/20 text-yellow-300 border border-yellow-500/30"
                      : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                  }`}
                >
                  {early_warning.risk_level}
                </span>
              </div>
              <h3 className="text-sm sm:text-base font-bold text-white mt-0.5">
                Composite Vulnerability Score: {early_warning.risk_score} / 100
              </h3>
            </div>
          </div>

          {/* Risk Meter Bar */}
          <div className="sm:w-48">
            <div className="flex justify-between text-[11px] text-slate-400 mb-1">
              <span>Risk Level</span>
              <span className="font-mono font-bold text-slate-200">
                {early_warning.risk_score}%
              </span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  early_warning.risk_score >= 50
                    ? "bg-gradient-to-r from-amber-500 to-rose-500"
                    : early_warning.risk_score >= 25
                    ? "bg-gradient-to-r from-emerald-500 to-amber-500"
                    : "bg-emerald-500"
                }`}
                style={{ width: `${early_warning.risk_score}%` }}
              />
            </div>
          </div>
        </div>

        {/* Risk Flags List */}
        {early_warning.risk_flags.length > 0 && (
          <div className="mt-4 pt-3 border-t border-slate-800/80 space-y-1.5">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Identified Risk Vulnerabilities
            </span>
            {early_warning.risk_flags.map((flag, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 text-xs text-amber-300/90 bg-amber-500/10 px-2.5 py-1.5 rounded-lg border border-amber-500/20"
              >
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                <span>{flag}</span>
              </div>
            ))}
          </div>
        )}

        {/* Advisor Action Plan */}
        <div className="mt-4 pt-3 border-t border-slate-800/80">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
            Personalized Academic Advisor Action Plan
          </span>
          <div className="space-y-1.5">
            {early_warning.action_plan.map((action, idx) => {
              const done = !!completedActions[idx];
              return (
                <button
                  key={idx}
                  onClick={() => toggleAction(idx)}
                  className={`w-full text-left flex items-start gap-2.5 p-2 rounded-xl transition-all cursor-pointer border ${
                    done
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300 line-through"
                      : "bg-slate-800/50 hover:bg-slate-800 border-slate-700/60 text-slate-200"
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-md border mt-0.5 flex items-center justify-center shrink-0 ${
                      done
                        ? "bg-emerald-500 border-emerald-400 text-slate-950"
                        : "border-slate-500"
                    }`}
                  >
                    {done && <CheckCircle2 className="w-3.5 h-3.5" />}
                  </div>
                  <span className="text-xs flex-1">{action}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Semester GPA Trajectory Chart */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 sm:p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-400" />
              <span>Term GPA Trajectory</span>
            </h3>
            <p className="text-xs text-slate-400">
              Semester GPA trend progression across completed academic sessions.
            </p>
          </div>
          <div className="hidden sm:flex items-center gap-3 text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-indigo-500" />
              <span>Term GPA</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-0.5 bg-emerald-400" />
              <span>Dean's List (3.65)</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-0.5 bg-amber-400" />
              <span>Good Standing (2.00)</span>
            </span>
          </div>
        </div>

        {/* Visual Bar Graph */}
        {summaries.length === 0 ? (
          <div className="h-32 flex items-center justify-center text-xs text-slate-500">
            Freshman semester in progress. No previous terms recorded.
          </div>
        ) : (
          <div className="space-y-3 pt-2">
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5 items-end h-40 pb-2 border-b border-slate-800">
              {summaries.map((item, idx) => {
                const heightPct = Math.min(100, Math.max(15, (item.semester_gpa / 4.0) * 100));
                const isHonors = item.semester_gpa >= 3.65;
                const isFailing = item.semester_gpa < 2.0;

                return (
                  <div key={idx} className="flex flex-col items-center h-full justify-end group">
                    <span className="text-[11px] font-mono font-bold text-slate-200 mb-1 group-hover:text-indigo-400 transition-colors">
                      {item.semester_gpa.toFixed(2)}
                    </span>
                    <div className="w-full bg-slate-800/60 rounded-t-lg h-full max-h-32 flex items-end p-0.5">
                      <div
                        className={`w-full rounded-t-md transition-all duration-500 ${
                          isHonors
                            ? "bg-gradient-to-t from-emerald-600 to-teal-400 shadow-lg shadow-emerald-500/20"
                            : isFailing
                            ? "bg-gradient-to-t from-rose-600 to-amber-500"
                            : "bg-gradient-to-t from-indigo-600 to-blue-400"
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1 truncate max-w-full">
                      {item.semester.split(" ")[0]} '{item.semester.split(" ")[1]?.slice(2)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-400 px-1 pt-1">
              <span>Overall Average Numeric: <strong className="text-white font-mono">{metrics.overall_avg_numeric}%</strong></span>
              <span>Total Credits Earned: <strong className="text-white font-mono">{metrics.total_credits_passed} cr</strong></span>
            </div>
          </div>
        )}
      </div>

      {/* 3. Letter Grade Distribution & Learning Telemetry */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Grade Distribution Histogram */}
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-3">
            <Layers className="w-4 h-4 text-purple-400" />
            <span>Grade Distribution Histogram</span>
          </h3>

          <div className="space-y-1.5">
            {Object.entries(distribution).map(([letter, count]) => {
              const barPct = (count / maxGradeCount) * 100;
              const isPassing = letter !== "F" && letter !== "D";

              return (
                <div key={letter} className="flex items-center gap-2 text-xs">
                  <span className="w-7 font-mono font-bold text-slate-300 shrink-0">
                    {letter}
                  </span>
                  <div className="flex-1 bg-slate-800/80 rounded-md h-4 overflow-hidden p-0.5">
                    <div
                      className={`h-full rounded-sm transition-all duration-300 ${
                        letter.startsWith("A")
                          ? "bg-emerald-500"
                          : letter.startsWith("B")
                          ? "bg-indigo-500"
                          : letter.startsWith("C")
                          ? "bg-blue-500"
                          : letter === "D"
                          ? "bg-amber-500"
                          : "bg-rose-500"
                      }`}
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                  <span className="w-5 text-right font-mono text-[11px] text-slate-400">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Learning Engagement Telemetry */}
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-3">
              <Activity className="w-4 h-4 text-cyan-400" />
              <span>Learning Habits & LMS Telemetry</span>
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-slate-800/50 border border-slate-700/50">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">
                  Study Hours / Week
                </span>
                <div className="text-xl font-bold font-mono text-white mt-1">
                  {metrics.avg_study_hrs} <span className="text-xs text-slate-400">hrs</span>
                </div>
                <span className="text-[10px] text-indigo-400">Outside lecture load</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-800/50 border border-slate-700/50">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">
                  LMS Logins / Week
                </span>
                <div className="text-xl font-bold font-mono text-white mt-1">
                  {metrics.avg_lms_logins} <span className="text-xs text-slate-400">sessions</span>
                </div>
                <span className="text-[10px] text-cyan-400">Portal engagement</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-800/50 border border-slate-700/50">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">
                  Late Submissions
                </span>
                <div className="text-xl font-bold font-mono text-white mt-1">
                  {metrics.total_late_submissions}
                </div>
                <span
                  className={`text-[10px] ${
                    metrics.total_late_submissions > 2 ? "text-amber-400" : "text-emerald-400"
                  }`}
                >
                  {metrics.total_late_submissions > 2 ? "Needs attention" : "Acceptable record"}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-800/50 border border-slate-700/50">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">
                  Peak Study Period
                </span>
                <div className="text-sm font-bold text-white mt-1">
                  {metrics.preferred_study_period}
                </div>
                <span className="text-[10px] text-purple-400">Optimal cognitive window</span>
              </div>
            </div>
          </div>

          {/* Top Courses Spotlight */}
          {top_courses.length > 0 && (
            <div className="mt-4 pt-3 border-t border-slate-800">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                Top Performing Course Highlights
              </span>
              <div className="space-y-1.5">
                {top_courses.map((c) => (
                  <div
                    key={c.course_id}
                    className="flex items-center justify-between text-xs p-2 rounded-lg bg-slate-800/40 border border-slate-700/40"
                  >
                    <div className="truncate mr-2">
                      <span className="font-mono font-bold text-indigo-300 mr-1.5">
                        {c.course_id}
                      </span>
                      <span className="text-slate-300 truncate">{c.course_name}</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="font-mono text-slate-400">{c.numeric_grade}%</span>
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold font-mono text-[11px]">
                        {c.letter_grade}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
