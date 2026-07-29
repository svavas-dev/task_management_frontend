import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useParams, useNavigate } from "react-router-dom";
import { formApi, responseApi } from "@/services/formBuilder.service";
import { formRoutes } from "@/config/routes";
import type { FormData, FormSettings } from "@/pages/FormBuilder/types/form.types";
import { TableSkeleton } from "@/components/skeleton";
import {
  ArrowLeft,
  Save,
  Trash2,
  AlertTriangle,
  HelpCircle,
  Mail,
  Upload,
  Layout,
  Sliders,
} from "lucide-react";
import toast from "react-hot-toast";

export default function FormSettingsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState<FormData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Settings State
  const [settings, setSettings] = useState<FormSettings>({
    acceptResponses: true,
    showProgressBar: true,
    shuffleQuestions: false,
    confirmationMessage:
      "Your Responses are recorded. We are currently screening all the resumes and shall get back to you shortly. Thankyou.",
    limitResponses: false,
    tags: [],

    // Extended Settings
    isQuiz: false,
    quizPoints: 1,
    collectEmail: "responder_input",
    sendCopyOfResponse: "off",
    allowResponseEditing: false,
    limitToOneResponse: false,
    fileUploadSizeLimit: "1GB",
    showLinkToSubmitAnother: true,
    viewResultsSummary: false,
    disableAutoSave: false,
    defaultCollectEmail: false,
    defaultQuestionsRequired: true,
  });

  // Modal States
  const [deleteResponsesModal, setDeleteResponsesModal] = useState(false);
  const [deleteFormModal, setDeleteFormModal] = useState(false);

  useEffect(() => {
    if (!id) return;
    loadData();
  }, [id]);

  // Esc key listener for closing modals
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Esc") {
        setDeleteResponsesModal(false);
        setDeleteFormModal(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const loadData = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const data = await formApi.getById(id);
      setForm(data);
      if (data.settings) {
        setSettings({
          ...settings,
          ...data.settings,
          confirmationMessage:
            data.settings.confirmationMessage ||
            "Your Responses are recorded. We are currently screening all the resumes and shall get back to you shortly. Thankyou.",
        });
      }
    } catch (err) {
      toast.error("Failed to load form settings");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!id || !form) return;
    try {
      setSaving(true);
      await formApi.updateSettings(id, settings);
      toast.success("Settings saved successfully!");
    } catch (err) {
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const deleteAllResponses = async () => {
    if (!id) return;
    try {
      await responseApi.deleteAll(id);
      toast.success("All responses cleared");
      setDeleteResponsesModal(false);
    } catch (err) {
      toast.error("Failed to clear responses");
    }
  };

  const deleteForm = async () => {
    if (!id) return;
    try {
      await formApi.delete(id);
      toast.success("Form deleted");
      navigate(formRoutes.formBuilder());
    } catch (err) {
      toast.error("Failed to delete form");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FDFBF7] p-8 max-w-4xl mx-auto space-y-6">
        <TableSkeleton rows={8} />
      </div>
    );
  }

  if (!form) return null;

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-stone-800 px-4 md:px-8 py-6 font-sans">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header Bar */}
        <div className="flex items-center justify-between border-b border-[#EFEBE4] pb-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(formRoutes.edit(form.id))}
              className="p-2 rounded-xl hover:bg-stone-200/70 text-stone-600 transition-colors cursor-pointer"
              title="Back to Form Builder"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl font-black text-stone-900">{form.title} — Settings</h1>
              <p className="text-xs text-stone-500 font-medium">Manage form responses, quiz mode, presentation & defaults</p>
            </div>
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-[#1F4E38] hover:bg-[#163828] text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "Saving..." : "Save Settings"}</span>
          </button>
        </div>

        {/* ══════════════════════════════════════════════════════════════
           SECTION 1: MAKE THIS A QUIZ
           ══════════════════════════════════════════════════════════════ */}
        <div className="bg-white rounded-3xl border border-[#EFEBE4] shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center">
                <HelpCircle className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-stone-900">Make this a quiz</h2>
                <p className="text-xs text-stone-500 font-medium">
                  Assign point values, set answers and automatically provide feedback
                </p>
              </div>
            </div>

            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={!!settings.isQuiz}
                onChange={(e) => setSettings({ ...settings, isQuiz: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#1F4E38]" />
            </label>
          </div>

          {settings.isQuiz && (
            <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs font-semibold text-stone-700">
              <span>Default question point value</span>
              <input
                type="number"
                min={1}
                max={100}
                value={settings.quizPoints || 1}
                onChange={(e) => setSettings({ ...settings, quizPoints: Number(e.target.value) })}
                className="w-20 p-2 rounded-xl border border-stone-200 text-xs font-bold text-center"
              />
            </div>
          )}
        </div>

        {/* ══════════════════════════════════════════════════════════════
           SECTION 2: RESPONSES
           ══════════════════════════════════════════════════════════════ */}
        <div className="bg-white rounded-3xl border border-[#EFEBE4] shadow-sm p-6 space-y-5">
          <div className="flex items-center gap-3 border-b border-stone-100 pb-3">
            <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
              <Mail className="w-4.5 h-4.5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-stone-900">Responses</h2>
              <p className="text-xs text-stone-500 font-medium">Manage how responses are collected and protected</p>
            </div>
          </div>

          {/* Setting 1: Collect email addresses */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div>
              <p className="font-bold text-stone-900">Collect email addresses</p>
              <p className="text-stone-500">Respondents will be required to sign in or input email</p>
            </div>
            <select
              value={settings.collectEmail || "responder_input"}
              onChange={(e) => setSettings({ ...settings, collectEmail: e.target.value as any })}
              className="py-2 px-3 rounded-xl border border-stone-200 bg-stone-50 text-xs font-bold text-stone-800"
            >
              <option value="do_not_collect">Do not collect</option>
              <option value="verified">Verified (Google Sign-In required)</option>
              <option value="responder_input">Responder input</option>
            </select>
          </div>

          {/* Setting 2: Send responders a copy of their response */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs border-t border-stone-100 pt-4">
            <div>
              <p className="font-bold text-stone-900">Send responders a copy of their response</p>
            </div>
            <select
              value={settings.sendCopyOfResponse || "off"}
              onChange={(e) => setSettings({ ...settings, sendCopyOfResponse: e.target.value as any })}
              className="py-2 px-3 rounded-xl border border-stone-200 bg-stone-50 text-xs font-bold text-stone-800"
            >
              <option value="off">Off</option>
              <option value="when_requested">When requested</option>
              <option value="always">Always</option>
            </select>
          </div>

          {/* Setting 3: Allow response editing */}
          <div className="flex items-center justify-between text-xs border-t border-stone-100 pt-4">
            <div>
              <p className="font-bold text-stone-900">Allow response editing</p>
              <p className="text-stone-500">Responses can be changed after being submitted</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={!!settings.allowResponseEditing}
                onChange={(e) => setSettings({ ...settings, allowResponseEditing: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#1F4E38]" />
            </label>
          </div>

          {/* Setting 4: Limit to 1 response */}
          <div className="flex items-center justify-between text-xs border-t border-stone-100 pt-4">
            <div>
              <p className="font-bold text-stone-900">Requires sign-in: Limit to 1 response</p>
              <p className="text-stone-500">Respondents will be required to sign in</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={!!settings.limitToOneResponse}
                onChange={(e) => setSettings({ ...settings, limitToOneResponse: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#1F4E38]" />
            </label>
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════════════
           SECTION 3: FILE UPLOAD
           ══════════════════════════════════════════════════════════════ */}
        <div className="bg-white rounded-3xl border border-[#EFEBE4] shadow-sm p-6 space-y-4">
          <div className="flex items-center gap-3 border-b border-stone-100 pb-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <Upload className="w-4.5 h-4.5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-stone-900">File upload</h2>
              <p className="text-xs text-stone-500 font-medium">Responses will not be accepted after the limit is reached.</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div>
              <p className="font-bold text-stone-900">Total size limit for all uploaded files</p>
            </div>
            <select
              value={settings.fileUploadSizeLimit || "1GB"}
              onChange={(e) => setSettings({ ...settings, fileUploadSizeLimit: e.target.value as any })}
              className="py-2 px-3 rounded-xl border border-stone-200 bg-stone-50 text-xs font-bold text-stone-800"
            >
              <option value="1GB">1 GB</option>
              <option value="10GB">10 GB</option>
              <option value="100GB">100 GB</option>
            </select>
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════════════
           SECTION 4: PRESENTATION
           ══════════════════════════════════════════════════════════════ */}
        <div className="bg-white rounded-3xl border border-[#EFEBE4] shadow-sm p-6 space-y-5">
          <div className="flex items-center gap-3 border-b border-stone-100 pb-3">
            <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-800 flex items-center justify-center">
              <Layout className="w-4.5 h-4.5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-stone-900">Presentation</h2>
              <p className="text-xs text-stone-500 font-medium">Manage how the form and responses are presented</p>
            </div>
          </div>

          {/* Form presentation options */}
          <div className="space-y-3 text-xs">
            <p className="font-bold text-stone-900 uppercase tracking-wider text-[10px] text-stone-400">Form presentation</p>

            <div className="flex items-center justify-between">
              <p className="font-bold text-stone-800">Show progress bar</p>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!settings.showProgressBar}
                  onChange={(e) => setSettings({ ...settings, showProgressBar: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#1F4E38]" />
              </label>
            </div>

            <div className="flex items-center justify-between border-t border-stone-100 pt-3">
              <p className="font-bold text-stone-800">Shuffle question order</p>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!settings.shuffleQuestions}
                  onChange={(e) => setSettings({ ...settings, shuffleQuestions: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#1F4E38]" />
              </label>
            </div>
          </div>

          {/* After submission */}
          <div className="space-y-3 text-xs border-t border-stone-100 pt-4">
            <p className="font-bold text-stone-900 uppercase tracking-wider text-[10px] text-stone-400">After submission</p>

            <div>
              <p className="font-bold text-stone-800 mb-1">Confirmation message</p>
              <textarea
                rows={3}
                value={settings.confirmationMessage || ""}
                onChange={(e) => setSettings({ ...settings, confirmationMessage: e.target.value })}
                className="w-full p-3 rounded-2xl border border-stone-200 text-xs font-medium text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1F4E38]/20 bg-stone-50"
              />
            </div>

            <div className="flex items-center justify-between border-t border-stone-100 pt-3">
              <div>
                <p className="font-bold text-stone-800">Show link to submit another response</p>
                {settings.limitToOneResponse && (
                  <p className="text-[10px] text-amber-700 font-bold">Disabled by Limit to 1 response</p>
                )}
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  disabled={!!settings.limitToOneResponse}
                  checked={!settings.limitToOneResponse && !!settings.showLinkToSubmitAnother}
                  onChange={(e) => setSettings({ ...settings, showLinkToSubmitAnother: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#1F4E38] peer-disabled:opacity-40" />
              </label>
            </div>

            <div className="flex items-center justify-between border-t border-stone-100 pt-3">
              <div>
                <p className="font-bold text-stone-800">View results summary</p>
                <p className="text-stone-500">Share results summary with respondents</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!settings.viewResultsSummary}
                  onChange={(e) => setSettings({ ...settings, viewResultsSummary: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#1F4E38]" />
              </label>
            </div>
          </div>

          {/* Restrictions */}
          <div className="space-y-3 text-xs border-t border-stone-100 pt-4">
            <p className="font-bold text-stone-900 uppercase tracking-wider text-[10px] text-stone-400">Restrictions</p>
            <div className="flex items-center justify-between">
              <p className="font-bold text-stone-800">Disable auto-save for all respondents</p>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!settings.disableAutoSave}
                  onChange={(e) => setSettings({ ...settings, disableAutoSave: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#1F4E38]" />
              </label>
            </div>
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════════════
           SECTION 5: DEFAULTS
           ══════════════════════════════════════════════════════════════ */}
        <div className="bg-white rounded-3xl border border-[#EFEBE4] shadow-sm p-6 space-y-5">
          <div className="flex items-center gap-3 border-b border-stone-100 pb-3">
            <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-800 flex items-center justify-center">
              <Sliders className="w-4.5 h-4.5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-stone-900">Defaults</h2>
              <p className="text-xs text-stone-500 font-medium">Settings applied to this form and new forms</p>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold text-stone-900">Form defaults: Collect email addresses by default</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!settings.defaultCollectEmail}
                  onChange={(e) => setSettings({ ...settings, defaultCollectEmail: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#1F4E38]" />
              </label>
            </div>

            <div className="flex items-center justify-between border-t border-stone-100 pt-3">
              <div>
                <p className="font-bold text-stone-900">Question defaults: Make questions required by default</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!settings.defaultQuestionsRequired}
                  onChange={(e) => setSettings({ ...settings, defaultQuestionsRequired: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#1F4E38]" />
              </label>
            </div>
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════════════
           DANGER ZONE (Clear Data / Delete Form)
           ══════════════════════════════════════════════════════════════ */}
        <div className="bg-rose-50/60 rounded-3xl border border-rose-200 shadow-sm p-6 space-y-4">
          <h2 className="text-sm font-bold text-rose-900">Danger Zone</h2>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div>
              <p className="font-bold text-stone-900">Clear all response submissions</p>
              <p className="text-stone-500">Permanently delete all response records for this form</p>
            </div>
            <button
              onClick={() => setDeleteResponsesModal(true)}
              className="px-4 py-2 rounded-xl bg-white hover:bg-rose-100 text-rose-700 font-bold border border-rose-200 shadow-xs cursor-pointer"
            >
              Clear Data
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs border-t border-rose-200/60 pt-3">
            <div>
              <p className="font-bold text-stone-900">Delete this form permanently</p>
              <p className="text-stone-500">This action cannot be undone</p>
            </div>
            <button
              onClick={() => setDeleteFormModal(true)}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold shadow-xs cursor-pointer"
            >
              Delete Form
            </button>
          </div>
        </div>
      </div>

      {/* Clear Responses Modal */}
      {deleteResponsesModal &&
        createPortal(
          <div
            className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-sm animate-in fade-in duration-150"
            onClick={() => setDeleteResponsesModal(false)}
          >
            <div
              className="bg-white rounded-3xl p-6 w-full max-w-md border border-stone-200 shadow-2xl space-y-4 text-center animate-in zoom-in-95 duration-150"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-12 h-12 bg-amber-100 text-amber-700 rounded-2xl flex items-center justify-center mx-auto">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-stone-900">Clear all responses?</h3>
              <p className="text-xs text-stone-600 font-medium">
                This action cannot be undone. All response data will be permanently removed.
              </p>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setDeleteResponsesModal(false)}
                  className="flex-1 px-4 py-2.5 text-xs font-bold text-stone-600 bg-stone-100 hover:bg-stone-200 rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={deleteAllResponses}
                  className="flex-1 px-4 py-2.5 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-xl shadow-sm transition-colors cursor-pointer"
                >
                  Yes, Clear Data
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Delete Form Modal */}
      {deleteFormModal &&
        createPortal(
          <div
            className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-sm animate-in fade-in duration-150"
            onClick={() => setDeleteFormModal(false)}
          >
            <div
              className="bg-white rounded-3xl p-6 w-full max-w-md border border-stone-200 shadow-2xl space-y-4 text-center animate-in zoom-in-95 duration-150"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center mx-auto">
                <Trash2 className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-stone-900">Delete this form?</h3>
              <p className="text-xs text-stone-600 font-medium">
                This action cannot be undone. The form and all its responses will be permanently removed.
              </p>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setDeleteFormModal(false)}
                  className="flex-1 px-4 py-2.5 text-xs font-bold text-stone-600 bg-stone-100 hover:bg-stone-200 rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={deleteForm}
                  className="flex-1 px-4 py-2.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-sm transition-colors cursor-pointer"
                >
                  Yes, Delete Form
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
