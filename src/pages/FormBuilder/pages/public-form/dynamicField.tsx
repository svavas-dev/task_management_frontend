import { Star } from 'lucide-react';
import type { FormField } from '@/pages/FormBuilder/types/form.types';

interface DynamicFieldProps {
  field: FormField;
  value: any;
  onChange: (value: any) => void;
  error?: string;
}

/* ──────────────────────────────────────────────
 *  Dynamic Field — renders any field type at runtime
 *  This is the core of the schema-driven renderer.
 * ────────────────────────────────────────────── */

export default function DynamicField({ field, value, onChange, error }: DynamicFieldProps) {
  const baseInputClass =
    'w-full px-4 py-3 text-sm border rounded-xl outline-none transition-all duration-200 bg-white ' +
    (error
      ? 'border-red-400 focus:ring-2 focus:ring-red-300'
      : 'border-surface-300 focus:ring-2 focus:ring-[#993300]/50 focus:border-[#993300]');

  const renderField = () => {
    switch (field.type) {
      case 'short_text':
        return (
          <input
            type="text"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder || 'Your answer'}
            className={baseInputClass}
          />
        );

      case 'long_text':
        return (
          <textarea
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder || 'Your answer'}
            rows={4}
            className={`${baseInputClass} resize-y min-h-[100px]`}
          />
        );

      case 'single_select':
        return (
          <div className="space-y-2">
            {(field.options || []).map((opt) => (
              <label
                key={opt.id}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 cursor-pointer transition-all duration-150
                  ${value === opt.value
                    ? 'border-[#993300] bg-[#993300]/10 text-[#993300]'
                    : 'border-surface-200 hover:border-[#993300]/40 hover:bg-surface-50'}`}
              >
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors
                  ${value === opt.value ? 'border-[#993300]' : 'border-surface-300'}`}>
                  {value === opt.value && <div className="w-2.5 h-2.5 rounded-full bg-[#993300]" />}
                </div>
                <span className="text-sm text-surface-700">{opt.label}</span>
              </label>
            ))}
          </div>
        );

      case 'multi_select':
        const selected = Array.isArray(value) ? value : [];
        return (
          <div className="space-y-2">
            {(field.options || []).map((opt) => {
              const isChecked = selected.includes(opt.value);
              return (
                <label
                  key={opt.id}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 cursor-pointer transition-all duration-150
                    ${isChecked
                      ? 'border-[#993300] bg-[#993300]/10 text-[#993300]'
                      : 'border-surface-200 hover:border-[#993300]/40 hover:bg-surface-50'}`}
                >
                  <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-colors
                    ${isChecked ? 'border-[#993300] bg-[#993300]' : 'border-surface-300'}`}>
                    {isChecked && (
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                  <span className="text-sm text-surface-700">{opt.label}</span>
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => {
                      const next = isChecked ? selected.filter((v: string) => v !== opt.value) : [...selected, opt.value];
                      onChange(next);
                    }}
                    className="sr-only"
                  />
                </label>
              );
            })}
          </div>
        );

      case 'dropdown':
        return (
          <select
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            className={baseInputClass + ' appearance-none cursor-pointer'}
          >
            <option value="">Select an option</option>
            {(field.options || []).map((opt) => (
              <option key={opt.id} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        );

      case 'date':
        return (
          <input
            type="date"
            min="1950-01-01"
            max="2200-12-31"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            className={baseInputClass}
          />
        );

      case 'time':
        return (
          <input
            type="time"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            className={baseInputClass}
          />
        );

      case 'number':
        return (
          <input
            type="number"
            value={value ?? ''}
            onChange={(e) => onChange(e.target.value ? Number(e.target.value) : '')}
            placeholder={field.placeholder || '0'}
            min={field.validation?.min}
            max={field.validation?.max}
            className={baseInputClass}
          />
        );

      case 'rating':
        const maxRating = field.maxRating || 5;
        const currentRating = typeof value === 'number' ? value : 0;
        return (
          <div className="flex items-center gap-1.5">
            {Array.from({ length: maxRating }, (_, i) => i + 1).map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => onChange(star)}
                className={`p-1 transition-all duration-150 hover:scale-110 ${
                  star <= currentRating ? 'text-amber-400' : 'text-surface-300 hover:text-amber-300'
                }`}
              >
                <Star className="w-7 h-7" fill={star <= currentRating ? 'currentColor' : 'none'} />
              </button>
            ))}
            {currentRating > 0 && (
              <span className="ml-2 text-sm text-surface-500 font-medium">{currentRating}/{maxRating}</span>
            )}
          </div>
        );

      case 'file_upload':
        return (
          <div className="space-y-2">
            <input
              type="file"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onload = () => onChange(reader.result);
                  reader.readAsDataURL(file);
                } else {
                  onChange('');
                }
              }}
              className="block w-full text-sm text-surface-500
                file:mr-4 file:py-2.5 file:px-4
                file:rounded-xl file:border-0
                file:text-sm file:font-semibold
                file:bg-[#993300]/10 file:text-[#993300]
                hover:file:bg-[#993300]/20 transition-colors cursor-pointer"
            />
            {value && typeof value === 'string' && value.startsWith('data:') && (
              <p className="text-xs text-emerald-600 font-medium">✓ File attached successfully</p>
            )}
          </div>
        );

      default:
        return <p className="text-sm text-surface-400 italic">Unsupported field type: {field.type}</p>;
    }
  };

  return (
    <div className="animate-fade-in">
      <label className="block mb-2">
        <span className="text-sm font-semibold text-surface-800">
          {field.label}
          {field.required && <span className="text-red-500 ml-1">*</span>}
        </span>
        {field.description && (
          <span className="block text-xs text-surface-400 mt-0.5">{field.description}</span>
        )}
      </label>
      {renderField()}
      {error && <p className="mt-1.5 text-xs text-red-500 font-medium">{error}</p>}
    </div>
  );
}
