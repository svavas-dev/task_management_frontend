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
import { formApi } from "@/services/formBuilder.service";
import { routes, formRoutes } from "@/config/routes";
import type { FormData, FormField, FieldType } from "@/pages/FormBuilder/types/form.types";
import FieldPalette from "@/pages/FormBuilder/pages/builder/fieldPalette";

import SortableField from "@/pages/FormBuilder/pages/builder/sortableField";
import { TableSkeleton } from "@/components/skeleton";
import EmptyState from "@/pages/FormBuilder/components/emptyState";
import { Save, Send, Eye, ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";

/* ──────────────────────────────────────────────
 *  Form Builder Page — create / edit forms
 * ────────────────────────────────────────────── */

export default function FormBuilderPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const formId = id || location.state?.formId;

  const [form, setForm] = useState<FormData | null>(null);
  const [fields, setFields] = useState<FormField[]>([]);
  const [title, setTitle] = useState("Untitled Form");
  const [description, setDescription] = useState("");
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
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

  /* ── Load form if editing or from location state ── */
  useEffect(() => {
    if (formId) {
      setLoading(true);
      formApi
        .getById(formId)
        .then((data) => {
          setForm(data);
          setTitle(data.title);
          setDescription(data.description || "");
          setFields(data.schema?.fields || []);
          setLoading(false);
        })
        .catch(() => {
          toast.error("Form not found");
          navigate(routes.formBuilder);
        });
    } else {
      // Local initialization instead of immediately creating backend entry
      const templateType = location.state?.template;
      const initialCustomTitle = location.state?.initialTitle;
      const initialCustomFields = location.state?.initialFields;

      let initialTitle = initialCustomTitle || "Untitled Form";
      let initialFields: FormField[] = initialCustomFields || [];

      if (!initialCustomFields && templateType) {
        if (templateType === "contact") {
          initialTitle = "Contact Form";
          initialFields = [
            { id: "field_1", type: "short_text", label: "Full Name", required: true },
            { id: "field_2", type: "short_text", label: "Email Address", required: true },
            { id: "field_3", type: "short_text", label: "Subject", required: false },
            { id: "field_4", type: "long_text", label: "Message", required: true },
          ];
        } else if (templateType === "feedback") {
          initialTitle = "Customer Feedback Form";
          initialFields = [
            { id: "field_1", type: "short_text", label: "Full Name", required: true },
            { id: "field_2", type: "rating", label: "Overall Rating", required: true, maxRating: 5 },
            { id: "field_3", type: "single_select", label: "Category", required: true, options: [
              { id: "opt_1", label: "Bug Report", value: "bug" },
              { id: "opt_2", label: "Feature Request", value: "feature" },
              { id: "opt_3", label: "General Feedback", value: "general" }
            ]},
            { id: "field_4", type: "long_text", label: "What could we improve?", required: false },
          ];
        } else if (templateType === "registration") {
          initialTitle = "Event Registration Form";
          initialFields = [
            { id: "field_1", type: "short_text", label: "Full Name", required: true },
            { id: "field_2", type: "short_text", label: "Email Address", required: true },
            { id: "field_3", type: "short_text", label: "Organization / Company", required: false },
            { id: "field_4", type: "single_select", label: "Will you attend in person?", required: true, options: [
              { id: "opt_1", label: "Yes, In-person", value: "yes" },
              { id: "opt_2", label: "Virtual Attendee", value: "virtual" },
              { id: "opt_3", label: "Can't Attend", value: "no" }
            ]},
          ];
        } else if (templateType === "quiz") {
          initialTitle = "General Knowledge Quiz";
          initialFields = [
            { id: "field_1", type: "short_text", label: "Participant Name", required: true },
            { id: "field_2", type: "single_select", label: "Q1: What does HTML stand for?", required: true, options: [
              { id: "opt_1", label: "HyperText Markup Language", value: "a" },
              { id: "opt_2", label: "HighText Machine Language", value: "b" },
              { id: "opt_3", label: "Hyperlink Transfer Markup", value: "c" }
            ]},
            { id: "field_3", type: "single_select", label: "Q2: Is React a JavaScript library?", required: true, options: [
              { id: "opt_1", label: "True", value: "true" },
              { id: "opt_2", label: "False", value: "false" }
            ]},
          ];
        } else if (templateType === "survey") {
          initialTitle = "Product Survey";
          initialFields = [
            { id: "field_1", type: "short_text", label: "Full Name", required: true },
            { id: "field_2", type: "rating", label: "How satisfied are you with our product?", required: true, maxRating: 5 },
            { id: "field_3", type: "long_text", label: "What feature do you use most?", required: false },
          ];
        } else if (templateType === "order") {
          initialTitle = "Product Order Form";
          initialFields = [
            { id: "field_1", type: "short_text", label: "Customer Name", required: true },
            { id: "field_2", type: "short_text", label: "Email Address", required: true },
            { id: "field_3", type: "single_select", label: "Select Product", required: true, options: [
              { id: "opt_1", label: "Pro Package - $49", value: "pro" },
              { id: "opt_2", label: "Enterprise Package - $199", value: "enterprise" }
            ]},
            { id: "field_4", type: "long_text", label: "Shipping Address", required: true },
          ];
        }
      }

      setForm(null);
      setTitle(initialTitle);
      setDescription("");
      setFields(initialFields);
      setLoading(false);
    }
  }, [formId, location.state?.template, location.state?.initialTitle, location.state?.initialFields, navigate]);

  /* ── Save handler ── */
  const handleSave = useCallback(async () => {
    setSaving(true);
    try {
      if (!form) {
        // Form does not exist yet. Lazy create it first!
        await lazyCreateForm(title, description, fields);
        setLastSaved(new Date());
        toast.success("Form created and saved");
      } else {
        // Form exists, update it
        await formApi.update(form.id, {
          title,
          description,
          schema: { fields, sections: [] },
        });
        setLastSaved(new Date());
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
        toast.success("Form saved");
      }
    } catch (err) {
      toast.error("Failed to save");
    } finally {
      setSaving(false);
    }
  }, [form, title, description, fields, lazyCreateForm]);

  /* ── Debounced auto-save effect ── */
  useEffect(() => {
    if (loading) return;

    // Check if we should auto-save:
    // 1. If form is already created, auto-save any changes.
    // 2. If form is not created, auto-save only if fields are added (fields.length > 0).
    const hasForm = !!form;
    const hasFields = fields.length > 0;

    if (!hasForm && !hasFields) {
      return;
    }

    const timer = setTimeout(async () => {
      try {
        if (!hasForm) {
          await lazyCreateForm(title, description, fields);
          setLastSaved(new Date());
        } else if (form) {
          await formApi.update(form.id, {
            title,
            description,
            schema: { fields, sections: [] },
          });
          setLastSaved(new Date());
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

  /* ── Publish ── */
  const handlePublish = async () => {
    try {
      let activeForm = form;
      if (!activeForm) {
        // Create form in database first
        activeForm = await lazyCreateForm(title, description, fields);
      } else {
        // Save current changes first
        await formApi.update(activeForm.id, {
          title,
          description,
          schema: { fields, sections: [] },
        });
      }

      const updated = await formApi.publish(activeForm.id);
      setForm(updated);
      setLastSaved(new Date());
      toast.success("Form published! Share the link to collect responses.");
    } catch (err) {
      toast.error("Failed to publish form");
    }
  };

  /* ── Add field ── */
  const handleAddField = (type: FieldType) => {
    const newField: FormField = {
      id: `field_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      type,
      label: "",
      required: false,
      options: ["single_select", "multi_select", "dropdown"].includes(type)
        ? [
            { id: `opt_${Date.now()}_1`, label: "Option 1", value: "option_1" },
            { id: `opt_${Date.now()}_2`, label: "Option 2", value: "option_2" },
          ]
        : undefined,
      maxRating: type === "rating" ? 5 : undefined,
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
    setFields(fields.filter((f) => f.id !== fieldId));
    if (selectedFieldId === fieldId) setSelectedFieldId(null);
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
      <div className="p-8">
        <TableSkeleton />
      </div>
    );

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] w-full bg-[#F5F0E9]/30 overflow-hidden animate-fade-in">
      {/* Google Forms Style Top Header Navigation Bar */}
      <div className="w-full bg-white border-b border-[#264653]/10 z-10">
        <div className="px-6 py-2.5 flex items-center justify-between gap-4">
          {/* Left section: Back button & Title input */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(routes.formBuilder)}
              className="p-2 rounded-lg hover:bg-[#264653]/5 text-[#264653]/60 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="text-base font-bold text-[#264653] bg-transparent border-none outline-none focus:ring-0 w-44 hover:bg-[#264653]/5 focus:bg-white focus:border-b-2 focus:border-[#993300] rounded px-2 py-1 transition-colors"
                placeholder="Form title"
              />
              {lastSaved && (
                <span className="text-[10px] text-[#2A9D8F] bg-[#2A9D8F]/10 px-2 py-0.5 rounded font-semibold whitespace-nowrap">
                  Saved
                </span>
              )}
            </div>
          </div>

          {/* Center Navigation Tabs (Google Forms Style) */}
          {form && (
            <div className="hidden sm:flex items-center gap-1">
              <button className="px-4 py-2 text-xs font-bold border-b-2 border-[#993300] text-[#993300] uppercase tracking-wider">
                Questions
              </button>
              <button
                onClick={() => navigate(formRoutes.responses(form.id))}
                className="px-4 py-2 text-xs font-bold border-b-2 border-transparent text-[#264653]/60 hover:text-[#264653] uppercase tracking-wider transition-all"
              >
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
          )}

          {/* Right section: Action Buttons */}
          <div className="flex items-center gap-2">
            {form?.status === "published" && (
              <button
                onClick={() => window.open(`/f/${form.id}`, "_blank")}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#264653]/70 bg-[#264653]/5 rounded-lg hover:bg-[#264653]/10 transition-colors"
              >
                <Eye className="w-3.5 h-3.5" /> Preview
              </button>
            )}
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-[#993300] bg-[#993300]/10 rounded-lg hover:bg-[#993300]/20 transition-colors disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" /> {saving ? "Saving..." : "Save"}
            </button>
            <button
              onClick={handlePublish}
              className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-[#FF8C42] to-[#E76F51] rounded-lg hover:from-[#E76F51] hover:to-[#993300] transition-all shadow-md active:scale-95"
            >
              <Send className="w-3.5 h-3.5" /> Publish
            </button>
          </div>
        </div>
      </div>

      {/* Editor Body with Floating Palette */}
      <div className="flex-1 overflow-y-auto p-6 relative">
        <div className="max-w-2xl mx-auto space-y-4">
          {/* Card #0: Google Forms Style Title & Description Card */}
          <div className="bg-white rounded-2xl border border-[#264653]/10 shadow-sm overflow-hidden animate-slide-up">
            <div className="h-2.5 bg-gradient-to-r from-[#FF8C42] via-[#E76F51] to-[#993300]" />
            <div className="p-8 space-y-4">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="text-3xl font-extrabold text-[#264653] bg-transparent border-b border-[#264653]/10 outline-none w-full pb-2 focus:border-[#993300] transition-colors"
                placeholder="Form Title"
              />
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="text-sm text-[#264653]/70 bg-transparent border-b border-[#264653]/5 outline-none w-full py-1 resize-none focus:border-[#993300] transition-colors"
                placeholder="Form description (optional)"
                rows={2}
              />
            </div>
          </div>

          {/* DND Questions Canvas */}
          {fields.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#264653]/10 shadow-sm p-8">
              <EmptyState
                title="Start building your form"
                description="Click field types from the floating toolbox on the right to add questions"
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
                      allFields={fields}
                      isSelected={selectedFieldId === field.id}
                      onClick={() => setSelectedFieldId(field.id)}
                      onUpdate={handleUpdateField}
                      onDelete={handleDeleteField}
                      onDuplicate={handleDuplicateField}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          )}
        </div>

        {/* Floating Tool Palette Dock */}
        <FieldPalette onAddField={handleAddField} />
      </div>
    </div>
  );
}
