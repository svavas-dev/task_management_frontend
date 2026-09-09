import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { formApi, responseApi } from "@/services/formBuilder.service";
import DynamicField from "@/pages/FormBuilder/pages/public-form/dynamicField";
import LoadingSpinner from "@/components/loadingSpinner";
import type {
  FormData,
  SubmissionAnswers,
  FormField,
} from "@/pages/FormBuilder/types/form.types";
import { CheckCircle2, AlertCircle, Layers, ExternalLink } from "lucide-react";

/* ──────────────────────────────────────────────
 *  Public Form Page — respondent-facing renderer
 * ────────────────────────────────────────────── */

export default function PublicFormPage() {
  const { id } = useParams();
  const [form, setForm] = useState<FormData | null>(null);
  const [answers, setAnswers] = useState<SubmissionAnswers>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [currentPage, setCurrentPage] = useState(0);

  const pages = React.useMemo(() => {
    if (!form) return [[]];
    const result: FormField[][] = [[]];
    let pageIndex = 0;
    for (const field of form.schema.fields) {
      if (field.type === "page_break") {
        pageIndex++;
        result[pageIndex] = [];
      } else {
        result[pageIndex].push(field);
      }
    }
    return result;
  }, [form]);

  const evaluateCondition = (
    condition: string,
    actual: any,
    expected: any,
  ): boolean => {
    if (actual === undefined || actual === null) return false;
    switch (condition) {
      case "equals":
        return String(actual) === String(expected);
      case "not_equals":
        return String(actual) !== String(expected);
      case "contains":
        return String(actual)
          .toLowerCase()
          .includes(String(expected).toLowerCase());
      case "greater_than":
        return Number(actual) > Number(expected);
      case "less_than":
        return Number(actual) < Number(expected);
      default:
        return true;
    }
  };

  const shouldShowField = (field: FormField): boolean => {
    if (!field.logic || field.logic.length === 0) return true;

    const showRules = field.logic.filter((r) => r.action === "show");
    const hideRules = field.logic.filter((r) => r.action === "hide");

    let isShown = showRules.length === 0;

    for (const rule of showRules) {
      if (
        evaluateCondition(
          rule.condition,
          answers[rule.targetFieldId],
          rule.value,
        )
      ) {
        isShown = true;
        break;
      }
    }

    if (isShown) {
      for (const rule of hideRules) {
        if (
          evaluateCondition(
            rule.condition,
            answers[rule.targetFieldId],
            rule.value,
          )
        ) {
          isShown = false;
          break;
        }
      }
    }

    return isShown;
  };

  useEffect(() => {
    if (!id) return;
    formApi
      .getPublic(id)
      .then((data) => {
        setForm(data);
        setLoading(false);
      })
      .catch(() => {
        // Fallback for Preview mode (e.g. draft form or creator preview)
        formApi
          .getById(id)
          .then((data) => {
            setForm(data);
            setLoading(false);
          })
          .catch(() => {
            setErrorMsg("This form is not available or has been closed.");
            setLoading(false);
          });
      });
  }, [id]);

  const validatePage = (): boolean => {
    if (!form) return false;
    const newErrors: Record<string, string> = {};
    for (const field of pages[currentPage] || []) {
      if (!shouldShowField(field)) continue; // Skip hidden fields
      const val = answers[field.id];
      if (field.required) {
        if (val === undefined || val === null || val === "") {
          newErrors[field.id] = "This field is required";
        }
        if (Array.isArray(val) && val.length === 0) {
          newErrors[field.id] = "Please select at least one option";
        }
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validatePage()) setCurrentPage((prev) => prev + 1);
  };

  const handlePrev = () => {
    setCurrentPage((prev) => Math.max(0, prev - 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form || !validatePage()) return;

    setSubmitting(true);
    try {
      await responseApi.submit(form.id, answers);
      setSubmitted(true);
    } catch (err: any) {
      const errorField = err.response?.data?.error;
      const msg =
        (typeof errorField === 'string' ? errorField : errorField?.message) ||
        err.response?.data?.message ||
        "Failed to submit. Please try again.";
      setErrorMsg(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading)
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#F5F0E9] via-white to-[#E9C46A]/20 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );

  if (errorMsg && !form)
    return (
      <div className="min-h-screen bg-gradient-to-br from-surface-50 via-white to-surface-50 flex items-center justify-center px-4">
        <div className="text-center animate-fade-in">
          <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-red-500" />
          </div>
          <h2 className="text-xl font-bold text-surface-900 mb-2">
            Form Unavailable
          </h2>
          <p className="text-sm text-surface-500">{errorMsg}</p>
        </div>
      </div>
    );

  if (submitted)
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#2A9D8F]/15 via-white to-[#E9C46A]/10 flex items-center justify-center px-4 py-12">
        <div className="text-center animate-slide-up max-w-2xl w-full">
          <div className="bg-white rounded-3xl border border-surface-200 shadow-glass-xl p-10">
            <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10 text-emerald-500" />
            </div>
            <h2 className="text-3xl font-bold text-surface-900 mb-4">
              Response Submitted!
            </h2>
            <p className="text-base text-surface-600 leading-relaxed mb-10">
              {form?.settings?.confirmationMessage ||
                "Thank you for your response! Your submission has been recorded."}
            </p>

            {/* Media Content Grid */}
            {form?.settings?.confirmationMedia &&
              form.settings.confirmationMedia.length > 0 && (
                <div className="grid grid-cols-1 gap-6 mb-10">
                  {form.settings.confirmationMedia.map((media) => (
                    <div
                      key={media.id}
                      className="rounded-2xl overflow-hidden border border-surface-100 shadow-sm bg-surface-50"
                    >
                      {media.type === "image" ? (
                        <img
                          src={media.url}
                          alt="Confirmation"
                          className="w-full h-auto max-h-[400px] object-contain mx-auto"
                        />
                      ) : (
                        <div className="aspect-video bg-black">
                          <video
                            src={media.url}
                            className="w-full h-full"
                            controls
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

            {/* Action Links Grid */}
            {form?.settings?.confirmationLinks &&
              form.settings.confirmationLinks.length > 0 && (
                <div className="flex flex-wrap justify-center gap-4">
                  {form.settings.confirmationLinks.map((link) => (
                    <a
                      key={link.id}
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-8 py-3 bg-[#993300] text-white rounded-2xl font-semibold hover:bg-[#993300]/90 transition-all shadow-lg hover:shadow-[#993300]/25 active:scale-95"
                    >
                      {link.text}
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  ))}
                </div>
              )}
          </div>
        </div>
      </div>
    );

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F5F0E9] via-white to-[#E9C46A]/20">
      <div className="max-w-2xl mx-auto px-4 py-10">
        {/* Form Header */}
        <div className="bg-white rounded-2xl border border-surface-200 shadow-glass overflow-hidden mb-6 animate-slide-up">
          <div className="h-2 bg-gradient-to-r from-[#FF8C42] to-[#E76F51]" />
          <div className="p-8">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#993300] to-[#264653] flex items-center justify-center">
                <Layers className="w-4 h-4 text-white" />
              </div>
              <span className="text-xs font-semibold text-[#993300] uppercase tracking-wider">
                FormCraft
              </span>
            </div>
            <h1 className="text-2xl font-bold text-surface-900 mb-2">
              {form?.title}
            </h1>
            {form?.description && (
              <p className="text-sm text-surface-500 leading-relaxed">
                {form.description}
              </p>
            )}
          </div>
        </div>

        {/* Form Fields */}
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            {(pages[currentPage] || [])
              .filter(shouldShowField)
              .map((field, idx) => (
                <div
                  key={field.id}
                  className="bg-white rounded-2xl border border-surface-200 shadow-sm p-6 hover:shadow-glass transition-shadow animate-slide-up"
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  <DynamicField
                    field={field}
                    value={answers[field.id]}
                    onChange={(val) => {
                      setAnswers({ ...answers, [field.id]: val });
                      if (errors[field.id]) {
                        const next = { ...errors };
                        delete next[field.id];
                        setErrors(next);
                      }
                    }}
                    error={errors[field.id]}
                  />
                </div>
              ))}
          </div>

          {errorMsg && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" /> {errorMsg}
            </div>
          )}

          <div className="mt-8 flex items-center justify-between">
            <div className="flex gap-2">
              {currentPage > 0 && (
                <button
                  type="button"
                  onClick={handlePrev}
                  className="px-6 py-2.5 bg-surface-100 text-surface-600 rounded-xl text-sm font-semibold hover:bg-surface-200 transition-all"
                >
                  Previous
                </button>
              )}
            </div>

            {currentPage < pages.length - 1 ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-8 py-2.5 bg-gradient-to-r from-[#FF8C42] to-[#E76F51] text-white rounded-xl text-sm font-semibold
                           hover:from-[#E76F51] hover:to-[#993300] transition-all shadow-md active:scale-[0.98]"
              >
                Next
              </button>
            ) : (
              <button
                type="submit"
                disabled={submitting}
                className="px-8 py-3 bg-gradient-to-r from-[#FF8C42] to-[#E76F51] text-white rounded-xl text-sm font-semibold
                           hover:from-[#E76F51] hover:to-[#993300] transition-all shadow-lg hover:shadow-xl hover:shadow-[#993300]/25
                           active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? "Submitting..." : "Submit"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
