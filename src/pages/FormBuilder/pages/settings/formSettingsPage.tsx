// @/pages/FormBuilder/pages/settings/formSettingsPage.tsx

import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { formApi } from "@/services/formBuilder.service";
import { routes, formRoutes } from "@/config/routes";
import type { FormData, FormSettings } from "@/pages/FormBuilder/types/form.types";
import FormShareModal from "@/pages/FormBuilder/components/FormShareModal";
import { TableSkeleton } from "@/components/skeleton";
import {
  Folder,
  Star,
  Palette,
  Eye,
  MoreVertical,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Copy,
  Trash2,
  FileCode,
  Code2,
  Printer,
} from "lucide-react";
import toast from "react-hot-toast";

export default function FormSettingsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState<FormData | null>(null);
  const [loading, setLoading] = useState(true);

  // Top Menu Popup State
  const [topMenuOpen, setTopMenuOpen] = useState(false);

  // Publish & Share Modals State
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);

  // Accordion Expand/Collapse States
  const [responsesExpanded, setResponsesExpanded] = useState(true);
  const [presentationExpanded, setPresentationExpanded] = useState(true);
  const [defaultsExpanded, setDefaultsExpanded] = useState(true);

  // Form Settings State
  const [settings, setSettings] = useState<FormSettings>({
    acceptResponses: true,
    showProgressBar: true,
    shuffleQuestions: false,
    confirmationMessage: "Your response has been recorded.",
    limitResponses: false,
    tags: [],

    isQuiz: false,
    quizPoints: 2,
    releaseMarks: "immediately",
    missedQuestions: true,
    correctAnswers: true,
    pointValues: true,

    collectEmail: "do_not_collect",
    sendCopyOfResponse: "off",
    allowResponseEditing: false,
    limitToOneResponse: false,
    fileUploadSizeLimit: "1 GB",

    showLinkToSubmitAnother: true,
    disableAutoSave: false,

    defaultCollectEmail: "do_not_collect",
    defaultQuestionsRequired: false,
  });

  useEffect(() => {
    if (!id) return;
    loadData();
  }, [id]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Esc") setTopMenuOpen(false);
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
        setSettings((prev) => ({
          ...prev,
          ...data.settings,
        }));
      }
    } catch (err) {
      toast.error("Failed to load form settings");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmPublish = async () => {
    if (!form) return;
    try {
      const updated = await formApi.publish(form.id);
      setForm(updated);
      toast.success("Form published!");
    } catch (err) {
      toast.error("Failed to publish form");
    }
  };

  const updateSetting = async (changes: Partial<FormSettings>) => {
    const updated = { ...settings, ...changes };
    setSettings(updated);
    if (!id) return;
    try {
      await formApi.updateSettings(id, updated);
      toast.success("Setting updated");
    } catch (err) {
      toast.error("Failed to update setting");
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 bg-[#EDE7F6]/40 p-8 flex items-center justify-center">
        <TableSkeleton rows={8} />
      </div>
    );
  }

  if (!form) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col w-screen h-screen bg-[#EDE7F6]/40 text-stone-800 font-sans overflow-hidden select-none animate-fade-in">
      {/* ══════════════════════════════════════════════════════════════
         1. GOOGLE FORMS TOP HEADER BAR (Only 3 Tabs)
         ══════════════════════════════════════════════════════════════ */}
      <header className="h-16 bg-white border-b border-stone-200/80 px-6 flex items-center justify-between shrink-0 z-30 shadow-2xs">
        {/* Left: Form Title & Folder/Star */}
        <div className="flex items-center gap-3 min-w-0">
          <h1 className="text-base font-semibold text-stone-900 truncate">
            {form.title}
          </h1>
          <button className="p-1 text-stone-400 hover:text-stone-700 rounded cursor-pointer" title="Move to folder">
            <Folder className="w-4 h-4" />
          </button>
          <button className="p-1 text-stone-400 hover:text-stone-700 rounded cursor-pointer" title="Star form">
            <Star className="w-4 h-4" />
          </button>
        </div>

        {/* Center: 3 Navigation Tabs (Questions | Responses | Settings) */}
        <div className="flex items-center gap-8 h-full">
          <button
            onClick={() => navigate(formRoutes.edit(form.id))}
            className="h-full px-2 text-sm font-semibold border-b-2 border-transparent text-stone-600 hover:text-stone-900 flex items-center cursor-pointer"
          >
            Questions
          </button>
          <button
            onClick={() => navigate(formRoutes.responses(form.id))}
            className="h-full px-2 text-sm font-semibold border-b-2 border-transparent text-stone-600 hover:text-stone-900 flex items-center cursor-pointer"
          >
            Responses
          </button>
          <button className="h-full px-2 text-sm font-bold border-b-2 border-[#673AB7] text-[#673AB7] flex items-center cursor-pointer">
            Settings
          </button>
        </div>

        {/* Right: Tools & Actions */}
        <div className="flex items-center gap-2">
          <button className="p-2 text-stone-500 hover:text-stone-900 rounded-full hover:bg-stone-100 transition-colors cursor-pointer" title="Customize theme">
            <Palette className="w-4.5 h-4.5" />
          </button>
          <button
            onClick={() => form.status === "published" && window.open(`/f/${form.id}`, "_blank")}
            className="p-2 text-stone-500 hover:text-stone-900 rounded-full hover:bg-stone-100 transition-colors cursor-pointer"
            title="Preview"
          >
            <Eye className="w-4.5 h-4.5" />
          </button>

          {/* Publish Button */}
          <button
            onClick={() => setPublishModalOpen(true)}
            className="px-5 py-2 text-xs font-bold text-white bg-[#673AB7] rounded-lg shadow-2xs cursor-pointer"
          >
            {form.status === "published" ? "Published" : "Publish"}
          </button>

          <div className="relative">
            <button
              onClick={() => setTopMenuOpen(!topMenuOpen)}
              className="p-2 text-stone-600 hover:text-stone-900 rounded-full hover:bg-stone-100 transition-colors cursor-pointer"
              title="More options"
            >
              <MoreVertical className="w-5 h-5" />
            </button>

            {topMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl border border-stone-200 shadow-xl z-50 py-2 text-xs font-medium text-stone-700">
                <button
                  onClick={() => {
                    setTopMenuOpen(false);
                    toast.success(`Created copy of ${form.title}`);
                  }}
                  className="w-full px-4 py-2.5 text-left hover:bg-stone-100 flex items-center gap-3 cursor-pointer"
                >
                  <Copy className="w-4 h-4 text-stone-500" />
                  <span>Make a copy</span>
                </button>
                <button
                  onClick={() => {
                    setTopMenuOpen(false);
                    toast.success("Form moved to bin");
                    navigate(routes.formBuilder);
                  }}
                  className="w-full px-4 py-2.5 text-left hover:bg-stone-100 flex items-center gap-3 cursor-pointer text-stone-800"
                >
                  <Trash2 className="w-4 h-4 text-stone-500" />
                  <span>Move to bin</span>
                </button>
                <div className="h-px bg-stone-200 my-1" />
                <button
                  onClick={() => {
                    setTopMenuOpen(false);
                    toast.success("Pre-fill mode activated");
                  }}
                  className="w-full px-4 py-2.5 text-left hover:bg-stone-100 flex items-center gap-3 cursor-pointer"
                >
                  <FileCode className="w-4 h-4 text-stone-500" />
                  <span>Pre-fill form</span>
                </button>
                <button
                  onClick={() => {
                    setTopMenuOpen(false);
                    toast.success("Embed HTML copied");
                  }}
                  className="w-full px-4 py-2.5 text-left hover:bg-stone-100 flex items-center gap-3 cursor-pointer"
                >
                  <Code2 className="w-4 h-4 text-stone-500" />
                  <span>Embed HTML</span>
                </button>
                <button
                  onClick={() => {
                    setTopMenuOpen(false);
                    window.print();
                  }}
                  className="w-full px-4 py-2.5 text-left hover:bg-stone-100 flex items-center gap-3 cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-stone-500" />
                  <span>Print</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ══════════════════════════════════════════════════════════════
         2. GOOGLE FORMS SETTINGS WORKSPACE BODY
         ══════════════════════════════════════════════════════════════ */}
      <div className="flex-1 overflow-y-auto p-6 flex justify-center relative">
        <div className="w-full max-w-[770px] space-y-4 pb-24 relative">
          {/* Yellow Warning Banner */}
          {!settings.acceptResponses && (
            <div className="bg-[#FFF8E1] border border-[#FFE082] text-[#795548] py-2.5 px-6 rounded-xl flex items-center justify-between text-xs font-semibold shadow-2xs">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>This form isn't accepting responses.</span>
              </div>
              <button
                onClick={() => updateSetting({ acceptResponses: true })}
                className="text-stone-900 font-bold hover:underline cursor-pointer"
              >
                Manage
              </button>
            </div>
          )}

          {/* Settings Title */}
          <div className="bg-white rounded-xl border border-stone-200/80 shadow-xs p-6">
            <h2 className="text-xl font-normal text-stone-900">Settings</h2>
          </div>

          {/* CARD 1: MAKE THIS A QUIZ */}
          <div className="bg-white rounded-xl border border-stone-200/80 shadow-xs p-6 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-stone-900">Make this a quiz</h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  Assign point values, set answers and automatically provide feedback
                </p>
              </div>
              <button
                type="button"
                onClick={() => updateSetting({ isQuiz: !settings.isQuiz })}
                className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors cursor-pointer ${
                  settings.isQuiz ? "bg-[#FF5252]" : "bg-stone-300"
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white shadow-xs transform transition-transform ${
                    settings.isQuiz ? "translate-x-4" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {settings.isQuiz && (
              <div className="space-y-6 pt-4 border-t border-stone-100">
                {/* RELEASE MARKS */}
                <div className="space-y-3">
                  <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                    Release marks
                  </span>
                  <div className="space-y-2 text-xs font-medium text-stone-800">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="releaseMarks"
                        checked={settings.releaseMarks === "immediately"}
                        onChange={() => updateSetting({ releaseMarks: "immediately" })}
                        className="accent-[#FF5252]"
                      />
                      <span>Immediately after each submission</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="releaseMarks"
                        checked={settings.releaseMarks === "manual"}
                        onChange={() => updateSetting({ releaseMarks: "manual" })}
                        className="accent-[#FF5252]"
                      />
                      <div>
                        <span>Later, after manual review</span>
                        <p className="text-[11px] text-stone-400">
                          Turns on responses → collect email addresses
                        </p>
                      </div>
                    </label>
                  </div>
                </div>

                {/* RESPONDENT SETTINGS */}
                <div className="space-y-4 pt-2">
                  <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                    Respondent settings
                  </span>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-stone-800">Missed questions</p>
                      <p className="text-[11px] text-stone-500">
                        Respondents can see which questions were answered incorrectly
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => updateSetting({ missedQuestions: !settings.missedQuestions })}
                      className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors cursor-pointer ${
                        settings.missedQuestions ? "bg-[#FF5252]" : "bg-stone-300"
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded-full bg-white shadow-xs transform transition-transform ${
                          settings.missedQuestions ? "translate-x-4" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-stone-800">Correct answers</p>
                      <p className="text-[11px] text-stone-500">
                        Respondents can see correct answers after grades are released
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => updateSetting({ correctAnswers: !settings.correctAnswers })}
                      className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors cursor-pointer ${
                        settings.correctAnswers ? "bg-[#FF5252]" : "bg-stone-300"
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded-full bg-white shadow-xs transform transition-transform ${
                          settings.correctAnswers ? "translate-x-4" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-stone-800">Point values</p>
                      <p className="text-[11px] text-stone-500">
                        Respondents can see total points and points received for each question
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => updateSetting({ pointValues: !settings.pointValues })}
                      className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors cursor-pointer ${
                        settings.pointValues ? "bg-[#FF5252]" : "bg-stone-300"
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded-full bg-white shadow-xs transform transition-transform ${
                          settings.pointValues ? "translate-x-4" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {/* GLOBAL QUIZ DEFAULTS */}
                <div className="space-y-3 pt-2">
                  <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                    Global quiz defaults
                  </span>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-stone-800">Default question point value</p>
                      <p className="text-[11px] text-stone-500">Point values for every new question</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={settings.quizPoints || 2}
                        onChange={(e) => updateSetting({ quizPoints: Number(e.target.value) })}
                        className="w-16 p-1.5 border border-stone-300 rounded-lg text-xs font-bold text-center outline-none"
                      />
                      <span className="text-xs text-stone-600 font-medium">points</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* CARD 2: RESPONSES ACCORDION */}
          <div className="bg-white rounded-xl border border-stone-200/80 shadow-xs overflow-hidden">
            <button
              onClick={() => setResponsesExpanded(!responsesExpanded)}
              className="w-full p-6 text-left flex items-center justify-between hover:bg-stone-50/50 cursor-pointer"
            >
              <div>
                <h3 className="text-base font-normal text-stone-900">Responses</h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  Manage how responses are collected and protected
                </p>
              </div>
              {responsesExpanded ? (
                <ChevronUp className="w-5 h-5 text-stone-500" />
              ) : (
                <ChevronDown className="w-5 h-5 text-stone-500" />
              )}
            </button>

            {responsesExpanded && (
              <div className="p-6 pt-0 space-y-5 border-t border-stone-100">
                {/* Collect email addresses */}
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-xs font-semibold text-stone-800">Collect email addresses</p>
                    <p className="text-[11px] text-stone-500">
                      Respondents will be required to sign in
                    </p>
                  </div>
                  <select
                    value={String(settings.collectEmail || "do_not_collect")}
                    onChange={(e) => updateSetting({ collectEmail: e.target.value as any })}
                    className="py-2 px-3 border border-stone-300 rounded-lg text-xs font-semibold text-stone-800 bg-white outline-none"
                  >
                    <option value="verified">Verified</option>
                    <option value="responder_input">Responder input</option>
                    <option value="do_not_collect">Do not collect</option>
                  </select>
                </div>

                {/* Send responders a copy */}
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-xs font-semibold text-stone-800">
                      Send responders a copy of their response
                    </p>
                  </div>
                  <select
                    value={settings.sendCopyOfResponse || "off"}
                    onChange={(e) => updateSetting({ sendCopyOfResponse: e.target.value as any })}
                    className="py-2 px-3 border border-stone-300 rounded-lg text-xs font-semibold text-stone-800 bg-white outline-none"
                  >
                    <option value="off">Off</option>
                    <option value="when_requested">When requested</option>
                    <option value="always">Always</option>
                  </select>
                </div>

                {/* Allow response editing */}
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-xs font-semibold text-stone-800">Allow response editing</p>
                    <p className="text-[11px] text-stone-500">
                      Responses can be changed after being submitted
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => updateSetting({ allowResponseEditing: !settings.allowResponseEditing })}
                    className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors cursor-pointer ${
                      settings.allowResponseEditing ? "bg-[#FF5252]" : "bg-stone-300"
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full bg-white shadow-xs transform transition-transform ${
                        settings.allowResponseEditing ? "translate-x-4" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                {/* REQUIRES SIGN-IN: Limit to 1 response */}
                <div className="space-y-3 pt-2">
                  <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                    Requires Sign-in
                  </span>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-stone-800">Limit to 1 response</p>
                      <p className="text-[11px] text-stone-500">
                        Respondents will be required to sign in
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => updateSetting({ limitToOneResponse: !settings.limitToOneResponse })}
                      className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors cursor-pointer ${
                        settings.limitToOneResponse ? "bg-[#FF5252]" : "bg-stone-300"
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded-full bg-white shadow-xs transform transition-transform ${
                          settings.limitToOneResponse ? "translate-x-4" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {/* FILE UPLOAD Size Limit */}
                <div className="space-y-3 pt-2">
                  <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                    File Upload
                  </span>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-stone-800">Total size limit for all uploaded files</p>
                      <p className="text-[11px] text-stone-500">
                        Responses will not be accepted after the limit is reached.
                      </p>
                    </div>
                    <select
                      value={settings.fileUploadSizeLimit || "1 GB"}
                      onChange={(e) => updateSetting({ fileUploadSizeLimit: e.target.value })}
                      className="py-2 px-3 border border-stone-300 rounded-lg text-xs font-semibold text-stone-800 bg-white outline-none"
                    >
                      <option value="1 GB">1 GB</option>
                      <option value="10 GB">10 GB</option>
                      <option value="100 GB">100 GB</option>
                      <option value="1 TB">1 TB</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* CARD 3: PRESENTATION ACCORDION */}
          <div className="bg-white rounded-xl border border-stone-200/80 shadow-xs overflow-hidden">
            <button
              onClick={() => setPresentationExpanded(!presentationExpanded)}
              className="w-full p-6 text-left flex items-center justify-between hover:bg-stone-50/50 cursor-pointer"
            >
              <div>
                <h3 className="text-base font-normal text-stone-900">Presentation</h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  Manage how the form and responses are presented
                </p>
              </div>
              {presentationExpanded ? (
                <ChevronUp className="w-5 h-5 text-stone-500" />
              ) : (
                <ChevronDown className="w-5 h-5 text-stone-500" />
              )}
            </button>

            {presentationExpanded && (
              <div className="p-6 pt-0 space-y-4 border-t border-stone-100">
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-xs font-semibold text-stone-800">Show progress bar</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => updateSetting({ showProgressBar: !settings.showProgressBar })}
                    className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors cursor-pointer ${
                      settings.showProgressBar ? "bg-[#FF5252]" : "bg-stone-300"
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full bg-white shadow-xs transform transition-transform ${
                        settings.showProgressBar ? "translate-x-4" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-xs font-semibold text-stone-800">Shuffle question order</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => updateSetting({ shuffleQuestions: !settings.shuffleQuestions })}
                    className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors cursor-pointer ${
                      settings.shuffleQuestions ? "bg-[#FF5252]" : "bg-stone-300"
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full bg-white shadow-xs transform transition-transform ${
                        settings.shuffleQuestions ? "translate-x-4" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* CARD 4: DEFAULTS ACCORDION */}
          <div className="bg-white rounded-xl border border-stone-200/80 shadow-xs overflow-hidden">
            <button
              onClick={() => setDefaultsExpanded(!defaultsExpanded)}
              className="w-full p-6 text-left flex items-center justify-between hover:bg-stone-50/50 cursor-pointer"
            >
              <div>
                <h3 className="text-base font-normal text-stone-900">Defaults</h3>
              </div>
              {defaultsExpanded ? (
                <ChevronUp className="w-5 h-5 text-stone-500" />
              ) : (
                <ChevronDown className="w-5 h-5 text-stone-500" />
              )}
            </button>

            {defaultsExpanded && (
              <div className="p-6 pt-0 space-y-5 border-t border-stone-100">
                <div className="space-y-3">
                  <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                    Form defaults
                  </span>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-stone-800">Collect email addresses by default</p>
                    </div>
                    <select
                      value={String(settings.defaultCollectEmail || "do_not_collect")}
                      onChange={(e) => updateSetting({ defaultCollectEmail: e.target.value as any })}
                      className="py-2 px-3 border border-stone-300 rounded-lg text-xs font-semibold text-stone-800 bg-white outline-none"
                    >
                      <option value="do_not_collect">Do not collect</option>
                      <option value="responder_input">Responder input</option>
                      <option value="verified">Verified</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                    Question defaults
                  </span>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-stone-800">Make questions required by default</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => updateSetting({ defaultQuestionsRequired: !settings.defaultQuestionsRequired })}
                      className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors cursor-pointer ${
                        settings.defaultQuestionsRequired ? "bg-[#FF5252]" : "bg-stone-300"
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded-full bg-white shadow-xs transform transition-transform ${
                          settings.defaultQuestionsRequired ? "translate-x-4" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* PUBLISH & SHARE MODALS */}
      <FormShareModal
        formTitle={form.title}
        formId={form.id}
        isPublished={form.status === "published"}
        publishModalOpen={publishModalOpen}
        shareModalOpen={shareModalOpen}
        onClosePublishModal={() => setPublishModalOpen(false)}
        onCloseShareModal={() => setShareModalOpen(false)}
        onOpenShareModal={() => setShareModalOpen(true)}
        onConfirmPublish={handleConfirmPublish}
      />
    </div>
  );
}
