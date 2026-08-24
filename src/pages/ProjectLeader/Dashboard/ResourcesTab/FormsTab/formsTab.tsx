import { useState, useEffect, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  Plus,
  FileText,
  Edit3,
  Trash2,
  Copy,
  Eye,
  Search,
  MoreVertical,
  Folder,
  Share2,
  Send,
  Globe,
} from "lucide-react";
import { formApi } from "@/services/formBuilder.service";
import { getMyProjects } from "@/services/pis.service";
import type { FormData } from "@/pages/FormBuilder/types/form.types";
import FormShareModal from "@/pages/FormBuilder/components/FormShareModal";

export interface FormsTabProps {
  projectId: string;
}

export const TEMPLATES = [
  {
    id: "contact",
    title: "Contact Information",
    description: "Collect full name, email address, and inquiry messages.",
    color: "#107C41",
    fields: [
      { id: "q1", type: "short_text", label: "Full Name", required: true },
      { id: "q2", type: "short_text", label: "Email Address", required: true },
      { id: "q3", type: "short_text", label: "Phone Number", required: false },
      { id: "q4", type: "long_text", label: "Message / Inquiry", required: true },
    ],
  },
  {
    id: "rsvp",
    title: "Event RSVP",
    description: "Confirm event attendance and headcount.",
    color: "#D97706",
    fields: [
      { id: "q1", type: "short_text", label: "Full Name", required: true },
      {
        id: "q2",
        type: "single_select",
        label: "Can you attend?",
        required: true,
        options: [
          { id: "o1", label: "Yes, I'll be there", value: "yes" },
          { id: "o2", label: "Sorry, can't make it", value: "no" },
        ],
      },
      { id: "q3", type: "number", label: "Number of Guests", required: false },
    ],
  },
  {
    id: "party",
    title: "Party Invite",
    description: "Gather guest list details and potluck choices.",
    color: "#9333EA",
    fields: [
      { id: "q1", type: "short_text", label: "Your Name", required: true },
      { id: "q2", type: "short_text", label: "Dish to bring", required: false },
      {
        id: "q3",
        type: "multi_select",
        label: "Dietary restrictions",
        required: false,
        options: [
          { id: "o1", label: "Vegetarian", value: "veg" },
          { id: "o2", label: "Vegan", value: "vegan" },
          { id: "o3", label: "Gluten-Free", value: "gf" },
        ],
      },
    ],
  },
  {
    id: "tshirt",
    title: "T-Shirt Sign Up",
    description: "Collect participant names and shirt sizes.",
    color: "#4F46E5",
    fields: [
      { id: "q1", type: "short_text", label: "Full Name", required: true },
      {
        id: "q2",
        type: "dropdown",
        label: "Shirt Size",
        required: true,
        options: [
          { id: "o1", label: "Small (S)", value: "S" },
          { id: "o2", label: "Medium (M)", value: "M" },
          { id: "o3", label: "Large (L)", value: "L" },
          { id: "o4", label: "Extra Large (XL)", value: "XL" },
        ],
      },
    ],
  },
  {
    id: "registration",
    title: "Event Registration",
    description: "Register participants for workshops or events.",
    color: "#E11D48",
    fields: [
      { id: "q1", type: "short_text", label: "Full Name", required: true },
      { id: "q2", type: "short_text", label: "Email Address", required: true },
      { id: "q3", type: "short_text", label: "Organization / University", required: false },
    ],
  },
];

