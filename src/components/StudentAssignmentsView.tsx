import React, { useState } from "react";
import { StudentAssignment } from "../types/sis";
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Send,
  Award,
  Link as LinkIcon,
  FileText,
} from "lucide-react";

interface StudentAssignmentsViewProps {
  studentId: string;
  assignments: StudentAssignment[];
  onRefresh: () => Promise<void>;
  onSubmitAssignment: (
    assignmentId: string,
    payload: { submission_text: string; submission_url?: string }
  ) => Promise<void>;
}

export const StudentAssignmentsView: React.FC<StudentAssignmentsViewProps> = ({
  assignments,
  onSubmitAssignment,
}) => {
  const [filter, setFilter] = useState<"all" | "pending" | "submitted" | "graded" | "late">("all");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [textDraft, setTextDraft] = useState("");
  const [urlDraft, setUrlDraft] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const pendingCount = assignments.filter((a) => a.submission_status === "pending").length;
  const submittedCount = assignments.filter(
    (a) => a.submission_status === "submitted" || a.submission_status === "late"
  ).length;
  const gradedCount = assignments.filter((a) => a.submission_status === "graded").length;
  const lateCount = assignments.filter((a) => a.is_late).length;

  const filtered = assignments.filter((a) => {
    if (filter === "all") return true;
    if (filter === "late") return a.is_late || a.submission_status === "late";
    return a.submission_status === filter;
  });

  const handleOpenSubmit = (a: StudentAssignment) => {
    if (activeId === a.assignment_id) {
      setActiveId(null);
      return;
    }
    setActiveId(a.assignment_id);
    setTextDraft(a.submission_text || "");
    setUrlDraft(a.submission_url || "");
  };

  const handleConfirmSubmit = async (assignmentId: string) => {
    if (!textDraft.trim() && !urlDraft.trim()) return;
    setSubmitting(true);
    try {
      await onSubmitAssignment(assignmentId, {
        submission_text: textDraft.trim(),
        submission_url: urlDraft.trim() || undefined,
      });
      setActiveId(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-4 space-y-4 max-w-5xl mx-auto w-full pb-12">
      {/* Header & KPI Strip */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950/30 to-slate-900 border border-slate-800 p-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center">
              <ClipboardList className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Coursework & Assignments</h2>
              <p className="text-xs text-slate-400">
                Deadlines, online submissions, and instructor grading feedback
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-3">
            <div className="text-[11px] text-slate-400">Pending</div>
            <div className="text-lg font-bold text-amber-400">{pendingCount}</div>
          </div>
          <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-3">
            <div className="text-[11px] text-slate-400">Submitted</div>
            <div className="text-lg font-bold text-cyan-400">{submittedCount}</div>
          </div>
          <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-3">
            <div className="text-[11px] text-slate-400">Graded</div>
            <div className="text-lg font-bold text-emerald-400">{gradedCount}</div>
          </div>
          <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-3">
            <div className="text-[11px] text-slate-400">Late Flagged</div>
            <div className="text-lg font-bold text-rose-400">{lateCount}</div>
          </div>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(["all", "pending", "submitted", "graded", "late"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition-all cursor-pointer shrink-0 border ${
              filter === tab
                ? "bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-600/20"
                : "bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Assignment Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-8 text-center">
          <ClipboardList className="w-8 h-8 text-slate-600 mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-300">No assignments match this filter</p>
          <p className="text-xs text-slate-500 mt-1">
            Assignments published by your section instructors will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((a) => {
            const isGraded = a.submission_status === "graded";
            const isSubmitted =
              a.submission_status === "submitted" || a.submission_status === "late";
            const isOpen = activeId === a.assignment_id;
            const dueDate = new Date(a.due_at);

            return (
              <div
                key={a.assignment_id}
                className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 space-y-3 transition-all hover:border-slate-700"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                        {a.course_id} • {a.section_number}
                      </span>
                      <span className="text-[11px] uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-800 text-slate-300">
                        {a.assignment_type}
                      </span>
                      {isGraded ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                          <Award className="w-3 h-3" /> Graded: {a.score}/{a.max_score}
                        </span>
                      ) : isSubmitted ? (
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                            a.is_late
                              ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                              : "bg-cyan-500/15 text-cyan-300 border-cyan-500/30"
                          }`}
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          {a.is_late ? "Submitted Late" : "Submitted"}
                        </span>
                      ) : (
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                            a.is_late
                              ? "bg-rose-500/15 text-rose-300 border-rose-500/30"
                              : "bg-amber-500/15 text-amber-300 border-amber-500/30"
                          }`}
                        >
                          <AlertTriangle className="w-3 h-3" />
                          {a.is_late ? "Past Due" : "Pending"}
                        </span>
                      )}
                    </div>

                    <h3 className="text-sm font-bold text-white">{a.title}</h3>
                    <p className="text-xs text-slate-400">
                      {a.course_name} • Instructor: {a.instructor_name}
                    </p>
                    {a.description && (
                      <p className="text-xs text-slate-300 pt-1 leading-relaxed">{a.description}</p>
                    )}
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                    <div className="text-right">
                      <div className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> Due {dueDate.toLocaleDateString()}
                      </div>
                      <div className="text-[11px] text-slate-500">Max {a.max_score} pts</div>
                    </div>

                    <button
                      onClick={() => handleOpenSubmit(a)}
                      className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      {isSubmitted || isGraded ? "View / Resubmit" : "Submit Work"}
                    </button>
                  </div>
                </div>

                {/* Instructor Feedback Box */}
                {isGraded && a.feedback && (
                  <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3 text-xs text-emerald-200">
                    <span className="font-bold text-emerald-300">Instructor Feedback: </span>
                    {a.feedback}
                  </div>
                )}

                {/* Inline Submission Form */}
                {isOpen && (
                  <div className="pt-3 border-t border-slate-800 space-y-2.5">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-300 flex items-center gap-1 mb-1">
                        <FileText className="w-3 h-3 text-indigo-400" /> Submission Notes / Answer
                      </label>
                      <textarea
                        value={textDraft}
                        onChange={(e) => setTextDraft(e.target.value)}
                        rows={3}
                        placeholder="Write your solution summary, notes, or paste text..."
                        className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-300 flex items-center gap-1 mb-1">
                        <LinkIcon className="w-3 h-3 text-cyan-400" /> Deliverable URL (GitHub / Colab / Drive)
                      </label>
                      <input
                        type="url"
                        value={urlDraft}
                        onChange={(e) => setUrlDraft(e.target.value)}
                        placeholder="https://github.com/..."
                        className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setActiveId(null)}
                        className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-medium cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        disabled={submitting}
                        onClick={() => handleConfirmSubmit(a.assignment_id)}
                        className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
                      >
                        {submitting ? "Submitting..." : "Confirm Submission"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
