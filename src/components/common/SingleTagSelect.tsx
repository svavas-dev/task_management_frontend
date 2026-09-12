// @/components/common/SingleTagSelect.tsx
import React, { useState, useRef, useEffect } from "react";
import { X, ChevronDown, Check, Plus } from "lucide-react";

interface SingleTagSelectProps {
  id?: string;
  label?: string;
  value: string;
  onChange: (value: string) => void;
  suggestions?: readonly string[] | string[];
  placeholder?: string;
  icon?: React.ElementType;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  helperText?: string;
}

export const SingleTagSelect: React.FC<SingleTagSelectProps> = ({
  id,
  label,
  value,
  onChange,
  suggestions = [],
  placeholder = "Select from suggestions or type custom & press Enter...",
  icon: Icon,
  required = false,
  disabled = false,
  error,
  helperText,
}) => {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filtered = suggestions.filter((s) =>
    s.toLowerCase().includes(query.toLowerCase().trim())
  );

  const handleSelect = (selected: string) => {
    onChange(selected.trim());
    setQuery("");
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const trimmed = query.trim();
      if (!trimmed) return;
      const exactMatch = filtered.find(
        (s) => s.toLowerCase() === trimmed.toLowerCase()
      );
      if (exactMatch) {
        handleSelect(exactMatch);
      } else {
        handleSelect(trimmed);
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange("");
    setQuery("");
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  return (
    <div className="space-y-1.5 w-full" ref={containerRef}>
      {label && (
        <div className="flex items-center justify-between">
          <label htmlFor={id} className="text-[11px] font-bold tracking-wider text-[#334155] uppercase flex items-center gap-1">
            {label}
            {required && <span className="text-red-500 font-black">*</span>}
          </label>
          <span className="text-[10px] text-slate-400 font-medium">Single tag entry</span>
        </div>
      )}

      <div className="relative">
        {value ? (
          /* LOCKED SINGLE TAG BADGE (Sthitih Forest Green & Sage Theme) */
          <div className="h-[40px] w-full px-3 bg-[#EAF4EE] border border-[#A4C3B2] rounded-xl flex items-center justify-between gap-2 shadow-2xs transition-all">
            <div className="flex items-center gap-2 overflow-hidden">
              {Icon && <Icon className="w-4 h-4 text-[#2D6A4F] shrink-0" />}
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white text-[#1B4332] text-xs font-bold truncate border border-[#A4C3B2] max-w-full shadow-2xs">
                <Check className="w-3.5 h-3.5 text-[#2D6A4F] shrink-0" />
                <span className="truncate">{value}</span>
              </span>
            </div>
            {!disabled && (
              <button
                type="button"
                onClick={handleClear}
                className="p-1 rounded-md text-slate-400 hover:text-red-600 hover:bg-white transition-colors shrink-0 cursor-pointer"
                title="Clear entry"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ) : (
          /* INPUT BOX FOR SELECTION OR CUSTOM ENTRY */
          <div className="relative">
            <div className="relative flex items-center">
              {Icon && (
                <div className="absolute left-3.5 pointer-events-none text-slate-400">
                  <Icon className="w-4 h-4" />
                </div>
              )}
              <input
                id={id}
                ref={inputRef}
                type="text"
                disabled={disabled}
                value={query}
                onChange={(e) => {
                  if (disabled) return;
                  setQuery(e.target.value);
                  setIsOpen(true);
                }}
                onFocus={() => {
                  if (!disabled) setIsOpen(true);
                }}
                onKeyDown={handleKeyDown}
                placeholder={disabled ? "" : placeholder}
                className={`h-[40px] w-full text-xs font-medium text-[#1B4332] bg-white border rounded-xl transition-all outline-none pr-9 ${
                  Icon ? "pl-10" : "pl-3.5"
                } ${
                  disabled
                    ? "bg-slate-50 text-slate-500 border-slate-200 cursor-not-allowed"
                    : error
                    ? "border-red-400 focus:ring-1 focus:ring-red-400"
                    : "border-[#E2E8F0] focus:border-[#2D6A4F] focus:ring-1 focus:ring-[#2D6A4F]/20"
                }`}
              />
              <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="absolute right-3 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                tabIndex={-1}
              >
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
              </button>
            </div>

            {/* SUGGESTIONS & CUSTOM TAG DROPDOWN */}
            {isOpen && (
              <div className="absolute left-0 right-0 top-[44px] z-50 bg-white border border-[#E2E8F0] rounded-xl shadow-lg max-h-56 overflow-y-auto py-1 divide-y divide-slate-100">
                {/* Custom entry button */}
                {query.trim() && (
                  <div
                    onClick={() => handleSelect(query.trim())}
                    className="px-3.5 py-2 text-xs font-semibold text-[#1B4332] bg-[#EAF4EE]/60 hover:bg-[#EAF4EE] cursor-pointer flex items-center justify-between gap-2 transition-colors"
                  >
                    <span className="truncate flex items-center gap-1.5">
                      <Plus className="w-3.5 h-3.5 text-[#2D6A4F]" />
                      <span>Add custom tag: <strong className="underline font-bold">"{query.trim()}"</strong></span>
                    </span>
                    <span className="text-[10px] uppercase font-bold text-[#2D6A4F] bg-white border border-[#A4C3B2] px-1.5 py-0.5 rounded shadow-2xs shrink-0">
                      Press Enter
                    </span>
                  </div>
                )}

                {filtered.length > 0 ? (
                  filtered.map((item, idx) => (
                    <div
                      key={idx}
                      onClick={() => handleSelect(item)}
                      className="px-3.5 py-2 text-xs text-[#334155] hover:bg-[#EAF4EE] hover:text-[#1B4332] cursor-pointer transition-colors truncate font-medium"
                    >
                      {item}
                    </div>
                  ))
                ) : !query.trim() ? (
                  <div className="px-3.5 py-2 text-xs text-slate-400 italic">
                    Type to search or add custom tag...
                  </div>
                ) : null}
              </div>
            )}
          </div>
        )}
      </div>

      {error ? (
        <p className="text-[11px] text-red-500 font-medium">{error}</p>
      ) : helperText ? (
        <p className="text-[10px] text-slate-400">{helperText}</p>
      ) : null}
    </div>
  );
};

export default SingleTagSelect;
