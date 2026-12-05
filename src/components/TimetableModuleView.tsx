import React, { useState } from "react";
import { Student, TimetableSession, CourseRecommendation } from "../types/sis";
import {
  Calendar,
  Clock,
  MapPin,
  User,
  Users,
  Sparkles,
  Download,
  FileSpreadsheet,
  AlertTriangle,
  CheckCircle2,
  Filter,
  Layers,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import {
  generateICalendarData,
  detectTimetableConflicts,
} from "../services/sisEngine";
import { DEPARTMENTS, MASTER_TIMETABLE_SESSIONS } from "../data/sisMockData";

interface TimetableModuleViewProps {
  student: Student;
  personalSessions: TimetableSession[];
  proposedCourses: CourseRecommendation[];
}

export const TimetableModuleView: React.FC<TimetableModuleViewProps> = ({
  student,
  personalSessions,
  proposedCourses,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<"personal" | "groups" | "recommended" | "conflicts">("personal");
  const [selectedDept, setSelectedDept] = useState(student.department_id);
  const [selectedYear, setSelectedYear] = useState<number>(student.year_level);
  const [selectedGroup, setSelectedGroup] = useState<number>(1);

  const daysOfWeek: TimetableSession["day_of_week"][] = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
  ];

  const periods: { period: 1 | 2 | 3 | 4; label: string; time: string }[] = [
    { period: 1, label: "Period 1", time: "08:30 – 10:30" },
    { period: 2, label: "Period 2", time: "10:45 – 12:45" },
    { period: 3, label: "Period 3", time: "13:00 – 15:00" },
    { period: 4, label: "Period 4", time: "15:15 – 17:15" },
  ];

  // Derive sessions depending on active sub-tab
  let displayedSessions: TimetableSession[] = [];
  if (activeSubTab === "personal") {
    displayedSessions = personalSessions;
  } else if (activeSubTab === "groups") {
    displayedSessions = MASTER_TIMETABLE_SESSIONS.filter(
      (s) => s.department_id === selectedDept && s.year_level === selectedYear
    );
  } else if (activeSubTab === "recommended" || activeSubTab === "conflicts") {
    // combine personal + any sessions matching proposed courses with deduplication
    const proposedCodes = new Set(proposedCourses.map((c) => c.course_id));
    const extraSessions = MASTER_TIMETABLE_SESSIONS.filter((s) => proposedCodes.has(s.course_id));
    const sessionMap = new Map<string, TimetableSession>();
    for (const s of [...personalSessions, ...extraSessions]) {
      sessionMap.set(s.session_id, s);
    }
    displayedSessions = Array.from(sessionMap.values());
  }

  // Conflict inspection
  const conflictReport = detectTimetableConflicts(displayedSessions);

  // ICS Download Handler
  const handleDownloadICS = () => {
    const icsContent = generateICalendarData(displayedSessions, student.student_name);
    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `UniAssist_${student.student_id}_Timetable.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // CSV Download Handler
  const handleDownloadCSV = () => {
    const headers = [
      "Day",
      "Period",
      "Time Slot",
      "Course Code",
      "Course Name",
      "Type",
      "Credits",
      "Room",
      "Building",
      "Instructor",
    ];
    const rows = displayedSessions.map((s) => [
      s.day_of_week,
      s.period,
      `${s.start_time}-${s.end_time}`,
      s.course_id,
      `"${s.course_name}"`,
      s.session_type,
      s.credits,
      `"${s.room_number}"`,
      `"${s.building}"`,
      `"${s.instructor_name}"`,
    ]);
    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `UniAssist_${student.student_id}_Timetable.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-4 space-y-4 max-w-5xl mx-auto w-full pb-8">
      {/* Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <Calendar className="w-5 h-5 text-indigo-400" />
            <span>Academic Timetable & Schedule Engine</span>
          </h2>
          <p className="text-xs text-slate-400">
            Fall 2026 weekly lecture matrix, lab locations, and automated conflict detection.
          </p>
        </div>

        {/* Export Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleDownloadICS}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 flex items-center gap-1.5 cursor-pointer transition-all"
            title="Download Apple / Google / Outlook Calendar .ics"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Export .ICS</span>
          </button>
          <button
            onClick={handleDownloadCSV}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 flex items-center gap-1.5 cursor-pointer transition-all"
            title="Download CSV spreadsheet"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex bg-slate-900 border border-slate-800 p-1 rounded-xl gap-1">
        <button
          onClick={() => setActiveSubTab("personal")}
          className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeSubTab === "personal"
              ? "bg-indigo-600 text-white shadow-sm"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <User className="w-3.5 h-3.5" />
          <span>My Timetable</span>
        </button>

        <button
          onClick={() => setActiveSubTab("groups")}
          className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeSubTab === "groups"
              ? "bg-indigo-600 text-white shadow-sm"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>All Groups</span>
        </button>

        <button
          onClick={() => setActiveSubTab("recommended")}
          className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeSubTab === "recommended"
              ? "bg-indigo-600 text-white shadow-sm"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI Preview ({proposedCourses.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab("conflicts")}
          className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeSubTab === "conflicts"
              ? "bg-indigo-600 text-white shadow-sm"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <AlertTriangle
            className={`w-3.5 h-3.5 ${
              conflictReport.hasConflict ? "text-amber-400" : "text-emerald-400"
            }`}
          />
          <span>Clashes ({conflictReport.conflictingPairs.length})</span>
        </button>
      </div>

      {/* Filter Controls for All Groups view */}
      {activeSubTab === "groups" && (
        <div className="flex flex-wrap items-center gap-2 p-3 bg-slate-900 border border-slate-800 rounded-xl">
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-400">Department:</span>
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="bg-slate-800 border border-slate-700 text-xs text-white rounded-lg px-2.5 py-1 focus:ring-1 focus:ring-indigo-500"
            >
              {DEPARTMENTS.map((d) => (
                <option key={d.department_id} value={d.department_id}>
                  {d.department_name} ({d.code_prefix})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-400">Year Level:</span>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value, 10))}
              className="bg-slate-800 border border-slate-700 text-xs text-white rounded-lg px-2.5 py-1 focus:ring-1 focus:ring-indigo-500"
            >
              {[1, 2, 3, 4].map((y) => (
                <option key={y} value={y}>
                  Year {y}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-400">Group:</span>
            <select
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(parseInt(e.target.value, 10))}
              className="bg-slate-800 border border-slate-700 text-xs text-white rounded-lg px-2.5 py-1 focus:ring-1 focus:ring-indigo-500"
            >
              {[1, 2, 3, 4].map((g) => (
                <option key={g} value={g}>
                  Group {g}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Conflict Alert Banner */}
      {conflictReport.hasConflict ? (
        <div className="rounded-xl bg-amber-500/10 border border-amber-500/40 p-3 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider">
              Time Slot Conflict Detected ({conflictReport.conflictingPairs.length} clashes)
            </h4>
            <div className="space-y-1 mt-1 text-xs text-slate-300">
              {conflictReport.conflictingPairs.map((p, idx) => (
                <p key={idx} className="text-amber-200/90">
                  • {p.reason}
                </p>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-2.5 flex items-center gap-2 text-xs text-emerald-300">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Zero Schedule Clashes — All registered sessions have dedicated periods & rooms.</span>
        </div>
      )}

      {/* Weekly Schedule Visual Matrix */}
      <div className="space-y-3">
        {daysOfWeek.map((day) => {
          const daySessions = displayedSessions.filter((s) => s.day_of_week === day);

          return (
            <div
              key={day}
              className="rounded-xl bg-slate-900 border border-slate-800 p-3.5 space-y-2.5"
            >
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-500" />
                  {day}
                </span>
                <span className="text-[11px] text-slate-400 font-mono">
                  {daySessions.length} session{daySessions.length !== 1 ? "s" : ""}
                </span>
              </div>

              {daySessions.length === 0 ? (
                <div className="py-3 text-center text-xs text-slate-500 italic">
                  No sessions scheduled for this day (Free Study / Project Research).
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {daySessions.map((session, sIdx) => {
                    const isLecture = session.session_type === "Lecture";
                    const isLab = session.session_type === "Lab";

                    return (
                      <div
                        key={`${session.session_id}-${sIdx}`}
                        className={`p-3 rounded-xl border transition-all ${
                          isLecture
                            ? "bg-slate-800/60 border-indigo-500/30"
                            : isLab
                            ? "bg-slate-800/60 border-emerald-500/30"
                            : "bg-slate-800/60 border-purple-500/30"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                              isLecture
                                ? "bg-indigo-500/20 text-indigo-300"
                                : isLab
                                ? "bg-emerald-500/20 text-emerald-300"
                                : "bg-purple-500/20 text-purple-300"
                            }`}
                          >
                            {session.session_type.toUpperCase()}
                          </span>
                          <span className="text-xs font-mono font-bold text-slate-300 flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-400" />
                            {session.start_time} - {session.end_time}
                          </span>
                        </div>

                        <div className="mt-1.5">
                          <h4 className="text-xs font-bold text-white truncate">
                            <span className="font-mono text-indigo-300 mr-1">
                              {session.course_id}
                            </span>
                            {session.course_name}
                          </h4>
                        </div>

                        <div className="mt-2 pt-2 border-t border-slate-700/40 flex flex-wrap items-center justify-between text-[11px] text-slate-400 gap-1">
                          <span className="flex items-center gap-1 truncate">
                            <MapPin className="w-3 h-3 text-cyan-400 shrink-0" />
                            <span className="truncate">{session.room_number}</span>
                          </span>
                          <span className="text-slate-300 truncate font-medium">
                            {session.instructor_name}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
