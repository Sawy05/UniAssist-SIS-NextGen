import React, { useState, useEffect } from "react";
import { Student, GPASimulationCourse, GPASimulationResult } from "../types/sis";
import {
  Calculator,
  Plus,
  Trash2,
  TrendingUp,
  TrendingDown,
  Award,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { simulateGPA, GRADE_POINTS_MAP } from "../services/sisEngine";
import confetti from "canvas-confetti";

interface GPASimulatorViewProps {
  student: Student;
}

export const GPASimulatorView: React.FC<GPASimulatorViewProps> = ({ student }) => {
  const [courses, setCourses] = useState<GPASimulationCourse[]>([
    {
      id: "sim-1",
      course_id: "DSAI301",
      course_name: "Deep Learning & Neural Networks",
      credits: 3,
      target_grade: "A",
    },
    {
      id: "sim-2",
      course_id: "CS311",
      course_name: "Operating Systems & Concurrency",
      credits: 3,
      target_grade: "B+",
    },
    {
      id: "sim-3",
      course_id: "SEIS301",
      course_name: "Full-Stack Web Engineering",
      credits: 3,
      target_grade: "A-",
    },
    {
      id: "sim-4",
      course_id: "DSAI302",
      course_name: "Big Data Systems & Apache Spark",
      credits: 3,
      target_grade: "A",
    },
  ]);

  const [result, setResult] = useState<GPASimulationResult>(() =>
    simulateGPA(student.student_id, courses)
  );

  useEffect(() => {
    const res = simulateGPA(student.student_id, courses);
    setResult(res);

    // If student just crossed into Dean's List, trigger celebratory confetti
    if (res.projected_cumulative_gpa >= 3.65 && student.gpa < 3.65) {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch (err) {
        // ignore
      }
    }
  }, [courses, student]);

  const handleGradeChange = (id: string, grade: string) => {
    setCourses((prev) =>
      prev.map((c) => (c.id === id ? { ...c, target_grade: grade } : c))
    );
  };

  const handleCreditsChange = (id: string, credits: number) => {
    setCourses((prev) =>
      prev.map((c) => (c.id === id ? { ...c, credits } : c))
    );
  };

  const handleRemoveCourse = (id: string) => {
    setCourses((prev) => prev.filter((c) => c.id !== id));
  };

  const handleAddCourse = () => {
    const nextIdx = courses.length + 1;
    setCourses((prev) => [
      ...prev,
      {
        id: `sim-${Date.now()}`,
        course_id: `ELEC${nextIdx}01`,
        course_name: `Elective Course ${nextIdx}`,
        credits: 3,
        target_grade: "A",
      },
    ]);
  };

  // Presets
  const applyPreset = (preset: "all_a" | "all_b" | "baseline_c") => {
    const grade = preset === "all_a" ? "A+" : preset === "all_b" ? "B+" : "C";
    setCourses((prev) => prev.map((c) => ({ ...c, target_grade: grade })));
    if (preset === "all_a") {
      try {
        confetti({
          particleCount: 60,
          spread: 60,
          origin: { y: 0.5 },
        });
      } catch (err) {}
    }
  };

  const isPositiveDelta = result.gpa_delta >= 0;
  const isDean = result.projected_standing === "Dean's List";

  return (
    <div className="p-4 space-y-4 max-w-5xl mx-auto w-full pb-8">
      {/* Title */}
      <div>
        <h2 className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-2">
          <Calculator className="w-5 h-5 text-indigo-400" />
          <span>Interactive What-If GPA Simulator</span>
        </h2>
        <p className="text-xs text-slate-400">
          Model potential course outcomes, projected cumulative CGPA, and honors threshold progression.
        </p>
      </div>

      {/* 1. Projection Output Hero Card */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 p-4 sm:p-5 shadow-xl relative overflow-hidden">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {/* Current CGPA */}
          <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-700/50">
            <span className="text-[10px] text-slate-400 uppercase font-semibold">
              Current Benchmark
            </span>
            <div className="text-xl sm:text-2xl font-bold font-mono text-slate-200 mt-1">
              {result.current_gpa.toFixed(2)}
            </div>
            <span className="text-[11px] text-slate-400">
              {result.current_credits} earned cr
            </span>
          </div>

          {/* Simulated Term GPA */}
          <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-700/50">
            <span className="text-[10px] text-indigo-400 uppercase font-semibold">
              Simulated Term GPA
            </span>
            <div className="text-xl sm:text-2xl font-bold font-mono text-indigo-300 mt-1">
              {result.simulated_term_gpa.toFixed(2)}
            </div>
            <span className="text-[11px] text-indigo-400">
              {result.simulated_term_credits} credits load
            </span>
          </div>

          {/* Projected Cumulative GPA */}
          <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-700/50">
            <span className="text-[10px] text-slate-400 uppercase font-semibold">
              Projected Cumulative
            </span>
            <div
              className={`text-xl sm:text-2xl font-bold font-mono mt-1 ${
                isDean
                  ? "text-emerald-400"
                  : result.projected_cumulative_gpa >= 2.0
                  ? "text-blue-400"
                  : "text-amber-400"
              }`}
            >
              {result.projected_cumulative_gpa.toFixed(2)}
            </div>
            <span className="text-[11px] text-slate-400">
              Total {result.projected_cumulative_credits} cr
            </span>
          </div>

          {/* GPA Delta (+/-) */}
          <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-700/50">
            <span className="text-[10px] text-slate-400 uppercase font-semibold">
              Projected Delta
            </span>
            <div
              className={`text-xl sm:text-2xl font-bold font-mono mt-1 flex items-center gap-1 ${
                isPositiveDelta ? "text-emerald-400" : "text-rose-400"
              }`}
            >
              {isPositiveDelta ? (
                <TrendingUp className="w-5 h-5 text-emerald-400" />
              ) : (
                <TrendingDown className="w-5 h-5 text-rose-400" />
              )}
              <span>
                {isPositiveDelta ? "+" : ""}
                {result.gpa_delta.toFixed(2)}
              </span>
            </div>
            <span className="text-[11px] text-slate-400">Cumulative impact</span>
          </div>
        </div>

        {/* Standing & Honors Banner */}
        <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Projected Standing:</span>
            <span
              className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                isDean
                  ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                  : result.projected_standing === "Good Standing"
                  ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                  : "bg-rose-500/15 text-rose-300 border-rose-500/30"
              }`}
            >
              {result.projected_standing}
            </span>
          </div>
          <span className="text-xs text-indigo-300 font-medium">
            {result.honors_status}
          </span>
        </div>
      </div>

      {/* 2. Fast Presets & Course Adder */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <span className="text-xs text-slate-400 font-medium mr-1">Presets:</span>
          <button
            onClick={() => applyPreset("all_a")}
            className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 border border-emerald-500/30 text-xs font-semibold cursor-pointer transition-all flex items-center gap-1"
          >
            <Sparkles className="w-3 h-3 text-emerald-400" />
            <span>Straight A's (Dean's List)</span>
          </button>
          <button
            onClick={() => applyPreset("all_b")}
            className="px-2.5 py-1 rounded-lg bg-indigo-500/15 text-indigo-300 hover:bg-indigo-500/25 border border-indigo-500/30 text-xs font-semibold cursor-pointer transition-all"
          >
            Solid B+ Target
          </button>
          <button
            onClick={() => applyPreset("baseline_c")}
            className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-semibold cursor-pointer transition-all"
          >
            Baseline C Pass
          </button>
        </div>

        <button
          onClick={handleAddCourse}
          className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shadow-md shadow-indigo-600/20 flex items-center gap-1.5 cursor-pointer transition-all"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Planned Course</span>
        </button>
      </div>

      {/* 3. Interactive Course Rows */}
      <div className="space-y-2.5">
        {courses.map((course) => (
          <div
            key={course.id}
            className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-indigo-400 bg-indigo-500/15 px-2 py-0.5 rounded shrink-0">
                  {course.course_id}
                </span>
                <h4 className="text-xs font-bold text-white truncate">
                  {course.course_name}
                </h4>
              </div>
            </div>

            {/* Selectors for Credits & Target Grade */}
            <div className="flex items-center gap-2.5 flex-wrap shrink-0">
              {/* Credits */}
              <div className="flex items-center gap-1">
                <span className="text-[11px] text-slate-400">Credits:</span>
                <select
                  value={course.credits}
                  onChange={(e) => handleCreditsChange(course.id, parseInt(e.target.value, 10))}
                  className="bg-slate-800 border border-slate-700 text-xs text-white rounded-lg px-2 py-1 font-mono focus:ring-1 focus:ring-indigo-500"
                >
                  <option value={1}>1 cr</option>
                  <option value={2}>2 cr</option>
                  <option value={3}>3 cr</option>
                  <option value={4}>4 cr</option>
                </select>
              </div>

              {/* Target Grade */}
              <div className="flex items-center gap-1">
                <span className="text-[11px] text-slate-400">Target Grade:</span>
                <select
                  value={course.target_grade}
                  onChange={(e) => handleGradeChange(course.id, e.target.value)}
                  className="bg-slate-800 border border-slate-700 text-xs font-mono font-bold text-emerald-300 rounded-lg px-2 py-1 focus:ring-1 focus:ring-indigo-500"
                >
                  {Object.keys(GRADE_POINTS_MAP).map((g) => (
                    <option key={g} value={g}>
                      {g} ({GRADE_POINTS_MAP[g].toFixed(1)})
                    </option>
                  ))}
                </select>
              </div>

              {/* Delete Button */}
              <button
                onClick={() => handleRemoveCourse(course.id)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition-colors cursor-pointer"
                title="Remove course"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
