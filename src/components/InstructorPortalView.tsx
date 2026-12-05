import React, { useEffect, useState } from "react";
import {
  Instructor,
  InstructorDashboardData,
  InstructorRosterStudent,
  InstructorAssignment,
  AssignmentSubmissionRow,
} from "../types/sis";
import {
  fetchInstructors,
  fetchInstructorDashboard,
  updateSectionMetadata,
  fetchInstructorRoster,
  fetchInstructorStudentProfile,
  fetchInstructorAssignments,
  createInstructorAssignment,
  deleteInstructorAssignment,
  fetchAssignmentSubmissions,
  gradeAssignmentSubmission,
} from "../services/apiClient";
import {
  BookOpen,
  Users,
  ClipboardList,
  Calendar,
  Plus,
  Trash2,
  CheckCircle2,
  Save,
  Search,
  X,
  GraduationCap,
  Clock,
  MapPin,
} from "lucide-react";

interface InstructorPortalViewProps {
  onToast: (msg: string) => void;
}

export const InstructorPortalView: React.FC<InstructorPortalViewProps> = ({ onToast }) => {
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [selectedInstructorId, setSelectedInstructorId] = useState<string>("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | "Professor" | "TA">("ALL");
  const [subTab, setSubTab] = useState<"sections" | "roster" | "assignments">("sections");

  const [dashboard, setDashboard] = useState<InstructorDashboardData | null>(null);
  const [roster, setRoster] = useState<InstructorRosterStudent[]>([]);
  const [assignments, setAssignments] = useState<InstructorAssignment[]>([]);
  const [loading, setLoading] = useState(true);

  // Roster filters & modal
  const [rosterSearch, setRosterSearch] = useState("");
  const [rosterSectionFilter, setRosterSectionFilter] = useState("ALL");
  const [inspectedStudent, setInspectedStudent] = useState<any | null>(null);

  // Section Metadata inline editing
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [metaNotes, setMetaNotes] = useState("");
  const [metaHours, setMetaHours] = useState("");
  const [metaSyllabus, setMetaSyllabus] = useState("");

  // Create Assignment form
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newType, setNewType] = useState<"homework" | "quiz" | "project" | "lab" | "midterm">(
    "homework"
  );
  const [newDue, setNewDue] = useState(
    new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 16)
  );
  const [newMaxScore, setNewMaxScore] = useState(100);
  const [newCourseId, setNewCourseId] = useState("");
  const [newSectionIds, setNewSectionIds] = useState<string[]>([]);

  // Grading Drawer
  const [gradingAssignmentId, setGradingAssignmentId] = useState<string | null>(null);
  const [submissions, setSubmissions] = useState<AssignmentSubmissionRow[]>([]);
  const [gradeDrafts, setGradeDrafts] = useState<
    Record<string, { score: string; feedback: string }>
  >({});

  useEffect(() => {
    fetchInstructors().then((list) => {
      setInstructors(list);
      const firstWithSections = list.find((i) => (i.assigned_sections_count || 0) > 0) || list[0];
      if (firstWithSections) {
        setSelectedInstructorId(firstWithSections.instructor_id);
      }
    });
  }, []);

  const loadInstructorData = async (id: string) => {
    if (!id) return;
    setLoading(true);
    try {
      const [dash, rost, asgs] = await Promise.all([
        fetchInstructorDashboard(id),
        fetchInstructorRoster(id),
        fetchInstructorAssignments(id),
      ]);
      setDashboard(dash);
      setRoster(rost);
      setAssignments(asgs);
      if (dash.sections.length > 0) {
        setNewCourseId(dash.sections[0].course_id);
        setNewSectionIds([dash.sections[0].section_id]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedInstructorId) {
      loadInstructorData(selectedInstructorId);
    }
  }, [selectedInstructorId]);

  const filteredInstructors = instructors.filter(
    (i) => roleFilter === "ALL" || i.role === roleFilter
  );

  const handleSaveMetadata = async (sectionId: string) => {
    if (!selectedInstructorId) return;
    await updateSectionMetadata(selectedInstructorId, sectionId, {
      notes: metaNotes,
      office_hours: metaHours,
      syllabus_url: metaSyllabus,
    });
    setEditingSectionId(null);
    onToast("Section metadata saved");
    await loadInstructorData(selectedInstructorId);
  };

  const handleInspectStudent = async (studentId: string) => {
    if (!selectedInstructorId) return;
    const profile = await fetchInstructorStudentProfile(selectedInstructorId, studentId);
    setInspectedStudent(profile);
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInstructorId || !newTitle.trim() || newSectionIds.length === 0) return;
    await createInstructorAssignment(selectedInstructorId, {
      course_id: newCourseId,
      section_ids: newSectionIds,
      title: newTitle.trim(),
      description: newDesc.trim(),
      assignment_type: newType,
      due_at: new Date(newDue).toISOString(),
      max_score: Number(newMaxScore) || 100,
      allow_late: true,
    });
    setShowCreateForm(false);
    setNewTitle("");
    setNewDesc("");
    onToast("Assignment published to selected sections");
    await loadInstructorData(selectedInstructorId);
  };

  const handleDeleteAssignment = async (assignmentId: string) => {
    if (!selectedInstructorId) return;
    await deleteInstructorAssignment(selectedInstructorId, assignmentId);
    if (gradingAssignmentId === assignmentId) setGradingAssignmentId(null);
    onToast("Assignment deleted");
    await loadInstructorData(selectedInstructorId);
  };

  const handleOpenGrading = async (assignmentId: string) => {
    if (!selectedInstructorId) return;
    const data = await fetchAssignmentSubmissions(selectedInstructorId, assignmentId);
    setGradingAssignmentId(assignmentId);
    setSubmissions(data.submissions);
    const drafts: Record<string, { score: string; feedback: string }> = {};
    for (const row of data.submissions) {
      drafts[row.student_id] = {
        score: row.score !== null ? String(row.score) : "",
        feedback: row.feedback || "",
      };
    }
    setGradeDrafts(drafts);
  };

  const handleSaveGrade = async (studentId: string) => {
    if (!selectedInstructorId || !gradingAssignmentId) return;
    const draft = gradeDrafts[studentId];
    if (!draft || draft.score === "") return;
    await gradeAssignmentSubmission(selectedInstructorId, gradingAssignmentId, studentId, {
      score: Number(draft.score),
      feedback: draft.feedback,
    });
    onToast(`Saved grade for ${studentId}`);
    await handleOpenGrading(gradingAssignmentId);
    await loadInstructorData(selectedInstructorId);
  };

  const filteredRoster = roster.filter((r) => {
    if (rosterSectionFilter !== "ALL" && r.section_id !== rosterSectionFilter) return false;
    const q = rosterSearch.trim().toLowerCase();
    if (q && !r.student_name.toLowerCase().includes(q) && !r.student_id.toLowerCase().includes(q)) {
      return false;
    }
    return true;
  });

  return (
    <div className="p-4 space-y-4 max-w-6xl mx-auto w-full pb-12">
      {/* Instructor Persona Bar */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-emerald-950/20 to-slate-900 border border-slate-800 p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                Phase 3 Instructor Portal
              </span>
              {dashboard && (
                <span className="text-[11px] text-slate-400">
                  {dashboard.instructor.role} • {dashboard.instructor.department_id}
                </span>
              )}
            </div>
            <h1 className="text-lg font-bold text-white mt-1">
              {dashboard?.instructor.instructor_name || "Loading Instructor..."}
            </h1>
            <p className="text-xs text-slate-400">
              {dashboard?.instructor.email} • Office: {dashboard?.instructor.office_location}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as any)}
              className="rounded-xl bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-xs text-slate-200"
            >
              <option value="ALL">All Faculty (180)</option>
              <option value="Professor">Professors</option>
              <option value="TA">Teaching Assistants</option>
            </select>

            <select
              value={selectedInstructorId}
              onChange={(e) => setSelectedInstructorId(e.target.value)}
              className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs text-white max-w-[260px]"
            >
              {filteredInstructors.map((inst) => (
                <option key={inst.instructor_id} value={inst.instructor_id}>
                  {inst.instructor_name} ({inst.role} • {inst.assigned_sections_count} sec)
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* KPIs */}
        {dashboard && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-3">
              <div className="text-[11px] text-slate-400">Assigned Sections</div>
              <div className="text-lg font-bold text-white">{dashboard.stats.total_sections}</div>
            </div>
            <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-3">
              <div className="text-[11px] text-slate-400">Enrolled Students</div>
              <div className="text-lg font-bold text-cyan-400">{dashboard.stats.total_students}</div>
            </div>
            <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-3">
              <div className="text-[11px] text-slate-400">Weekly Sessions</div>
              <div className="text-lg font-bold text-indigo-400">
                {dashboard.stats.total_weekly_sessions}
              </div>
            </div>
            <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-3">
              <div className="text-[11px] text-slate-400">Assignments</div>
              <div className="text-lg font-bold text-emerald-400">
                {dashboard.stats.total_assignments}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setSubTab("sections")}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
            subTab === "sections"
              ? "bg-emerald-600 text-white"
              : "bg-slate-900 text-slate-400 hover:text-white"
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" /> Sections & Timetable
        </button>
        <button
          onClick={() => setSubTab("roster")}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
            subTab === "roster"
              ? "bg-emerald-600 text-white"
              : "bg-slate-900 text-slate-400 hover:text-white"
          }`}
        >
          <Users className="w-3.5 h-3.5" /> Scoped Roster ({roster.length})
        </button>
        <button
          onClick={() => setSubTab("assignments")}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
            subTab === "assignments"
              ? "bg-emerald-600 text-white"
              : "bg-slate-900 text-slate-400 hover:text-white"
          }`}
        >
          <ClipboardList className="w-3.5 h-3.5" /> Assignments & Grading ({assignments.length})
        </button>
      </div>

      {loading ? (
        <div className="p-8 text-center text-xs text-slate-400">Loading instructor workspace...</div>
      ) : (
        <>
          {/* TAB 1: SECTIONS & TIMETABLE */}
          {subTab === "sections" && dashboard && (
            <div className="space-y-3">
              {dashboard.sections.length === 0 ? (
                <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6 text-center text-xs text-slate-400">
                  No sections assigned to this instructor in the current timetable.
                </div>
              ) : (
                dashboard.sections.map((sec) => {
                  const isEditing = editingSectionId === sec.section_id;
                  return (
                    <div
                      key={sec.section_id}
                      className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-indigo-300 bg-indigo-500/15 px-2 py-0.5 rounded-md border border-indigo-500/30">
                              {sec.course_id} • Sec {sec.section_number}
                            </span>
                            <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                              {sec.assignment_role}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              {sec.actual_enrolled}/{sec.max_capacity} enrolled
                            </span>
                          </div>
                          <h3 className="text-sm font-bold text-white mt-1">{sec.course_name}</h3>
                        </div>

                        <button
                          onClick={() => {
                            if (isEditing) {
                              setEditingSectionId(null);
                            } else {
                              setEditingSectionId(sec.section_id);
                              setMetaNotes(sec.metadata?.notes || "");
                              setMetaHours(sec.metadata?.office_hours || "");
                              setMetaSyllabus(sec.metadata?.syllabus_url || "");
                            }
                          }}
                          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 cursor-pointer self-start"
                        >
                          {isEditing ? "Close Editor" : "Edit Section Notes"}
                        </button>
                      </div>

                      {/* Timetable Sessions */}
                      {sec.sessions.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {sec.sessions.map((sess) => (
                            <div
                              key={sess.session_id}
                              className="rounded-xl bg-slate-950/70 border border-slate-800 px-3 py-2 flex items-center justify-between text-xs"
                            >
                              <div className="flex items-center gap-2">
                                <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                                <span className="font-semibold text-slate-200">
                                  {sess.day_of_week}
                                </span>
                                <span className="text-slate-400 flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {sess.start_time}-{sess.end_time}
                                </span>
                              </div>
                              <div className="text-slate-400 flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-emerald-400" />
                                {sess.building} {sess.room_number} ({sess.session_type})
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {sec.metadata && !isEditing && (
                        <div className="rounded-xl bg-slate-950/50 border border-slate-800/80 p-2.5 text-xs text-slate-300 space-y-1">
                          {sec.metadata.office_hours && (
                            <div>
                              <span className="text-slate-400 font-semibold">Office Hours:</span>{" "}
                              {sec.metadata.office_hours}
                            </div>
                          )}
                          {sec.metadata.notes && (
                            <div>
                              <span className="text-slate-400 font-semibold">Notes:</span>{" "}
                              {sec.metadata.notes}
                            </div>
                          )}
                        </div>
                      )}

                      {isEditing && (
                        <div className="pt-2 border-t border-slate-800 space-y-2">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={metaHours}
                              onChange={(e) => setMetaHours(e.target.value)}
                              placeholder="Office Hours (e.g. Sun/Tue 12:00-14:00)"
                              className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs text-white"
                            />
                            <input
                              type="url"
                              value={metaSyllabus}
                              onChange={(e) => setMetaSyllabus(e.target.value)}
                              placeholder="Syllabus URL (optional)"
                              className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs text-white"
                            />
                          </div>
                          <textarea
                            value={metaNotes}
                            onChange={(e) => setMetaNotes(e.target.value)}
                            rows={2}
                            placeholder="Section announcements or lab instructions..."
                            className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs text-white"
                          />
                          <div className="flex justify-end">
                            <button
                              onClick={() => handleSaveMetadata(sec.section_id)}
                              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                            >
                              <Save className="w-3.5 h-3.5" /> Save Metadata
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* TAB 2: SCOPED ROSTER */}
          {subTab === "roster" && dashboard && (
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={rosterSearch}
                    onChange={(e) => setRosterSearch(e.target.value)}
                    placeholder="Search enrolled student name or ID..."
                    className="w-full rounded-xl bg-slate-900 border border-slate-800 pl-9 pr-3 py-2 text-xs text-white"
                  />
                </div>
                <select
                  value={rosterSectionFilter}
                  onChange={(e) => setRosterSectionFilter(e.target.value)}
                  className="rounded-xl bg-slate-900 border border-slate-800 px-3 py-2 text-xs text-slate-200"
                >
                  <option value="ALL">All Owned Sections</option>
                  {dashboard.sections.map((s) => (
                    <option key={s.section_id} value={s.section_id}>
                      {s.course_id} • Sec {s.section_number}
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950/70 text-slate-400 border-b border-slate-800">
                      <tr>
                        <th className="px-4 py-2.5">Student</th>
                        <th className="px-3 py-2.5">Section</th>
                        <th className="px-3 py-2.5">GPA</th>
                        <th className="px-3 py-2.5">Attendance</th>
                        <th className="px-3 py-2.5">Standing</th>
                        <th className="px-4 py-2.5 text-right">Profile</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {filteredRoster.slice(0, 60).map((r) => (
                        <tr key={`${r.student_id}-${r.section_id}`} className="hover:bg-slate-800/40">
                          <td className="px-4 py-2.5">
                            <div className="font-semibold text-white">{r.student_name}</div>
                            <div className="text-[11px] font-mono text-slate-400">{r.student_id}</div>
                          </td>
                          <td className="px-3 py-2.5 text-slate-300">
                            {r.course_id} ({r.section_number})
                          </td>
                          <td className="px-3 py-2.5 font-mono font-bold text-cyan-300">
                            {r.gpa.toFixed(2)}
                          </td>
                          <td className="px-3 py-2.5 text-slate-300">{r.attendance_pct}%</td>
                          <td className="px-3 py-2.5">
                            <span className="px-2 py-0.5 rounded-full text-[11px] bg-slate-800 text-slate-300">
                              {r.academic_standing}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 text-right">
                            <button
                              onClick={() => handleInspectStudent(r.student_id)}
                              className="px-2.5 py-1 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-[11px] font-semibold cursor-pointer"
                            >
                              Inspect
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: ASSIGNMENTS & GRADING */}
          {subTab === "assignments" && dashboard && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-white">Published Coursework</h2>
                <button
                  onClick={() => setShowCreateForm(!showCreateForm)}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> New Assignment
                </button>
              </div>

              {showCreateForm && (
                <form
                  onSubmit={handleCreateAssignment}
                  className="rounded-2xl bg-slate-900 border border-emerald-500/40 p-4 space-y-3"
                >
                  <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                    Create Assignment
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      required
                      type="text"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="Assignment Title"
                      className="sm:col-span-2 rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white"
                    />
                    <select
                      value={newType}
                      onChange={(e) => setNewType(e.target.value as any)}
                      className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white"
                    >
                      <option value="homework">Homework</option>
                      <option value="lab">Lab</option>
                      <option value="quiz">Quiz</option>
                      <option value="project">Project</option>
                      <option value="midterm">Midterm</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <select
                      value={newCourseId}
                      onChange={(e) => setNewCourseId(e.target.value)}
                      className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white"
                    >
                      {Array.from(new Set(dashboard.sections.map((s) => s.course_id))).map((cid) => (
                        <option key={cid} value={cid}>
                          {cid}
                        </option>
                      ))}
                    </select>
                    <input
                      type="datetime-local"
                      value={newDue}
                      onChange={(e) => setNewDue(e.target.value)}
                      className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white"
                    />
                    <input
                      type="number"
                      min={1}
                      max={500}
                      value={newMaxScore}
                      onChange={(e) => setNewMaxScore(Number(e.target.value))}
                      placeholder="Max Score"
                      className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {dashboard.sections
                      .filter((s) => s.course_id === newCourseId)
                      .map((s) => {
                        const checked = newSectionIds.includes(s.section_id);
                        return (
                          <label
                            key={s.section_id}
                            className={`px-2.5 py-1 rounded-lg border text-xs cursor-pointer flex items-center gap-1.5 ${
                              checked
                                ? "bg-emerald-500/20 border-emerald-500 text-emerald-200"
                                : "bg-slate-950 border-slate-700 text-slate-400"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                setNewSectionIds((prev) =>
                                  checked
                                    ? prev.filter((id) => id !== s.section_id)
                                    : [...prev, s.section_id]
                                )
                              }
                            />
                            Sec {s.section_number}
                          </label>
                        );
                      })}
                  </div>

                  <textarea
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    rows={2}
                    placeholder="Instructions & rubric..."
                    className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white"
                  />

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowCreateForm(false)}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs text-slate-300 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded-xl bg-emerald-600 text-xs font-semibold text-white cursor-pointer"
                    >
                      Publish Assignment
                    </button>
                  </div>
                </form>
              )}

              {/* Assignment List */}
              <div className="space-y-3">
                {assignments.map((a) => (
                  <div
                    key={a.assignment_id}
                    className="rounded-2xl bg-slate-900 border border-slate-800 p-4 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-300">
                            {a.course_id}
                          </span>
                          <span className="text-[11px] uppercase text-slate-400">
                            {a.assignment_type} • Max {a.max_score} pts
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-white mt-1">{a.title}</h3>
                        <p className="text-xs text-slate-400">
                          {a.submitted_count}/{a.total_students} submitted • {a.graded_count} graded •{" "}
                          {a.late_count} late
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleOpenGrading(a.assignment_id)}
                          className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer"
                        >
                          Grade Submissions
                        </button>
                        <button
                          onClick={() => handleDeleteAssignment(a.assignment_id)}
                          title="Delete Assignment"
                          className="p-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Inline Grading Panel */}
                    {gradingAssignmentId === a.assignment_id && (
                      <div className="pt-3 border-t border-slate-800 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-indigo-300">
                            Submissions & Inline Grading ({submissions.length} enrolled)
                          </span>
                          <button
                            onClick={() => setGradingAssignmentId(null)}
                            className="text-xs text-slate-400 hover:text-white cursor-pointer"
                          >
                            Close
                          </button>
                        </div>

                        <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
                          {submissions.map((sub) => {
                            const draft = gradeDrafts[sub.student_id] || {
                              score: "",
                              feedback: "",
                            };
                            return (
                              <div
                                key={sub.student_id}
                                className="rounded-xl bg-slate-950 border border-slate-800 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs font-bold text-white">
                                      {sub.student_name}
                                    </span>
                                    <span className="text-[11px] font-mono text-slate-400">
                                      {sub.student_id}
                                    </span>
                                    <span
                                      className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                                        sub.status === "graded"
                                          ? "bg-emerald-500/15 text-emerald-300"
                                          : sub.status === "late"
                                          ? "bg-amber-500/15 text-amber-300"
                                          : sub.status === "submitted"
                                          ? "bg-cyan-500/15 text-cyan-300"
                                          : "bg-slate-800 text-slate-400"
                                      }`}
                                    >
                                      {sub.status.replace("_", " ")}
                                    </span>
                                  </div>
                                  {sub.submission_text && (
                                    <p className="text-[11px] text-slate-300 mt-1 truncate">
                                      {sub.submission_text}
                                    </p>
                                  )}
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                  <input
                                    type="number"
                                    min={0}
                                    max={a.max_score}
                                    value={draft.score}
                                    onChange={(e) =>
                                      setGradeDrafts((prev) => ({
                                        ...prev,
                                        [sub.student_id]: { ...draft, score: e.target.value },
                                      }))
                                    }
                                    placeholder={`/${a.max_score}`}
                                    className="w-20 rounded-lg bg-slate-900 border border-slate-700 px-2 py-1 text-xs text-white font-mono"
                                  />
                                  <input
                                    type="text"
                                    value={draft.feedback}
                                    onChange={(e) =>
                                      setGradeDrafts((prev) => ({
                                        ...prev,
                                        [sub.student_id]: { ...draft, feedback: e.target.value },
                                      }))
                                    }
                                    placeholder="Feedback..."
                                    className="w-36 rounded-lg bg-slate-900 border border-slate-700 px-2 py-1 text-xs text-white"
                                  />
                                  <button
                                    onClick={() => handleSaveGrade(sub.student_id)}
                                    className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5" /> Save
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Student Academic Profile Modal */}
      {inspectedStudent && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <GraduationCap className="w-6 h-6 text-indigo-400" />
                <div>
                  <h3 className="text-base font-bold text-white">
                    {inspectedStudent.student.student_name}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {inspectedStudent.student.student_id} • GPA{" "}
                    {inspectedStudent.student.gpa.toFixed(2)} •{" "}
                    {inspectedStudent.student.academic_standing}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setInspectedStudent(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="rounded-xl bg-slate-950 border border-slate-800 p-2.5">
                <div className="text-slate-400">Attendance</div>
                <div className="font-bold text-white">
                  {inspectedStudent.activity.attendance_pct}%
                </div>
              </div>
              <div className="rounded-xl bg-slate-950 border border-slate-800 p-2.5">
                <div className="text-slate-400">Quiz Avg</div>
                <div className="font-bold text-cyan-400">
                  {inspectedStudent.activity.quiz_avg}%
                </div>
              </div>
              <div className="rounded-xl bg-slate-950 border border-slate-800 p-2.5">
                <div className="text-slate-400">Late Tasks</div>
                <div className="font-bold text-amber-400">
                  {inspectedStudent.activity.late_submissions}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-bold text-slate-300">Assignment Progress</div>
              {inspectedStudent.assignment_progress.length === 0 ? (
                <p className="text-xs text-slate-500">No assignments yet for shared sections.</p>
              ) : (
                inspectedStudent.assignment_progress.map((ap: any) => (
                  <div
                    key={ap.assignment_id}
                    className="rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 flex items-center justify-between text-xs"
                  >
                    <span className="text-slate-200">{ap.title}</span>
                    <span className="font-mono text-indigo-300">
                      {ap.score !== null ? `${ap.score}/${ap.max_score}` : ap.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
