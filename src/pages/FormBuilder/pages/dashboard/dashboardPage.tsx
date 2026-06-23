import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { formApi } from "@/services/formBuilder.service";
import { formRoutes } from "@/config/routes";
import type { FormData, FormField } from "@/pages/FormBuilder/types/form.types";
import { TableSkeleton } from "@/components/skeleton";
import EmptyState from "@/pages/FormBuilder/components/emptyState";
import {
  Plus,
  FileText,
  BarChart3,
  Edit3,
  Trash2,
  Copy,
  Eye,
  Grid,
  List,
  Search,
  Tag,
  Settings,
  MoreVertical,
  Link as LinkIcon,
  Users,
} from "lucide-react";
import toast from "react-hot-toast";

// Base color theme - Earthy palette
const theme = {
  // Primary colors - Earthy, sophisticated browns
  primary: "rgb(139, 105, 73)",
  primaryLight: "rgb(168, 135, 105)",
  primaryDark: "rgb(109, 84, 60)",

  // Secondary colors - Warm neutrals
  secondary: "rgb(181, 153, 127)",
  tertiary: "rgb(198, 175, 154)",

  // Background colors
  background: "rgb(245, 240, 233)",
  surface: "rgb(255, 253, 250)",
  cardBg: "rgb(251, 247, 242)",

  // Text colors - All from the brown family
  textPrimary: "rgb(79, 60, 42)",
  textSecondary: "rgb(124, 94, 66)",
  textTertiary: "rgb(156, 133, 109)",
  textLight: "rgb(198, 175, 154)",

  // Accent colors - Subtle, harmonious
  accentWarm: "rgb(206, 158, 106)",
  accentCool: "rgb(156, 141, 124)",
  success: "rgb(135, 157, 115)",
  successLight: "rgb(155, 177, 135)",
  successDark: "rgb(115, 137, 95)",
  warning: "rgb(204, 160, 85)",
  danger: "rgb(200, 130, 120)",

  // UI elements
  border: "rgba(139, 105, 73, 0.15)",
  divider: "rgba(139, 105, 73, 0.08)",
  shadow: "rgba(0, 0, 0, 0.05)",
  highlight: "rgba(139, 105, 73, 0.08)",
  activeHighlight: "rgba(139, 105, 73, 0.15)",
  glow: "rgba(206, 158, 106, 0.3)",
};

