import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { formApi, responseApi } from "@/services/formBuilder.service";
import { formRoutes, routes } from "@/config/routes";
import type { FormData, FormResponseData, FormField } from "@/pages/FormBuilder/types/form.types";
import { TableSkeleton } from "@/components/skeleton";
import EmptyState from "@/pages/FormBuilder/components/emptyState";
import {
  ArrowLeft,
  Download,
  Trash2,
  Calendar,
  FileText,
  ChevronLeft,
  ChevronRight,
  Layout,
  User,
} from "lucide-react";
import toast from "react-hot-toast";

/* ──────────────────────────────────────────────
 *  Responses Page — view tabular response data
 * ────────────────────────────────────────────── */

export default function ResponsesPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState<FormData | null>(null);
  const [responses, setResponses] = useState<FormResponseData[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"table" | "individual">("table");
  const [currentResponseIndex, setCurrentResponseIndex] = useState(0);
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    id: string | null;
  }>({ isOpen: false, id: null });

  useEffect(() => {
    if (!id) return;
    loadData();
  }, [id]);

  const loadData = async () => {
    if (!id) return;
    try {
      const [formData, responseData] = await Promise.all([
        formApi.getById(id),
        responseApi.getAll(id, 1, 100), // simplify pagination for MVP
      ]);
      setForm(formData);
      setResponses(responseData.responses);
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

      // Adjust index if we deleted the current or last response in individual view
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

    // Headers
    const headers = ["Submitted At", ...form.schema.fields.map((f) => f.label)];

    // Rows
    const rows = responses.map((r) => {
      const row = [new Date(r.submitted_at).toLocaleString()];
      form.schema.fields.forEach((f) => {
        let val = r.answers[f.id];
        if (Array.isArray(val)) val = val.join("; ");
        row.push(
          val !== undefined && val !== null
            ? String(val).replace(/,/g, " ")
            : "",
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
    if (val === undefined || val === null || val === "")
      return <span className="text-surface-300">-</span>;
    if (Array.isArray(val)) return val.join(", ");

    // Try to find the label if it's a choice field
    if (["single_select", "dropdown"].includes(field.type) && field.options) {
      const opt = field.options.find((o) => o.value === val);
      if (opt) return opt.label;
    }

    return String(val);
  };

  if (loading) return <div className="p-8"><TableSkeleton /></div>;
  if (!form) return <EmptyState title="Form not found" />;

  return (
    <div className="w-full px-8 py-8 animate-fade-in pb-10">
      {/* Header */}
      <div className="w-full bg-white border-b border-[#264653]/10 -mx-8 -mt-8 px-8 py-2.5 mb-8 flex items-center justify-between gap-4">
        {/* Left: Back & Title */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(routes.formBuilder)}
            className="p-2 rounded-lg hover:bg-[#264653]/5 text-[#264653]/60 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-base font-bold text-[#264653]">{form.title}</h1>
            <p className="text-[11px] text-[#264653]/50">Responses</p>
          </div>
        </div>

        {/* Center Navigation Tabs (Google Forms Style) */}
        <div className="hidden sm:flex items-center gap-1">
          <button
            onClick={() => navigate(formRoutes.edit(form.id))}
            className="px-4 py-2 text-xs font-bold border-b-2 border-transparent text-[#264653]/60 hover:text-[#264653] uppercase tracking-wider transition-all"
          >
            Questions
          </button>
          <button className="px-4 py-2 text-xs font-bold border-b-2 border-[#993300] text-[#993300] uppercase tracking-wider">
            Responses
          </button>
          <button
            onClick={() => navigate(formRoutes.settings(form.id))}
            className="px-4 py-2 text-xs font-bold border-b-2 border-transparent text-[#264653]/60 hover:text-[#264653] uppercase tracking-wider transition-all"
          >
            Settings
          </button>
          <button
            onClick={() => navigate(formRoutes.analytics(form.id))}
            className="px-4 py-2 text-xs font-bold border-b-2 border-transparent text-[#264653]/60 hover:text-[#264653] uppercase tracking-wider transition-all"
          >
            Analytics
          </button>
        </div>

        {/* Right: Export CSV Button */}
        <div>
          <button
            onClick={exportCSV}
            disabled={responses.length === 0}
            className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-[#993300] hover:bg-[#993300]/90 rounded-lg shadow-md disabled:opacity-50 transition-colors"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 mb-6 border-b border-[#264653]/10">
        <button
          onClick={() => setViewMode("table")}
          className={`px-6 py-3 text-sm font-semibold transition-all relative ${viewMode === "table" ? "text-[#993300]" : "text-[#264653]/60 hover:text-[#264653]"}`}
        >
          <div className="flex items-center gap-2">
            <Layout className="w-4 h-4" /> Table View
          </div>
          {viewMode === "table" && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#993300] animate-scale-x" />
          )}
        </button>
        <button
          onClick={() => setViewMode("individual")}
          className={`px-6 py-3 text-sm font-semibold transition-all relative ${viewMode === "individual" ? "text-[#993300]" : "text-[#264653]/60 hover:text-[#264653]"}`}
        >
          <div className="flex items-center gap-2">
            <User className="w-4 h-4" /> Individual View
          </div>
          {viewMode === "individual" && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#993300] animate-scale-x" />
          )}
        </button>
      </div>

      {responses.length === 0 ? (
        <EmptyState
          title="No responses yet"
          description="Share your form link to start collecting data"
          icon={FileText}
        />
      ) : viewMode === "table" ? (
        <div className="bg-white rounded-xl border border-surface-200 shadow-sm overflow-hidden animate-slide-up">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-surface-50 border-b border-surface-200">
                <tr>
                  <th className="px-6 py-4 font-semibold text-surface-700 w-10">
                    #
                  </th>
                  <th className="px-6 py-4 font-semibold text-surface-700 min-w-[150px]">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-surface-400" />{" "}
                      Submitted At
                    </div>
                  </th>
                  {form.schema.fields.map((field) => (
                    <th
                      key={field.id}
                      className="px-6 py-4 font-semibold text-surface-700 max-w-[200px] truncate"
                      title={field.label}
                    >
                      {field.label}
                    </th>
                  ))}
                  <th className="px-6 py-4 font-semibold text-surface-700 w-20 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-100">
                {responses.map((response, idx) => (
                  <tr
                    key={response.id}
                    className="hover:bg-surface-50 transition-colors"
                  >
                    <td className="px-6 py-3 text-surface-500 font-mono text-xs">
                      {idx + 1}
                    </td>
                    <td className="px-6 py-3 text-surface-800 text-xs">
                      {new Date(response.submitted_at).toLocaleString()}
                    </td>
                    {form.schema.fields.map((field) => (
                      <td
                        key={field.id}
                        className="px-6 py-3 text-surface-600 max-w-[200px] truncate"
                      >
                        {renderAnswer(field, response.answers[field.id])}
                      </td>
                    ))}
                    <td className="px-6 py-3 text-right">
                      <button
                        onClick={() =>
                          setDeleteModal({ isOpen: true, id: response.id })
                        }
                        className="p-1.5 text-surface-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-6 py-3 border-t border-surface-200 bg-surface-50 flex items-center justify-between">
            <span className="text-xs text-surface-500">
              Showing {responses.length} responses
            </span>
          </div>
        </div>
      ) : (
        /* Individual View */
        <div className="max-w-3xl mx-auto space-y-6 animate-slide-up pb-12">
          {/* Navigation Card */}
          <div className="bg-white rounded-2xl border border-[#264653]/10 shadow-sm p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                disabled={currentResponseIndex === 0}
                onClick={() =>
                  setCurrentResponseIndex(currentResponseIndex - 1)
                }
                className="p-2 rounded-xl hover:bg-[#264653]/5 text-[#264653]/60 disabled:opacity-30 transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div className="text-sm font-medium text-[#264653]/80">
                <span className="text-[#993300] font-bold">
                  {currentResponseIndex + 1}
                </span>
                <span className="text-[#264653]/40 mx-2">of</span>
                <span className="font-bold">{responses.length}</span>
              </div>
              <button
                disabled={currentResponseIndex === responses.length - 1}
                onClick={() =>
                  setCurrentResponseIndex(currentResponseIndex + 1)
                }
                className="p-2 rounded-xl hover:bg-[#264653]/5 text-[#264653]/60 disabled:opacity-30 transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs text-[#264653]/60 font-medium bg-[#264653]/5 px-3 py-1.5 rounded-lg border border-[#264653]/10">
              <Calendar className="w-3.5 h-3.5 text-[#993300]" />
              {new Date(
                responses[currentResponseIndex].submitted_at,
              ).toLocaleString()}
            </div>

            <button
              onClick={() =>
                setDeleteModal({
                  isOpen: true,
                  id: responses[currentResponseIndex].id,
                })
              }
              className="p-2 text-[#264653]/40 hover:text-[#E76F51] hover:bg-[#E76F51]/10 rounded-xl transition-colors"
              title="Delete Response"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>

          {/* Response Details */}
          <div className="space-y-4">
            {form.schema.fields.map((field) => (
              <div
                key={field.id}
                className="bg-white rounded-2xl border border-[#264653]/10 shadow-sm p-8 hover:border-[#993300]/20 transition-colors group"
              >
                <div className="flex items-center justify-between mb-4">
                  <label className="text-sm font-bold text-[#264653]">
                    {field.label || "Untitled Question"}
                  </label>
                  {field.required && (
                    <span className="text-[10px] bg-[#E76F51]/10 text-[#E76F51] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                      Required
                    </span>
                  )}
                </div>
                <div className="text-sm text-[#264653]/80 leading-relaxed bg-[#F5F0E9]/20 rounded-xl p-4 border border-[#264653]/5 group-hover:bg-white group-hover:border-[#993300]/10 transition-colors">
                  {renderAnswer(
                    field,
                    responses[currentResponseIndex].answers[field.id],
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteModal.isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-surface-900/40 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-glass-xl overflow-hidden p-6 text-center">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-surface-900 mb-2">
              Delete this response?
            </h3>
            <p className="text-surface-500 text-sm mb-8">
              This action cannot be undone. The response data will be
              permanently removed.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteModal({ isOpen: false, id: null })}
                className="flex-1 px-4 py-2.5 text-sm font-semibold text-surface-600 bg-surface-100 hover:bg-surface-200 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-red-500 hover:bg-red-600 rounded-xl shadow-md transition-colors"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
