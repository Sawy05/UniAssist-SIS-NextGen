import React from "react";
import { Student, UserRole } from "../types/sis";
import {
  GraduationCap,
  Users,
  Smartphone,
  Monitor,
  Bell,
  Sparkles,
  ShieldAlert,
  Award,
} from "lucide-react";

interface HeaderProps {
  student: Student;
  activeRole: UserRole;
  onChangeRole: (role: UserRole) => void;
  onOpenSwitcher: () => void;
  isExpandedView: boolean;
  onToggleExpandedView: () => void;
  onSelectTab: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  student,
  activeRole,
  onChangeRole,
  onOpenSwitcher,
  isExpandedView,
  onToggleExpandedView,
  onSelectTab,
}) => {
  const isAtRisk =
    student.academic_standing === "Academic Warning" ||
    student.academic_standing === "Academic Probation";

  return (
    <header className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800/80 px-4 py-3 sticky top-0 z-40">
      <div className="flex items-center justify-between gap-3">
        {/* Brand & Faculty Info */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-blue-600 to-cyan-400 p-0.5 flex items-center justify-center shadow-lg shadow-indigo-500/20 shrink-0">
            <div className="w-full h-full bg-slate-900 rounded-[10px] flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-indigo-400" />
            </div>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-sm tracking-tight text-white flex items-center gap-1.5">
                UniAssist <span className="text-xs px-1.5 py-0.5 rounded-md bg-indigo-500/20 text-indigo-400 font-semibold border border-indigo-500/30">SIS</span>
              </span>
              <span className="hidden sm:inline-block text-[11px] text-slate-400 border-l border-slate-700 pl-2">
                Faculty of Computers & AI
              </span>
            </div>
            <p className="text-[11px] text-slate-400 truncate">
              {student.department_name} • Year {student.year_level}
            </p>
          </div>
        </div>

        {/* Action Controls & Student Pill */}
        <div className="flex items-center gap-2">
          {/* Phase 3 Role Switcher */}
          <div className="flex items-center bg-slate-950/90 border border-slate-800 rounded-xl p-0.5">
            {(["student", "instructor", "admin"] as UserRole[]).map((role) => (
              <button
                key={role}
                onClick={() => onChangeRole(role)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold capitalize transition-all cursor-pointer ${
                  activeRole === role
                    ? role === "instructor"
                      ? "bg-emerald-600 text-white shadow"
                      : role === "admin"
                      ? "bg-cyan-600 text-white shadow"
                      : "bg-indigo-600 text-white shadow"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {role}
              </button>
            ))}
          </div>

          {/* Viewport Toggle (Mobile Shell vs Desktop Mode) */}
          <button
            onClick={onToggleExpandedView}
            title={isExpandedView ? "Switch to Phone Shell" : "Switch to Full Desktop View"}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-slate-800/80 text-slate-300 hover:text-white hover:bg-slate-700 border border-slate-700/60 transition-all cursor-pointer"
          >
            {isExpandedView ? (
              <>
                <Smartphone className="w-3.5 h-3.5 text-cyan-400" />
                <span>Phone Shell</span>
              </>
            ) : (
              <>
                <Monitor className="w-3.5 h-3.5 text-indigo-400" />
                <span>Desktop View</span>
              </>
            )}
          </button>

          {/* Student Profile Switcher Trigger */}
          {activeRole === "student" && (
            <button
              onClick={onOpenSwitcher}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700/90 border border-slate-700/80 transition-all group cursor-pointer"
              title="Switch Active Student Persona"
            >
              <div className="relative">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-xs font-bold text-white shadow-inner">
                  {student.student_name
                    .split(" ")
                    .slice(0, 2)
                    .map((n) => n[0])
                    .join("")}
                </div>
                {isAtRisk ? (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-500 ring-2 ring-slate-900" />
                ) : (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-slate-900" />
                )}
              </div>

              <div className="text-left hidden xs:block">
                <div className="text-xs font-semibold text-slate-200 group-hover:text-white flex items-center gap-1">
                  <span className="max-w-[100px] truncate">{student.student_name.split(" ")[0]}</span>
                  <Users className="w-3 h-3 text-slate-400 group-hover:text-indigo-400" />
                </div>
                <div className="text-[10px] text-slate-400 flex items-center gap-1">
                  <span>GPA</span>
                  <span
                    className={`font-mono font-bold ${
                      student.gpa >= 3.65
                        ? "text-emerald-400"
                        : student.gpa >= 2.0
                        ? "text-blue-400"
                        : "text-amber-400"
                    }`}
                  >
                    {student.gpa.toFixed(2)}
                  </span>
                </div>
              </div>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