export default function DashboardPage() {
  const navigate = useNavigate();
  const [forms, setForms] = useState<FormData[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [activeFilter, setActiveFilter] = useState<string>("All Forms");
  const [allTags, setAllTags] = useState<string[]>([]);
  const [menuOpen, setMenuOpen] = useState<string | null>(null);

  // Modal states
  const [tagModal, setTagModal] = useState<{
    isOpen: boolean;
    form: FormData | null;
  }>({ isOpen: false, form: null });
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    id: string | null;
  }>({ isOpen: false, id: null });
  const [newTagInput, setNewTagInput] = useState("");

  useEffect(() => {
    loadForms();
  }, []);

  const loadForms = async () => {
    try {
      const data = await formApi.getAll();
      setForms(data.forms);

      // Extract unique tags from all forms
      const tags = new Set<string>();
      data.forms.forEach((f) => {
        f.settings?.tags?.forEach((t) => tags.add(t));
      });
      setAllTags(Array.from(tags).sort());
    } catch (err) {
      toast.error("Failed to load forms");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    try {
      const form = await formApi.create({ title: "Untitled Form" });
      navigate(formRoutes.edit(form.id));
      toast.success("Form created");
    } catch (err) {
      toast.error("Failed to create form");
    }
  };

  const handleCreateFromTemplate = async (
    type: "contact" | "feedback" | "registration",
  ) => {
    try {
      let schema: { fields: FormField[] } | undefined;
      let title: string = "";
      if (type === "contact") {
        title = "Contact Form";
        schema = {
          fields: [
            { id: "1", type: "short_text", label: "Name", required: true },
            {
              id: "2",
              type: "short_text",
              label: "Email",
              required: true,
              validation: { pattern: "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$" },
            },
            { id: "3", type: "long_text", label: "Message", required: true },
          ] as FormField[],
        };
      } else if (type === "feedback") {
        title = "Customer Feedback";
        schema = {
          fields: [
            {
              id: "1",
              type: "rating",
              label: "How would you rate our service?",
              required: true,
              maxRating: 5,
            },
            {
              id: "2",
              type: "long_text",
              label: "What could we improve?",
              required: false,
            },
          ] as FormField[],
        };
      } else {
        title = "Event Registration";
        schema = {
          fields: [
            { id: "1", type: "short_text", label: "Full Name", required: true },
            {
              id: "2",
              type: "single_select",
              label: "Will you be attending?",
              required: true,
              options: [
                { id: "opt1", label: "Yes", value: "yes" },
                { id: "opt2", label: "No", value: "no" },
              ],
            },
          ] as FormField[],
        };
      }

      const form = await formApi.create({ title });
      await formApi.update(form.id, { schema });

      navigate(formRoutes.edit(form.id));
      toast.success("Template loaded");
    } catch (err) {
      toast.error("Failed to create from template");
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.id) return;
    try {
      await formApi.delete(deleteModal.id);
      toast.success("Form deleted");
      setDeleteModal({ isOpen: false, id: null });
      loadForms();
    } catch (err) {
      toast.error("Failed to delete form");
    }
  };

  const handleDuplicate = async (id: string) => {
    try {
      await formApi.duplicate(id);
      toast.success("Form duplicated");
      loadForms();
    } catch (err) {
      toast.error("Failed to duplicate form");
    }
  };

  const togglePublish = async (form: FormData) => {
    try {
      if (form.status === "published") {
        await formApi.close(form.id);
        toast.success("Form unpublished");
      } else {
        await formApi.publish(form.id);
        toast.success("Form published");
      }
      loadForms();
    } catch (err) {
      toast.error("Failed to change status");
    }
  };

  const copyLink = (id: string) => {
    const url = `${window.location.origin}/f/${id}`;
    navigator.clipboard.writeText(url);
    toast.success("Link copied to clipboard");
  };

  // Add a tag to a form
  const handleAddTag = async () => {
    if (!tagModal.form || newTagInput.trim() === "") return;

    const tag = newTagInput.trim();
    const currentTags = tagModal.form.settings?.tags || [];
    if (currentTags.includes(tag)) {
      toast("Tag already exists", { icon: "ℹ️" });
      return;
    }

    const newSettings = {
      ...tagModal.form.settings,
      tags: [...currentTags, tag],
    };

    try {
      await formApi.update(tagModal.form.id, { settings: newSettings as any });
      toast.success(`Tagged with ${tag}`);
      setTagModal({ isOpen: false, form: null });
      setNewTagInput("");
      loadForms();
    } catch (e) {
      toast.error("Failed to tag form");
    }
  };

  const statusBadge = (s: string) => {
    switch (s) {
      case "published":
        return "bg-emerald-100 text-emerald-800";
      case "draft":
        return "bg-yellow-100 text-yellow-800";
      case "closed":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  // Filter forms
  const filteredForms = forms.filter((f) => {
    if (activeFilter === "All Forms") return true;
    return f.settings?.tags?.includes(activeFilter);
  });

  if (loading) return <div className="p-8"><TableSkeleton /></div>;

  return (
    <div
      className="w-full px-8 py-8 animate-fade-in pb-10"
      style={{ backgroundColor: theme.background }}
    >
      {/* Header Area */}
      <div
        className="flex flex-col md:flex-row md:items-center justify-between mb-6 pb-6 border-b gap-4"
        style={{ borderBottomColor: theme.border }}
      >
        <div className="flex items-center gap-4">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center"
            style={{
              backgroundColor: theme.surface,
              border: `1px solid ${theme.border}`,
            }}
          >
            <FileText
              className="w-6 h-6"
              style={{ color: theme.textSecondary }}
            />
          </div>
          <div>
            <h1
              className="text-2xl font-bold leading-tight"
              style={{ color: theme.textPrimary }}
            >
              Form Builder
            </h1>
            <p className="text-sm" style={{ color: theme.textTertiary }}>
              Create and manage all your forms
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <span
            className="text-sm font-medium"
            style={{ color: theme.textSecondary }}
          >
            {forms.length} total forms
          </span>

          <div
            className="flex items-center rounded-lg p-1"
            style={{
              backgroundColor: theme.surface,
              border: `1px solid ${theme.border}`,
            }}
          >
            <button
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-md transition-colors ${viewMode === "grid" ? "bg-white shadow-sm" : ""}`}
              style={{
                color:
                  viewMode === "grid" ? theme.textPrimary : theme.textTertiary,
              }}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-1.5 rounded-md transition-colors ${viewMode === "list" ? "bg-white shadow-sm" : ""}`}
              style={{
                color:
                  viewMode === "list" ? theme.textPrimary : theme.textTertiary,
              }}
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          <button
            className="w-9 h-9 rounded-lg border flex items-center justify-center transition-colors"
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.border,
              color: theme.textTertiary,
            }}
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            onClick={handleCreate}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-colors text-white"
            style={{ backgroundColor: theme.primary }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = theme.primaryDark;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = theme.primary;
            }}
          >
            <Plus className="w-4 h-4" /> Create Blank
          </button>
        </div>
      </div>

      {/* Templates Section */}
      <div className="mb-8 animate-fade-in">
        <h2
          className="text-xs font-semibold uppercase tracking-wider mb-4"
          style={{ color: theme.textTertiary }}
        >
          Start from a template
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            onClick={() => handleCreateFromTemplate("contact")}
            className="flex items-center gap-4 p-4 border rounded-xl transition-all group text-left"
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.border,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = theme.primaryLight;
              e.currentTarget.style.boxShadow =
                "0 4px 12px rgba(0, 0, 0, 0.05)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = theme.border;
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <FileText className="w-5 h-5 text-indigo-500" />
            </div>
            <div>
              <h3
                className="font-semibold text-sm"
                style={{ color: theme.textPrimary }}
              >
                Contact Form
              </h3>
              <p
                className="text-[11px] mt-0.5"
                style={{ color: theme.textTertiary }}
              >
                Collect names, emails, and messages
              </p>
            </div>
          </button>

          <button
            onClick={() => handleCreateFromTemplate("feedback")}
            className="flex items-center gap-4 p-4 border rounded-xl transition-all group text-left"
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.border,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = theme.primaryLight;
              e.currentTarget.style.boxShadow =
                "0 4px 12px rgba(0, 0, 0, 0.05)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = theme.border;
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <BarChart3 className="w-5 h-5 text-emerald-500" />
            </div>
            <div>
              <h3
                className="font-semibold text-sm"
                style={{ color: theme.textPrimary }}
              >
                Customer Feedback
              </h3>
              <p
                className="text-[11px] mt-0.5"
                style={{ color: theme.textTertiary }}
              >
                Ratings and text feedback form
              </p>
            </div>
          </button>

          <button
            onClick={() => handleCreateFromTemplate("registration")}
            className="flex items-center gap-4 p-4 border rounded-xl transition-all group text-left"
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.border,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = theme.primaryLight;
              e.currentTarget.style.boxShadow =
                "0 4px 12px rgba(0, 0, 0, 0.05)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = theme.border;
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <Users className="w-5 h-5 text-amber-500" />
            </div>
            <div>
              <h3
                className="font-semibold text-sm"
                style={{ color: theme.textPrimary }}
              >
                Event Registration
              </h3>
              <p
                className="text-[11px] mt-0.5"
                style={{ color: theme.textTertiary }}
              >
                Simple RSVP and attendance form
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* Filter Chips */}
      <div className="flex flex-wrap items-center gap-2 mb-8">
        <button
          onClick={() => setActiveFilter("All Forms")}
          className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${activeFilter === "All Forms" ? "text-white shadow-sm" : ""}`}
          style={{
            backgroundColor:
              activeFilter === "All Forms"
                ? theme.primary
                : `${theme.secondary}15`,
            color: activeFilter === "All Forms" ? "white" : theme.textSecondary,
          }}
        >
          All Forms
        </button>

        {allTags.map((tag) => (
          <button
            key={tag}
            onClick={() => setActiveFilter(tag)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-2 border ${activeFilter === tag ? "text-white shadow-sm" : ""}`}
            style={{
              backgroundColor:
                activeFilter === tag ? theme.primary : `${theme.surface}`,
              color: activeFilter === tag ? "white" : theme.textSecondary,
              borderColor: activeFilter === tag ? theme.primary : theme.border,
            }}
          >
            {activeFilter !== tag && (
              <div
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: theme.primary }}
              />
            )}
            {tag}
          </button>
        ))}
      </div>

      {/* Form List */}
      {filteredForms.length === 0 ? (
        <EmptyState
          title={
            activeFilter === "All Forms"
              ? "No forms yet"
              : `No forms in ${activeFilter}`
          }
          description="Create your first form and start collecting responses"
          action={{ label: "Create Form", onClick: handleCreate }}
        />
      ) : (
        <div
          className={`grid gap-6 ${viewMode === "grid" ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" : "grid-cols-1"}`}
        >
          {filteredForms.map((form) => (
            <div
              key={form.id}
              onClick={() => navigate(formRoutes.responses(form.id))}
              className="rounded-2xl p-5 border shadow-sm transition-all flex flex-col h-full relative cursor-pointer"
              style={{
                backgroundColor: theme.surface,
                borderColor: theme.border,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow =
                  "0 8px 24px rgba(0, 0, 0, 0.08)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow =
                  "0 1px 2px rgba(0, 0, 0, 0.05)";
              }}
            >
              {/* Card Header */}
              <div className="flex items-start justify-between mb-4">
                <div
                  className="w-10 h-10 rounded-xl border flex items-center justify-center"
                  style={{
                    backgroundColor: theme.cardBg,
                    borderColor: theme.border,
                  }}
                >
                  <FileText
                    className="w-5 h-5"
                    style={{ color: theme.textTertiary }}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(formRoutes.edit(form.id));
                    }}
                    title="Edit"
                    className="p-1.5 rounded-lg transition-colors"
                    style={{ color: theme.textTertiary }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = theme.primary;
                      e.currentTarget.style.backgroundColor = `${theme.primary}10`;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = theme.textTertiary;
                      e.currentTarget.style.backgroundColor = "transparent";
                    }}
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(formRoutes.analytics(form.id));
                    }}
                    title="Analytics"
                    className="p-1.5 rounded-lg transition-colors"
                    style={{ color: theme.textTertiary }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = theme.primary;
                      e.currentTarget.style.backgroundColor = `${theme.primary}10`;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = theme.textTertiary;
                      e.currentTarget.style.backgroundColor = "transparent";
                    }}
                  >
                    <BarChart3 className="w-4 h-4" />
                  </button>

                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setMenuOpen(menuOpen === form.id ? null : form.id);
                      }}
                      className="p-1.5 rounded-lg transition-colors"
                      style={{ color: theme.textTertiary }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = theme.textSecondary;
                        e.currentTarget.style.backgroundColor = `${theme.secondary}10`;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = theme.textTertiary;
                        e.currentTarget.style.backgroundColor = "transparent";
                      }}
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>
                    {menuOpen === form.id && (
                      <div
                        className="absolute right-0 top-8 w-44 rounded-xl border shadow-lg py-1.5 z-20"
                        style={{
                          backgroundColor: theme.surface,
                          borderColor: theme.border,
                        }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() => {
                            setTagModal({ isOpen: true, form });
                            setMenuOpen(null);
                          }}
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-sm transition-colors"
                          style={{ color: theme.textSecondary }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = `${theme.secondary}10`;
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor =
                              "transparent";
                          }}
                        >
                          <Tag className="w-4 h-4" /> Add Project Tag
                        </button>
                        <button
                          onClick={() => {
                            handleDuplicate(form.id);
                            setMenuOpen(null);
                          }}
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-sm transition-colors"
                          style={{ color: theme.textSecondary }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = `${theme.secondary}10`;
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor =
                              "transparent";
                          }}
                        >
                          <Copy className="w-4 h-4" /> Duplicate
                        </button>
                        <button
                          onClick={() => {
                            navigate(formRoutes.responses(form.id));
                            setMenuOpen(null);
                          }}
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-sm transition-colors"
                          style={{ color: theme.textSecondary }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = `${theme.secondary}10`;
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor =
                              "transparent";
                          }}
                        >
                          <Eye className="w-4 h-4" /> Responses
                        </button>
                        <button
                          onClick={() => {
                            navigate(formRoutes.settings(form.id));
                            setMenuOpen(null);
                          }}
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-sm transition-colors"
                          style={{ color: theme.textSecondary }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = `${theme.secondary}10`;
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor =
                              "transparent";
                          }}
                        >
                          <Settings className="w-4 h-4" /> Settings
                        </button>
                        <hr
                          className="my-1.5"
                          style={{ borderColor: theme.divider }}
                        />
                        <button
                          onClick={() => {
                            setDeleteModal({ isOpen: true, id: form.id });
                            setMenuOpen(null);
                          }}
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-sm transition-colors"
                          style={{ color: theme.danger }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = `${theme.danger}10`;
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor =
                              "transparent";
                          }}
                        >
                          <Trash2 className="w-4 h-4" /> Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Badges */}
              <div className="flex items-center gap-2 mb-3">
                <span
                  className={`text-[11px] px-2 py-0.5 rounded font-medium capitalize ${statusBadge(form.status)}`}
                >
                  {form.status}
                </span>
                <span
                  className="text-[12px] font-medium"
                  style={{ color: theme.textTertiary }}
                >
                  {form.schema?.fields?.length || 0} questions
                </span>
              </div>

              {/* Title & Desc */}
              <div className="mb-4 flex-1">
                <h3
                  className="text-[16px] font-semibold mb-1 leading-tight"
                  style={{ color: theme.textPrimary }}
                >
                  {form.title}
                </h3>
                <p
                  className="text-[13px] line-clamp-2 leading-relaxed"
                  style={{ color: theme.textTertiary }}
                >
                  {form.description || "No description provided"}
                </p>
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-2 mb-4">
                {form.settings?.tags?.map((tag) => (
                  <span
                    key={tag}
                    className="flex items-center gap-1.5 text-[12px] font-medium"
                    style={{ color: theme.textTertiary }}
                  >
                    <Tag
                      className="w-3 h-3"
                      style={{ color: theme.textLight }}
                    />
                    {tag}
                  </span>
                ))}
                {(!form.settings?.tags || form.settings.tags.length === 0) && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setTagModal({ isOpen: true, form });
                    }}
                    className="flex items-center gap-1.5 text-[12px] font-medium transition-colors"
                    style={{ color: theme.textLight }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = theme.primary;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = theme.textLight;
                    }}
                  >
                    <Plus className="w-3 h-3" /> Add tag
                  </button>
                )}
              </div>

              {/* Action Buttons */}
              <div className="mt-auto mb-4 flex items-center gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    togglePublish(form);
                  }}
                  className={`flex-1 py-1.5 text-[12px] font-semibold rounded-lg transition-colors border`}
                  style={{
                    backgroundColor:
                      form.status === "published"
                        ? `${theme.secondary}10`
                        : `${theme.primary}10`,
                    color:
                      form.status === "published"
                        ? theme.textSecondary
                        : theme.primary,
                    borderColor:
                      form.status === "published"
                        ? theme.border
                        : `${theme.primary}20`,
                  }}
                  onMouseEnter={(e) => {
                    if (form.status === "published") {
                      e.currentTarget.style.backgroundColor = `${theme.secondary}20`;
                    } else {
                      e.currentTarget.style.backgroundColor = `${theme.primary}20`;
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (form.status === "published") {
                      e.currentTarget.style.backgroundColor = `${theme.secondary}10`;
                    } else {
                      e.currentTarget.style.backgroundColor = `${theme.primary}10`;
                    }
                  }}
                >
                  {form.status === "published" ? "Unpublish" : "Publish Form"}
                </button>
                {form.status === "published" && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      copyLink(form.id);
                    }}
                    className="flex-1 py-1.5 text-[12px] font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5 text-white"
                    style={{ backgroundColor: theme.primary }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = theme.primaryDark;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = theme.primary;
                    }}
                  >
                    <LinkIcon className="w-3.5 h-3.5" /> Copy Link
                  </button>
                )}
              </div>

              {/* Footer */}
              <div
                className="flex items-center justify-between text-[12px] font-medium pt-4 mt-2"
                style={{
                  color: theme.textTertiary,
                  borderTopColor: theme.divider,
                }}
              >
                <span>
                  {form.status === "published"
                    ? "Accepting responses"
                    : "0 responses"}
                </span>
                <span>
                  {form.updated_at ? form.updated_at.split("T")[0] : "Just now"}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tag Modal */}
      {tagModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-fade-in">
          <div
            className="rounded-2xl w-full max-w-md shadow-xl overflow-hidden"
            style={{ backgroundColor: theme.surface }}
          >
            <div
              className="p-6 border-b flex justify-between items-center"
              style={{ borderBottomColor: theme.border }}
            >
              <h3
                className="text-lg font-bold"
                style={{ color: theme.textPrimary }}
              >
                Add Project Tag
              </h3>
              <button
                onClick={() => setTagModal({ isOpen: false, form: null })}
                className="transition-colors"
                style={{ color: theme.textLight }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = theme.textSecondary;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = theme.textLight;
                }}
              >
                &times;
              </button>
            </div>
            <div className="p-6">
              <label
                className="block text-sm font-medium mb-2"
                style={{ color: theme.textSecondary }}
              >
                Project Name
              </label>
              <input
                type="text"
                value={newTagInput}
                onChange={(e) => setNewTagInput(e.target.value)}
                placeholder="e.g. Project Alpha"
                className="w-full border rounded-lg px-4 py-2.5 outline-none transition-all"
                style={{
                  backgroundColor: theme.background,
                  borderColor: theme.border,
                  color: theme.textPrimary,
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = theme.primary;
                  e.currentTarget.style.boxShadow = `0 0 0 2px ${theme.glow}`;
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = theme.border;
                  e.currentTarget.style.boxShadow = "none";
                }}
                autoFocus
                onKeyDown={(e) => e.key === "Enter" && handleAddTag()}
              />
            </div>
            <div
              className="p-4 border-t flex justify-end gap-3"
              style={{
                backgroundColor: theme.background,
                borderTopColor: theme.border,
              }}
            >
              <button
                onClick={() => setTagModal({ isOpen: false, form: null })}
                className="px-4 py-2 text-sm font-medium rounded-lg transition-colors"
                style={{ color: theme.textSecondary }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = `${theme.secondary}10`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "transparent";
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleAddTag}
                className="px-5 py-2 text-sm font-medium text-white rounded-lg shadow-md transition-all"
                style={{ backgroundColor: theme.primary }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = theme.primaryDark;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = theme.primary;
                }}
              >
                Add Tag
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-fade-in">
          <div
            className="rounded-2xl w-full max-w-md shadow-xl overflow-hidden p-6 text-center"
            style={{ backgroundColor: theme.surface }}
          >
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
              style={{ backgroundColor: `${theme.danger}15` }}
            >
              <Trash2 className="w-8 h-8" style={{ color: theme.danger }} />
            </div>
            <h3
              className="text-xl font-bold mb-2"
              style={{ color: theme.textPrimary }}
            >
              Delete this form?
            </h3>
            <p className="text-sm mb-8" style={{ color: theme.textTertiary }}>
              This action cannot be undone. All responses and data will be
              permanently removed.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteModal({ isOpen: false, id: null })}
                className="flex-1 px-4 py-2.5 text-sm font-semibold rounded-xl transition-colors"
                style={{
                  backgroundColor: `${theme.secondary}10`,
                  color: theme.textSecondary,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = `${theme.secondary}20`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = `${theme.secondary}10`;
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 px-4 py-2.5 text-sm font-semibold text-white rounded-xl shadow-md transition-colors"
                style={{ backgroundColor: theme.danger }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = `${theme.danger}cc`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = theme.danger;
                }}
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
