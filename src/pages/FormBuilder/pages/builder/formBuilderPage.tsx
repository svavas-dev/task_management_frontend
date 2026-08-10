// @/pages/FormBuilder/pages/builder/formBuilderPage.tsx

import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { formApi, responseApi } from "@/services/formBuilder.service";
import { routes, formRoutes } from "@/config/routes";
import type { FormData, FormField, FieldType } from "@/pages/FormBuilder/types/form.types";

import SortableField from "@/pages/FormBuilder/pages/builder/sortableField";
import FormShareModal from "@/pages/FormBuilder/components/FormShareModal";
import FormThemeDrawer, { type ThemeConfig } from "@/pages/FormBuilder/components/FormThemeDrawer";
import FormFolderModal from "@/pages/FormBuilder/components/FormFolderModal";
import FormMediaModal from "@/pages/FormBuilder/components/FormMediaModal";
import { TableSkeleton } from "@/components/skeleton";
import EmptyState from "@/pages/FormBuilder/components/emptyState";
import {
  Plus,
  SplitSquareHorizontal,
  Eye,
  MoreVertical,
  Folder,
  Palette,
  Trash2,
  Copy,
  Printer,
  Code2,
  FileCode,
  Image as ImageIcon,
  Video as VideoIcon,
  Star,
} from "lucide-react";
import toast from "react-hot-toast";

