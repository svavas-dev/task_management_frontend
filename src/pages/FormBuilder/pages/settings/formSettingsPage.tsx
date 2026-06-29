import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { formApi, responseApi } from "@/services/formBuilder.service";
import { routes, formRoutes } from "@/config/routes";
import { TableSkeleton } from "@/components/skeleton";
import { MaskedDateInput } from "@/components/MaskedDateInput";
import {
  ArrowLeft,
  Save,
  Globe,
  Lock,
  Trash2,
  Link as LinkIcon,
  Copy,
  ExternalLink,
  AlertTriangle,
  Code,
  Plus,
  Image,
  Video,
  X,
  Calendar,
} from "lucide-react";
import type {
  FormData,
  FormSettings,
  ConfirmationMedia,
  ConfirmationLink,
} from "@/pages/FormBuilder/types/form.types";
import toast from "react-hot-toast";

/* ──────────────────────────────────────────────
 *  Settings Page — form configuration & distribution
 * ────────────────────────────────────────────── */

export default function FormSettingsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState<FormData | null>(null);
  const [settings, setSettings] = useState<FormSettings>({
    acceptResponses: true,
    showProgressBar: true,
    shuffleQuestions: false,
    confirmationMessage: "Thank you for your response!",
    confirmationMedia: [],
    confirmationLinks: [],
    limitResponses: false,
    tags: [],
  });

  const addMedia = (type: "image" | "video") => {
    const count = settings.confirmationMedia.filter(
      (m) => m.type === type,
    ).length;
    if (type === "image" && count >= 5)
      return toast.error("Max 5 images allowed");
    if (type === "video" && count >= 2)
      return toast.error("Max 2 videos allowed");

    const newMedia: ConfirmationMedia = {
      id: `media_${Date.now()}`,
      type,
      url: "",
    };
    setSettings({
      ...settings,
      confirmationMedia: [...settings.confirmationMedia, newMedia],
    });
  };

  const removeMedia = (id: string) => {
    setSettings({
      ...settings,
      confirmationMedia: settings.confirmationMedia.filter((m) => m.id !== id),
    });
  };

  const handleMediaUpload = (id: string, file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const url = reader.result as string;
      setSettings({
        ...settings,
        confirmationMedia: settings.confirmationMedia.map((m) =>
          m.id === id ? { ...m, url } : m,
        ),
      });
    };
    reader.readAsDataURL(file);
  };

  const addLink = () => {
    const newLink: ConfirmationLink = {
      id: `link_${Date.now()}`,
      text: "Visit Website",
      url: "https://",
    };
    setSettings({
      ...settings,
      confirmationLinks: [...settings.confirmationLinks, newLink],
    });
  };

  const updateLink = (id: string, changes: Partial<ConfirmationLink>) => {
    setSettings({
      ...settings,
      confirmationLinks: settings.confirmationLinks.map((l) =>
        l.id === id ? { ...l, ...changes } : l,
      ),
    });
  };

  const removeLink = (id: string) => {
    setSettings({
      ...settings,
      confirmationLinks: settings.confirmationLinks.filter((l) => l.id !== id),
    });
  };
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleteResponsesModal, setDeleteResponsesModal] = useState(false);
  const [deleteFormModal, setDeleteFormModal] = useState(false);

  useEffect(() => {
    if (!id) return;
    formApi
      .getById(id)
      .then((data) => {
        setForm(data);
        if (data.settings) {
          setSettings({
            ...data.settings,
            confirmationMedia: data.settings.confirmationMedia || [],
            confirmationLinks: data.settings.confirmationLinks || [],
          });
        }
        setLoading(false);
      })
      .catch(() => {
        toast.error("Form not found");
        navigate(routes.dashboard);
      });
  }, [id, navigate]);

  const handleSave = async () => {
    if (!form) return;
    setSaving(true);
    try {
      await formApi.update(form.id, { settings });
      toast.success("Settings saved");
    } catch (err) {
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async () => {
    if (!form) return;
    try {
      if (form.status === "published") {
        const updated = await formApi.close(form.id);
        setForm(updated);
        toast.success("Form closed");
      } else {
        const updated = await formApi.publish(form.id);
        setForm(updated);
        toast.success("Form published");
      }
    } catch (err) {
      toast.error("Failed to change status");
    }
  };

  const copyLink = () => {
    if (!form) return;
    const url = `${window.location.origin}/f/${form.id}`;
    navigator.clipboard.writeText(url);
    toast.success("Link copied to clipboard");
  };

  const copyEmbedCode = () => {
    if (!form) return;
    const code = `<iframe src="${window.location.origin}/f/${form.id}" width="100%" height="800px" frameborder="0" style="border: none;"></iframe>`;
    navigator.clipboard.writeText(code);
    toast.success("Embed code copied to clipboard");
  };

  const deleteAllResponses = async () => {
    if (!form) return;
    try {
      await responseApi.deleteAll(form.id);
      toast.success("All responses deleted");
      setDeleteResponsesModal(false);
    } catch (err) {
      toast.error("Failed to delete responses");
    }
  };

  const deleteForm = async () => {
    if (!form) return;
    try {
      await formApi.delete(form.id);
      toast.success("Form deleted");
      setDeleteFormModal(false);
      navigate(routes.dashboard);
    } catch (err) {
      toast.error("Failed to delete form");
    }
  };

  if (loading) return <div className="p-8"><TableSkeleton /></div>;
  if (!form) return null;

  return (
    <div className="w-full px-8 py-8 animate-fade-in pb-12">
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
            <p className="text-[11px] text-[#264653]/50">Settings</p>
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
          <button
            onClick={() => navigate(formRoutes.responses(form.id))}
            className="px-4 py-2 text-xs font-bold border-b-2 border-transparent text-[#264653]/60 hover:text-[#264653] uppercase tracking-wider transition-all"
          >
            Responses
          </button>
          <button className="px-4 py-2 text-xs font-bold border-b-2 border-[#993300] text-[#993300] uppercase tracking-wider">
            Settings
          </button>
          <button
            onClick={() => navigate(formRoutes.analytics(form.id))}
            className="px-4 py-2 text-xs font-bold border-b-2 border-transparent text-[#264653]/60 hover:text-[#264653] uppercase tracking-wider transition-all"
          >
            Analytics
          </button>
        </div>

        {/* Right: Save Settings Button */}
        <div>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-[#993300] hover:bg-[#993300]/90 rounded-lg shadow-md disabled:opacity-50 transition-colors"
          >
            <Save className="w-3.5 h-3.5" /> {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Main Settings Area */}
        <div className="md:col-span-2 space-y-6">
          {/* General Settings */}
          <div className="bg-white rounded-2xl border border-surface-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-surface-200 bg-surface-50">
              <h2 className="text-base font-semibold text-surface-900">
                General Settings
              </h2>
            </div>
            <div className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-surface-700 mb-1.5">
                  Confirmation Message
                </label>
                <textarea
                  value={settings.confirmationMessage}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      confirmationMessage: e.target.value,
                    })
                  }
                  rows={3}
                  className="w-full px-3 py-2 text-sm border border-surface-300 rounded-lg focus:ring-2 focus:ring-[#993300]/50 focus:border-[#993300] outline-none resize-none text-[#264653]"
                  placeholder="Message shown after submission..."
                />
              </div>

              {/* Media List */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-medium text-surface-700">
                    Rich Media (Max 5 Images, 2 Videos)
                  </label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => addMedia("image")}
                      className="flex items-center gap-1 px-2 py-1 text-[11px] font-bold text-indigo-600 bg-indigo-50 rounded-md hover:bg-indigo-100 transition-colors uppercase tracking-wider"
                    >
                      <Image className="w-3.5 h-3.5" /> Add Image
                    </button>
                    <button
                      onClick={() => addMedia("video")}
                      className="flex items-center gap-1 px-2 py-1 text-[11px] font-bold text-amber-600 bg-amber-50 rounded-md hover:bg-amber-100 transition-colors uppercase tracking-wider"
                    >
                      <Video className="w-3.5 h-3.5" /> Add Video
                    </button>
                  </div>
                </div>

                {!settings.confirmationMedia ||
                settings.confirmationMedia.length === 0 ? (
                  <div className="p-8 border-2 border-dashed border-surface-200 rounded-xl text-center">
                    <p className="text-xs text-surface-400">
                      No media added yet.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {settings.confirmationMedia?.map((media) => (
                      <div
                        key={media.id}
                        className="relative group bg-surface-50 rounded-xl border border-surface-200 overflow-hidden p-3 animate-fade-in"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            {media.type === "image" ? (
                              <Image className="w-4 h-4 text-indigo-500" />
                            ) : (
                              <Video className="w-4 h-4 text-amber-500" />
                            )}
                            <span className="text-[10px] font-bold text-surface-400 uppercase tracking-widest">
                              {media.type}
                            </span>
                          </div>
                          <button
                            onClick={() => removeMedia(media.id)}
                            className="p-1 text-surface-300 hover:text-red-500 rounded-lg transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {media.url ? (
                          <div className="relative aspect-video rounded-lg overflow-hidden bg-black flex items-center justify-center">
                            {media.type === "image" ? (
                              <img
                                src={media.url}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <video
                                src={media.url}
                                className="w-full h-full object-contain"
                                controls
                              />
                            )}
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <label className="cursor-pointer px-3 py-1.5 bg-white text-surface-900 rounded-lg text-xs font-bold shadow-xl active:scale-95">
                                Replace File
                                <input
                                  type="file"
                                  className="hidden"
                                  accept={
                                    media.type === "image"
                                      ? "image/*"
                                      : "video/*"
                                  }
                                  onChange={(e) =>
                                    e.target.files?.[0] &&
                                    handleMediaUpload(
                                      media.id,
                                      e.target.files[0],
                                    )
                                  }
                                />
                              </label>
                            </div>
                          </div>
                        ) : (
                          <label className="aspect-video rounded-lg border border-dashed border-surface-300 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-white transition-colors group/upload">
                            <Plus className="w-6 h-6 text-surface-300 group-hover/upload:text-[#993300]" />
                            <span className="text-[10px] font-bold text-surface-400 uppercase">
                              Upload {media.type}
                            </span>
                            <input
                              type="file"
                              className="hidden"
                              accept={
                                media.type === "image" ? "image/*" : "video/*"
                              }
                              onChange={(e) =>
                                e.target.files?.[0] &&
                                handleMediaUpload(media.id, e.target.files[0])
                              }
                            />
                          </label>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Links List */}
              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-medium text-surface-700">
                    Call to Action Links
                  </label>
                  <button
                    onClick={addLink}
                    className="flex items-center gap-1 px-2 py-1 text-[11px] font-bold text-[#993300] bg-[#993300]/10 rounded-md hover:bg-[#993300]/20 transition-colors uppercase tracking-wider"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Link
                  </button>
                </div>

                <div className="space-y-3">
                  {settings.confirmationLinks?.map((link) => (
                    <div
                      key={link.id}
                      className="flex gap-3 items-end bg-surface-50 p-4 rounded-xl border border-surface-200 animate-slide-up"
                    >
                      <div className="flex-1 space-y-2">
                        <label className="block text-[10px] font-bold text-surface-400 uppercase">
                          Button Text
                        </label>
                        <input
                          type="text"
                          value={link.text}
                          onChange={(e) =>
                            updateLink(link.id, { text: e.target.value })
                          }
                          className="w-full px-3 py-2 text-sm border border-surface-300 rounded-lg outline-none"
                          placeholder="Button Label"
                        />
                      </div>
                      <div className="flex-[2] space-y-2">
                        <label className="block text-[10px] font-bold text-surface-400 uppercase">
                          Destination URL
                        </label>
                        <input
                          type="text"
                          value={link.url}
                          onChange={(e) =>
                            updateLink(link.id, { url: e.target.value })
                          }
                          className="w-full px-3 py-2 text-sm border border-surface-300 rounded-lg outline-none"
                          placeholder="https://..."
                        />
                      </div>
                      <button
                        onClick={() => removeLink(link.id)}
                        className="p-2 text-surface-300 hover:text-red-500 rounded-lg transition-colors mb-0.5"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                  {(!settings.confirmationLinks ||
                    settings.confirmationLinks.length === 0) && (
                    <p className="text-[11px] text-surface-400 italic text-center py-2">
                      No links added. Respondents will just see the confirmation
                      message.
                    </p>
                  )}
                </div>
              </div>

              <hr className="border-surface-200" />

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-medium text-surface-800">
                    Limit Responses
                  </h4>
                  <p className="text-xs text-surface-500 mt-0.5">
                    Automatically close form after a certain number of
                    submissions
                  </p>
                </div>
                <button
                  onClick={() =>
                    setSettings({
                      ...settings,
                      limitResponses: !settings.limitResponses,
                    })
                  }
                  className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${settings.limitResponses ? "bg-[#993300]" : "bg-surface-300"}`}
                >
                  <div
                    className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200 ${settings.limitResponses ? "translate-x-5.5" : "translate-x-0.5"}`}
                  />
                </button>
              </div>

              {settings.limitResponses && (
                <div className="pl-4 border-l-2 border-[#993300]/40 animate-slide-in-right">
                  <label className="block text-xs font-medium text-surface-700 mb-1.5">
                    Maximum Responses
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={settings.maxResponses || ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        maxResponses: parseInt(e.target.value) || undefined,
                      })
                    }
                    className="w-32 px-3 py-1.5 text-sm border border-surface-300 rounded-lg focus:ring-2 focus:ring-[#993300]/50 focus:border-[#993300] text-[#264653] outline-none"
                    placeholder="e.g. 100"
                  />
                </div>
              )}

              <hr className="border-surface-200" />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-medium text-surface-800">
                      Expiration Date & Time
                    </h4>
                    <p className="text-xs text-surface-500 mt-0.5">
                      Automatically stop accepting responses at a specific time
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      setSettings({
                        ...settings,
                        expiresAt: settings.expiresAt
                          ? null
                          : new Date(Date.now() + 86400000)
                              .toISOString()
                              .slice(0, 16),
                      })
                    }
                    className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${settings.expiresAt ? "bg-amber-500" : "bg-surface-300"}`}
                  >
                    <div
                      className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200 ${settings.expiresAt ? "translate-x-5.5" : "translate-x-0.5"}`}
                    />
                  </button>
                </div>

                {settings.expiresAt && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-amber-50/50 border border-amber-100 rounded-xl animate-slide-in-right">
                    <div>
                      <label className="block text-[10px] font-bold text-amber-700 uppercase mb-1">
                        Close Date
                      </label>
                      <MaskedDateInput
                        value={settings.expiresAt.split("T")[0]}
                        onChange={(val) => {
                          const time =
                            settings.expiresAt?.split("T")[1] || "00:00";
                          setSettings({
                            ...settings,
                            expiresAt: val ? `${val}T${time}` : "",
                          });
                        }}
                        className="w-full px-3 py-2 text-sm border border-amber-200 rounded-lg outline-none focus:ring-2 focus:ring-amber-500/20 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-amber-700 uppercase mb-1">
                        Close Time
                      </label>
                      <input
                        type="time"
                        value={
                          settings.expiresAt.split("T")[1]?.slice(0, 5) ||
                          "00:00"
                        }
                        onChange={(e) => {
                          const date =
                            settings.expiresAt?.split("T")[0] ||
                            new Date().toISOString().split("T")[0];
                          setSettings({
                            ...settings,
                            expiresAt: `${date}T${e.target.value}`,
                          });
                        }}
                        className="w-full px-3 py-2 text-sm border border-amber-200 rounded-lg outline-none focus:ring-2 focus:ring-amber-500/20 bg-white"
                      />
                    </div>
                    <div className="sm:col-span-2 pt-2 flex items-center gap-2 text-[11px] text-amber-600 font-medium">
                      <Calendar className="w-3.5 h-3.5" />
                      Expires:{" "}
                      {new Date(settings.expiresAt).toLocaleString(undefined, {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </div>
                  </div>
                )}
              </div>

              <hr className="border-surface-200" />

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-medium text-surface-800">
                    Webhook Integration
                  </h4>
                  <p className="text-xs text-surface-500 mt-0.5">
                    Send a POST request to this URL on every new submission
                  </p>
                </div>
              </div>
              <div className="mt-3">
                <input
                  type="url"
                  value={settings.webhookUrl || ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      webhookUrl: e.target.value || null,
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-surface-300 rounded-lg focus:ring-2 focus:ring-[#993300]/50 focus:border-[#993300] text-[#264653] outline-none"
                  placeholder="https://your-api.com/webhook"
                />
              </div>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="bg-white rounded-2xl border border-red-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-red-100 bg-red-50/50">
              <h2 className="text-base font-semibold text-red-700 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" /> Danger Zone
              </h2>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-medium text-surface-800">
                    Delete all responses
                  </h4>
                  <p className="text-xs text-surface-500">
                    Permanently remove all submitted data for this form.
                  </p>
                </div>
                <button
                  onClick={() => setDeleteResponsesModal(true)}
                  className="px-4 py-2 text-sm font-medium text-red-600 bg-white border border-red-200 rounded-lg hover:bg-red-50"
                >
                  Clear Data
                </button>
              </div>
              <hr className="border-surface-100" />
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-medium text-surface-800">
                    Delete form
                  </h4>
                  <p className="text-xs text-surface-500">
                    Permanently delete this form and all its responses.
                  </p>
                </div>
                <button
                  onClick={() => setDeleteFormModal(true)}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-500 rounded-lg hover:bg-red-600"
                >
                  Delete Form
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar: Distribution & Status */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-surface-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-surface-200 bg-surface-50">
              <h2 className="text-sm font-semibold text-surface-900">
                Form Status
              </h2>
            </div>
            <div className="p-5">
              <div className="flex items-center gap-3 mb-5">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center ${form.status === "published" ? "bg-emerald-100 text-emerald-600" : "bg-surface-100 text-surface-500"}`}
                >
                  {form.status === "published" ? (
                    <Globe className="w-5 h-5" />
                  ) : (
                    <Lock className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-bold capitalize text-surface-900">
                    {form.status}
                  </p>
                  <p className="text-xs text-surface-500">
                    {form.status === "published"
                      ? "Accepting responses"
                      : "Not public"}
                  </p>
                </div>
              </div>
              <button
                onClick={togglePublish}
                className={`w-full py-2.5 rounded-lg text-sm font-semibold transition-colors
                  ${
                    form.status === "published"
                      ? "bg-surface-100 text-surface-700 hover:bg-surface-200"
                      : "bg-emerald-500 text-white hover:bg-emerald-600 shadow-md"
                  }`}
              >
                {form.status === "published" ? "Close Form" : "Publish Form"}
              </button>
            </div>
          </div>

          {form.status === "published" && (
            <div className="bg-white rounded-2xl border border-surface-200 shadow-sm overflow-hidden animate-slide-up">
              <div className="px-5 py-4 border-b border-surface-200 bg-surface-50">
                <h2 className="text-sm font-semibold text-surface-900">
                  Share Link
                </h2>
              </div>
              <div className="p-5">
                <p className="text-xs text-surface-500 mb-3">
                  Anyone with this link can respond.
                </p>
                <div className="flex items-center gap-2 mb-4 p-2 bg-surface-50 border border-surface-200 rounded-lg">
                  <LinkIcon className="w-4 h-4 text-surface-400 ml-1 flex-shrink-0" />
                  <span className="text-xs text-surface-600 truncate flex-1 select-all">
                    {window.location.origin}/f/{form.id}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={copyLink}
                    className="flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-[#993300] bg-[#993300]/10 rounded-lg hover:bg-[#993300]/20 transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy Link
                  </button>
                  <button
                    onClick={() => window.open(`/f/${form.id}`, "_blank")}
                    className="flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-surface-600 bg-surface-100 rounded-lg hover:bg-surface-200"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Open
                  </button>
                </div>
                <button
                  onClick={copyEmbedCode}
                  className="w-full mt-2 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-surface-600 bg-surface-100 rounded-lg hover:bg-surface-200"
                >
                  <Code className="w-3.5 h-3.5" /> Copy Embed Code
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Responses Modal */}
      {deleteResponsesModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-surface-900/40 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-glass-xl overflow-hidden p-6 text-center">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-surface-900 mb-2">
              Clear all responses?
            </h3>
            <p className="text-surface-500 text-sm mb-8">
              This action cannot be undone. All response data will be
              permanently removed.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteResponsesModal(false)}
                className="flex-1 px-4 py-2.5 text-sm font-semibold text-surface-600 bg-surface-100 hover:bg-surface-200 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={deleteAllResponses}
                className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-red-500 hover:bg-red-600 rounded-xl shadow-md transition-colors"
              >
                Yes, Clear Data
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Form Modal */}
      {deleteFormModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-surface-900/40 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-glass-xl overflow-hidden p-6 text-center">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-surface-900 mb-2">
              Delete this form?
            </h3>
            <p className="text-surface-500 text-sm mb-8">
              This action cannot be undone. The form and all its responses will
              be permanently removed.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteFormModal(false)}
                className="flex-1 px-4 py-2.5 text-sm font-semibold text-surface-600 bg-surface-100 hover:bg-surface-200 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={deleteForm}
                className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-red-500 hover:bg-red-600 rounded-xl shadow-md transition-colors"
              >
                Yes, Delete Form
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