export default function FormsTab({ projectId }: FormsTabProps) {
  const navigate = useNavigate();
  const [projectName, setProjectName] = useState<string>("Project Forms");
  const [forms, setForms] = useState<FormData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<"All" | "published" | "draft" | "closed">("All");

  // Share Modal State
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [selectedFormForShare, setSelectedFormForShare] = useState<FormData | null>(null);

  // Delete Modal State
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    formId: string | null;
    formTitle: string;
  }>({
    isOpen: false,
    formId: null,
    formTitle: "",
  });

  // Portal Floating Action Menu State
  const [menuState, setMenuState] = useState<{
    formId: string;
    top: number;
    left: number;
  } | null>(null);

  const handleMenuClick = (e: React.MouseEvent<HTMLButtonElement>, formId: string) => {
    e.stopPropagation();
    if (menuState?.formId === formId) {
      setMenuState(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const menuHeight = 310;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpward = spaceBelow < menuHeight && rect.top > menuHeight;

    let top = openUpward ? rect.top - menuHeight - 4 : rect.bottom + 4;
    top = Math.max(10, Math.min(top, window.innerHeight - menuHeight - 10));

    // Align right edge of menu (192px width) directly with the 3-dots button rect.right
    let left = rect.right - 192;
    left = Math.max(10, Math.min(left, window.innerWidth - 202));

    setMenuState({
      formId,
      top,
      left,
    });
  };

  // Immediate capture-phase dismissal of open dropdown menus when performing external action or scroll
  useEffect(() => {
    const handleCaptureMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest(".form-menu-portal-content")) {
        return;
      }
      if (menuState) {
        setMenuState(null);
      }
    };

    const handleScroll = () => {
      if (menuState) {
        setMenuState(null);
      }
    };

    document.addEventListener("mousedown", handleCaptureMouseDown, true);
    window.addEventListener("scroll", handleScroll, true);
    return () => {
      document.removeEventListener("mousedown", handleCaptureMouseDown, true);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [menuState]);

  // Lock body background interactions when any modal is open
  useEffect(() => {
    const isModalOpen = shareModalOpen || deleteModal.isOpen;
    if (isModalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [shareModalOpen, deleteModal.isOpen]);

  // Guard against duplicate simultaneous API calls
  const isFetchingRef = useRef(false);

  // Load project details and forms
  const loadProjectAndForms = useCallback(async () => {
    if (isFetchingRef.current) return;
    try {
      isFetchingRef.current = true;
      setLoading(true);

      let foundName = "Project Forms";
      try {
        const res = await getMyProjects();
        const rawProjects = res?.data?.data || res?.data || [];
        const match = rawProjects.find((p: any) => p.id === projectId || p._id === projectId);
        if (match?.projectTitle || match?.title) {
          foundName = match.projectTitle || match.title;
        }
      } catch (e) {
        console.warn("Could not load project info:", e);
      }
      setProjectName(foundName);

      // Fetch forms associated with this project folder or ID
      const data = await formApi.getAll(foundName);
      if (data && Array.isArray(data.forms)) {
        // Show forms matching project folder name OR fallback to all if folder filter returned forms
        const projectForms = data.forms.filter(
          (f) => f.folder === foundName || f.folder === projectId || !f.folder
        );
        setForms(projectForms.length > 0 ? projectForms : data.forms);
      } else {
        setForms([]);
      }
    } catch (err) {
      console.error("Failed to load forms:", err);
      toast.error("Failed to load project forms", { id: "failed-to-load-project-forms" });
    } finally {
      setLoading(false);
      isFetchingRef.current = false;
    }
  }, [projectId]);

  useEffect(() => {
    loadProjectAndForms();
  }, [loadProjectAndForms]);

  // Create Blank Form inside Project Folder
  const handleCreateBlank = async () => {
    try {
      toast.dismiss();
      const newForm = await formApi.create({
        title: "Untitled Form",
        description: "",
        folder: projectName,
        schema: { fields: [], sections: [] },
      });
      toast.success("Form created!");
      navigate(`/forms/builder/${newForm.id}`);
    } catch (err) {
      toast.dismiss();
      toast.error("Failed to create form");
    }
  };

  // Create Form from Template inside Project Folder
  const handleCreateTemplate = async (templateId: string) => {
    const tmpl = TEMPLATES.find((t) => t.id === templateId);
    if (!tmpl) return;

    try {
      toast.dismiss();
      const newForm = await formApi.create({
        title: tmpl.title,
        description: tmpl.description,
        folder: projectName,
        schema: {
          fields: tmpl.fields.map((f, idx) => ({
            id: `f_${Date.now()}_${idx}`,
            type: f.type as any,
            label: f.label,
            required: f.required,
            options: f.options,
          })),
          sections: [],
        },
      });
      toast.success(`Created ${tmpl.title}!`);
      navigate(`/forms/builder/${newForm.id}`);
    } catch (err) {
      toast.dismiss();
      toast.error("Failed to create form from template");
    }
  };

  // Action handlers
  const handlePublish = async (form: FormData) => {
    try {
      toast.dismiss();
      await formApi.publish(form.id);
      toast.success("Form published!");
      loadProjectAndForms();
    } catch (e) {
      toast.dismiss();
      toast.error("Failed to publish form");
    }
  };

  const handleDuplicate = async (form: FormData) => {
    try {
      toast.dismiss();
      const duplicated = await formApi.duplicate(form.id);
      toast.success("Form duplicated!");
      if (duplicated) {
        setForms((prev) => [duplicated, ...prev]);
      }
      loadProjectAndForms();
    } catch (e) {
      toast.dismiss();
      toast.error("Failed to duplicate form");
    }
  };



  const confirmDeleteForm = async () => {
    if (!deleteModal.formId) return;
    const targetId = deleteModal.formId;
    setForms((prev) => prev.filter((f) => f.id !== targetId));
    setDeleteModal({ isOpen: false, formId: null, formTitle: "" });

    try {
      toast.dismiss();
      await formApi.delete(targetId);
      toast.success("Form deleted");
      loadProjectAndForms();
    } catch (err) {
      toast.dismiss();
      toast.error("Failed to delete form");
    }
  };

  const copyLink = (id: string) => {
    const url = `${window.location.origin}/f/${id}`;
    navigator.clipboard.writeText(url);
    toast.dismiss();
    toast.success("Public form link copied to clipboard");
  };

  // Filtered forms
  const filteredForms = forms.filter((f) => {
    const matchesSearch = f.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = activeFilter === "All" || f.status === activeFilter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6">
      {/* ── HEADER & SEARCH BAR ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-stone-200 shadow-2xs">
        <div>
          <h2 className="text-lg font-bold text-stone-900 flex items-center gap-2">
            <Folder className="w-5 h-5 text-amber-500 fill-amber-400" />
            <span>{projectName} Forms</span>
          </h2>
          <p className="text-xs text-stone-500 font-medium mt-0.5">
            Forms created here are stored directly in this project's dedicated folder.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search project forms..."
              className="pl-8 pr-3 py-1.5 rounded-xl border border-stone-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 w-48 md:w-60"
            />
          </div>

          <button
            onClick={handleCreateBlank}
            className="px-4 py-2 bg-[#1F4E38] hover:bg-[#163828] text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Create Form</span>
          </button>
        </div>
      </div>

      {/* ── QUICK START TEMPLATES CAROUSEL ── */}
      <div className="bg-[#FAF5EF] border border-[#E8DCD0] rounded-3xl p-5 space-y-3">
        <h3 className="text-xs font-bold text-stone-700 uppercase tracking-wider">
          Quick Start Templates
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {/* Blank Form */}
          <div
            onClick={handleCreateBlank}
            className="group cursor-pointer space-y-1.5 text-center"
          >
            <div className="h-28 rounded-xl bg-white border border-stone-200 hover:border-emerald-600 transition-all shadow-2xs group-hover:shadow-md p-2 flex justify-center items-center">
              <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Plus className="w-5 h-5 stroke-[2.5]" />
              </div>
            </div>
            <p className="text-[11px] font-bold text-stone-800 group-hover:text-[#1F4E38]">
              Blank Form
            </p>
          </div>

          {TEMPLATES.map((tmpl) => (
            <div
              key={tmpl.id}
              onClick={() => handleCreateTemplate(tmpl.id)}
              className="group cursor-pointer space-y-1.5 text-center"
            >
              <div className="h-28 rounded-xl bg-white border border-stone-200 hover:border-emerald-600 transition-all shadow-2xs group-hover:shadow-md p-2 flex justify-center items-center">
                <div className="w-[85%] h-full bg-white rounded border border-stone-200 shadow-2xs overflow-hidden flex flex-col text-left">
                  <div
                    style={{ backgroundColor: tmpl.color }}
                    className="h-3 w-full flex-shrink-0"
                  />
                  <div className="p-1.5 flex-1 flex flex-col gap-1 overflow-hidden">
                    <span className="text-[7.5px] font-bold text-stone-800 leading-none truncate">
                      {tmpl.title}
                    </span>
                    <div className="space-y-0.5 mt-0.5">
                      <div className="h-0.5 w-full bg-stone-300 rounded-full mt-0.5" />
                      <div className="h-0.5 w-3/4 bg-stone-300 rounded-full mt-0.5" />
                    </div>
                  </div>
                </div>
              </div>
              <p className="text-[11px] font-bold text-stone-800 group-hover:text-[#1F4E38] truncate">
                {tmpl.title}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* ── STATUS FILTER TABS ── */}
      <div className="flex items-center justify-between border-b border-stone-200 pb-3">
        <div className="flex items-center gap-2">
          {(["All", "published", "draft", "closed"] as const).map((status) => (
            <button
              key={status}
              onClick={() => setActiveFilter(status)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold capitalize transition-all cursor-pointer ${
                activeFilter === status
                  ? "bg-[#1F4E38] text-white shadow-2xs"
                  : "bg-stone-100 text-stone-600 hover:bg-stone-200/70"
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <span className="text-xs text-stone-500 font-medium">
          {filteredForms.length} {filteredForms.length === 1 ? "form" : "forms"}
        </span>
      </div>

      {/* ── FORMS CARD GRID ── */}
      {loading ? (
        <div className="py-12 text-center space-y-2">
          <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-stone-500 font-medium">Loading project forms...</p>
        </div>
      ) : filteredForms.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-2xl border border-stone-200 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-stone-100 text-stone-400 flex items-center justify-center mx-auto">
            <FileText className="w-6 h-6" />
          </div>
          <p className="text-xs font-bold text-stone-800">No forms found in this project</p>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            Create a new form above or move existing forms into the "{projectName}" folder on the /forms dashboard.
          </p>
          <button
            onClick={handleCreateBlank}
            className="px-4 py-2 bg-[#1F4E38] text-white text-xs font-bold rounded-xl cursor-pointer inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Create Form</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filteredForms.map((form) => (
            <div
              key={form.id}
              className="group relative bg-white border border-stone-200 hover:border-emerald-600/50 transition-all shadow-2xs hover:shadow-md flex flex-col aspect-square w-full"
            >
              {/* Top Preview Canvas */}
              <div
                onClick={() => navigate(`/forms/builder/${form.id}`)}
                className="flex-1 bg-[#F8FAFC] border-b border-stone-100 p-2.5 flex justify-center items-center relative overflow-hidden cursor-pointer min-h-0"
              >
                <div className="w-[88%] h-[88%] bg-white border border-stone-200 shadow-2xs overflow-hidden flex flex-col text-left group-hover:border-emerald-300 transition-colors relative p-2">
                  <div className="h-2 w-full bg-[#673AB7] mb-1.5 flex-shrink-0" />
                  <div className="space-y-1.5 mt-0.5 flex-1 overflow-hidden">
                    {form.schema?.fields && form.schema.fields.length > 0 ? (
                      form.schema.fields.slice(0, 2).map((f: any, idx: number) => (
                        <div key={f.id || idx} className="space-y-0.5">
                          <p className="text-[7.5px] font-semibold text-stone-600 truncate">
                            {idx + 1}. {f.label || "Question"}
                          </p>
                          {["single_select", "multi_select", "dropdown"].includes(f.type) ? (
                            <div className="flex items-center gap-1">
                              <div className="w-1.5 h-1.5 rounded-full border border-stone-300 bg-stone-100" />
                              <div className="h-1 w-12 bg-stone-200" />
                            </div>
                          ) : (
                            <div className="h-0.5 w-full bg-stone-300 mt-0.5" />
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="space-y-1.5">
                        <div className="space-y-0.5">
                          <div className="h-1.5 w-20 bg-stone-200" />
                          <div className="h-0.5 w-full bg-stone-300 mt-0.5" />
                        </div>
                        <div className="space-y-0.5">
                          <div className="h-1.5 w-16 bg-stone-200" />
                          <div className="flex items-center gap-1">
                            <div className="w-1.5 h-1.5 rounded-full border border-stone-300" />
                            <div className="h-1 w-12 bg-stone-200" />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Status Badge Tag */}
                <div className="absolute bottom-2 right-2 z-10">
                  {form.status === "published" ? (
                    <span className="px-2 py-0.5 text-[9px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 shadow-2xs">
                      Active
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 text-[9px] font-bold bg-amber-100 text-amber-800 border border-amber-200 shadow-2xs">
                      Draft
                    </span>
                  )}
                </div>
              </div>

              {/* Form Bottom Info Bar */}
              <div className="p-3 flex items-center justify-between bg-white shrink-0 border-t border-stone-100">
                <div
                  className="flex items-center gap-2.5 min-w-0 cursor-pointer"
                  onClick={() => navigate(`/forms/builder/${form.id}`)}
                >
                  <div className="w-8 h-8 bg-purple-100 text-purple-700 flex items-center justify-center flex-shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs font-bold text-stone-900 group-hover:text-[#1F4E38] truncate">
                      {form.title}
                    </h3>
                    <p className="text-[10px] text-stone-400 font-medium">
                      Opened {form.updated_at ? new Date(form.updated_at).toLocaleDateString() : "Recently"}
                    </p>
                  </div>
                </div>

                <button
                  onClick={(e) => handleMenuClick(e, form.id)}
                  className="p-1.5 hover:bg-stone-100 text-stone-500 hover:text-stone-800 transition-colors cursor-pointer"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── PORTAL FLOATING ACTIONS MENU ── */}
      {menuState && (() => {
        const targetForm = forms.find((f) => f.id === menuState.formId);
        if (!targetForm) return null;
        return createPortal(
          <>
            <div
              className="fixed inset-0 z-[99998]"
              onClick={() => setMenuState(null)}
            />
            <div
              style={{
                position: "fixed",
                top: `${menuState.top}px`,
                left: `${menuState.left}px`,
              }}
              className="form-menu-portal-content w-48 bg-white border border-stone-200 shadow-2xl z-[99999] py-1.5 text-xs font-semibold text-stone-700 animate-in fade-in zoom-in-95 duration-100"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => {
                  setMenuState(null);
                  navigate(`/forms/builder/${targetForm.id}`);
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-stone-50 flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5 text-stone-500" />
                <span>Edit Form</span>
              </button>

              {targetForm.status !== "published" && (
                <button
                  onClick={() => {
                    setMenuState(null);
                    handlePublish(targetForm);
                  }}
                  className="w-full px-3.5 py-2 text-left hover:bg-emerald-50 text-emerald-700 flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Publish Form</span>
                </button>
              )}

              <button
                onClick={() => {
                  setMenuState(null);
                  window.open(`/forms/${targetForm.id}/public`, "_blank");
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-stone-50 flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5 text-stone-500" />
                <span>Preview Form</span>
              </button>

              <button
                onClick={() => {
                  setMenuState(null);
                  navigate(`/forms/${targetForm.id}/responses`);
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-stone-50 flex items-center gap-2.5 transition-colors text-blue-600 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5 text-blue-600" />
                <span>View Responses</span>
              </button>

              <button
                onClick={() => {
                  setMenuState(null);
                  setSelectedFormForShare(targetForm);
                  setShareModalOpen(true);
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-stone-50 flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5 text-stone-500" />
                <span>Share Form</span>
              </button>

              <button
                onClick={() => {
                  setMenuState(null);
                  handleDuplicate(targetForm);
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-stone-50 flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5 text-stone-500" />
                <span>Duplicate</span>
              </button>

              {targetForm.status === "published" && (
                <button
                  onClick={() => {
                    setMenuState(null);
                    copyLink(targetForm.id);
                  }}
                  className="w-full px-3.5 py-2 text-left hover:bg-stone-50 flex items-center gap-2.5 transition-colors text-emerald-700 cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Copy Public Link</span>
                </button>
              )}

              <div className="border-t border-stone-100 my-1" />

              <button
                onClick={() => {
                  setMenuState(null);
                  setDeleteModal({ isOpen: true, formId: targetForm.id, formTitle: targetForm.title });
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-rose-50 text-rose-600 flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Form</span>
              </button>
            </div>
          </>,
          document.body
        );
      })()}

      {/* ── SHARE FORM MODAL ── */}
      {shareModalOpen && selectedFormForShare && (
        <FormShareModal
          isOpen={shareModalOpen}
          onClose={() => setShareModalOpen(false)}
          formTitle={selectedFormForShare.title}
          formId={selectedFormForShare.id}
          isPublished={selectedFormForShare.status === "published"}
        />
      )}

      {/* ── DELETE CONFIRMATION MODAL ── */}
      {deleteModal.isOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[999999] flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-md animate-in fade-in duration-150"
            onClick={() => setDeleteModal({ isOpen: false, formId: null, formTitle: "" })}
          >
          <div
            className="bg-white rounded-3xl p-6 w-full max-w-sm border border-stone-200 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150 text-stone-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 text-rose-600 font-bold text-base">
              <div className="w-9 h-9 rounded-2xl bg-rose-100 flex items-center justify-center">
                <Trash2 className="w-5 h-5" />
              </div>
              <span>Delete Form?</span>
            </div>
            <p className="text-xs text-stone-600 font-medium leading-relaxed">
              Are you sure you want to delete <span className="font-bold text-stone-900">"{deleteModal.formTitle}"</span>? All submitted responses will be deleted permanently.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteModal({ isOpen: false, formId: null, formTitle: "" })}
                className="px-4 py-2 rounded-xl text-stone-600 font-bold border border-stone-200 text-xs cursor-pointer hover:bg-stone-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteForm}
                className="px-5 py-2 rounded-xl text-white font-bold bg-rose-600 hover:bg-rose-700 text-xs shadow-sm cursor-pointer"
              >
                Delete Form
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}