export default function FormBuilderPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const formId = id || location.state?.formId;

  const [form, setForm] = useState<FormData | null>(null);
  const [fields, setFields] = useState<FormField[]>([]);
  const [title, setTitle] = useState("Untitled form");
  const [description, setDescription] = useState("");
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [responseCount, setResponseCount] = useState(0);

  // Features State
  const [isStarred, setIsStarred] = useState(false);
  const [currentFolder, setCurrentFolder] = useState("My Drive");

  // Media Modal State (By URL & Upload from Device tabs)
  const [mediaModalOpen, setMediaModalOpen] = useState(false);
  const [mediaModalType, setMediaModalType] = useState<"image" | "video">("image");
  const [targetFieldForMedia, setTargetFieldForMedia] = useState<string | null>(null);

  // Customize Theme State
  const [themeDrawerOpen, setThemeDrawerOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeConfig>({
    headerFont: "Roboto",
    headerSize: 24,
    questionFont: "Roboto",
    questionSize: 12,
    textFont: "Roboto",
    textSize: 11,
    headerImage: null,
    themeColor: "#673AB7",
    backgroundColor: "bg-[#EDE7F6]/40",
  });

  // Move to Folder Modal State
  const [folderModalOpen, setFolderModalOpen] = useState(false);

  // Top Right 3-Dots Dropdown Menu State
  const [topMenuOpen, setTopMenuOpen] = useState(false);

  // Publish & Share Modals State
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const lazyCreateForm = useCallback(
    async (currentTitle: string, currentDesc: string, currentFields: FormField[]) => {
      try {
        const created = await formApi.create({
          title: currentTitle,
          description: currentDesc,
        });
        let finalForm = created;
        if (currentFields.length > 0) {
          finalForm = await formApi.update(created.id, {
            title: currentTitle,
            description: currentDesc,
            schema: { fields: currentFields, sections: [] },
          });
        }
        setForm(finalForm);
        return finalForm;
      } catch (err) {
        toast.error("Failed to initialize form in backend");
        throw err;
      }
    },
    []
  );

  /* ── Load form data ── */
  useEffect(() => {
    if (formId) {
      setLoading(true);
      Promise.all([
        formApi.getById(formId),
        responseApi.getAll(formId, 1, 1).catch(() => ({ responses: [] })),
      ])
        .then(([data, respData]) => {
          setForm(data);
          setTitle(data.title);
          setDescription(data.description || "");
          const loadedFields = data.schema?.fields || [];
          setFields(loadedFields);
          setResponseCount(respData.responses?.length || 0);
          if (loadedFields.length > 0 && !selectedFieldId) {
            setSelectedFieldId(loadedFields[0].id);
          }
          setLoading(false);
        })
        .catch(() => {
          toast.error("Form not found");
          navigate(routes.formBuilder);
        });
    } else {
      const initialCustomTitle = location.state?.initialTitle;
      const initialCustomFields = location.state?.initialFields;

      let initialTitle = initialCustomTitle || "Untitled form";
      let initialFields: FormField[] = initialCustomFields || [
        { id: "field_1", type: "single_select", label: "Untitled Question", required: false, options: [{ id: "opt_1", label: "Option 1", value: "option_1" }] },
      ];

      setForm(null);
      setTitle(initialTitle);
      setDescription("");
      setFields(initialFields);
      setSelectedFieldId(initialFields[0]?.id || null);
      setLoading(false);
    }
  }, [formId, location.state?.template, location.state?.initialTitle, location.state?.initialFields, navigate]);

  /* ── Close menus on ESC ── */
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Esc") {
        setTopMenuOpen(false);
        setThemeDrawerOpen(false);
        setMediaModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  /* ── Save handler ── */
  const handleSave = useCallback(async () => {
    try {
      if (!form) {
        await lazyCreateForm(title, description, fields);
      } else {
        await formApi.update(form.id, {
          title,
          description,
          schema: { fields, sections: [] },
        });
        setForm((prev) =>
          prev
            ? {
                ...prev,
                title,
                description,
                schema: { fields, sections: [] },
              }
            : null
        );
      }
    } catch (err) {
      console.error("Failed to save:", err);
    }
  }, [form, title, description, fields, lazyCreateForm]);

  /* ── Auto-save effect ── */
  useEffect(() => {
    if (loading) return;
    const hasForm = !!form;
    const hasFields = fields.length > 0;
    if (!hasForm && !hasFields) return;

    const timer = setTimeout(async () => {
      try {
        if (!hasForm) {
          await lazyCreateForm(title, description, fields);
        } else if (form) {
          await formApi.update(form.id, {
            title,
            description,
            schema: { fields, sections: [] },
          });
        }
      } catch (err) {
        console.error("Auto-save failed:", err);
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, [title, description, fields, loading, form, lazyCreateForm]);

  /* ── Auto-save on Ctrl+S ── */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleSave]);

  /* ── Confirm Publish ── */
  const handleConfirmPublish = async () => {
    try {
      let activeForm = form;
      if (!activeForm) {
        activeForm = await lazyCreateForm(title, description, fields);
      } else {
        await formApi.update(activeForm.id, {
          title,
          description,
          schema: { fields, sections: [] },
        });
      }

      const updated = await formApi.publish(activeForm.id);
      setForm(updated);
      toast.success("Form published!");
    } catch (err) {
      toast.error("Failed to publish form");
    }
  };

  /* ── Star feature ── */
  const toggleStar = () => {
    const nextState = !isStarred;
    setIsStarred(nextState);
    if (nextState) toast.success("Marked as important");
    else toast.success("Removed from important");
  };

  /* ── Duplicate form ── */
  const handleMakeCopy = async () => {
    setTopMenuOpen(false);
    if (!form) return;
    try {
      const duplicated = await formApi.duplicate(form.id);
      toast.success(`Created copy of ${title}`);
      navigate(formRoutes.edit(duplicated.id));
    } catch (err) {
      toast.error("Failed to duplicate form");
    }
  };

  /* ── Delete form ── */
  const handleMoveToBin = async () => {
    setTopMenuOpen(false);
    if (!form) return;
    try {
      await formApi.delete(form.id);
      toast.success("Form deleted");
      navigate(routes.formBuilder);
    } catch (err) {
      toast.error("Failed to delete form");
    }
  };

  /* ── Add field ── */
  const handleAddField = (type: FieldType) => {
    if (type === "image_block" || type === "video_block") {
      setMediaModalType(type === "image_block" ? "image" : "video");
      setTargetFieldForMedia(null);
      setMediaModalOpen(true);
      return;
    }

    const newField: FormField = {
      id: `field_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      type,
      label: "Untitled Question",
      required: false,
      options: ["single_select", "multi_select", "dropdown"].includes(type)
        ? [{ id: `opt_${Date.now()}_1`, label: "Option 1", value: "option_1" }]
        : undefined,
    };
    setFields([...fields, newField]);
    setSelectedFieldId(newField.id);
  };

  /* ── Media selected from Media Modal ── */
  const handleMediaSelected = (url: string) => {
    if (targetFieldForMedia) {
      setFields(
        fields.map((f) => (f.id === targetFieldForMedia ? { ...f, mediaUrl: url } : f))
      );
      setTargetFieldForMedia(null);
      return;
    }

    const isImage = mediaModalType === "image";
    const newField: FormField = {
      id: `field_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      type: isImage ? "image_block" : "video_block",
      label: isImage ? "Image title" : "Video title",
      required: false,
      mediaUrl: url,
      mediaAlignment: "center",
    };
    setFields([...fields, newField]);
    setSelectedFieldId(newField.id);
  };

  /* ── Update field ── */
  const handleUpdateField = (updated: FormField) => {
    setFields(fields.map((f) => (f.id === updated.id ? updated : f)));
  };

  /* ── Delete field ── */
  const handleDeleteField = (fieldId: string) => {
    const filtered = fields.filter((f) => f.id !== fieldId);
    setFields(filtered);
    if (selectedFieldId === fieldId) {
      setSelectedFieldId(filtered[0]?.id || null);
    }
  };

  /* ── Duplicate field ── */
  const handleDuplicateField = (field: FormField) => {
    const newField = {
      ...field,
      id: `field_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
    };
    const index = fields.findIndex((f) => f.id === field.id);
    const newFields = [...fields];
    newFields.splice(index + 1, 0, newField);
    setFields(newFields);
    setSelectedFieldId(newField.id);
  };

  /* ── Drag end ── */
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = fields.findIndex((f) => f.id === active.id);
    const newIndex = fields.findIndex((f) => f.id === over.id);
    setFields(arrayMove(fields, oldIndex, newIndex));
  };

  if (loading)
    return (
      <div className="fixed inset-0 z-50 bg-[#EDE7F6]/40 p-8 flex items-center justify-center">
        <TableSkeleton rows={8} />
      </div>
    );

  return (
    <div className={`fixed inset-0 z-50 flex flex-col w-screen h-screen ${theme.backgroundColor} text-stone-800 font-sans overflow-hidden select-none animate-fade-in`}>
      {/* ══════════════════════════════════════════════════════════════
         1. GOOGLE FORMS TOP HEADER BAR
         ══════════════════════════════════════════════════════════════ */}
      <header className="h-16 bg-white border-b border-stone-200/80 px-6 flex items-center justify-between shrink-0 z-30 shadow-2xs">
        {/* Left: Editable Title & Move to Folder / Star */}
        <div className="flex items-center gap-3 min-w-0">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="text-base font-semibold text-stone-900 bg-transparent border-b border-transparent focus:border-[#673AB7] outline-none truncate hover:bg-stone-50 focus:bg-white rounded px-2 py-1 transition-colors"
            placeholder="Untitled form"
          />
          <button
            onClick={() => setFolderModalOpen(true)}
            className="p-1 text-stone-400 hover:text-stone-700 rounded cursor-pointer transition-colors"
            title="Move to folder"
          >
            <Folder className="w-4.5 h-4.5 text-stone-500" />
          </button>
          <button
            onClick={toggleStar}
            className="p-1 text-stone-400 hover:text-stone-700 rounded cursor-pointer transition-colors"
            title={isStarred ? "Starred (Important)" : "Star form"}
          >
            <Star
              className={`w-4.5 h-4.5 ${
                isStarred ? "text-amber-400 fill-amber-400" : "text-stone-400"
              }`}
            />
          </button>
        </div>

        {/* Center: 3 Navigation Tabs */}
        <div className="flex items-center gap-8 h-full">
          <button
            style={{ borderColor: theme.themeColor, color: theme.themeColor }}
            className="h-full px-2 text-sm font-bold border-b-2 flex items-center cursor-pointer"
          >
            Questions
          </button>
          <button
            onClick={() => form && navigate(formRoutes.responses(form.id))}
            className="h-full px-2 text-sm font-semibold border-b-2 border-transparent text-stone-600 hover:text-stone-900 flex items-center gap-1.5 cursor-pointer"
          >
            <span>Responses</span>
            {responseCount > 0 && (
              <span
                style={{ backgroundColor: theme.themeColor }}
                className="px-2 py-0.5 rounded-full text-xs font-bold text-white"
              >
                {responseCount}
              </span>
            )}
          </button>
          <button
            onClick={() => form && navigate(formRoutes.settings(form.id))}
            className="h-full px-2 text-sm font-semibold border-b-2 border-transparent text-stone-600 hover:text-stone-900 flex items-center cursor-pointer"
          >
            Settings
          </button>
        </div>

        {/* Right: Tools & Actions */}
        <div className="flex items-center gap-2">
          {/* Palette button -> Opens Customize Theme drawer */}
          <button
            onClick={() => setThemeDrawerOpen(true)}
            className="p-2 text-stone-500 hover:text-stone-900 rounded-full hover:bg-stone-100 transition-colors cursor-pointer"
            title="Customize theme"
          >
            <Palette className="w-4.5 h-4.5" />
          </button>

          {/* Preview button -> Opens Responder's View */}
          <button
            onClick={() => {
              if (form) window.open(`/f/${form.id}`, "_blank");
              else toast.error("Form is initializing...");
            }}
            className="p-2 text-stone-500 hover:text-stone-900 rounded-full hover:bg-stone-100 transition-colors cursor-pointer"
            title="Preview responder view"
          >
            <Eye className="w-4.5 h-4.5" />
          </button>

          {/* Publish Button */}
          <button
            onClick={() => setPublishModalOpen(true)}
            style={{ backgroundColor: theme.themeColor }}
            className="px-5 py-2 text-xs font-bold text-white rounded-lg shadow-2xs transition-all cursor-pointer hover:brightness-95"
          >
            {form?.status === "published" ? "Published" : "Publish"}
          </button>

          {/* 3-Dots Menu Button */}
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
                  onClick={handleMakeCopy}
                  className="w-full px-4 py-2.5 text-left hover:bg-stone-100 flex items-center gap-3 cursor-pointer"
                >
                  <Copy className="w-4 h-4 text-stone-500" />
                  <span>Make a copy</span>
                </button>
                <button
                  onClick={handleMoveToBin}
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
         2. CENTER CANVAS WORKSPACE
         ══════════════════════════════════════════════════════════════ */}
      <div className="flex-1 overflow-y-auto p-6 flex justify-center relative">
        <div className="w-full max-w-[770px] space-y-4 pb-24 relative">
          {/* Form Header Card */}
          <div className="bg-white rounded-xl border border-stone-200/80 shadow-xs overflow-hidden">
            {/* Header image or accent strip */}
            {theme.headerImage ? (
              <div className="h-44 w-full overflow-hidden">
                <img src={theme.headerImage} alt="Header" className="w-full h-full object-cover" />
              </div>
            ) : (
              <div style={{ backgroundColor: theme.themeColor }} className="h-3.5 w-full" />
            )}

            <div className="p-8 space-y-4">
              {/* Form Title Input with Left-to-Right Animated Underline */}
              <div className="relative group/title border-b border-stone-200">
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  style={{ fontFamily: theme.headerFont, fontSize: `${theme.headerSize}px` }}
                  className="text-3xl font-normal text-stone-900 bg-transparent outline-none focus:outline-none focus:ring-0 w-full pb-1"
                  placeholder="Untitled form"
                />
                <div
                  style={{ backgroundColor: theme.themeColor }}
                  className="absolute bottom-0 left-0 right-0 h-0.5 origin-left scale-x-0 group-focus-within/title:scale-x-100 transition-transform duration-300 ease-out pointer-events-none"
                />
              </div>

              {/* Form Description Textarea with Left-to-Right Animated Underline */}
              <div className="relative group/desc border-b border-stone-200">
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  style={{ fontFamily: theme.textFont, fontSize: `${theme.textSize}px` }}
                  className="text-sm text-stone-500 bg-transparent outline-none focus:outline-none focus:ring-0 w-full py-1 resize-none"
                  placeholder="Form description"
                  rows={2}
                />
                <div
                  style={{ backgroundColor: theme.themeColor }}
                  className="absolute bottom-0 left-0 right-0 h-0.5 origin-left scale-x-0 group-focus-within/desc:scale-x-100 transition-transform duration-300 ease-out pointer-events-none"
                />
              </div>
            </div>
          </div>

          {/* DND Questions Canvas */}
          {fields.length === 0 ? (
            <div className="bg-white rounded-xl border border-stone-200/80 shadow-xs p-8 text-center">
              <EmptyState
                title="No questions in form"
                description="Click the + button on the floating sidebar to add a question."
              />
            </div>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={fields.map((f) => f.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-4">
                  {fields.map((field) => (
                    <SortableField
                      key={field.id}
                      field={field}
                      isSelected={selectedFieldId === field.id}
                      onClick={() => setSelectedFieldId(field.id)}
                      onUpdate={handleUpdateField}
                      onDelete={handleDeleteField}
                      onDuplicate={handleDuplicateField}
                      onOpenMediaModal={(fieldId, type) => {
                        setTargetFieldForMedia(fieldId);
                        setMediaModalType(type);
                        setMediaModalOpen(true);
                      }}
                      themeColor={theme.themeColor}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          )}

          {/* FLOATING RIGHT TOOLBAR DOCK */}
          <div className="hidden lg:flex fixed left-[calc(50%+400px)] top-32 bg-white rounded-xl border border-stone-200 shadow-md p-1.5 flex-col gap-2 z-30">
            <button
              onClick={() => handleAddField("single_select")}
              className="p-2 text-stone-600 hover:text-[#673AB7] hover:bg-stone-100 rounded-lg transition-colors cursor-pointer"
              title="Add question"
            >
              <Plus className="w-5 h-5" />
            </button>
            <button
              onClick={() => handleAddField("image_block")}
              className="p-2 text-stone-600 hover:text-[#673AB7] hover:bg-stone-100 rounded-lg transition-colors cursor-pointer"
              title="Add image"
            >
              <ImageIcon className="w-5 h-5" />
            </button>
            <button
              onClick={() => handleAddField("video_block")}
              className="p-2 text-stone-600 hover:text-[#673AB7] hover:bg-stone-100 rounded-lg transition-colors cursor-pointer"
              title="Add video"
            >
              <VideoIcon className="w-5 h-5" />
            </button>
            <button
              onClick={() => handleAddField("page_break")}
              className="p-2 text-stone-600 hover:text-[#673AB7] hover:bg-stone-100 rounded-lg transition-colors cursor-pointer"
              title="Create section"
            >
              <SplitSquareHorizontal className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════
         3. MODALS & DRAWERS
         ══════════════════════════════════════════════════════════════ */}
      {/* Media Selection Modal with By URL & Upload from Device tabs */}
      <FormMediaModal
        isOpen={mediaModalOpen}
        onClose={() => {
          setMediaModalOpen(false);
          setTargetFieldForMedia(null);
        }}
        mediaType={mediaModalType}
        onSelectMedia={handleMediaSelected}
      />

      {/* Customize Theme Drawer */}
      <FormThemeDrawer
        isOpen={themeDrawerOpen}
        onClose={() => setThemeDrawerOpen(false)}
        theme={theme}
        onUpdateTheme={(newTheme) => setTheme((prev) => ({ ...prev, ...newTheme }))}
      />

      {/* Move to Folder Modal */}
      <FormFolderModal
        isOpen={folderModalOpen}
        onClose={() => setFolderModalOpen(false)}
        formTitle={title}
        currentFolder={currentFolder}
        onSelectFolder={(f) => setCurrentFolder(f)}
      />

      {/* Publish & Share Modals */}
      <FormShareModal
        formTitle={title}
        formId={form?.id || ""}
        isPublished={form?.status === "published"}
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
