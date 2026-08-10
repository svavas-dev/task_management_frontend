// @/pages/FormBuilder/pages/builder/sortableField.tsx

import { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { 
  GripVertical, Type, AlignLeft, CircleDot, CheckSquare, 
  ChevronDown, Calendar, Clock, Hash, Star, Trash2, Copy, X, Upload, SplitSquareHorizontal, MoreVertical,
  Image as ImageIcon, Video as VideoIcon, AlignLeft as AlignLeftIcon, AlignCenter as AlignCenterIcon, AlignRight as AlignRightIcon, RefreshCw
} from 'lucide-react';
import type { FormField, FieldType } from '@/pages/FormBuilder/types/form.types';

const FIELD_TYPES: { value: FieldType; label: string; icon: React.ElementType }[] = [
  { value: 'short_text', label: 'Short Answer', icon: Type },
  { value: 'long_text', label: 'Paragraph', icon: AlignLeft },
  { value: 'single_select', label: 'Multiple Choice', icon: CircleDot },
  { value: 'multi_select', label: 'Checkboxes', icon: CheckSquare },
  { value: 'dropdown', label: 'Dropdown', icon: ChevronDown },
  { value: 'date', label: 'Date', icon: Calendar },
  { value: 'time', label: 'Time', icon: Clock },
  { value: 'number', label: 'Number', icon: Hash },
  { value: 'rating', label: 'Rating', icon: Star },
  { value: 'file_upload', label: 'File Upload', icon: Upload },
  { value: 'page_break', label: 'Section Break', icon: SplitSquareHorizontal },
  { value: 'image_block', label: 'Image', icon: ImageIcon },
  { value: 'video_block', label: 'Video', icon: VideoIcon },
];

interface SortableFieldProps {
  field: FormField;
  isSelected: boolean;
  onClick: () => void;
  onUpdate: (updated: FormField) => void;
  onDelete: (id: string) => void;
  onDuplicate?: (field: FormField) => void;
  onOpenMediaModal?: (fieldId: string, type: "image" | "video") => void;
  themeColor?: string;
}

export default function SortableField({
  field,
  isSelected,
  onClick,
  onUpdate,
  onDelete,
  onDuplicate,
  onOpenMediaModal,
  themeColor = "#673AB7",
}: SortableFieldProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: field.id });

  // 3-dots media menu popover state for image/video blocks
  const [mediaMenuOpen, setMediaMenuOpen] = useState(false);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isSelected ? 20 : isDragging ? 10 : 1,
  };

  const updateField = (changes: Partial<FormField>) => {
    onUpdate({ ...field, ...changes });
  };

  const updateOption = (optId: string, label: string) => {
    if (!field.options) return;
    const newOptions = field.options.map(o => o.id === optId ? { ...o, label, value: label.toLowerCase().replace(/\s+/g, '_') } : o);
    updateField({ options: newOptions });
  };

  const addOption = () => {
    const opts = field.options || [];
    const newId = `opt_${Date.now()}`;
    updateField({ options: [...opts, { id: newId, label: `Option ${opts.length + 1}`, value: `option_${opts.length + 1}` }] });
  };

  const removeOption = (optId: string) => {
    if (!field.options) return;
    updateField({ options: field.options.filter(o => o.id !== optId) });
  };

  const alignmentClass = 
    field.mediaAlignment === 'left' ? 'justify-start text-left' :
    field.mediaAlignment === 'right' ? 'justify-end text-right' : 'justify-center text-center';

  /* ──────────────────────────────────────────────────────────
     IMAGE / VIDEO BLOCK CARD RENDERER
     ────────────────────────────────────────────────────────── */
  if (field.type === 'image_block' || field.type === 'video_block') {
    const isImage = field.type === 'image_block';

    return (
      <div
        ref={setNodeRef}
        style={style}
        onClick={!isSelected ? onClick : undefined}
        className={`group relative transition-all duration-200 bg-white rounded-xl ${
          isSelected
            ? 'shadow-md border-l-4 border-l-[#4285F4] border-t border-b border-r border-stone-200/90'
            : 'shadow-2xs hover:shadow-md border border-stone-200/80 cursor-pointer'
        } ${isDragging ? 'shadow-2xl z-30 opacity-75' : ''}`}
      >
        {/* Top Drag Handle Grip */}
        <div
          {...attributes}
          {...listeners}
          className={`absolute top-1.5 left-1/2 -translate-x-1/2 cursor-grab active:cursor-grabbing text-stone-300 hover:text-stone-600 transition-colors z-10 ${
            isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
          onClick={(e) => e.stopPropagation()}
          title="Drag to reorder"
        >
          <GripVertical className="w-4 h-4 rotate-90" />
        </div>

        <div className="p-6 space-y-4 relative">
          {/* Top Left 3-Dots Menu Button */}
          <div className="absolute top-4 left-4 z-20">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setMediaMenuOpen(!mediaMenuOpen);
              }}
              className="p-1.5 text-stone-500 hover:text-stone-900 rounded-lg hover:bg-stone-100 transition-colors cursor-pointer"
              title="Image options"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {/* Media 3-Dots Dropdown Popover */}
            {mediaMenuOpen && (
              <div
                className="absolute left-0 mt-1 w-44 bg-white rounded-xl border border-stone-200 shadow-xl z-30 py-1.5 text-xs font-medium text-stone-700"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={() => {
                    updateField({ mediaAlignment: 'left' });
                    setMediaMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-stone-100 flex items-center gap-2 cursor-pointer"
                >
                  <AlignLeftIcon className="w-4 h-4 text-stone-500" />
                  <span>Left align</span>
                </button>
                <button
                  onClick={() => {
                    updateField({ mediaAlignment: 'center' });
                    setMediaMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-stone-100 flex items-center gap-2 cursor-pointer"
                >
                  <AlignCenterIcon className="w-4 h-4 text-stone-500" />
                  <span>Center align</span>
                </button>
                <button
                  onClick={() => {
                    updateField({ mediaAlignment: 'right' });
                    setMediaMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-stone-100 flex items-center gap-2 cursor-pointer"
                >
                  <AlignRightIcon className="w-4 h-4 text-stone-500" />
                  <span>Right align</span>
                </button>
                <div className="h-px bg-stone-200 my-1" />
                <button
                  onClick={() => {
                    if (onOpenMediaModal) {
                      onOpenMediaModal(field.id, isImage ? "image" : "video");
                    }
                    setMediaMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-stone-100 flex items-center gap-2 cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4 text-stone-500" />
                  <span>Change</span>
                </button>
                <button
                  onClick={() => {
                    onDelete(field.id);
                    setMediaMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-stone-100 text-red-600 flex items-center gap-2 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4 text-red-500" />
                  <span>Remove</span>
                </button>
              </div>
            )}
          </div>

          {/* Title Input with Animated Expanding Underline */}
          <div className="pl-8 relative group/input border-b border-stone-200">
            <input
              type="text"
              value={field.label}
              onChange={(e) => updateField({ label: e.target.value })}
              placeholder={isImage ? "Image title" : "Video title"}
              className="w-full text-base font-semibold text-stone-900 bg-transparent outline-none py-1 focus:outline-none focus:ring-0"
            />
            {/* Animated Bottom Focus Underline */}
            <div
              style={{ backgroundColor: themeColor }}
              className="absolute bottom-0 left-0 right-0 h-0.5 origin-left scale-x-0 group-focus-within/input:scale-x-100 transition-transform duration-300 ease-out pointer-events-none"
            />
          </div>

          {/* Media Preview Container */}
          <div className={`flex ${alignmentClass} w-full`}>
            {field.mediaUrl ? (
              isImage ? (
                <img
                  src={field.mediaUrl}
                  alt={field.label}
                  className="max-h-80 max-w-full rounded-xl object-contain shadow-xs border border-stone-200"
                />
              ) : (
                <div className="w-full max-w-lg aspect-video rounded-xl overflow-hidden shadow-xs border border-stone-200 bg-black flex items-center justify-center">
                  <iframe
                    src={field.mediaUrl.includes('youtube.com/watch') ? field.mediaUrl.replace('watch?v=', 'embed/') : field.mediaUrl}
                    title={field.label}
                    className="w-full h-full border-0"
                    allowFullScreen
                  />
                </div>
              )
            ) : (
              <div
                onClick={() => onOpenMediaModal && onOpenMediaModal(field.id, isImage ? "image" : "video")}
                className="w-full h-48 border-2 border-dashed border-stone-300 hover:border-purple-600 rounded-xl bg-stone-50/60 hover:bg-stone-50 flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                {isImage ? (
                  <ImageIcon className="w-8 h-8 text-stone-400 stroke-[1.5]" />
                ) : (
                  <VideoIcon className="w-8 h-8 text-stone-400 stroke-[1.5]" />
                )}
                <span className="text-xs font-semibold text-stone-600">
                  {isImage ? "Click to add image (URL or Upload)" : "Click to add video (URL or Upload)"}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ──────────────────────────────────────────────────────────
     STANDARD QUESTION CARD RENDERER
     ────────────────────────────────────────────────────────── */
  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={!isSelected ? onClick : undefined}
      className={`group relative transition-all duration-200 bg-white rounded-xl ${
        isSelected
          ? 'shadow-md border-l-4 border-l-[#4285F4] border-t border-b border-r border-stone-200/90'
          : 'shadow-2xs hover:shadow-md border border-stone-200/80 cursor-pointer'
      } ${isDragging ? 'shadow-2xl z-30 opacity-75' : ''}`}
    >
      {/* Top Center Drag Handle Grip */}
      <div
        {...attributes}
        {...listeners}
        className={`absolute top-1.5 left-1/2 -translate-x-1/2 cursor-grab active:cursor-grabbing text-stone-300 hover:text-stone-600 transition-colors z-10 ${
          isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
        }`}
        onClick={(e) => e.stopPropagation()}
        title="Drag to reorder"
      >
        <GripVertical className="w-4 h-4 rotate-90" />
      </div>

      <div className="p-6 space-y-4">
        {!isSelected ? (
          /* ── UNSELECTED READ-ONLY PREVIEW MODE ── */
          <div className="w-full space-y-2">
            <h3 className="text-sm font-semibold text-stone-900 break-words flex items-center gap-1">
              {field.label || 'Untitled Question'}
              {field.required && <span className="text-red-500 font-bold text-xs">*</span>}
            </h3>

            {field.description && (
              <p className="text-xs text-stone-500">{field.description}</p>
            )}

            {/* Field Input Previews */}
            {field.type === 'short_text' && (
              <div className="w-full max-w-sm border-b border-dashed border-stone-300 pt-2 pb-1">
                <span className="text-xs text-stone-400 italic">Short-answer text</span>
              </div>
            )}

            {field.type === 'long_text' && (
              <div className="w-full max-w-md border-b border-dashed border-stone-300 pt-3 pb-1">
                <span className="text-xs text-stone-400 italic">Long-answer text</span>
              </div>
            )}

            {['single_select', 'multi_select', 'dropdown'].includes(field.type) && (
              <div className="space-y-2 pt-1">
                {field.options?.map((opt) => (
                  <div key={opt.id} className="flex items-center gap-2.5">
                    {field.type === 'single_select' ? (
                      <CircleDot className="w-4 h-4 text-stone-300" />
                    ) : field.type === 'dropdown' ? (
                      <span className="text-xs font-semibold text-stone-400 w-4">.</span>
                    ) : (
                      <CheckSquare className="w-4 h-4 text-stone-300" />
                    )}
                    <span className="text-xs text-stone-700">{opt.label}</span>
                  </div>
                ))}
              </div>
            )}

            {field.type === 'date' && (
              <div className="w-full max-w-xs border border-stone-200 rounded-lg p-2.5 bg-stone-50 text-stone-400 text-xs flex items-center justify-between">
                <span>Month, day, year</span>
                <Calendar className="w-4 h-4" />
              </div>
            )}

            {field.type === 'rating' && (
              <div className="flex items-center gap-1 text-stone-300 pt-1">
                {Array.from({ length: field.maxRating || 5 }).map((_, i) => (
                  <Star key={i} className="w-5 h-5 text-stone-300" />
                ))}
              </div>
            )}
          </div>
        ) : (
          /* ── SELECTED EDIT MODE ── */
          <div className="w-full space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              {/* Question Label Input Container */}
              <div className="flex-1 w-full relative group/input border-b border-stone-200 py-1">
                <input
                  type="text"
                  value={field.label}
                  onChange={(e) => updateField({ label: e.target.value })}
                  placeholder="Question"
                  className="w-full text-sm font-semibold text-stone-900 bg-transparent outline-none focus:outline-none focus:ring-0 focus:border-transparent px-1 py-1"
                />
                {/* Animated Bottom Focus Underline */}
                <div
                  style={{ backgroundColor: themeColor }}
                  className="absolute bottom-0 left-0 right-0 h-0.5 origin-left scale-x-0 group-focus-within/input:scale-x-100 transition-transform duration-300 ease-out pointer-events-none"
                />
              </div>

              {/* Field Type Select Dropdown */}
              <div className="relative">
                <select
                  value={field.type}
                  onChange={(e) => {
                    const newType = e.target.value as FieldType;
                    const needsOptions = ['single_select', 'multi_select', 'dropdown'].includes(newType);
                    updateField({
                      type: newType,
                      options: needsOptions ? (field.options?.length ? field.options : [{ id: `opt_${Date.now()}`, label: 'Option 1', value: 'option_1' }]) : undefined,
                    });
                  }}
                  className="py-2.5 px-3 bg-white border border-stone-300 rounded-lg text-xs font-semibold text-stone-700 outline-none focus:outline-none focus:ring-0 cursor-pointer hover:bg-stone-50"
                >
                  {FIELD_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Question Description Input */}
            <div className="relative group/desc border-b border-stone-200">
              <input
                type="text"
                value={field.description || ''}
                onChange={(e) => updateField({ description: e.target.value })}
                placeholder="Question description (optional)"
                className="w-full text-xs text-stone-500 bg-transparent outline-none focus:outline-none focus:ring-0 py-1"
              />
              <div
                style={{ backgroundColor: themeColor }}
                className="absolute bottom-0 left-0 right-0 h-0.5 origin-left scale-x-0 group-focus-within/desc:scale-x-100 transition-transform duration-300 ease-out pointer-events-none"
              />
            </div>

            {/* Options List Editor */}
            {['single_select', 'multi_select', 'dropdown'].includes(field.type) && (
              <div className="space-y-2.5 pt-1">
                {field.options?.map((opt, i) => (
                  <div key={opt.id} className="flex items-center gap-3 group/opt">
                    {field.type === 'single_select' ? (
                      <CircleDot className="w-4 h-4 text-stone-400 flex-shrink-0" />
                    ) : field.type === 'dropdown' ? (
                      <span className="text-xs font-bold text-stone-400 w-4">{i + 1}.</span>
                    ) : (
                      <CheckSquare className="w-4 h-4 text-stone-400 flex-shrink-0" />
                    )}
                    <div className="flex-1 relative group/optinput border-b border-stone-200">
                      <input
                        type="text"
                        value={opt.label}
                        onChange={(e) => updateOption(opt.id, e.target.value)}
                        className="w-full px-1 py-1 text-xs text-stone-800 bg-transparent outline-none focus:outline-none focus:ring-0"
                        placeholder={`Option ${i + 1}`}
                      />
                      <div
                        style={{ backgroundColor: themeColor }}
                        className="absolute bottom-0 left-0 right-0 h-0.5 origin-left scale-x-0 group-focus-within/optinput:scale-x-100 transition-transform duration-300 ease-out pointer-events-none"
                      />
                    </div>
                    {field.options!.length > 1 && (
                      <button
                        onClick={() => removeOption(opt.id)}
                        className="p-1 text-stone-400 hover:text-stone-700 rounded transition-colors opacity-0 group-hover/opt:opacity-100"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}

                <div className="flex items-center gap-2 pt-1 text-xs">
                  <span className="text-stone-400">
                    {field.type === 'single_select' ? '◯' : '☐'}
                  </span>
                  <button
                    onClick={addOption}
                    className="text-stone-500 hover:text-stone-900 font-semibold cursor-pointer"
                  >
                    Add option
                  </button>
                  <span className="text-stone-400">or</span>
                  <button
                    onClick={addOption}
                    className="text-blue-600 hover:text-blue-800 font-semibold cursor-pointer"
                  >
                    Add "Other"
                  </button>
                </div>
              </div>
            )}

            {field.type === 'short_text' && (
              <div className="w-full max-w-sm border-b border-dashed border-stone-300 pt-2 pb-1">
                <span className="text-xs text-stone-400 italic">Short-answer text</span>
              </div>
            )}

            {field.type === 'long_text' && (
              <div className="w-full max-w-md border-b border-dashed border-stone-300 pt-3 pb-1">
                <span className="text-xs text-stone-400 italic">Long-answer text</span>
              </div>
            )}

            {/* Bottom Actions Bar */}
            <div className="border-t border-stone-200/80 pt-3 flex items-center justify-end gap-3">
              {onDuplicate && (
                <button
                  onClick={() => onDuplicate(field)}
                  className="p-1.5 text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded-lg transition-colors cursor-pointer"
                  title="Duplicate"
                >
                  <Copy className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={() => onDelete(field.id)}
                className="p-1.5 text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded-lg transition-colors cursor-pointer"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>

              <div className="h-5 w-px bg-stone-200 my-auto" />

              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-stone-700">Required</span>
                <button
                  type="button"
                  onClick={() => updateField({ required: !field.required })}
                  style={{ backgroundColor: field.required ? themeColor : undefined }}
                  className={`w-9 h-4.5 flex items-center rounded-full p-0.5 transition-colors cursor-pointer ${
                    field.required ? "" : "bg-stone-300"
                  }`}
                >
                  <div
                    className={`w-3.5 h-3.5 rounded-full bg-white shadow-xs transform transition-transform ${
                      field.required ? 'translate-x-4.5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <button
                className="p-1.5 text-stone-500 hover:text-stone-900 rounded-lg transition-colors cursor-pointer"
                title="More options"
              >
                <MoreVertical className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}