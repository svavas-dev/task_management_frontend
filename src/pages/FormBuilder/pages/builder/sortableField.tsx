// @/pages/FormBuilder/pages/builder/sortableField.tsx

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { 
  GripVertical, Type, AlignLeft, CircleDot, CheckSquare, 
  ChevronDown, Calendar, Clock, Hash, Star, Trash2, Copy, Plus, X, Upload, SplitSquareHorizontal, GitBranch, 
} from 'lucide-react';
import type { FormField, FieldType } from '@/pages/FormBuilder/types/form.types';

const FIELD_TYPES: { value: FieldType; label: string; icon: React.ElementType }[] = [
  { value: 'short_text', label: 'Short Text', icon: Type },
  { value: 'long_text', label: 'Paragraph', icon: AlignLeft },
  { value: 'single_select', label: 'Multiple Choice', icon: CircleDot },
  { value: 'multi_select', label: 'Checkboxes', icon: CheckSquare },
  { value: 'dropdown', label: 'Dropdown', icon: ChevronDown },
  { value: 'date', label: 'Date', icon: Calendar },
  { value: 'time', label: 'Time', icon: Clock },
  { value: 'number', label: 'Number', icon: Hash },
  { value: 'rating', label: 'Rating', icon: Star },
  { value: 'file_upload', label: 'File Upload', icon: Upload },
  { value: 'page_break', label: 'Page Break', icon: SplitSquareHorizontal },
];

interface SortableFieldProps {
  field: FormField;
  allFields: FormField[];
  isSelected: boolean;
  onClick: () => void;
  onUpdate: (updated: FormField) => void;
  onDelete: (id: string) => void;
  onDuplicate?: (field: FormField) => void;
}

