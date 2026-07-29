import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useParams, useNavigate } from "react-router-dom";
import { formApi, responseApi } from "@/services/formBuilder.service";
import { formRoutes } from "@/config/routes";
import type { FormData, FormResponseData, FormField } from "@/pages/FormBuilder/types/form.types";
import { TableSkeleton } from "@/components/skeleton";
import EmptyState from "@/pages/FormBuilder/components/emptyState";
import {
  ArrowLeft,
  Download,
  Trash2,
  FileText,
  ChevronLeft,
  ChevronRight,
  BarChart3,
  HelpCircle,
  User,
  CheckCircle2,
  Copy,
} from "lucide-react";
import toast from "react-hot-toast";

export default function ResponsesPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState<FormData | null>(null);
  const [responses, setResponses] = useState<FormResponseData[]>([]);
  const [loading, setLoading] = useState(true);

  // 3 Sub-Tabs: "summary" | "question" | "individual"
  const [subTab, setSubTab] = useState<"summary" | "question" | "individual">("summary");

  // Question Tab State
  const [selectedQuestionIndex, setSelectedQuestionIndex] = useState(0);

  // Individual Tab State
  const [currentResponseIndex, setCurrentResponseIndex] = useState(0);

  // Delete Modal State
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    id: string | null;
  }>({ isOpen: false, id: null });

  useEffect(() => {
    if (!id) return;
    loadData();
  }, [id]);

  // Keyboard shortcut listener (Esc closes modal)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Esc") {
        setDeleteModal({ isOpen: false, id: null });
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const loadData = async () => {
    if (!id) return;
    try {
      const [formData, responseData] = await Promise.all([
        formApi.getById(id),
        responseApi.getAll(id, 1, 100),
      ]);
      setForm(formData);
      setResponses(responseData.responses || []);
    } catch (err) {
      toast.error("Failed to load responses");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!id || !deleteModal.id) return;
    try {
      await responseApi.delete(id, deleteModal.id);
      const newResponses = responses.filter((r) => r.id !== deleteModal.id);
      setResponses(newResponses);

      if (currentResponseIndex >= newResponses.length) {
        setCurrentResponseIndex(Math.max(0, newResponses.length - 1));
      }

      toast.success("Response deleted");
      setDeleteModal({ isOpen: false, id: null });
    } catch (err) {
      toast.error("Failed to delete response");
    }
  };

  const exportCSV = () => {
    if (!form || responses.length === 0) return;

    const headers = ["Submitted At", ...form.schema.fields.map((f) => f.label)];
    const rows = responses.map((r) => {
      const row = [new Date(r.submitted_at).toLocaleString()];
      form.schema.fields.forEach((f) => {
        let val = r.answers[f.id];
        if (Array.isArray(val)) val = val.join("; ");
        row.push(
          val !== undefined && val !== null
            ? String(val).replace(/,/g, " ")
            : ""
        );
      });
      return row;
    });

    const csvContent = [
      headers.join(","),
      ...rows.map((e) => e.join(",")),
    ].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${form.title.replace(/\s+/g, "_")}_Responses.csv`;
    link.click();
  };

  const renderAnswer = (field: FormField, val: any) => {
    if (val === undefined || val === null || val === "") {
      return <span className="italic text-stone-400">No response provided</span>;
    }

    if (field.type === "rating") {
      return (
        <div className="flex items-center gap-1">
          {Array.from({ length: field.maxRating || 5 }).map((_, i) => (
            <span
              key={i}
              className={`text-base ${
                i < Number(val) ? "text-amber-500 font-bold" : "text-stone-200"
              }`}
            >
              ★
            </span>
          ))}
          <span className="ml-2 font-bold text-[#5C2612]">
            ({val} / {field.maxRating || 5})
          </span>
        </div>
      );
    }

    if (Array.isArray(val)) {
      return (
        <div className="flex flex-wrap gap-1.5">
          {val.map((item, idx) => (
            <span
              key={idx}
              className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200"
            >
              {String(item)}
            </span>
          ))}
        </div>
      );
    }

    return <span>{String(val)}</span>;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FDFBF7] p-8 max-w-6xl mx-auto space-y-6">
        <TableSkeleton rows={8} />
      </div>
    );
  }

  if (!form) {
    return (
      <div className="min-h-screen bg-[#FDFBF7] p-8 flex items-center justify-center">
        <EmptyState
          title="Form not found"
          description="The requested form could not be loaded."
          action={{
            label: "Back to Dashboard",
            onClick: () => navigate(formRoutes.formBuilder()),
          }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-stone-800 px-4 md:px-8 py-6 font-sans">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EFEBE4] pb-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(formRoutes.formBuilder())}
              className="p-2 rounded-xl hover:bg-stone-200/70 text-stone-600 transition-colors cursor-pointer"
              title="Back to Dashboard"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black text-stone-900">{form.title}</h1>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-200">
                  {responses.length} {responses.length === 1 ? "Response" : "Responses"}
                </span>
              </div>
              <p className="text-xs text-stone-500 font-medium">Form Responses & Question Analytics</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(formRoutes.edit(form.id))}
              className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-all cursor-pointer"
            >
              Edit Form
            </button>
            <button
              onClick={exportCSV}
              disabled={responses.length === 0}
              className="px-4 py-2 rounded-xl bg-[#1F4E38] hover:bg-[#163828] text-white text-xs font-bold shadow-sm transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════════════
           3 SUB-TABS NAVIGATION (Summary | Question | Individual)
           ══════════════════════════════════════════════════════════════ */}
        <div className="flex items-center justify-center border-b border-[#EFEBE4] bg-white rounded-2xl p-1.5 shadow-sm max-w-md mx-auto">
          <button
            onClick={() => setSubTab("summary")}
            className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              subTab === "summary"
                ? "bg-[#5C2612] text-white shadow-sm"
                : "text-stone-600 hover:bg-stone-100"
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Summary</span>
          </button>

          <button
            onClick={() => setSubTab("question")}
            className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              subTab === "question"
                ? "bg-[#5C2612] text-white shadow-sm"
                : "text-stone-600 hover:bg-stone-100"
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            <span>Question</span>
          </button>

          <button
            onClick={() => setSubTab("individual")}
            className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              subTab === "individual"
                ? "bg-[#5C2612] text-white shadow-sm"
                : "text-stone-600 hover:bg-stone-100"
            }`}
          >
            <User className="w-4 h-4" />
            <span>Individual</span>
          </button>
        </div>

        {/* No Responses Empty State */}
        {responses.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#EFEBE4] p-12 text-center space-y-3 shadow-sm">
            <FileText className="w-14 h-14 mx-auto text-stone-300 stroke-[1.2]" />
            <h2 className="text-base font-bold text-stone-800">Waiting for responses</h2>
            <p className="text-xs text-stone-500 max-w-sm mx-auto">
              This form has not received any responses yet. Share the public form link to start collecting feedback.
            </p>
            <button
              onClick={() => {
                const url = `${window.location.origin}/f/${form.id}`;
                navigator.clipboard.writeText(url);
                toast.success("Link copied!");
              }}
              className="px-4 py-2 rounded-xl bg-emerald-50 text-emerald-800 font-bold text-xs border border-emerald-200 hover:bg-emerald-100 inline-flex items-center gap-2 cursor-pointer mt-2"
            >
              <Copy className="w-4 h-4" />
              <span>Copy Public Link</span>
            </button>
          </div>
        ) : (
          <>
            {/* ══════════════════════════════════════════════════════════
               SUB-TAB 1: SUMMARY (Question-wise Analytics)
               ══════════════════════════════════════════════════════════ */}
            {subTab === "summary" && (
              <div className="space-y-6">
                {/* Total Responses Overview Card */}
                <div className="bg-white rounded-3xl border border-[#EFEBE4] p-6 shadow-sm flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-3xl font-black text-[#5C2612]">{responses.length}</p>
                    <p className="text-xs font-bold text-stone-500 uppercase tracking-wider">Total Responses Received</p>
                  </div>
                  <div className="px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Accepting responses</span>
                  </div>
                </div>

                {/* Per-Question Analytics Breakdown */}
                {form.schema.fields.map((field, idx) => {
                  const answersList = responses
                    .map((r) => r.answers[field.id])
                    .filter((val) => val !== undefined && val !== null && val !== "");

                  // Tally frequency of answers for option-based fields
                  const counts: { [key: string]: number } = {};
                  answersList.forEach((ans) => {
                    if (Array.isArray(ans)) {
                      ans.forEach((v) => {
                        counts[v] = (counts[v] || 0) + 1;
                      });
                    } else {
                      counts[String(ans)] = (counts[String(ans)] || 0) + 1;
                    }
                  });

                  return (
                    <div
                      key={field.id}
                      className="bg-white rounded-3xl border border-[#EFEBE4] shadow-sm p-6 space-y-4"
                    >
                      <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                            Question {idx + 1}
                          </p>
                          <h3 className="text-sm font-bold text-stone-900 mt-0.5">
                            {field.label || "Untitled Question"}
                          </h3>
                        </div>
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-stone-100 text-stone-600">
                          {answersList.length} {answersList.length === 1 ? "response" : "responses"}
                        </span>
                      </div>

                      {/* Bar chart layout for selection or rating types */}
                      {["single_select", "multi_select", "dropdown", "rating"].includes(field.type) ? (
                        <div className="space-y-3 pt-1">
                          {Object.keys(counts).length === 0 ? (
                            <p className="text-xs italic text-stone-400">No data submitted yet</p>
                          ) : (
                            Object.entries(counts).map(([optionKey, count]) => {
                              const pct = Math.round((count / (answersList.length || 1)) * 100);
                              return (
                                <div key={optionKey} className="space-y-1">
                                  <div className="flex items-center justify-between text-xs font-semibold text-stone-700">
                                    <span>{optionKey}</span>
                                    <span className="font-bold text-stone-900">
                                      {count} ({pct}%)
                                    </span>
                                  </div>
                                  <div className="w-full bg-stone-100 h-3 rounded-full overflow-hidden">
                                    <div
                                      className="bg-[#1F4E38] h-full rounded-full transition-all duration-300"
                                      style={{ width: `${pct}%` }}
                                    />
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      ) : (
                        /* List view for text/number/date inputs */
                        <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                          {answersList.length === 0 ? (
                            <p className="text-xs italic text-stone-400">No responses provided</p>
                          ) : (
                            answersList.map((ans, i) => (
                              <div
                                key={i}
                                className="p-3 rounded-xl bg-stone-50 border border-stone-200/70 text-xs font-medium text-stone-800"
                              >
                                {renderAnswer(field, ans)}
                              </div>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* ══════════════════════════════════════════════════════════
               SUB-TAB 2: QUESTION (Browse answers per single question)
               ══════════════════════════════════════════════════════════ */}
            {subTab === "question" && (
              <div className="space-y-6">
                {/* Question Selector Controls */}
                <div className="bg-white rounded-3xl border border-[#EFEBE4] p-6 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <button
                      onClick={() =>
                        setSelectedQuestionIndex((prev) => Math.max(0, prev - 1))
                      }
                      disabled={selectedQuestionIndex === 0}
                      className="p-2 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>

                    <select
                      value={selectedQuestionIndex}
                      onChange={(e) => setSelectedQuestionIndex(Number(e.target.value))}
                      className="py-2 px-3 rounded-xl border border-stone-200 bg-stone-50 text-xs font-bold text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1F4E38]/20 flex-1 sm:flex-initial"
                    >
                      {form.schema.fields.map((f, i) => (
                        <option key={f.id} value={i}>
                          Q{i + 1}: {f.label || "Untitled Question"}
                        </option>
                      ))}
                    </select>

                    <button
                      onClick={() =>
                        setSelectedQuestionIndex((prev) =>
                          Math.min(form.schema.fields.length - 1, prev + 1)
                        )
                      }
                      disabled={selectedQuestionIndex === form.schema.fields.length - 1}
                      className="p-2 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs font-bold text-stone-500">
                    Question {selectedQuestionIndex + 1} of {form.schema.fields.length}
                  </p>
                </div>

                {/* Answers for Selected Question */}
                {(() => {
                  const targetField = form.schema.fields[selectedQuestionIndex];
                  if (!targetField) return null;

                  return (
                    <div className="bg-white rounded-3xl border border-[#EFEBE4] shadow-sm p-6 space-y-4">
                      <div className="border-b border-stone-100 pb-3">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#5C2612]">
                          Selected Question
                        </span>
                        <h2 className="text-base font-bold text-stone-900 mt-1">
                          {targetField.label || "Untitled Question"}
                        </h2>
                      </div>

                      <div className="space-y-3">
                        {responses.map((resp, index) => {
                          const val = resp.answers[targetField.id];
                          return (
                            <div
                              key={resp.id}
                              className="p-4 rounded-2xl border border-stone-200/80 bg-stone-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                            >
                              <div className="space-y-1">
                                <span className="text-[10px] font-bold text-stone-400">
                                  Response #{index + 1} — {new Date(resp.submitted_at).toLocaleString()}
                                </span>
                                <div className="text-xs font-semibold text-stone-900">
                                  {renderAnswer(targetField, val)}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* ══════════════════════════════════════════════════════════
               SUB-TAB 3: INDIVIDUAL (Response-by-Response Viewer)
               ══════════════════════════════════════════════════════════ */}
            {subTab === "individual" && (
              <div className="space-y-6">
                {/* Respondent Navigation Bar */}
                <div className="bg-white rounded-3xl border border-[#EFEBE4] p-4 shadow-sm flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        setCurrentResponseIndex((prev) => Math.max(0, prev - 1))
                      }
                      disabled={currentResponseIndex === 0}
                      className="p-2 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="text-xs font-bold text-stone-800">
                      {currentResponseIndex + 1} of {responses.length}
                    </span>
                    <button
                      onClick={() =>
                        setCurrentResponseIndex((prev) =>
                          Math.min(responses.length - 1, prev + 1)
                        )
                      }
                      disabled={currentResponseIndex === responses.length - 1}
                      className="p-2 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() =>
                        setDeleteModal({
                          isOpen: true,
                          id: responses[currentResponseIndex]?.id || null,
                        })
                      }
                      className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 border border-stone-200 cursor-pointer"
                      title="Delete this response"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Individual Form Response Document */}
                {responses[currentResponseIndex] && (
                  <div className="bg-white rounded-3xl border border-[#EFEBE4] shadow-sm p-8 space-y-6">
                    <div className="border-b border-stone-100 pb-4 flex items-center justify-between">
                      <div>
                        <h2 className="text-lg font-bold text-stone-900">{form.title}</h2>
                        <p className="text-xs text-stone-500 font-medium mt-0.5">
                          Submitted at: {new Date(responses[currentResponseIndex].submitted_at).toLocaleString()}
                        </p>
                      </div>
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-800">
                        Response #{currentResponseIndex + 1}
                      </span>
                    </div>

                    <div className="space-y-6">
                      {form.schema.fields.map((field) => (
                        <div
                          key={field.id}
                          className="bg-stone-50/70 rounded-2xl border border-stone-200/80 p-5 space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <label className="text-xs font-bold text-stone-900">
                              {field.label || "Untitled Question"}
                            </label>
                            {field.required && (
                              <span className="text-[10px] font-bold uppercase text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                                Required
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-stone-800 bg-white p-3 rounded-xl border border-stone-200 font-medium">
                            {renderAnswer(
                              field,
                              responses[currentResponseIndex].answers[field.id]
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteModal.isOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-sm animate-in fade-in duration-150"
            onClick={() => setDeleteModal({ isOpen: false, id: null })}
          >
            <div
              className="bg-white rounded-3xl p-6 w-full max-w-md border border-stone-200 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150 text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center mx-auto">
                <Trash2 className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-stone-900">Delete this response?</h3>
              <p className="text-xs text-stone-600 font-medium">
                This action cannot be undone. The response data will be permanently removed.
              </p>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setDeleteModal({ isOpen: false, id: null })}
                  className="flex-1 px-4 py-2.5 text-xs font-bold text-stone-600 bg-stone-100 hover:bg-stone-200 rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  className="flex-1 px-4 py-2.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-sm transition-colors cursor-pointer"
                >
                  Yes, Delete
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
