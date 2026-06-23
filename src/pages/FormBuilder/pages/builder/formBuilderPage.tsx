// @/pages/FormBuilder/pages/builder/formBuilderPage.tsx

import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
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
import { Save, Send, Eye, ArrowLeft, Check } from "lucide-react";
import toast from "react-hot-toast";

/* ──────────────────────────────────────────────
 *  Form Builder Page — create / edit forms
 * ────────────────────────────────────────────── */

export default function FormBuilderPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState<FormData | null>(null);
  const [fields, setFields] = useState<FormField[]>([]);
  const [title, setTitle] = useState("Untitled Form");
  const [description, setDescription] = useState("");
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
  const [loading, setLoading] = useState(!!id);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  /* ── Load form if editing ── */
  useEffect(() => {
    if (id) {
      formApi
        .getById(id)
        .then((data) => {
          setForm(data);
          setTitle(data.title);
          setDescription(data.description || "");
          setFields(data.schema?.fields || []);
          setLoading(false);
        })
        .catch(() => {
          toast.error("Form not found");
          navigate(routes.dashboard);
        });
    } else {
      // Create new form immediately
      formApi
        .create({ title: "Untitled Form" })
        .then((data) => {
          setForm(data);
          navigate(formRoutes.edit(data.id), { replace: true });
        })
        .catch(() => toast.error("Failed to create form"));
    }
  }, [id]);

  /* ── Save handler ── */
  const handleSave = useCallback(async () => {
    if (!form) return;
    setSaving(true);
    try {
      await formApi.update(form.id, {
        title,
        description,
        schema: { fields, sections: [] },
      });
      setLastSaved(new Date());
      toast.success("Form saved");
    } catch (err) {
      toast.error("Failed to save");
    } finally {
      setSaving(false);
    }
  }, [form, title, description, fields]);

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
    if (!form) return;
    await handleSave();
    try {
      const updated = await formApi.publish(form.id);
      setForm(updated);
      toast.success("Form published! Share the link to collect responses.");
    } catch (err) {
      toast.error("Failed to publish");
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

  if (loading) return <div className="p-8"><TableSkeleton /></div>;

  return (
    <div className="flex h-[calc(100vh-0px)] animate-fade-in">
      {/* Left: Field Palette */}
      <FieldPalette onAddField={handleAddField} />

      {/* Center: Form Canvas */}
      <div className="flex-1 flex flex-col bg-surface-50 overflow-hidden">
        {/* Toolbar */}
        <div className="bg-white border-b border-surface-200 px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(routes.dashboard)}
              className="p-2 rounded-lg hover:bg-surface-100 text-surface-400 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="text-lg font-bold text-surface-900 bg-transparent border-none outline-none focus:ring-0 w-full"
                placeholder="Form title"
              />
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="text-xs text-surface-400 bg-transparent border-none outline-none focus:ring-0 w-full mt-0.5"
                placeholder="Add a description (optional)"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            {lastSaved && (
              <span className="text-[11px] text-surface-400 flex items-center gap-1 mr-2">
                <Check className="w-3 h-3 text-emerald-500" />
                Saved {lastSaved.toLocaleTimeString()}
              </span>
            )}
            {form?.status === "published" && (
              <button
                onClick={() => window.open(`/f/${form.id}`, "_blank")}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-surface-600 bg-surface-100 rounded-lg hover:bg-surface-200 transition-colors"
              >
                <Eye className="w-3.5 h-3.5" /> Preview
              </button>
            )}
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-primary-600 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" /> {saving ? "Saving..." : "Save"}
            </button>
            <button
              onClick={handlePublish}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-primary-500 to-primary-600 rounded-lg hover:from-primary-600 hover:to-primary-700 transition-all shadow-md"
            >
              <Send className="w-3.5 h-3.5" /> Publish
            </button>
          </div>
        </div>

        {/* Canvas */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-2xl mx-auto">
            {fields.length === 0 ? (
              <EmptyState
                title="Start building your form"
                description="Click a field type from the left panel to add questions"
              />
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
                  <div className="space-y-3">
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
        </div>
      </div>
    </div>
  );
}
