import React, { useEffect, useState } from "react";
import { AdminOverviewData } from "../types/sis";
import { fetchAdminOverview } from "../services/apiClient";
import {
  ShieldCheck,
  Users,
  BookOpen,
  Calendar,
  Database,
  CheckCircle2,
  Award,
} from "lucide-react";

export const AdminDashboardView: React.FC = () => {
  const [data, setData] = useState<AdminOverviewData | null>(null);

  useEffect(() => {
    fetchAdminOverview().then(setData).catch(() => {});
  }, []);

  if (!data) {
    return (
      <div className="p-8 text-center text-xs text-slate-400">
        Loading institutional Phase 3 analytics...
      </div>
    );
  }

  const { stats } = data;
  const maxDeptCount = Math.max(1, ...Object.values(data.department_enrollment));

  return (
    <div className="p-4 space-y-4 max-w-6xl mx-auto w-full pb-12">
      <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950/30 to-slate-900 border border-slate-800 p-4">
        <div className="flex items-center gap-2.5 mb-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h1 className="text-base font-bold text-white">
              Institutional Admin & CP-SAT Solver Overview
            </h1>
            <p className="text-xs text-slate-400">
              Live telemetry from Phase 3 SQLite dataset ({stats.total_grades_logged.toLocaleString()} logged grades)
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3">
            <div className="text-[11px] text-slate-400 flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-indigo-400" /> Students
            </div>
            <div className="text-xl font-bold text-white mt-0.5">
              {stats.total_students.toLocaleString()}
            </div>
          </div>
          <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3">
            <div className="text-[11px] text-slate-400 flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-emerald-400" /> Faculty & TAs
            </div>
            <div className="text-xl font-bold text-emerald-400 mt-0.5">
              {stats.total_instructors}
            </div>
            <div className="text-[10px] text-slate-500">
              {data.instructor_breakdown.professors} Profs • {data.instructor_breakdown.tas} TAs
            </div>
          </div>
          <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3">
            <div className="text-[11px] text-slate-400 flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5 text-cyan-400" /> Courses & Sections
            </div>
            <div className="text-xl font-bold text-cyan-400 mt-0.5">{stats.total_courses}</div>
            <div className="text-[10px] text-slate-500">{stats.total_sections} active sections</div>
          </div>
          <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3">
            <div className="text-[11px] text-slate-400 flex items-center gap-1">
              <Database className="w-3.5 h-3.5 text-amber-400" /> AI Knowledge Base
            </div>
            <div className="text-xl font-bold text-amber-400 mt-0.5">
              {stats.knowledge_base_qa_count}
            </div>
            <div className="text-[10px] text-slate-500">Verified advising Q&As</div>
          </div>
        </div>
      </div>

      {/* Department & Standing Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 space-y-3">
          <h2 className="text-sm font-bold text-white">Department Enrollment</h2>
          <div className="space-y-2.5">
            {Object.entries(data.department_enrollment).map(([dept, count]) => (
              <div key={dept} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-slate-200">{dept}</span>
                  <span className="font-mono text-indigo-300">{count.toLocaleString()}</span>
                </div>
                <div className="h-2 rounded-full bg-slate-950 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full"
                    style={{ width: `${Math.round((count / maxDeptCount) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 space-y-3">
          <h2 className="text-sm font-bold text-white">Academic Standing Distribution</h2>
          <div className="grid grid-cols-2 gap-2.5">
            {Object.entries(data.standings).map(([standing, count]) => (
              <div
                key={standing}
                className="rounded-xl bg-slate-950 border border-slate-800 p-3 flex flex-col justify-between"
              >
                <span className="text-xs text-slate-400">{standing}</span>
                <span className="text-lg font-bold text-white mt-1">
                  {count.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Published Timetables */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 space-y-3">
        <h2 className="text-sm font-bold text-white flex items-center gap-2">
          <Calendar className="w-4 h-4 text-cyan-400" /> Published CP-SAT Master Timetables
        </h2>
        <div className="space-y-2">
          {data.published_timetables.map((tt) => (
            <div
              key={tt.timetable_id}
              className="rounded-xl bg-slate-950 border border-slate-800 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
            >
              <div>
                <div className="font-bold text-white">
                  {tt.academic_year} • {tt.semester} ({tt.timetable_id})
                </div>
                <div className="text-slate-400">
                  Solver: {tt.solver_status} • Wall time: {tt.wall_time_ms ?? 0}ms • Sessions:{" "}
                  {stats.total_sessions}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {tt.constraint_audit_passed ? "0 Hard Conflicts" : "Audit Pending"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