export default function SortableField({ field, allFields, isSelected, onClick, onUpdate, onDelete, onDuplicate }: SortableFieldProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: field.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isSelected ? 20 : isDragging ? 10 : 1,
  };

  const currentFieldType = FIELD_TYPES.find(t => t.value === field.type) || FIELD_TYPES[0];

  // Helpers for editing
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

  const addLogicRule = () => {
    const rules = field.logic || [];
    const newRule: any = {
      id: `rule_${Date.now()}`,
      condition: 'equals',
      value: '',
      action: 'show',
      targetFieldId: allFields.find(f => f.id !== field.id)?.id || ''
    };
    updateField({ logic: [...rules, newRule] });
  };

  const removeLogicRule = (ruleId: string) => {
    updateField({ logic: field.logic?.filter(r => r.id !== ruleId) });
  };

  const updateLogicRule = (ruleId: string, changes: any) => {
    updateField({ 
      logic: field.logic?.map(r => r.id === ruleId ? { ...r, ...changes } : r) 
    });
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={!isSelected ? onClick : undefined}
      className={`group relative transition-all duration-200 rounded-xl bg-white
        ${isSelected
          ? 'shadow-lg ring-2 ring-blue-500 ring-offset-0'
          : 'shadow-sm hover:shadow-md border border-gray-200 cursor-pointer'
        }
        ${isDragging ? 'shadow-2xl z-30' : ''}`}
    >
      {/* Drag handle */}
      <div
        {...attributes}
        {...listeners}
        className={`absolute left-3 top-1/2 -translate-y-1/2 cursor-grab active:cursor-grabbing text-gray-300 hover:text-gray-500 transition-colors z-10 ${
          isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <GripVertical className="w-5 h-5" />
      </div>

      <div className="pl-12 pr-6 py-5 w-full">
        {!isSelected ? (
          /* ── PREVIEW MODE ── */
          <div className="w-full">
            <div className="mb-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-base font-medium text-gray-900 break-words flex items-center gap-2">
                    {field.label || 'Untitled Question'}
                    {field.required && <span className="text-red-500 text-sm">*</span>}
                  </h3>
                  {field.description && (
                    <p className="text-sm text-gray-500 mt-1">{field.description}</p>
                  )}
                </div>
                <div className="flex items-center gap-1 ml-4">
                  <span className="text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded-md">
                    {currentFieldType.label}
                  </span>
                </div>
              </div>
            </div>

            {/* Read-only field preview */}
            {['short_text', 'long_text', 'number', 'date', 'time'].includes(field.type) && (
              <div className="w-full max-w-md border-b border-gray-200 pb-2">
                <span className="text-sm text-gray-400">{currentFieldType.label} input</span>
              </div>
            )}
            
            {['single_select', 'multi_select'].includes(field.type) && field.options && (
              <div className="space-y-2 mt-2">
                {field.options.slice(0, 3).map((opt) => (
                  <div key={opt.id} className="flex items-center gap-3">
                    {field.type === 'single_select' ? 
                      <CircleDot className="w-4 h-4 text-gray-300" /> : 
                      <CheckSquare className="w-4 h-4 text-gray-300" />
                    }
                    <span className="text-sm text-gray-700">{opt.label}</span>
                  </div>
                ))}
                {field.options.length > 3 && (
                  <p className="text-xs text-gray-400">+{field.options.length - 3} more options</p>
                )}
              </div>
            )}

            {field.type === 'dropdown' && (
              <div className="w-full max-w-md border border-gray-200 rounded-md p-2.5 flex justify-between items-center bg-gray-50">
                <span className="text-sm text-gray-500">Select an option</span>
                <ChevronDown className="w-4 h-4 text-gray-400" />
              </div>
            )}
            
            {field.type === 'file_upload' && (
              <div className="w-full max-w-md border-2 border-dashed border-gray-200 rounded-lg p-4 flex justify-center items-center bg-gray-50">
                <Upload className="w-5 h-5 text-gray-400 mr-2" />
                <span className="text-sm text-gray-500">Click to upload file</span>
              </div>
            )}
            
            {field.type === 'page_break' && (
              <div className="w-full flex items-center gap-4 mt-2">
                <div className="h-px flex-1 bg-gradient-to-r from-transparent via-gray-300 to-transparent"></div>
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Page Break</span>
                <div className="h-px flex-1 bg-gradient-to-r from-transparent via-gray-300 to-transparent"></div>
              </div>
            )}
          </div>
        ) : (
          /* ── EDIT MODE ── */
          <div className="w-full flex flex-col gap-5" onClick={(e) => e.stopPropagation()}>
            {/* Field header with type selector */}
            <div className="flex items-start gap-4">
              <div className="flex-1">
                <input
                  type="text"
                  value={field.label}
                  onChange={(e) => updateField({ label: e.target.value })}
                  placeholder="Question title"
                  className="w-full text-base font-medium text-gray-900 bg-transparent border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                />
              </div>

              <select
                value={field.type}
                onChange={(e) => {
                  const newType = e.target.value as FieldType;
                  const needsOptions = ['single_select', 'multi_select', 'dropdown'].includes(newType);
                  updateField({ 
                    type: newType, 
                    options: needsOptions ? (field.options?.length ? field.options : [{ id: `opt_${Date.now()}`, label: 'Option 1', value: 'option_1' }]) : undefined 
                  });
                }}
                className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
              >
                {FIELD_TYPES.map(t => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>

            {/* Description input */}
            <input
              type="text"
              value={field.description || ''}
              onChange={(e) => updateField({ description: e.target.value })}
              placeholder="Description (optional)"
              className="w-full text-sm text-gray-600 bg-transparent border-b border-gray-200 focus:border-blue-500 outline-none py-1 transition-all"
            />

            {/* Options editor */}
            {['single_select', 'multi_select', 'dropdown'].includes(field.type) && (
              <div className="space-y-2 bg-gray-50 rounded-lg p-4">
                <label className="text-xs font-medium text-gray-600 uppercase tracking-wide">Options</label>
                {field.options?.map((opt, i) => (
                  <div key={opt.id} className="flex items-center gap-3 group/opt">
                    {field.type === 'single_select' ? 
                      <CircleDot className="w-4 h-4 text-gray-400" /> : 
                      field.type === 'dropdown' ? 
                        <span className="text-gray-400 w-5 text-xs">{i+1}.</span> :
                        <CheckSquare className="w-4 h-4 text-gray-400" />
                    }
                    <input
                      type="text"
                      value={opt.label}
                      onChange={(e) => updateOption(opt.id, e.target.value)}
                      className="flex-1 bg-white border border-gray-200 rounded-md px-3 py-1.5 text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                      placeholder={`Option ${i+1}`}
                    />
                    {field.options!.length > 1 && (
                      <button 
                        onClick={() => removeOption(opt.id)} 
                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors opacity-0 group-hover/opt:opacity-100"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
                <button 
                  onClick={addOption} 
                  className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium mt-2"
                >
                  <Plus className="w-4 h-4" /> Add option
                </button>
              </div>
            )}
            
            {/* Logic Editor */}
            <div className="border-t border-gray-100 pt-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-2">
                  <GitBranch className="w-3.5 h-3.5" /> Logic Rules
                </h4>
                <button 
                  onClick={addLogicRule} 
                  className="text-xs font-medium text-blue-600 hover:text-blue-700 bg-blue-50 px-2 py-1 rounded-md transition-colors flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" /> Add Rule
                </button>
              </div>
              
              {(!field.logic || field.logic.length === 0) ? (
                <p className="text-xs text-gray-400 italic">No logic rules defined for this field.</p>
              ) : (
                <div className="space-y-2">
                  {field.logic.map((rule) => (
                    <div key={rule.id} className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                      <div className="flex flex-wrap items-center gap-2 text-sm">
                        <select 
                          value={rule.action}
                          onChange={(e) => updateLogicRule(rule.id, { action: e.target.value })}
                          className="bg-white border border-gray-200 rounded px-2 py-1 outline-none text-blue-700 font-medium"
                        >
                          <option value="show">Show</option>
                          <option value="hide">Hide</option>
                        </select>
                        <span className="text-gray-600">this field if</span>
                        <select 
                          value={rule.targetFieldId}
                          onChange={(e) => updateLogicRule(rule.id, { targetFieldId: e.target.value })}
                          className="bg-white border border-gray-200 rounded px-2 py-1 outline-none max-w-[150px] truncate"
                        >
                          {allFields.filter(f => f.id !== field.id).map(f => (
                            <option key={f.id} value={f.id}>{f.label || 'Untitled'}</option>
                          ))}
                        </select>
                        <select 
                          value={rule.condition}
                          onChange={(e) => updateLogicRule(rule.id, { condition: e.target.value })}
                          className="bg-white border border-gray-200 rounded px-2 py-1 outline-none"
                        >
                          <option value="equals">equals</option>
                          <option value="not_equals">does not equal</option>
                          <option value="contains">contains</option>
                          <option value="greater_than">is greater than</option>
                          <option value="less_than">is less than</option>
                        </select>
                        <input 
                          type="text"
                          value={rule.value}
                          onChange={(e) => updateLogicRule(rule.id, { value: e.target.value })}
                          placeholder="Value"
                          className="flex-1 min-w-[80px] bg-white border border-gray-200 rounded px-2 py-1 outline-none focus:border-blue-500"
                        />
                        <button onClick={() => removeLogicRule(rule.id)} className="p-1 text-gray-400 hover:text-red-500 transition-colors ml-auto">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
              <div className="flex items-center gap-2 mr-auto">
                <span className="text-sm text-gray-600">Required</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={field.required} 
                    onChange={(e) => updateField({ required: e.target.checked })} 
                    className="sr-only peer" 
                  />
                  <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-500"></div>
                </label>
              </div>
              
              {onDuplicate && (
                <button 
                  onClick={() => onDuplicate(field)} 
                  className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                  title="Duplicate"
                >
                  <Copy className="w-4 h-4" />
                </button>
              )}
              <button 
                onClick={() => onDelete(field.id)} 
                className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}