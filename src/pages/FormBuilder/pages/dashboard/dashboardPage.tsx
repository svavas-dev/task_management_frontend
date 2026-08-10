import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { formApi } from "@/services/formBuilder.service";
import { formRoutes } from "@/config/routes";
import type { FormData } from "@/pages/FormBuilder/types/form.types";
import { TableSkeleton } from "@/components/skeleton";
import {
  Plus,
  FileText,
  Edit3,
  Trash2,
  Copy,
  Eye,
  Search,
  MoreVertical,
  Link as LinkIcon,
  Smile,
  UserPlus,
  LayoutGrid,
  Send,
  Clock,
  Folder,
  X,
  Mail,
  Calendar,
  FileCode,
  ChevronDown,
  List,
  Grid,
  ArrowUpDown,
  ArrowRight,
  FolderPlus,
  Share2,
} from "lucide-react";
import toast from "react-hot-toast";
import FormFolderModal from "@/pages/FormBuilder/components/FormFolderModal";
import FormShareModal from "@/pages/FormBuilder/components/FormShareModal";
import { getMyProjects } from "@/services/pis.service";

export default function DashboardPage() {
  const navigate = useNavigate();
  const [forms, setForms] = useState<FormData[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [ownershipFilter, setOwnershipFilter] = useState<"anyone" | "me" | "not_me">("anyone");
  const [sortOption, setSortOption] = useState<"modified" | "title">("modified");
  const [ownershipDropdownOpen, setOwnershipDropdownOpen] = useState(false);

  // Folder Management State
  const [selectedFolder, setSelectedFolder] = useState<string>("All");
  const [availableFolders, setAvailableFolders] = useState<string[]>([]);
  const [createFolderModalOpen, setCreateFolderModalOpen] = useState(false);
  const [newFolderNameInput, setNewFolderNameInput] = useState("");
  const [folderModalState, setFolderModalState] = useState<{
    isOpen: boolean;
    formId: string | null;
    formTitle: string;
    currentFolder?: string;
  }>({
    isOpen: false,
    formId: null,
    formTitle: "",
  });

  // Floating Action Menu State
  const [menuState, setMenuState] = useState<{
    formId: string;
    top: number;
    left: number;
  } | null>(null);

  // Share Modal State
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [selectedFormForShare, setSelectedFormForShare] = useState<FormData | null>(null);

  // Modals state
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; id: string | null }>({
    isOpen: false,
    id: null,
  });

  // Import modal text
  const [importJsonText, setImportJsonText] = useState("");

  const loadFoldersList = async () => {
    let storedFolders: string[] = [];
    try {
      storedFolders = JSON.parse(localStorage.getItem("form_folders") || "[]");
    } catch (e) {
      storedFolders = [];
    }

    let projectFolders: string[] = [];
    try {
      const res = await getMyProjects();
      const rawProjects = res?.data?.data || res?.data || [];
      if (Array.isArray(rawProjects)) {
        projectFolders = rawProjects
          .map((p: any) => p.projectTitle || p.title)
          .filter(Boolean);
      }
    } catch (e) {}

    const combined = Array.from(new Set([...storedFolders, ...projectFolders]));
    setAvailableFolders(combined);
  };

  useEffect(() => {
    loadFoldersList();
    loadForms(selectedFolder);
  }, [selectedFolder]);

  // Keyboard listener (Esc closes all modals and menus)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Esc") {
        setTemplateModalOpen(false);
        setImportModalOpen(false);
        setDeleteModal({ isOpen: false, id: null });
        setMenuState(null);
        setOwnershipDropdownOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Close menus on window scroll or resize
  useEffect(() => {
    const handleScrollOrResize = () => {
      setMenuState(null);
      setOwnershipDropdownOpen(false);
    };
    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);
    return () => {
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, []);

  const loadForms = async (folderParam?: string) => {
    try {
      setLoading(true);
      const folderFilter = folderParam && folderParam !== "All" ? folderParam : undefined;
      const data = await formApi.getAll(folderFilter);
      if (data && Array.isArray(data.forms)) {
        setForms(data.forms);
      } else {
        setForms([]);
      }
    } catch (err) {
      console.warn("Backend load error:", err);
      setForms([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNewFolderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newFolderNameInput.trim();
    if (!name) return;
    if (availableFolders.includes(name)) {
      toast.error("Folder already exists");
      return;
    }

    try {
      const stored = JSON.parse(localStorage.getItem("form_folders") || "[]");
      if (!stored.includes(name)) {
        stored.push(name);
        localStorage.setItem("form_folders", JSON.stringify(stored));
      }
    } catch (e) {}

    setAvailableFolders([...availableFolders, name]);
    setSelectedFolder(name);
    setNewFolderNameInput("");
    setCreateFolderModalOpen(false);
    toast.success(`Folder "${name}" created!`);
  };

  const handleMoveFormToFolder = async (folderName: string) => {
    if (!folderModalState.formId) return;
    const targetFolder = folderName === "None (No Folder)" ? "" : folderName;
    try {
      toast.dismiss();
      await formApi.update(folderModalState.formId, { folder: targetFolder });
      if (targetFolder) {
        toast.success(`Form moved to "${targetFolder}"`);
      } else {
        toast.success("Form moved outside of folder");
      }
      setFolderModalState({ isOpen: false, formId: null, formTitle: "" });
      loadForms(selectedFolder);
    } catch (err) {
      toast.dismiss();
      toast.error("Failed to move form");
    }
  };

  /* ── Menu Open Handler with Smart Positioning ── */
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
    const isAnyModalOpen =
      templateModalOpen ||
      importModalOpen ||
      deleteModal.isOpen ||
      createFolderModalOpen ||
      folderModalState.isOpen;

    if (isAnyModalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [
    templateModalOpen,
    importModalOpen,
    deleteModal.isOpen,
    createFolderModalOpen,
    folderModalState.isOpen,
  ]);

  /* ── Instant Reactive Action Handlers ── */

  const handleCreateBlank = async () => {
    try {
      const newForm = await formApi.create({ title: "Untitled Form" });
      if (newForm && newForm.id) {
        setForms((prev) => [newForm, ...prev]);
        navigate(formRoutes.edit(newForm.id));
      } else {
        navigate(formRoutes.formCreate());
      }
    } catch (err) {
      navigate(formRoutes.formCreate());
    }
  };

  const handleCreateTemplate = async (
    type: "quiz" | "survey" | "feedback" | "registration" | "order" | "contact" | "application" | "rsvp" | "party" | "tshirt"
  ) => {
    let title = "New Form";
    let fields: any[] = [];

    switch (type) {
      case "contact":
        title = "Contact Information";
        fields = [
          { id: "c1", type: "short_text", label: "Full Name", required: true },
          { id: "c2", type: "short_text", label: "Email Address", required: true },
          { id: "c3", type: "long_text", label: "Comments or Questions", required: false },
        ];
        break;
      case "rsvp":
        title = "RSVP Form";
        fields = [
          { id: "r1", type: "short_text", label: "Attending Name", required: true },
          { id: "r2", type: "single_select", label: "Can you attend?", required: true, options: [{ id: "y", label: "Yes, I'll be there", value: "yes" }, { id: "n", label: "Sorry, can't make it", value: "no" }] },
        ];
        break;
      case "party":
        title = "Party Invite";
        fields = [
          { id: "p1", type: "short_text", label: "Your Name", required: true },
          { id: "p2", type: "short_text", label: "What dish will you bring?", required: false },
        ];
        break;
      case "tshirt":
        title = "T-Shirt Sign Up";
        fields = [
          { id: "t1", type: "short_text", label: "Participant Name", required: true },
          { id: "t2", type: "single_select", label: "Shirt Size", required: true, options: [{ id: "s", label: "Small", value: "S" }, { id: "m", label: "Medium", value: "M" }, { id: "l", label: "Large", value: "L" }, { id: "xl", label: "XL", value: "XL" }] },
        ];
        break;
      case "registration":
        title = "Event Registration";
        fields = [
          { id: "e1", type: "short_text", label: "Full Name", required: true },
          { id: "e2", type: "short_text", label: "Email Address", required: true },
        ];
        break;
      case "quiz":
        title = "General Knowledge Quiz";
        fields = [
          { id: "q1", type: "short_text", label: "Participant Name", required: true },
          { id: "q2", type: "single_select", label: "Q1: What does HTML stand for?", required: true, options: [{ id: "o1", label: "HyperText Markup Language", value: "a" }] },
        ];
        break;
      case "survey":
        title = "Customer Satisfaction Survey";
        fields = [
          { id: "s1", type: "short_text", label: "Full Name", required: true },
          { id: "s2", type: "rating", label: "Overall Satisfaction", required: true, maxRating: 5 },
        ];
        break;
      case "feedback":
        title = "Product Feedback Form";
        fields = [
          { id: "f1", type: "short_text", label: "Full Name", required: true },
          { id: "f2", type: "long_text", label: "Detailed Feedback", required: true },
        ];
        break;
      case "order":
        title = "Product Order Form";
        fields = [
          { id: "o1", type: "short_text", label: "Customer Name", required: true },
          { id: "o2", type: "long_text", label: "Shipping Address", required: true },
        ];
        break;
      default:
        title = "Untitled Form";
    }

    try {
      const created = await formApi.create({
        title,
        schema: { fields, sections: [] },
      });
      if (created && created.id) {
        setForms((prev) => [created, ...prev]);
      }
      toast.success(`Created ${title} template!`);
      navigate(formRoutes.edit(created.id));
    } catch (err) {
      navigate(formRoutes.formCreate(), {
        state: { template: type, initialTitle: title, initialFields: fields },
      });
    }
  };

  const handleDuplicate = async (id: string) => {
    setMenuState(null);
    const target = forms.find((f) => f.id === id);

    try {
      const duplicated = await formApi.duplicate(id);
      if (duplicated && duplicated.id) {
        setForms((prev) => [duplicated, ...prev]);
      } else if (target) {
        const fallbackDup: FormData = {
          ...target,
          id: `dup-${Date.now()}`,
          title: `${target.title} (Copy)`,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          updatedLabel: "Just now",
        };
        setForms((prev) => [fallbackDup, ...prev]);
      }
      toast.success("Form duplicated");
    } catch (err) {
      if (target) {
        const fallbackDup: FormData = {
          ...target,
          id: `dup-${Date.now()}`,
          title: `${target.title} (Copy)`,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          updatedLabel: "Just now",
        };
        setForms((prev) => [fallbackDup, ...prev]);
        toast.success("Form duplicated");
      }
    }
  };

  const handleDelete = async (id?: string) => {
    const targetId = typeof id === "string" ? id : deleteModal.id;
    if (!targetId) return;

    setForms((prev) => prev.filter((f) => f.id !== targetId));
    setDeleteModal({ isOpen: false, id: null });

    try {
      await formApi.delete(targetId);
      toast.success("Form deleted");
    } catch (err) {
      console.warn("Backend deletion sync note:", err);
    }
  };

  const copyLink = (id: string) => {
    setMenuState(null);
    const url = `${window.location.origin}/f/${id}`;
    navigator.clipboard.writeText(url);
    toast.success("Public form link copied to clipboard");
  };

  const handleImportJson = async () => {
    if (!importJsonText.trim()) {
      toast.error("Please paste valid form JSON");
      return;
    }
    try {
      const parsed = JSON.parse(importJsonText);
      const title = parsed.title || "Imported Form";
      const schema = parsed.schema || { fields: parsed.fields || [], sections: [] };

      const created = await formApi.create({ title, schema });
      if (created && created.id) {
        setForms((prev) => [created, ...prev]);
      }
      toast.success("Form imported successfully!");
      setImportModalOpen(false);
      setImportJsonText("");
      navigate(formRoutes.edit(created.id));
    } catch (err) {
      toast.error("Invalid JSON structure");
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        setImportJsonText(text);
      };
      reader.readAsText(file);
    }
  };

  /* ── Filter & Sort forms ── */
  let filteredForms = forms.filter((f) => {
    const matchesSearch =
      f.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (f.description && f.description.toLowerCase().includes(searchQuery.toLowerCase()));

    if (activeFilter === "Active") return matchesSearch && f.status === "published";
    if (activeFilter === "Draft") return matchesSearch && f.status === "draft";
    return matchesSearch;
  });

  if (sortOption === "title") {
    filteredForms = [...filteredForms].sort((a, b) => a.title.localeCompare(b.title));
  } else {
    filteredForms = [...filteredForms].sort(
      (a, b) => new Date(b.updated_at || 0).getTime() - new Date(a.updated_at || 0).getTime()
    );
  }

  // Live Metrics
  const totalFormsCount = forms.length;
  const totalResponsesCount = forms.reduce((acc, f) => acc + (f.responseCount || 0), 0);
  const activeFormsCount = forms.filter((f) => f.status === "published").length;
  const draftFormsCount = forms.filter((f) => f.status === "draft").length;

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-stone-800 px-3 md:px-6 py-6 font-sans w-full space-y-8">
      {/* ══════════════════════════════════════════════════════════════
         1. TOP TEMPLATE GALLERY SECTION (Styled like Image 2)
         ══════════════════════════════════════════════════════════════ */}
      <div className="bg-[#FAF5EF] border border-[#E8DCD0] rounded-3xl p-6 space-y-4 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-stone-800">Start a new form</h2>
          <button
            onClick={() => setTemplateModalOpen(true)}
            className="text-xs font-bold text-[#1F4E38] hover:underline flex items-center gap-1.5 cursor-pointer"
          >
            <span>Template gallery</span>
            <ArrowUpDown className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Template Gallery Cards Carousel/Grid (Realistic Form Previews like Image 2) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
          {/* Blank Form Card */}
          <div
            onClick={handleCreateBlank}
            className="group cursor-pointer space-y-2 text-center"
          >
            <div className="h-32 rounded-xl bg-[#F8FAFC] border border-stone-200 hover:border-emerald-600 transition-all shadow-xs group-hover:shadow-md p-2 flex justify-center items-center">
              <div className="w-[82%] h-full bg-white rounded border border-stone-200 shadow-2xs flex items-center justify-center group-hover:border-emerald-300 transition-colors">
                <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Plus className="w-6 h-6 stroke-[2.5]" />
                </div>
              </div>
            </div>
            <p className="text-xs font-bold text-stone-900 group-hover:text-[#1F4E38]">Blank form</p>
          </div>

          {/* Contact Info Card */}
          <div
            onClick={() => handleCreateTemplate("contact")}
            className="group cursor-pointer space-y-2 text-center"
          >
            <div className="h-32 rounded-xl bg-[#F8FAFC] border border-stone-200 hover:border-emerald-600 transition-all shadow-xs group-hover:shadow-md p-2 flex justify-center items-center">
              <div className="w-[85%] h-full bg-white rounded border border-stone-200 shadow-2xs overflow-hidden flex flex-col text-left">
                <div className="h-3.5 w-full bg-[#107C41] flex-shrink-0" />
                <div className="p-1.5 flex-1 flex flex-col gap-1 overflow-hidden">
                  <span className="text-[8px] font-bold text-stone-800 leading-none truncate">Contact Information</span>
                  <div className="space-y-0.5 mt-0.5">
                    <span className="text-[6px] font-semibold text-stone-500 block">Name *</span>
                    <div className="h-0.5 w-full bg-stone-300 rounded-full mt-0.5" />
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[6px] font-semibold text-stone-500 block">Email *</span>
                    <div className="h-0.5 w-full bg-stone-300 rounded-full mt-0.5" />
                  </div>
                </div>
              </div>
            </div>
            <p className="text-xs font-bold text-stone-800 group-hover:text-[#1F4E38]">Contact Info</p>
          </div>

          {/* RSVP Card */}
          <div
            onClick={() => handleCreateTemplate("rsvp")}
            className="group cursor-pointer space-y-2 text-center"
          >
            <div className="h-32 rounded-xl bg-[#F8FAFC] border border-stone-200 hover:border-amber-600 transition-all shadow-xs group-hover:shadow-md p-2 flex justify-center items-center">
              <div className="w-[85%] h-full bg-white rounded border border-stone-200 shadow-2xs overflow-hidden flex flex-col text-left">
                <div className="h-4 w-full bg-gradient-to-r from-amber-600 via-amber-700 to-amber-800 flex-shrink-0" />
                <div className="p-1.5 flex-1 flex flex-col gap-1 overflow-hidden">
                  <span className="text-[8px] font-bold text-stone-800 leading-none truncate">Event RSVP</span>
                  <span className="text-[6px] font-semibold text-stone-500 mt-0.5 block">Can you attend? *</span>
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1">
                      <div className="w-1.5 h-1.5 rounded-full border border-emerald-600 bg-emerald-500 flex-shrink-0" />
                      <span className="text-[5.5px] text-stone-700">Yes, I'll be there</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-1.5 h-1.5 rounded-full border border-stone-300 flex-shrink-0" />
                      <span className="text-[5.5px] text-stone-700">Sorry, can't make it</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <p className="text-xs font-bold text-stone-800 group-hover:text-amber-900">RSVP</p>
          </div>

          {/* Party Invite Card */}
          <div
            onClick={() => handleCreateTemplate("party")}
            className="group cursor-pointer space-y-2 text-center"
          >
            <div className="h-32 rounded-xl bg-[#F8FAFC] border border-stone-200 hover:border-purple-600 transition-all shadow-xs group-hover:shadow-md p-2 flex justify-center items-center">
              <div className="w-[85%] h-full bg-white rounded border border-stone-200 shadow-2xs overflow-hidden flex flex-col text-left">
                <div className="h-4 w-full bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700 flex-shrink-0" />
                <div className="p-1.5 flex-1 flex flex-col gap-1 overflow-hidden">
                  <span className="text-[8px] font-bold text-stone-800 leading-none truncate">Party Invite</span>
                  <div className="space-y-0.5 mt-0.5">
                    <span className="text-[6px] font-semibold text-stone-500 block">Your Name *</span>
                    <div className="h-0.5 w-full bg-stone-300 rounded-full mt-0.5" />
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[6px] font-semibold text-stone-500 block">Dish to bring</span>
                    <div className="h-0.5 w-full bg-stone-300 rounded-full mt-0.5" />
                  </div>
                </div>
              </div>
            </div>
            <p className="text-xs font-bold text-stone-800 group-hover:text-purple-900">Party Invite</p>
          </div>

          {/* T-Shirt Sign Up Card */}
          <div
            onClick={() => handleCreateTemplate("tshirt")}
            className="group cursor-pointer space-y-2 text-center"
          >
            <div className="h-32 rounded-xl bg-[#F8FAFC] border border-stone-200 hover:border-indigo-600 transition-all shadow-xs group-hover:shadow-md p-2 flex justify-center items-center">
              <div className="w-[85%] h-full bg-white rounded border border-stone-200 shadow-2xs overflow-hidden flex flex-col text-left">
                <div className="h-3.5 w-full bg-[#6B21A8] flex-shrink-0" />
                <div className="p-1.5 flex-1 flex flex-col gap-1 overflow-hidden">
                  <span className="text-[8px] font-bold text-stone-800 leading-none truncate">T-Shirt Sign Up</span>
                  <span className="text-[6px] font-semibold text-stone-500 mt-0.5 block">Shirt Size *</span>
                  <div className="grid grid-cols-2 gap-0.5">
                    <div className="flex items-center gap-1">
                      <div className="w-1.5 h-1.5 rounded-xs border border-stone-300 flex-shrink-0" />
                      <span className="text-[5.5px] text-stone-700">Small</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-1.5 h-1.5 rounded-xs border border-stone-300 flex-shrink-0" />
                      <span className="text-[5.5px] text-stone-700">Medium</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <p className="text-xs font-bold text-stone-800 group-hover:text-indigo-900">T-Shirt Sign Up</p>
          </div>

          {/* Event Registration Card */}
          <div
            onClick={() => handleCreateTemplate("registration")}
            className="group cursor-pointer space-y-2 text-center"
          >
            <div className="h-32 rounded-xl bg-[#F8FAFC] border border-stone-200 hover:border-rose-600 transition-all shadow-xs group-hover:shadow-md p-2 flex justify-center items-center">
              <div className="w-[85%] h-full bg-white rounded border border-stone-200 shadow-2xs overflow-hidden flex flex-col text-left">
                <div className="h-4 w-full bg-gradient-to-r from-stone-800 via-rose-900 to-amber-900 flex-shrink-0" />
                <div className="p-1.5 flex-1 flex flex-col gap-1 overflow-hidden">
                  <span className="text-[8px] font-bold text-stone-800 leading-none truncate">Event Registration</span>
                  <div className="space-y-0.5 mt-0.5">
                    <span className="text-[6px] font-semibold text-stone-500 block">Full Name *</span>
                    <div className="h-0.5 w-full bg-stone-300 rounded-full mt-0.5" />
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[6px] font-semibold text-stone-500 block">Email *</span>
                    <div className="h-0.5 w-full bg-stone-300 rounded-full mt-0.5" />
                  </div>
                </div>
              </div>
            </div>
            <p className="text-xs font-bold text-stone-800 group-hover:text-rose-900">Event Registration</p>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════
         2. COUNTERS STATS CARDS (Numbers moved to top-right slot)
         ══════════════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
        {/* Card 1: Total Forms */}
        <div
          onClick={() => setActiveFilter("All")}
          className={`bg-white rounded-2xl border p-4 shadow-sm cursor-pointer transition-all ${
            activeFilter === "All" ? "border-emerald-500 ring-2 ring-emerald-500/10" : "border-[#EFEBE4] hover:border-stone-300"
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <span className="text-2xl font-black text-stone-900">{totalFormsCount}</span>
          </div>
          <div className="mt-3">
            <p className="text-xs font-bold text-stone-600">Total Forms</p>
          </div>
        </div>

        {/* Card 2: Total Responses */}
        <div className="bg-white rounded-2xl border border-[#EFEBE4] p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Send className="w-5 h-5" />
            </div>
            <span className="text-2xl font-black text-stone-900">{totalResponsesCount.toLocaleString()}</span>
          </div>
          <div className="mt-3">
            <p className="text-xs font-bold text-stone-600">Total Responses</p>
          </div>
        </div>

        {/* Card 3: Avg. Response Rate */}
        <div className="bg-white rounded-2xl border border-[#EFEBE4] p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Eye className="w-5 h-5" />
            </div>
            <span className="text-2xl font-black text-stone-900">
              {totalFormsCount > 0 ? "100%" : "0%"}
            </span>
          </div>
          <div className="mt-3">
            <p className="text-xs font-bold text-stone-600">Avg. Response Rate</p>
          </div>
        </div>

        {/* Card 4: Active Forms */}
        <div
          onClick={() => setActiveFilter("Active")}
          className={`bg-white rounded-2xl border p-4 shadow-sm cursor-pointer transition-all ${
            activeFilter === "Active" ? "border-amber-500 ring-2 ring-amber-500/10" : "border-[#EFEBE4] hover:border-stone-300"
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <span className="text-2xl font-black text-stone-900">{activeFormsCount}</span>
          </div>
          <div className="mt-3">
            <p className="text-xs font-bold text-stone-600">Active Forms</p>
          </div>
        </div>

        {/* Card 5: Drafts */}
        <div
          onClick={() => setActiveFilter("Draft")}
          className={`bg-white rounded-2xl border p-4 shadow-sm cursor-pointer transition-all ${
            activeFilter === "Draft" ? "border-yellow-500 ring-2 ring-yellow-500/10" : "border-[#EFEBE4] hover:border-stone-300"
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-yellow-50 text-yellow-700 flex items-center justify-center">
              <Folder className="w-5 h-5" />
            </div>
            <span className="text-2xl font-black text-stone-900">{draftFormsCount}</span>
          </div>
          <div className="mt-3">
            <p className="text-xs font-bold text-stone-600">Drafts</p>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════
         3. RECENT / ALL FORMS SECTION (Card Grid format like Image 2)
         ══════════════════════════════════════════════════════════════ */}
      <div className="bg-white rounded-3xl border border-[#EFEBE4] shadow-sm p-6 space-y-6">
        {/* ── FOLDER NAVIGATION & SELECTION BAR ── */}
        <div className="flex items-center justify-between gap-3 overflow-x-auto pb-2 border-b border-stone-100">
          <div className="flex items-center gap-2 flex-nowrap">
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider shrink-0 flex items-center gap-1.5">
              <Folder className="w-4 h-4 text-amber-500 fill-amber-400" />
              Folders:
            </span>

            <button
              onClick={() => setSelectedFolder("All")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                selectedFolder === "All"
                  ? "bg-[#1F4E38] text-white shadow-xs"
                  : "bg-stone-100 text-stone-700 hover:bg-stone-200/70"
              }`}
            >
              All Forms
            </button>

            {availableFolders.map((f) => (
              <button
                key={f}
                onClick={() => setSelectedFolder(f)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  selectedFolder === f
                    ? "bg-[#673AB7] text-white shadow-xs"
                    : "bg-stone-100 text-stone-700 hover:bg-stone-200/70"
                }`}
              >
                <Folder className={`w-3.5 h-3.5 ${selectedFolder === f ? "text-white fill-white/20" : "text-amber-500 fill-amber-400"}`} />
                <span>{f}</span>
              </button>
            ))}
          </div>

          <button
            onClick={() => setCreateFolderModalOpen(true)}
            className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-[#1F4E38] border border-emerald-200 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
          >
            <FolderPlus className="w-4 h-4" />
            <span>Create Folder</span>
          </button>
        </div>

        {/* Controls Bar (Title, Search, Filters, Sort, View Mode) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-100 pb-4">
          <h2 className="text-base font-bold text-stone-900">
            {selectedFolder === "All" ? "Recent forms" : `Forms in "${selectedFolder}"`}
          </h2>

          <div className="flex items-center gap-3 flex-wrap">
            {/* Search Input */}
            <div className="relative min-w-[200px]">
              <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-stone-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search forms..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-stone-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#1F4E38]/20"
              />
            </div>

            {/* Ownership Filter Dropdown */}
            <div className="relative">
              <button
                onClick={() => setOwnershipDropdownOpen(!ownershipDropdownOpen)}
                className="px-3 py-1.5 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 text-xs font-semibold text-stone-700 flex items-center gap-1.5 cursor-pointer"
              >
                <span>
                  {ownershipFilter === "anyone"
                    ? "Owned by anyone"
                    : ownershipFilter === "me"
                    ? "Owned by me"
                    : "Not owned by me"}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-stone-500" />
              </button>

              {ownershipDropdownOpen && (
                <div className="absolute right-0 mt-1 w-44 bg-white rounded-2xl border border-stone-200 shadow-xl z-30 py-1 text-xs font-semibold text-stone-700">
                  <button
                    onClick={() => {
                      setOwnershipFilter("anyone");
                      setOwnershipDropdownOpen(false);
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-stone-50"
                  >
                    Owned by anyone
                  </button>
                  <button
                    onClick={() => {
                      setOwnershipFilter("me");
                      setOwnershipDropdownOpen(false);
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-stone-50"
                  >
                    Owned by me
                  </button>
                  <button
                    onClick={() => {
                      setOwnershipFilter("not_me");
                      setOwnershipDropdownOpen(false);
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-stone-50"
                  >
                    Not owned by me
                  </button>
                </div>
              )}
            </div>

            {/* View Mode Toggles */}
            <div className="flex items-center bg-stone-100 p-1 rounded-xl border border-stone-200">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === "grid" ? "bg-white text-stone-900 shadow-sm" : "text-stone-400 hover:text-stone-700"
                }`}
                title="Grid view"
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === "list" ? "bg-white text-stone-900 shadow-sm" : "text-stone-400 hover:text-stone-700"
                }`}
                title="List view"
              >
                <List className="w-4 h-4" />
              </button>
            </div>

            {/* Sort Options */}
            <button
              onClick={() => setSortOption(sortOption === "modified" ? "title" : "modified")}
              className="p-1.5 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-600 hover:text-stone-900 cursor-pointer flex items-center gap-1 text-xs font-semibold"
              title="Sort options"
            >
              <ArrowUpDown className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content Display (Cards Grid or List) */}
        {loading ? (
          <TableSkeleton rows={5} />
        ) : filteredForms.length === 0 ? (
          <div className="text-center py-16 text-stone-500 space-y-3">
            <FileText className="w-14 h-14 mx-auto text-stone-300 stroke-[1.3]" />
            <p className="text-base font-bold text-stone-800">No forms found</p>
            <p className="text-xs text-stone-500">Get started by creating a new form or selecting a template above.</p>
            <button
              onClick={handleCreateBlank}
              className="px-5 py-2.5 rounded-xl bg-[#1F4E38] hover:bg-[#163828] text-white text-xs font-bold shadow-sm transition-all inline-flex items-center gap-2 cursor-pointer mt-2"
            >
              <Plus className="w-4 h-4" />
              Create a new form
            </button>
          </div>
        ) : viewMode === "grid" ? (
          /* ── GRID CARDS VIEW (1:1 Aspect Ratio Square Cards) ── */
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {filteredForms.map((form) => (
              <div
                key={form.id}
                className="bg-white border border-stone-200 shadow-2xs hover:shadow-md transition-all group flex flex-col hover:border-[#1F4E38]/40 cursor-pointer aspect-square w-full"
                onClick={() => navigate(formRoutes.edit(form.id))}
              >
                {/* Form Miniature Thumbnail Header Canvas */}
                <div className="flex-1 bg-[#F8FAFC] border-b border-stone-100 p-2.5 relative flex justify-center items-center overflow-hidden group-hover:bg-[#F1F5F9] transition-colors min-h-0">
                  <div className="w-[88%] h-[88%] bg-white border border-stone-200 shadow-2xs p-2 flex flex-col gap-1.5 overflow-hidden text-left">
                    <div className="h-1.5 w-full bg-[#1F4E38] flex-shrink-0" />
                    <h4 className="text-[11px] font-bold text-stone-800 truncate leading-tight">
                      {form.title || "Untitled Form"}
                    </h4>
                    {form.description && (
                      <p className="text-[8px] text-stone-400 truncate">{form.description}</p>
                    )}
                    <div className="space-y-1.5 mt-0.5 flex-1 overflow-hidden">
                      {form.schema?.fields && form.schema.fields.length > 0 ? (
                        form.schema.fields.slice(0, 2).map((f, idx) => (
                          <div key={f.id || idx} className="space-y-0.5">
                            <p className="text-[7.5px] font-semibold text-stone-600 truncate">
                              {idx + 1}. {f.label || "Question"}
                            </p>
                            {['single_select', 'multi_select', 'dropdown'].includes(f.type) ? (
                              <div className="flex items-center gap-1">
                                <div className="w-1.5 h-1.5 rounded-full border border-stone-300 bg-stone-100" />
                                <div className="h-1 w-12 bg-stone-200" />
                              </div>
                            ) : (
                              <div className="h-1.5 w-full bg-stone-50 border border-stone-200" />
                            )}
                          </div>
                        ))
                      ) : (
                        <div className="space-y-1.5">
                          <div className="space-y-0.5">
                            <div className="h-1.5 w-20 bg-stone-200" />
                            <div className="h-2 w-full bg-stone-50 border border-stone-200" />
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
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 bg-purple-100 text-purple-700 flex items-center justify-center flex-shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-xs font-bold text-stone-900 group-hover:text-[#1F4E38] truncate">
                        {form.title}
                      </h3>
                      <p className="text-[10px] text-stone-400 font-medium">
                        Opened {form.updatedLabel || new Date(form.updated_at || Date.now()).toLocaleDateString()}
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
        ) : (
          /* ── LIST VIEW ── */
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-stone-100 text-stone-400 uppercase font-bold text-[10px]">
                  <th className="pb-3 pl-2">Form Name</th>
                  <th className="pb-3 text-center">Responses</th>
                  <th className="pb-3">Updated</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 pr-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredForms.map((form) => (
                  <tr key={form.id} className="hover:bg-stone-50/70 transition-colors group">
                    <td className="py-3.5 pl-2">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0">
                          <FileText className="w-4.5 h-4.5" />
                        </div>
                        <div>
                          <p
                            onClick={() => navigate(formRoutes.edit(form.id))}
                            className="font-bold text-stone-900 hover:text-[#1F4E38] cursor-pointer"
                          >
                            {form.title}
                          </p>
                          <p className="text-[10px] text-stone-400">
                            {form.responseCount || 0} responses
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 text-center font-bold text-stone-700">
                      {form.responseCount || 0}
                    </td>
                    <td className="py-3.5 text-stone-500 font-medium">
                      {form.updatedLabel || new Date(form.updated_at || Date.now()).toLocaleDateString()}
                    </td>
                    <td className="py-3.5">
                      {form.status === "published" ? (
                        <span className="px-2.5 py-1 text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          Active
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                          Draft
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 pr-2 text-right">
                      <button
                        onClick={(e) => handleMenuClick(e, form.id)}
                        className="p-1.5 hover:bg-stone-200/60 text-stone-400 hover:text-stone-700 transition-colors cursor-pointer"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ══════════════════════════════════════════════════════════════
         PORTAL FLOATING ACTIONS MENU
         ══════════════════════════════════════════════════════════════ */}
      {menuState &&
        createPortal(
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
                  const formId = menuState.formId;
                  setMenuState(null);
                  navigate(formRoutes.edit(formId));
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-stone-50 flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5 text-stone-500" />
                <span>Edit Form</span>
              </button>

              <button
                onClick={() => {
                  const formId = menuState.formId;
                  setMenuState(null);
                  navigate(`/f/${formId}`);
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-stone-50 flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5 text-stone-500" />
                <span>Preview Form</span>
              </button>

              <button
                onClick={() => {
                  const formId = menuState.formId;
                  setMenuState(null);
                  navigate(formRoutes.responses(formId));
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-stone-50 flex items-center gap-2.5 transition-colors text-blue-600 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5 text-blue-600" />
                <span>View Responses</span>
              </button>

              <button
                onClick={() => {
                  const formId = menuState.formId;
                  const targetForm = forms.find((f) => f.id === formId);
                  setMenuState(null);
                  if (targetForm) {
                    setSelectedFormForShare(targetForm);
                    setShareModalOpen(true);
                  }
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-stone-50 flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5 text-stone-500" />
                <span>Share Form</span>
              </button>

              <button
                onClick={() => {
                  const formId = menuState.formId;
                  const targetForm = forms.find((f) => f.id === formId);
                  setMenuState(null);
                  if (targetForm) {
                    setFolderModalState({
                      isOpen: true,
                      formId,
                      formTitle: targetForm.title,
                      currentFolder: targetForm.folder || "My Drive",
                    });
                  }
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-stone-50 flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                <Folder className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                <span>Move to folder</span>
              </button>

              <button
                onClick={() => {
                  const formId = menuState.formId;
                  setMenuState(null);
                  handleDuplicate(formId);
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-stone-50 flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5 text-stone-500" />
                <span>Duplicate</span>
              </button>

              {(() => {
                const targetForm = forms.find((f) => f.id === menuState.formId);
                if (targetForm?.status !== "published") return null;
                return (
                  <button
                    onClick={() => {
                      const formId = menuState.formId;
                      setMenuState(null);
                      copyLink(formId);
                    }}
                    className="w-full px-3.5 py-2 text-left hover:bg-stone-50 flex items-center gap-2.5 transition-colors text-emerald-700 cursor-pointer"
                  >
                    <LinkIcon className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Copy Public Link</span>
                  </button>
                );
              })()}

              <div className="border-t border-stone-100 my-1" />

              <button
                onClick={() => {
                  const formId = menuState.formId;
                  setMenuState(null);
                  setDeleteModal({ isOpen: true, id: formId });
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-rose-50 text-rose-600 flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Form</span>
              </button>
            </div>
          </>,
          document.body
        )}

      {/* ══════════════════════════════════════════════════════════════
         MODAL 1: IMPORT FORM MODAL
         ══════════════════════════════════════════════════════════════ */}
      {importModalOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-sm animate-in fade-in duration-150"
            onClick={() => setImportModalOpen(false)}
          >
            <div
              className="bg-white rounded-3xl p-6 w-full max-w-lg border border-stone-200 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <div className="flex items-center gap-2.5 font-bold text-base text-stone-900">
                  <div className="w-8 h-8 rounded-xl bg-amber-100 text-[#5C2612] flex items-center justify-center">
                    <FileCode className="w-4 h-4" />
                  </div>
                  <span>Import Form JSON</span>
                </div>
                <button
                  onClick={() => setImportModalOpen(false)}
                  className="p-1 hover:bg-stone-100 rounded-lg text-stone-400 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs font-medium">
                <div>
                  <label className="block mb-1.5 text-stone-700 font-semibold">Upload JSON File</label>
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleFileUpload}
                    className="w-full text-xs text-stone-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#F5ECE3] file:text-[#5A3A22] cursor-pointer"
                  />
                </div>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-stone-200" />
                  </div>
                  <div className="relative flex justify-center text-[10px] uppercase font-bold text-stone-400 bg-white px-2">
                    Or Paste JSON Schema
                  </div>
                </div>

                <textarea
                  rows={6}
                  value={importJsonText}
                  onChange={(e) => setImportJsonText(e.target.value)}
                  placeholder={`{\n  "title": "Imported Survey",\n  "schema": { "fields": [...] }\n}`}
                  className="w-full p-3 rounded-2xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#1F4E38]/20 font-mono text-xs text-stone-800 bg-stone-50"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setImportModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-stone-600 font-bold border border-stone-200 text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleImportJson}
                  className="px-5 py-2 rounded-xl text-white font-bold bg-[#1F4E38] hover:bg-[#163828] text-xs shadow-sm cursor-pointer"
                >
                  Import & Edit Form
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* ══════════════════════════════════════════════════════════════
         MODAL 2: MORE TEMPLATES GALLERY MODAL
         ══════════════════════════════════════════════════════════════ */}
      {templateModalOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-sm animate-in fade-in duration-150"
            onClick={() => setTemplateModalOpen(false)}
          >
            <div
              className="bg-white rounded-3xl p-6 w-full max-w-3xl border border-stone-200 shadow-2xl space-y-5 max-h-[85vh] flex flex-col animate-in zoom-in-95 duration-150"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-stone-100 pb-3 flex-shrink-0">
                <div className="flex items-center gap-2.5 font-bold text-base text-stone-900">
                  <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                    <LayoutGrid className="w-4 h-4" />
                  </div>
                  <span>Template Library</span>
                </div>
                <button
                  onClick={() => setTemplateModalOpen(false)}
                  className="p-1 hover:bg-stone-100 rounded-lg text-stone-400 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="overflow-y-auto pr-1 space-y-4 flex-1">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Contact Info */}
                  <div className="p-4 rounded-2xl border border-stone-200 hover:border-emerald-400 bg-white hover:bg-emerald-50/30 transition-all space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 font-bold text-xs text-emerald-900">
                        <Mail className="w-4 h-4 text-emerald-700" />
                        <span>Contact Information</span>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">Contact</span>
                    </div>
                    <p className="text-xs text-stone-500">Collect full name, email address, and inquiries.</p>
                    <button
                      onClick={() => {
                        setTemplateModalOpen(false);
                        handleCreateTemplate("contact");
                      }}
                      className="mt-2 text-xs font-bold text-[#1F4E38] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>Use Template</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* RSVP */}
                  <div className="p-4 rounded-2xl border border-stone-200 hover:border-amber-400 bg-white hover:bg-amber-50/30 transition-all space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 font-bold text-xs text-amber-900">
                        <Calendar className="w-4 h-4 text-amber-700" />
                        <span>RSVP Form</span>
                      </div>
                      <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">Event</span>
                    </div>
                    <p className="text-xs text-stone-500">Quick attendance confirmation for events and parties.</p>
                    <button
                      onClick={() => {
                        setTemplateModalOpen(false);
                        handleCreateTemplate("rsvp");
                      }}
                      className="mt-2 text-xs font-bold text-[#1F4E38] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>Use Template</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Party Invite */}
                  <div className="p-4 rounded-2xl border border-stone-200 hover:border-purple-400 bg-white hover:bg-purple-50/30 transition-all space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 font-bold text-xs text-purple-900">
                        <Smile className="w-4 h-4 text-purple-700" />
                        <span>Party Invite</span>
                      </div>
                      <span className="text-[10px] font-bold text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full">Party</span>
                    </div>
                    <p className="text-xs text-stone-500">Gather guest lists and potluck dish selections.</p>
                    <button
                      onClick={() => {
                        setTemplateModalOpen(false);
                        handleCreateTemplate("party");
                      }}
                      className="mt-2 text-xs font-bold text-[#1F4E38] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>Use Template</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* T-Shirt Sign Up */}
                  <div className="p-4 rounded-2xl border border-stone-200 hover:border-sky-400 bg-white hover:bg-sky-50/30 transition-all space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 font-bold text-xs text-sky-900">
                        <UserPlus className="w-4 h-4 text-sky-700" />
                        <span>T-Shirt Sign Up</span>
                      </div>
                      <span className="text-[10px] font-bold text-sky-700 bg-sky-100 px-2 py-0.5 rounded-full">Apparel</span>
                    </div>
                    <p className="text-xs text-stone-500">Collect participant names and shirt sizes.</p>
                    <button
                      onClick={() => {
                        setTemplateModalOpen(false);
                        handleCreateTemplate("tshirt");
                      }}
                      className="mt-2 text-xs font-bold text-[#1F4E38] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>Use Template</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* ══════════════════════════════════════════════════════════════
         MODAL 3: DELETE CONFIRMATION MODAL
         ══════════════════════════════════════════════════════════════ */}
      {deleteModal.isOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-sm animate-in fade-in duration-150"
            onClick={() => setDeleteModal({ isOpen: false, id: null })}
          >
            <div
              className="bg-white rounded-3xl p-6 w-full max-w-sm border border-stone-200 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 text-rose-600 font-bold text-base">
                <div className="w-9 h-9 rounded-2xl bg-rose-100 flex items-center justify-center">
                  <Trash2 className="w-5 h-5" />
                </div>
                <span>Delete Form?</span>
              </div>
              <p className="text-xs text-stone-600 font-medium">
                Are you sure you want to delete this form? All submitted responses will be deleted permanently.
              </p>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteModal({ isOpen: false, id: null })}
                  className="px-4 py-2 rounded-xl text-stone-600 font-bold border border-stone-200 text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete()}
                  className="px-5 py-2 rounded-xl text-white font-bold bg-rose-600 hover:bg-rose-700 text-xs shadow-sm cursor-pointer"
                >
                  Delete Form
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
      {/* ══════════════════════════════════════════════════════════════
         MODAL 4: MOVE TO FOLDER MODAL
         ══════════════════════════════════════════════════════════════ */}
      {folderModalState.isOpen && (
        <FormFolderModal
          isOpen={folderModalState.isOpen}
          onClose={() => setFolderModalState({ isOpen: false, formId: null, formTitle: "" })}
          formTitle={folderModalState.formTitle}
          currentFolder={folderModalState.currentFolder}
          onSelectFolder={handleMoveFormToFolder}
        />
      )}

      {/* ══════════════════════════════════════════════════════════════
         MODAL 5: CREATE NEW FOLDER MODAL
         ══════════════════════════════════════════════════════════════ */}
      {createFolderModalOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-sm animate-in fade-in duration-150"
            onClick={() => setCreateFolderModalOpen(false)}
          >
            <div
              className="bg-white rounded-3xl p-6 w-full max-w-sm border border-stone-200 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150 text-stone-800"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <div className="flex items-center gap-2 text-stone-900 font-bold text-sm">
                  <FolderPlus className="w-5 h-5 text-emerald-600" />
                  <span>Create New Folder</span>
                </div>
                <button
                  onClick={() => setCreateFolderModalOpen(false)}
                  className="p-1 hover:bg-stone-100 rounded-lg text-stone-400 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateNewFolderSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-stone-600 block">
                    Folder Name
                  </label>
                  <input
                    type="text"
                    value={newFolderNameInput}
                    onChange={(e) => setNewFolderNameInput(e.target.value)}
                    placeholder="Enter folder name..."
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs focus:outline-none focus:border-emerald-500 font-medium"
                    autoFocus
                    required
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setCreateFolderModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-stone-600 font-bold border border-stone-200 text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl text-white font-bold bg-[#1F4E38] hover:bg-[#163828] text-xs shadow-sm cursor-pointer"
                  >
                    Create Folder
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}

      {/* ══════════════════════════════════════════════════════════════
         MODAL 6: SHARE FORM MODAL
         ══════════════════════════════════════════════════════════════ */}
      {shareModalOpen && selectedFormForShare && (
        <FormShareModal
          isOpen={shareModalOpen}
          onClose={() => setShareModalOpen(false)}
          formTitle={selectedFormForShare.title}
          formId={selectedFormForShare.id}
          isPublished={selectedFormForShare.status === "published"}
        />
      )}
    </div>
  );
}
