import React, { useState } from "react";
import { Student } from "../types/sis";
import {
  Users,
  Search,
  X,
  Check,
  Award,
  AlertTriangle,
  Brain,
  ShieldCheck,
  GraduationCap,
} from "lucide-react";
import { STUDENTS } from "../data/sisMockData";

interface StudentSwitcherModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeStudentId: string;
  onSelectStudent: (studentId: string) => void;
}

export const StudentSwitcherModal: React.FC<StudentSwitcherModalProps> = ({
  isOpen,
  onClose,
  activeStudentId,
  onSelectStudent,
}) => {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "freshman" | "senior" | "honors" | "at_risk">("all");

  if (!isOpen) return null;

  const filteredStudents = STUDENTS.filter((s) => {
    const q = search.toLowerCase();
    const matchesSearch =
      s.student_name.toLowerCase().includes(q) ||
      s.student_id.toLowerCase().includes(q) ||
      s.department_name.toLowerCase().includes(q);

    if (!matchesSearch) return false;

    if (filter === "freshman") return s.year_level === 1;
    if (filter === "senior") return s.year_level === 4;
    if (filter === "honors") return s.gpa >= 3.65;
    if (filter === "at_risk") return s.gpa < 2.0;

    return true;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/15 text-indigo-400">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white">
                Select Active Student Persona
              </h3>
              <p className="text-xs text-slate-400">
                Switch profiles to recalculate recommendations, DAG roadmap, and analytics.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Filter Pills */}
        <div className="p-3 border-b border-slate-800/80 space-y-2 shrink-0 bg-slate-950/40">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by student name, ID (e.g. FCDS2026), or major..."
              className="w-full bg-slate-900 border border-slate-800 text-xs text-white rounded-xl pl-9 pr-3 py-2 focus:outline-none focus:ring-1 focus:ring-indigo-500 placeholder-slate-500"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              onClick={() => setFilter("all")}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
                filter === "all"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              All Profiles ({STUDENTS.length})
            </button>
            <button
              onClick={() => setFilter("freshman")}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
                filter === "freshman"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              Freshmen (Y1)
            </button>
            <button
              onClick={() => setFilter("senior")}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
                filter === "senior"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              Seniors (Y4)
            </button>
            <button
              onClick={() => setFilter("honors")}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
                filter === "honors"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              Dean's List (≥3.65)
            </button>
            <button
              onClick={() => setFilter("at_risk")}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
                filter === "at_risk"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              At-Risk (GPA &lt; 2.0)
            </button>
          </div>
        </div>

        {/* Students List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
          {filteredStudents.map((s) => {
            const isSelected = s.student_id === activeStudentId;
            const isDean = s.academic_standing === "Dean's List";
            const isAtRisk =
              s.academic_standing === "Academic Warning" ||
              s.academic_standing === "Academic Probation";

            return (
              <div
                key={s.student_id}
                onClick={() => {
                  onSelectStudent(s.student_id);
                  onClose();
                }}
                className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                  isSelected
                    ? "bg-indigo-950/40 border-indigo-500 shadow-md ring-1 ring-indigo-500/50"
                    : "bg-slate-850 hover:bg-slate-800 border-slate-800"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-sm font-bold text-white shrink-0">
                    {s.student_name
                      .split(" ")
                      .slice(0, 2)
                      .map((n) => n[0])
                      .join("")}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-bold text-white truncate">
                        {s.student_name}
                      </h4>
                      <span className="font-mono text-[10px] text-slate-400">
                        {s.student_id}
                      </span>
                    </div>

                    <p className="text-[11px] text-indigo-300 truncate">
                      {s.department_name} • Year {s.year_level}
                    </p>

                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isDean
                            ? "bg-amber-500/15 text-amber-300"
                            : isAtRisk
                            ? "bg-rose-500/15 text-rose-300"
                            : "bg-emerald-500/15 text-emerald-300"
                        }`}
                      >
                        {s.academic_standing}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        CGPA: <strong className="text-white font-mono">{s.gpa.toFixed(2)}</strong>
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {s.mbti} • {s.learning_style}
                      </span>
                    </div>
                  </div>
                </div>

                {isSelected && (
                  <div className="p-1 rounded-full bg-indigo-500 text-white shrink-0">
                    <Check className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
