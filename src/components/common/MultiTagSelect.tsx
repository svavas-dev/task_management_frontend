// @/components/common/MultiTagSelect.tsx
import React, { useState, useRef, useEffect } from "react";
import { X, Plus } from "lucide-react";

interface MultiTagSelectProps {
  id?: string;
  label?: string;
  values: string[];
  onChange: (values: string[]) => void;
  suggestions?: readonly string[] | string[];
  placeholder?: string;
  icon?: React.ElementType;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  maxTags?: number;
  helperText?: string;
}

export const MultiTagSelect: React.FC<MultiTagSelectProps> = ({
  id,
  label,
  values = [],
  onChange,
  suggestions = [],
  placeholder = "Add tags & press Enter...",
  icon: Icon,
  required = false,
  disabled = false,
  error,
  maxTags = 25,
  helperText,
}) => {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const availableSuggestions = suggestions.filter(
    (s) =>
      !values.some((v) => v.toLowerCase() === s.toLowerCase()) &&
      s.toLowerCase().includes(query.toLowerCase().trim())
  );

  const handleAddTag = (tagToAdd: string) => {
    const trimmed = tagToAdd.trim();
    if (!trimmed) return;
    if (values.some((v) => v.toLowerCase() === trimmed.toLowerCase())) {
      setQuery("");
      return;
    }
    if (values.length >= maxTags) return;

    onChange([...values, trimmed]);
    setQuery("");
  };

  const handleRemoveTag = (indexToRemove: number) => {
    onChange(values.filter((_, idx) => idx !== indexToRemove));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      if (query.trim()) {
        const trimmed = query.trim();
        const exactMatch = availableSuggestions.find(
          (s) => s.toLowerCase() === trimmed.toLowerCase()
        );
        if (exactMatch) {
          handleAddTag(exactMatch);
        } else {
          handleAddTag(trimmed);
        }
      }
    } else if (e.key === "Backspace" && !query && values.length > 0) {
      handleRemoveTag(values.length - 1);
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  return (
    <div className="space-y-1.5 w-full" ref={containerRef}>
      {label && (
        <div className="flex items-center justify-between">
          <label htmlFor={id} className="text-[11px] font-bold tracking-wider text-[#334155] uppercase flex items-center gap-1">
            {label}
            {required && <span className="text-red-500 font-black">*</span>}
          </label>
          <span className="text-[10px] text-slate-400 font-medium">
            {values.length}/{maxTags} tags
          </span>
        </div>
      )}

      {/* INPUT & ACTIVE TAGS CONTAINER (Sthitih Forest Green & Sage Theme) */}
      <div
        onClick={() => {
          if (!disabled) inputRef.current?.focus();
        }}
        className={`min-h-[40px] w-full p-1.5 border rounded-xl flex flex-wrap items-center gap-1.5 transition-all ${
          disabled
            ? "bg-slate-50 border-slate-200 cursor-not-allowed"
            : error
            ? "bg-white border-red-400 ring-1 ring-red-400 cursor-text"
            : "bg-white border-[#E2E8F0] focus-within:border-[#2D6A4F] focus-within:ring-1 focus-within:ring-[#2D6A4F]/20 cursor-text"
        }`}
      >
        {Icon && values.length === 0 && !query && (
          <div className="pl-2 pointer-events-none text-slate-400">
            <Icon className="w-4 h-4" />
          </div>
        )}

        {/* ACTIVE TAG CHIPS */}
        {values.map((tag, idx) => (
          <span
            key={idx}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EAF4EE] border border-[#A4C3B2] text-[#1B4332] text-xs font-semibold shadow-2xs group"
          >
            <span>{tag}</span>
            {!disabled && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemoveTag(idx);
                }}
                className="text-slate-400 hover:text-red-600 rounded-sm transition-colors p-0.5 cursor-pointer"
                title={`Remove ${tag}`}
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </span>
        ))}

        {/* TEXT INPUT */}
        {!disabled && values.length < maxTags && (
          <div className="flex-1 min-w-[130px] relative">
            <input
              id={id}
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setIsOpen(true);
              }}
              onFocus={() => setIsOpen(true)}
              onKeyDown={handleKeyDown}
              placeholder={values.length === 0 ? placeholder : "Add custom or suggestions..."}
              className="w-full text-xs font-medium text-[#1B4332] bg-transparent outline-none px-2 py-1 placeholder:text-slate-400"
            />
          </div>
        )}
      </div>

      {/* DROPDOWN OF SUGGESTIONS & CUSTOM ENTRY */}
      {isOpen && (
        <div className="relative">
          <div className="absolute left-0 right-0 top-1 z-50 bg-white border border-[#E2E8F0] rounded-xl shadow-lg max-h-56 overflow-y-auto py-1 divide-y divide-slate-100">
            {query.trim() && (
              <div
                onClick={() => handleAddTag(query.trim())}
                className="px-3.5 py-2 text-xs font-semibold text-[#1B4332] bg-[#EAF4EE]/60 hover:bg-[#EAF4EE] cursor-pointer flex items-center justify-between gap-2 transition-colors"
              >
                <span className="truncate flex items-center gap-1.5">
                  <Plus className="w-3.5 h-3.5 text-[#2D6A4F]" />
                  <span>Create custom tag: <strong className="underline font-bold">"{query.trim()}"</strong></span>
                </span>
                <span className="text-[10px] uppercase font-bold text-[#2D6A4F] bg-white border border-[#A4C3B2] px-1.5 py-0.5 rounded shadow-2xs shrink-0">
                  Press Enter
                </span>
              </div>
            )}

            {availableSuggestions.length > 0 ? (
              availableSuggestions.map((item, idx) => (
                <div
                  key={idx}
                  onClick={() => handleAddTag(item)}
                  className="px-3.5 py-2 text-xs text-[#334155] hover:bg-[#EAF4EE] hover:text-[#1B4332] cursor-pointer transition-colors flex items-center justify-between gap-2 font-medium"
                >
                  <span className="truncate">{item}</span>
                  <Plus className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </div>
              ))
            ) : !query.trim() ? (
              <div className="px-3.5 py-2 text-xs text-slate-400 italic">
                Type to add custom tags or choose suggestions...
              </div>
            ) : null}
          </div>
        </div>
      )}

      {error ? (
        <p className="text-[11px] text-red-500 font-medium">{error}</p>
      ) : helperText ? (
        <p className="text-[10px] text-slate-400">{helperText}</p>
      ) : null}
    </div>
  );
};

export default MultiTagSelect;
