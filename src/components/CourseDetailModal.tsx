import React from "react";
import { Course } from "../types/sis";
import { BookOpen, X, Layers, Clock, CheckCircle2, AlertCircle } from "lucide-react";
import { COURSES } from "../data/sisMockData";

interface CourseDetailModalProps {
  courseId: string | null;
  onClose: () => void;
}

export const CourseDetailModal: React.FC<CourseDetailModalProps> = ({
  courseId,
  onClose,
}) => {
  if (!courseId) return null;

  const course = COURSES.find((c) => c.course_id === courseId);
  if (!course) return null;

  const prereqCourse = course.prerequisite_course_id
    ? COURSES.find((c) => c.course_id === course.prerequisite_course_id)
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-indigo-500/15 text-indigo-400">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <span className="font-mono text-xs font-bold text-indigo-400">
                {course.course_id}
              </span>
              <h3 className="text-sm font-bold text-white truncate max-w-[240px]">
                {course.course_name}
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 space-y-4 text-xs">
          {/* Metadata Grid */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-2.5 rounded-xl bg-slate-800/40 border border-slate-700/50">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                Department
              </span>
              <span className="text-xs font-bold text-white mt-0.5 block truncate">
                {course.department_name}
              </span>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-800/40 border border-slate-700/50">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                Credits & Level
              </span>
              <span className="text-xs font-bold text-indigo-300 mt-0.5 block">
                {course.credits} Credits • Year {course.year_level}
              </span>
            </div>
          </div>

          {/* Syllabus Description */}
          <div>
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-indigo-400" />
              <span>Syllabus & Learning Outcomes</span>
            </h4>
            <p className="text-slate-300 bg-slate-950/60 p-3 rounded-xl border border-slate-800 leading-relaxed">
              {course.syllabus_description}
            </p>
          </div>

          {/* Prerequisite Chain */}
          <div>
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              <span>Prerequisite Dependency</span>
            </h4>
            {prereqCourse ? (
              <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-200 flex items-center justify-between">
                <div>
                  <span className="font-mono font-bold mr-1.5 text-indigo-300">
                    {prereqCourse.course_id}
                  </span>
                  <span>{prereqCourse.course_name}</span>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-semibold shrink-0">
                  Must Pass (≥60%)
                </span>
              </div>
            ) : (
              <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Zero prerequisite bottleneck — direct admission course.</span>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-950/40 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white transition-all cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
