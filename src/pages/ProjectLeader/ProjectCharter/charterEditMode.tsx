// @/pages/ProjectLeader/ProjectCharter/charterEditMode.tsx

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import { toast } from "react-hot-toast";
import {
  Plus,
  Trash2,
  Save,
  Shield,
  Target,
  Calendar,
  Users,
  ArrowLeft,
  ArrowRight,
  Trophy,
  Info,
  Clock,
  ChevronLeft,
  ChevronRight,
  Edit2,
  X,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CharterVersion,
  UserRole,
  ProjectType,
  CriticalSuccessFactor,
  KRA,
  RoleResponsibility,
} from "@/pages/ProjectLeader/ProjectCharter/types";
import { getProjectmeta, getProjectById, getNicCodes } from "@/services/pis.service";

/* ─────────────────────────────────────────────
   Input Sanitization – XSS & SQL Injection protection
   ───────────────────────────────────────────── */

const sanitizeInput = (value: string): string => {
  if (!value) return "";
  let s = value;
  // Remove null bytes and control characters (keep newline, carriage return, tab)
  s = s.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "");
  // Strip HTML/script tags
  s = s.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  s = s.replace(/<\/?[a-z][a-z0-9]*\b[^>]*>/gi, "");
  // Remove javascript: and data:text/html protocols
  s = s.replace(/javascript\s*:/gi, "");
  s = s.replace(/data\s*:\s*text\/html/gi, "");
  // Remove on* event handler patterns
  s = s.replace(/\bon[a-z]+\s*=\s*["'][^"']*["']/gi, "");
  s = s.replace(/\bon[a-z]+\s*=\s*[^\s>]*/gi, "");
  // Block common SQL injection patterns
  s = s.replace(/(';?\s*--)|(--\s*$)/g, "");
  s = s.replace(/(;\s*(DROP|DELETE|UPDATE|INSERT|ALTER|CREATE|EXEC|TRUNCATE)\b)/gi, "");
  s = s.replace(/(\bUNION\b\s+(ALL\s+)?SELECT\b)/gi, "");
  s = s.replace(/('\s*OR\s+'?\d+'?\s*=\s*'?\d+'?)/gi, "");
  s = s.replace(/('\s*AND\s+'?\d+'?\s*=\s*'?\d+'?)/gi, "");
  return s;
};

/* ─────────────────────────────────────────────
   Calendar Date Picker Component
   ───────────────────────────────────────────── */

const CalendarDatePicker: React.FC<{
  value: string;
  onChange: (isoValue: string) => void;
  placeholder?: string;
  disabled?: boolean;
  minDate?: string;
  maxDate?: string;
}> = ({ value, onChange, placeholder = "Select date", disabled = false, minDate, maxDate }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [pickerView, setPickerView] = useState<"days" | "months" | "years">("days");
  const [viewDate, setViewDate] = useState(() => {
    if (value) {
      const d = new Date(value);
      return isNaN(d.getTime()) ? new Date() : d;
    }
    return new Date();
  });

  useEffect(() => {
    if (value) {
      const d = new Date(value);
      if (!isNaN(d.getTime())) setViewDate(d);
    }
  }, [value]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const shortMonthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const dayHeaders = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  const handleSelectDay = (day: number) => {
    const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    if (minDate && iso < minDate) {
      toast.error(`Date cannot be before project start date (${minDate}).`);
      return;
    }
    if (maxDate && iso > maxDate) {
      toast.error(`Date cannot be after project end date (${maxDate}).`);
      return;
    }
    onChange(iso);
    setIsOpen(false);
    setPickerView("days");
  };

  const handleClear = () => {
    onChange("");
    setIsOpen(false);
    setPickerView("days");
  };

  const displayValue = value
    ? (() => {
        const d = new Date(value);
        if (isNaN(d.getTime())) return value;
        return `${String(d.getDate()).padStart(2, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${d.getFullYear()}`;
      })()
    : "";

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  // Generate range of years (current year - 15 to + 15)
  const currentYear = new Date().getFullYear();
  const yearsList: number[] = [];
  for (let y = currentYear - 15; y <= currentYear + 15; y++) {
    yearsList.push(y);
  }

  const modalJSX = (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
          {/* Blurred Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          />

          {/* Modal Dialog */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="relative bg-white rounded-2xl border border-[#B8A790] shadow-2xl p-5 max-w-sm w-full z-10"
            style={{ boxShadow: "0 20px 50px rgba(0,0,0,0.25)" }}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between mb-4">
              <button
                type="button"
                onClick={() => setViewDate(new Date(year, month - 1, 1))}
                className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors"
              >
                <ChevronLeft size={18} />
              </button>

              {/* Fast Month & Year Selectors */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPickerView(pickerView === "months" ? "days" : "months")}
                  className="px-2.5 py-1 rounded-lg text-sm font-bold text-[#1B4332] hover:bg-emerald-50 transition-colors flex items-center gap-1 border border-emerald-200/60"
                >
                  {monthNames[month]}
                </button>
                <button
                  type="button"
                  onClick={() => setPickerView(pickerView === "years" ? "days" : "years")}
                  className="px-2.5 py-1 rounded-lg text-sm font-bold text-[#1B4332] hover:bg-emerald-50 transition-colors flex items-center gap-1 border border-emerald-200/60"
                >
                  {year}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setViewDate(new Date(year, month + 1, 1))}
                className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors"
              >
                <ChevronRight size={18} />
              </button>
            </div>

            {/* View 1: Days Calendar Grid */}
            {pickerView === "days" && (
              <>
                <div className="grid grid-cols-7 gap-1 mb-2">
                  {dayHeaders.map((d) => (
                    <div key={d} className="text-center text-[10px] font-bold text-gray-400 uppercase py-1">
                      {d}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1">
                  {cells.map((day, i) => {
                    if (day === null) return <div key={`e-${i}`} />;
                    const dayIso = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                    const isToday = dayIso === todayStr;
                    const isSelected = dayIso === value;
                    const isOutOfRange = (minDate && dayIso < minDate) || (maxDate && dayIso > maxDate);

                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => !isOutOfRange && handleSelectDay(day)}
                        disabled={Boolean(isOutOfRange)}
                        className={`w-9 h-9 rounded-full text-xs font-medium flex items-center justify-center transition-all mx-auto ${
                          isOutOfRange
                            ? "text-gray-300 opacity-40 cursor-not-allowed bg-gray-50"
                            : isSelected
                            ? "bg-[#2D6A4F] text-white font-bold shadow-md scale-105"
                            : isToday
                            ? "bg-[#2D6A4F]/15 text-[#2D6A4F] font-bold ring-1 ring-[#2D6A4F]/40"
                            : "text-gray-700 hover:bg-gray-100"
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {/* View 2: Fast Month Picker Grid */}
            {pickerView === "months" && (
              <div className="grid grid-cols-3 gap-2 py-2">
                {shortMonthNames.map((mName, mIdx) => (
                  <button
                    key={mName}
                    type="button"
                    onClick={() => {
                      setViewDate(new Date(year, mIdx, 1));
                      setPickerView("days");
                    }}
                    className={`py-3 rounded-xl text-xs font-bold transition-all ${
                      mIdx === month
                        ? "bg-[#2D6A4F] text-white shadow-sm"
                        : "bg-gray-50 text-gray-700 hover:bg-emerald-50 hover:text-[#2D6A4F]"
                    }`}
                  >
                    {mName}
                  </button>
                ))}
              </div>
            )}

            {/* View 3: Fast Year Picker Grid */}
            {pickerView === "years" && (
              <div className="grid grid-cols-3 gap-2 max-h-56 overflow-y-auto py-2 pr-1">
                {yearsList.map((yNum) => (
                  <button
                    key={yNum}
                    type="button"
                    onClick={() => {
                      setViewDate(new Date(yNum, month, 1));
                      setPickerView("days");
                    }}
                    className={`py-2.5 rounded-xl text-xs font-bold transition-all ${
                      yNum === year
                        ? "bg-[#2D6A4F] text-white shadow-sm"
                        : "bg-gray-50 text-gray-700 hover:bg-emerald-50 hover:text-[#2D6A4F]"
                    }`}
                  >
                    {yNum}
                  </button>
                ))}
              </div>
            )}

            {/* Modal Footer */}
            <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={handleClear}
                className="text-xs font-semibold text-[#2D6A4F] hover:text-[#1B4332] transition-colors"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-xs font-semibold text-gray-500 hover:text-gray-700 transition-colors"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={() => {
          if (!disabled) {
            setPickerView("days");
            setIsOpen(true);
          }
        }}
        disabled={disabled}
        className="w-full flex items-center justify-between gap-2 px-4 py-3 rounded-xl border bg-white text-left transition-all hover:border-[#2D6A4F]/40 focus:ring-2 focus:ring-[#2D6A4F]/25 focus:outline-none"
        style={{ border: "1px solid #B8A790" }}
      >
        <div className="flex items-center gap-2.5">
          <Calendar size={16} className="text-[#2D6A4F] flex-shrink-0" />
          <span className={`text-sm ${displayValue ? "text-gray-800 font-medium" : "text-gray-400"}`}>
            {displayValue || placeholder}
          </span>
        </div>
        <Calendar size={16} className="text-gray-400 flex-shrink-0" />
      </button>

      {createPortal(modalJSX, document.body)}
    </div>
  );
};

const createEmptyKRA = (): KRA => ({
  id: `kra-${Date.now()}-${Math.random()}`,
  title: "",
  description: "",
  weight: 0,
  subKras: [],
});

const sanitizeKRA = (kra: any): KRA => {
  return {
    id: kra.id || `kra-${Date.now()}-${Math.random()}`,
    title: kra.title || "",
    description: kra.description || "",
    weight: Number(kra.weight) || 0,
    displayOrder: kra.displayOrder || 1,
    subKras: Array.isArray(kra.subKras)
      ? kra.subKras.map((sub: any) => sanitizeKRA(sub))
      : [],
  };
};

/* ─────────────────────────────────────────────
   Recursive KRA Editor Component
   ───────────────────────────────────────────── */

const KRAEditorNode: React.FC<{
  kra: KRA;
  level: number;
  readOnly: boolean;
  onUpdate: (updatedKra: KRA) => void;
  onDelete: () => void;
}> = ({ kra, level, readOnly, onUpdate, onDelete }) => {
  const handleFieldChange = (field: keyof KRA, value: any) => {
    onUpdate({ ...kra, [field]: value });
  };

  const handleSubKRAUpdate = (subIdx: number, updatedSub: KRA) => {
    const updatedSubKras = [...(kra.subKras || [])];
    updatedSubKras[subIdx] = updatedSub;
    handleFieldChange("subKras", updatedSubKras);
  };

  const handleAddSubKRA = () => {
    const newSub = createEmptyKRA();
    handleFieldChange("subKras", [...(kra.subKras || []), newSub]);
  };

  const handleRemoveSubKRA = (subIdx: number) => {
    const updatedSubKras = (kra.subKras || []).filter((_, idx) => idx !== subIdx);
    handleFieldChange("subKras", updatedSubKras);
  };

  const indentationStyle = {
    marginLeft: level > 0 ? `${Math.min(level * 16, 48)}px` : "0px",
    borderLeft: level > 0 ? "2px dashed #B8A790" : "none",
    paddingLeft: level > 0 ? "12px" : "0px",
  };

  return (
    <div style={indentationStyle} className="space-y-2 mt-2">
      <div className="flex flex-col sm:flex-row gap-2.5 p-3 rounded-lg border border-gray-200 bg-gray-50/50 shadow-sm relative group">
        
        {/* Level Indicator */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-md bg-gray-200 text-gray-600">
            {level === 0 ? "KRA" : level === 1 ? "Sub-KRA" : `Sub-Sub-KRA (${level})`}
          </span>
        </div>

        {/* Title Input */}
        <div className="flex-1 min-w-[120px]">
          <label className="block text-[8px] font-bold uppercase tracking-wider text-gray-400 mb-0.5">Title</label>
          <input
            type="text"
            value={kra.title || ""}
            onChange={(e) => handleFieldChange("title", e.target.value)}
            disabled={readOnly}
            className="w-full text-xs p-1.5 rounded-md border border-[#B8A790] focus:ring-1 focus:ring-[#2D6A4F]/30 bg-white"
            placeholder="KRA Title..."
          />
        </div>

        {/* Description Input */}
        <div className="flex-[2] min-w-[160px]">
          <label className="block text-[8px] font-bold uppercase tracking-wider text-gray-400 mb-0.5">Description</label>
          <input
            type="text"
            value={kra.description || ""}
            onChange={(e) => handleFieldChange("description", e.target.value)}
            disabled={readOnly}
            className="w-full text-xs p-1.5 rounded-md border border-[#B8A790] focus:ring-1 focus:ring-[#2D6A4F]/30 bg-white"
            placeholder="Description..."
          />
        </div>

        {/* Weight Input */}
        <div className="w-20">
          <label className="block text-[8px] font-bold uppercase tracking-wider text-gray-400 mb-0.5">Weight (%)</label>
          <input
            type="text"
            value={kra.weight || ""}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, "");
              handleFieldChange("weight", parseInt(val) || 0);
            }}
            disabled={readOnly}
            className="w-full text-xs p-1.5 rounded-md border border-[#B8A790] focus:ring-1 focus:ring-[#2D6A4F]/30 bg-white"
            placeholder="0"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-end gap-1 pb-0.5">
          {!readOnly && (
            <button
              onClick={handleAddSubKRA}
              title="Add Sub-KRA"
              className="p-1 rounded-md text-[#2D6A4F] hover:bg-emerald-50 transition-colors"
            >
              <Plus size={14} />
            </button>
          )}
          {!readOnly && (
            <button
              onClick={onDelete}
              title="Remove this KRA"
              className="p-1 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Render children recursively */}
      {kra.subKras && kra.subKras.length > 0 && (
        <div className="space-y-1">
          {kra.subKras.map((subKra, idx) => (
            <KRAEditorNode
              key={subKra.id || idx}
              kra={subKra}
              level={level + 1}
              readOnly={readOnly}
              onUpdate={(updatedSub) => handleSubKRAUpdate(idx, updatedSub)}
              onDelete={() => handleRemoveSubKRA(idx)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

/* ─────────────────────────────────────────────
   CSF Table Component (Internal)
   ───────────────────────────────────────────── */

const CSFTable: React.FC<{
  successFactors: CriticalSuccessFactor[];
  readOnly?: boolean;
  onUpdate?: (csfs: CriticalSuccessFactor[]) => void;
  onValidationChange?: (isValid: boolean) => void;
  projectStartDate?: string;
  projectEndDate?: string;
}> = ({
  successFactors,
  readOnly = false,
  onUpdate,
  onValidationChange,
  projectStartDate = "",
  projectEndDate = "",
}) => {
  const [csfs, setCsfs] = useState<CriticalSuccessFactor[]>([]);
  const [weightError, setWeightError] = useState<string>("");

  useEffect(() => {
    // Only sanitize and sync successFactors on initial load when local state is empty
    if (csfs.length === 0 && successFactors.length > 0) {
      const sanitized = successFactors.map(s => {
        const kras = s.kras && s.kras.length > 0
          ? s.kras.map(k => sanitizeKRA(k))
          : [createEmptyKRA()];

        return {
          ...s,
          kras,
          startDate: s.startDate || "",
          deadline: s.deadline || "",
        };
      });
      setCsfs(sanitized);
    }
  }, [successFactors, csfs.length]);

  useEffect(() => {
    const totalWeight = csfs.reduce((sum, csf) => sum + csf.weight, 0);

    if (totalWeight > 100) {
      setWeightError(
        `Total weight (${totalWeight}%) exceeds 100%. Please reduce by ${totalWeight - 100}%.`,
      );
      if (onValidationChange) onValidationChange(false);
    } else if (totalWeight < 100 && csfs.length > 0) {
      setWeightError(
        `Total weight (${totalWeight}%) is less than 100%. Need ${100 - totalWeight}% more.`,
      );
      if (onValidationChange) onValidationChange(false);
    } else {
      setWeightError("");
      if (onValidationChange) onValidationChange(true);
    }
  }, [csfs]);

  useEffect(() => {
    if (onUpdate) {
      onUpdate(csfs);
    }
  }, [csfs, onUpdate]);

  const addCSF = () => {
    setCsfs([
      ...csfs,
      {
        id: `csf-${Date.now()}-${Math.random()}`,
        csf: "",
        kras: [createEmptyKRA()],
        weight: 0,
        startDate: "",
        deadline: "",
        budget: 0,
      },
    ]);
  };

  const updateCSF = (index: number, field: string, value: any) => {
    const updated = [...csfs];

    if (field === "startDate" && value) {
      if (projectStartDate && value < projectStartDate) {
        toast.error(`CSF start date cannot be before project start date (${projectStartDate}).`);
        return;
      }
      if (projectEndDate && value > projectEndDate) {
        toast.error(`CSF start date cannot be after project end date (${projectEndDate}).`);
        return;
      }
      if (updated[index].deadline && value > updated[index].deadline) {
        toast.error("Start date cannot be after deadline.");
        return;
      }
    }

    if (field === "deadline" && value) {
      if (projectStartDate && value < projectStartDate) {
        toast.error(`CSF deadline cannot be before project start date (${projectStartDate}).`);
        return;
      }
      if (projectEndDate && value > projectEndDate) {
        toast.error(`CSF deadline cannot be after project end date (${projectEndDate}).`);
        return;
      }
      if (updated[index].startDate && value < updated[index].startDate) {
        toast.error("Deadline cannot be before start date.");
        return;
      }
    }

    updated[index] = { ...updated[index], [field]: value };
    setCsfs(updated);
  };

  const handleKRAUpdate = (csfIndex: number, kraIndex: number, updatedKra: KRA) => {
    const updated = [...csfs];
    updated[csfIndex].kras[kraIndex] = updatedKra;
    setCsfs(updated);
  };

  const addKRA = (csfIndex: number) => {
    const updated = [...csfs];
    updated[csfIndex].kras.push(createEmptyKRA());
    setCsfs(updated);
  };

  const removeKRA = (csfIndex: number, kraIndex: number) => {
    const updated = [...csfs];
    updated[csfIndex].kras.splice(kraIndex, 1);
    setCsfs(updated);
  };

  const removeCSF = (index: number) =>
    setCsfs(csfs.filter((_, i) => i !== index));

  const totalWeight = csfs.reduce((sum, csf) => sum + csf.weight, 0);

  return (
    <div className="space-y-4">
      {csfs.map((csf, idx) => {
        return (
          <motion.div
            key={csf.id}
            layout
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.03 }}
            className="rounded-xl overflow-hidden"
            style={{
              border: "1px solid #B8A790",
              background: "#FFFFFF",
              boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
            }}
          >
            {/* CSF Header - always visible */}
            <div className="p-4">
              <div className="flex items-start gap-3">
                {/* Weight indicator */}
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
                  style={{
                    background: `linear-gradient(135deg, rgba(45, 106, 79, 0.08), rgba(45, 106, 79, 0.03))`,
                    border: `1.5px solid #B8A790`,
                  }}
                >
                  <span className="text-xs font-black text-[#2D6A4F]">
                    {csf.weight}%
                  </span>
                </div>

                {/* CSF Name input */}
                <div className="flex-1 min-w-0">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                    Critical Success Factor *
                  </label>
                  <input
                    type="text"
                    value={csf.csf}
                    onChange={(e) => updateCSF(idx, "csf", e.target.value)}
                    disabled={readOnly}
                    className="w-full text-sm font-semibold p-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/30 transition-shadow bg-white text-gray-800"
                    style={{
                      border: "1px solid #B8A790",
                      backgroundColor: readOnly ? "#F9FAFB" : "#FFFFFF",
                      color: "#111827",
                    }}
                    placeholder="Enter Critical Success Factor..."
                  />
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 mt-6">
                  {!readOnly && (
                    <button
                      onClick={() => removeCSF(idx)}
                      className="p-2 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Expanded details - always visible */}
            <div
              className="px-4 pb-4 pt-2 space-y-4"
              style={{
                borderTop: "1px solid #B8A790",
              }}
            >
              {/* Weight + Budget row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                    Weight (%) *
                  </label>
                  <input
                    type="text"
                    value={csf.weight || ""}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, "");
                      let newWeight = parseInt(val) || 0;
                      if (newWeight > 100) newWeight = 100;
                      updateCSF(idx, "weight", newWeight);
                    }}
                    disabled={readOnly}
                    className="w-full text-sm p-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/30 transition-shadow bg-white text-gray-800"
                    style={{
                      border: "1px solid #B8A790",
                      backgroundColor: readOnly ? "#F9FAFB" : "#FFFFFF",
                      color: "#111827",
                    }}
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                    Budget (INR)
                  </label>
                  <input
                    type="text"
                    value={csf.budget || ""}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, "");
                      updateCSF(idx, "budget", parseInt(val) || 0);
                    }}
                    disabled={readOnly}
                    className="w-full text-sm p-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/30 transition-shadow bg-white text-gray-800"
                    style={{
                      border: "1px solid #B8A790",
                      backgroundColor: readOnly ? "#F9FAFB" : "#FFFFFF",
                      color: "#111827",
                    }}
                    placeholder="0"
                  />
                </div>
              </div>

              {/* Timeline row using CalendarDatePicker with minDate & maxDate */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                  Timeline (Within Project Dates: {projectStartDate || "Start"} to {projectEndDate || "End"})
                </label>
                <div className="flex items-center gap-2">
                  <div className="flex-1">
                    <CalendarDatePicker
                      value={csf.startDate || ""}
                      onChange={(val) => updateCSF(idx, "startDate", val)}
                      placeholder="Start Date"
                      disabled={readOnly}
                      minDate={projectStartDate}
                      maxDate={projectEndDate}
                    />
                  </div>
                  <span className="text-gray-400 text-sm font-bold flex-shrink-0">
                    →
                  </span>
                  <div className="flex-1">
                    <CalendarDatePicker
                      value={csf.deadline || ""}
                      onChange={(val) => updateCSF(idx, "deadline", val)}
                      placeholder="Deadline Date"
                      disabled={readOnly}
                      minDate={csf.startDate || projectStartDate}
                      maxDate={projectEndDate}
                    />
                  </div>
                </div>
              </div>

              {/* KRAs */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                  Key Result Areas (KRAs)
                </label>
                <div className="space-y-3">
                  {csf.kras.map((kra, kidx) => (
                    <KRAEditorNode
                      key={kra.id || kidx}
                      kra={kra}
                      level={0}
                      readOnly={readOnly}
                      onUpdate={(updatedKra) => handleKRAUpdate(idx, kidx, updatedKra)}
                      onDelete={() => removeKRA(idx, kidx)}
                    />
                  ))}
                  {!readOnly && (
                    <button
                      onClick={() => addKRA(idx)}
                      className="text-xs flex items-center gap-1 mt-1 text-[#2D6A4F] font-bold hover:text-[#1B4332] transition-colors"
                    >
                      <Plus size={14} /> Add KRA
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        );
      })}

      {/* Min CSF warning */}
      {!readOnly && csfs.length < 2 && (
        <div
          className="p-3 rounded-xl"
          style={{
            background: "linear-gradient(135deg, #FFFBEB, #FFF8E1)",
            border: "1px solid rgba(245, 158, 11, 0.25)",
          }}
        >
          <p className="text-xs text-amber-600 font-semibold">
            ⚠️ Minimum 2 CSFs required. Add at least{" "}
            {2 - csfs.length} more.
          </p>
        </div>
      )}

      {/* Add CSF button */}
      {!readOnly && (
        <button
          onClick={addCSF}
          className="w-full p-4 rounded-xl border-2 border-dashed flex items-center justify-center gap-2 font-bold text-sm transition-all hover:shadow-sm"
          style={{
            borderColor: "#B8A790",
            color: "#2D6A4F",
            backgroundColor: "#FFFFFF",
          }}
        >
          <Plus size={16} />
          Add Critical Success Factor
        </button>
      )}

      {/* Total weight summary */}
      {csfs.length > 0 && (
        <div
          className="flex justify-end pt-3"
          style={{ borderTop: "1px solid #B8A790" }}
        >
          <div className="text-right">
            <p className="text-xs text-gray-500 font-medium">
              Total Weight:{" "}
              <span
                className={`font-black text-base ${
                  totalWeight === 100
                    ? "text-emerald-600"
                    : totalWeight > 100
                      ? "text-red-500"
                      : "text-amber-500"
                }`}
              >
                {totalWeight}%
              </span>
            </p>
            {weightError && !readOnly && (
              <p className="text-[11px] mt-1 text-amber-500 font-medium">
                {weightError}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/* ═════════════════════════════════════════════
   CharterEditMode – main edit form
   ═════════════════════════════════════════════ */

interface CharterEditModeProps {
  initialData?: CharterVersion;
  userRole: UserRole;
  isCreatingNewVersion?: boolean;
  projectId?: string;
  onSubmit: (data: Partial<CharterVersion>) => void;
  onCancel: () => void;
}

export const CharterEditMode: React.FC<CharterEditModeProps> = ({
  initialData,
  userRole,
  isCreatingNewVersion = false,
  projectId,
  onSubmit,
  onCancel,
}) => {
  const [fetchedProjectName, setFetchedProjectName] = useState("");
  const [fetchedIndustry, setFetchedIndustry] = useState("");
  const [fetchedNicCode, setFetchedNicCode] = useState("");
  const [isNicModalOpen, setIsNicModalOpen] = useState(false);
  const [isAddRoleModalOpen, setIsAddRoleModalOpen] = useState(false);
  const [isAddRiskModalOpen, setIsAddRiskModalOpen] = useState(false);
  const [editingRiskIndex, setEditingRiskIndex] = useState<number | null>(null);
  const [riskInput, setRiskInput] = useState("");
  const [nicCodesList, setNicCodesList] = useState<any[]>([]);
  const [nicSearchQuery, setNicSearchQuery] = useState("");
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [currentStep, setCurrentStep] = useState(1);

  const validateStep = (step: number): boolean => {
    const errors: Record<string, string> = {};
    
    if (step === 1) {
      if (!formData.aim.trim()) errors.aim = "Project aim is required";
      if (!formData.projectType) errors.projectType = "Project type is required";
    }
    
    if (step === 2) {
      if (formData.timeline.startDate && formData.timeline.endDate) {
        if (new Date(formData.timeline.startDate) > new Date(formData.timeline.endDate)) {
          errors.timeline = "Start date cannot be after end date";
        }
      } else {
        errors.timeline = "Please enter valid dates in dd-mm-yyyy format";
      }
    }
    
    if (step === 3) {
      if (formData.successFactors.length === 0) {
        errors.csfs = "At least one success factor is required";
      }
      const totalWeight = formData.successFactors.reduce((sum: number, csf: CriticalSuccessFactor) => sum + csf.weight, 0);
      if (totalWeight !== 100 && formData.successFactors.length > 0) {
        errors.weight = `Total weight (${totalWeight}%) must sum to exactly 100%.`;
      }
    }
    
    if (step === 4) {
      if (formData.rolesAndResponsibilities.length === 0) {
        errors.roles = "At least one role is required";
      }
      const validRisks = risks.filter((r: string) => r.trim());
      if (validRisks.length === 0) {
        errors.risks = "At least one risk or assumption is required";
      }
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const STORAGE_KEY = `charter_form_draft_${projectId || "default"}`;

  // Restore saved form state from sessionStorage on mount (if no initialData)
  const [formData, setFormData] = useState(() => {
    if (!initialData && projectId) {
      try {
        const saved = sessionStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.formData) return parsed.formData;
        }
      } catch (e) {
        console.error("Failed to load saved charter draft:", e);
      }
    }
    return {
      projectName: initialData?.projectName || "",
      projectType: initialData?.projectType || ("PRODUCT" as ProjectType),
      industry: initialData?.industry || "",
      nicCode: initialData?.nicCode || "",
      aim: initialData?.aim || initialData?.projectAim || "",
      mission: initialData?.mission || "",
      vision: initialData?.vision || "",
      problemIdentified: initialData?.problemIdentified || "",
      timeline: {
        startDate:
          initialData?.projectstart || initialData?.timeline?.startDate || "",
        endDate: initialData?.projectend || initialData?.timeline?.endDate || "",
        milestones: [],
      },
      rolesAndResponsibilities: initialData?.rolesAndResponsibilities || [],
      risksAndAssumptions:
        initialData?.risksAndAssumptions || initialData?.risksAndChallenges || "",
      successFactors: initialData?.successFactors || [],
    };
  });

  // Restore current step from sessionStorage
  useEffect(() => {
    if (!initialData && projectId) {
      try {
        const saved = sessionStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.currentStep && parsed.currentStep >= 1 && parsed.currentStep <= 4) {
            setCurrentStep(parsed.currentStep);
          }
        }
      } catch (e) {
        console.error("Failed to restore current step:", e);
      }
    }
  }, [projectId, initialData, STORAGE_KEY]);

  // Save form state & current step to sessionStorage on change
  useEffect(() => {
    if (projectId) {
      try {
        sessionStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ formData, currentStep })
        );
      } catch (e) {
        console.error("Failed to save charter draft to sessionStorage:", e);
      }
    }
  }, [formData, currentStep, projectId, STORAGE_KEY]);

  // Helper to clear session storage draft
  const clearSavedDraft = useCallback(() => {
    if (projectId) {
      try {
        sessionStorage.removeItem(STORAGE_KEY);
      } catch (e) {
        console.error("Failed to clear saved charter draft:", e);
      }
    }
  }, [projectId, STORAGE_KEY]);

  // Initialize risks with at least one empty field
  const [risks, setRisks] = useState<string[]>(() => {
    const risksStr = formData.risksAndAssumptions;
    if (risksStr && typeof risksStr === "string") {
      const filtered = risksStr.split("\n").filter((r) => r.trim());
      return filtered.length > 0 ? filtered : [""];
    }
    return [""];
  });

  const isStepComplete = useCallback(
    (stepNum: number): boolean => {
      if (stepNum === 1) {
        return Boolean(formData.aim && formData.aim.trim().length > 0 && formData.projectType);
      }
      if (stepNum === 2) {
        return Boolean(formData.timeline.startDate && formData.timeline.endDate);
      }
      if (stepNum === 3) {
        if (!formData.successFactors || formData.successFactors.length === 0) return false;
        const hasValidTitles = formData.successFactors.every(
          (s: any) => s.csf && s.csf.trim().length > 0
        );
        const totalWeight = formData.successFactors.reduce(
          (sum: number, s: any) => sum + (Number(s.weight) || 0),
          0
        );
        return hasValidTitles && totalWeight === 100;
      }
      if (stepNum === 4) {
        const hasRoles =
          Array.isArray(formData.rolesAndResponsibilities) &&
          formData.rolesAndResponsibilities.length > 0;
        const hasRisks =
          Array.isArray(risks) && risks.some((r) => r && r.trim().length > 0);
        return hasRoles && hasRisks;
      }
      return false;
    },
    [formData, risks]
  );

  const [newRole, setNewRole] = useState({
    role: "",
    responsibilities: [""],
    expectations: [""],
  });
  const [editingRoleId, setEditingRoleId] = useState<string | null>(null);

  const handleEditRole = (roleToEdit: RoleResponsibility) => {
    setEditingRoleId(roleToEdit.id);
    setNewRole({
      role: roleToEdit.role,
      responsibilities: roleToEdit.responsibilities.length > 0 ? [...roleToEdit.responsibilities] : [""],
      expectations: roleToEdit.expectations.length > 0 ? [...roleToEdit.expectations] : [""],
    });
  };

  const handleCancelRoleEdit = () => {
    setEditingRoleId(null);
    setNewRole({ role: "", responsibilities: [""], expectations: [""] });
  };

  const handleAddRole = () => {
    if (!newRole.role) return;

    if (editingRoleId) {
      // Update existing role in place
      setFormData((prev: any) => ({
        ...prev,
        rolesAndResponsibilities: prev.rolesAndResponsibilities.map((r: RoleResponsibility) =>
          r.id === editingRoleId
            ? {
                ...r,
                role: sanitizeInput(newRole.role),
                responsibilities: newRole.responsibilities.map((res: string) => sanitizeInput(res)).filter((res: string) => res.trim()),
                expectations: newRole.expectations.map((ex: string) => sanitizeInput(ex)).filter((ex: string) => ex.trim()),
              }
            : r
        ),
      }));
      setEditingRoleId(null);
    } else {
      // Add new role
      setFormData((prev: any) => ({
        ...prev,
        rolesAndResponsibilities: [
          ...prev.rolesAndResponsibilities,
          {
            id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            role: sanitizeInput(newRole.role),
            stakeholderId: "",
            stakeholderName: "",
            responsibilities: newRole.responsibilities.map((r: string) => sanitizeInput(r)).filter((r: string) => r.trim()),
            expectations: newRole.expectations.map((e: string) => sanitizeInput(e)).filter((e: string) => e.trim()),
          },
        ],
      }));
    }
    setNewRole({ role: "", responsibilities: [""], expectations: [""] });
  };

  const isLeader = userRole === "LEADER" || userRole === "CO_LEADER";

  const handleCSFUpdate = useCallback((csfs: CriticalSuccessFactor[]) => {
    setFormData((prev: any) => ({ ...prev, successFactors: csfs }));
  }, []);

  const handleCSFValidationChange = useCallback((_isValid: boolean) => {
    // Unused state, left empty to satisfy callback signature
  }, []);

  const handleTimelineStartDateChange = (value: string) => {
    if (
      value &&
      formData.timeline.endDate &&
      new Date(value) > new Date(formData.timeline.endDate)
    ) {
      toast.error("Start date cannot be after end date.");
      return;
    }
    setFormData((prev: any) => ({
      ...prev,
      timeline: { ...prev.timeline, startDate: value },
    }));
  };

  const handleTimelineEndDateChange = (value: string) => {
    if (
      value &&
      formData.timeline.startDate &&
      new Date(value) < new Date(formData.timeline.startDate)
    ) {
      toast.error("End date cannot be before start date.");
      return;
    }
    setFormData((prev: any) => ({
      ...prev,
      timeline: { ...prev.timeline, endDate: value },
    }));
  };

  // Initialize default CSFs if none exist
  useEffect(() => {
    if (formData.successFactors.length === 0 && !initialData) {
      const defaultCSFs: CriticalSuccessFactor[] = [
        {
          id: `csf-default-1-${Date.now()}`,
          csf: "",
          kras: [],
          weight: 0,
          startDate: "",
          deadline: "",
          budget: 0,
        },
        {
          id: `csf-default-2-${Date.now() + 1}`,
          csf: "",
          kras: [],
          weight: 0,
          startDate: "",
          deadline: "",
          budget: 0,
        },
      ];
      setFormData((prev: any) => ({ ...prev, successFactors: defaultCSFs }));
    }
  }, [initialData]);

  useEffect(() => {
    const fetchProjectMeta = async () => {
      if (!projectId) return;
      try {
        let projectNameValue = "";
        let industryValue = "";
        let nicCodeValue = "";

        // 1. Try getProjectmeta first
        try {
          const metaData = await getProjectmeta(projectId);
          if (metaData) {
            const nested = metaData.data || metaData;
            projectNameValue = nested.projectName || nested.projectTitle || nested.name || "";
            industryValue = nested.industry || nested.sector || "";
            nicCodeValue = nested.nicCode || nested.niccode || nested.nic_code || nested.NICCode || "";
          }
        } catch (e) {
          console.error("getProjectmeta error:", e);
        }

        // 2. Try getProjectById to fetch missing nicCode, projectName, or industry
        try {
          const projRes = await getProjectById(projectId);
          const pData = projRes.data?.data || projRes.data || {};
          if (!projectNameValue) projectNameValue = pData.projectTitle || pData.Teamname || pData.projectName || "";
          if (!nicCodeValue) nicCodeValue = pData.nicCode || pData.niccode || pData.nic_code || pData.NICCode || pData.nic || "";
          if (!industryValue) industryValue = pData.industry || pData.sector || pData.projectPhase || "";
        } catch (e) {
          console.error("getProjectById error:", e);
        }

        // 3. Fetch NIC Codes list to resolve description / code matching
        try {
          const nicRes = await getNicCodes();
          const nicList = nicRes.data?.data || nicRes.data || [];
          if (Array.isArray(nicList) && nicList.length > 0) {
            setNicCodesList(nicList);

            if (nicCodeValue) {
              const matched = nicList.find(
                (item: any) => String(item.code || item.nicCode || "").trim() === String(nicCodeValue).trim()
              );
              if (matched && matched.description) {
                if (!industryValue || industryValue === "Problem Identification & Validation") {
                  industryValue = matched.description;
                }
              }
            } else if (industryValue) {
              const matched = nicList.find(
                (item: any) =>
                  item.description &&
                  item.description.toLowerCase().trim() === industryValue.toLowerCase().trim()
              );
              if (matched && (matched.code || matched.nicCode)) {
                nicCodeValue = String(matched.code || matched.nicCode);
              }
            }
          }
        } catch (e) {
          console.error("getNicCodes error:", e);
        }

        setFetchedProjectName(projectNameValue);
        setFetchedIndustry(industryValue);
        setFetchedNicCode(nicCodeValue);

        setFormData((prev: any) => ({
          ...prev,
          projectName: prev.projectName || projectNameValue,
          industry: industryValue || prev.industry,
          nicCode: nicCodeValue || prev.nicCode,
        }));
      } catch (error) {
        console.error("Failed to fetch project metadata:", error);
      }
    };
    fetchProjectMeta();
  }, [projectId]);

  const formatDateForBackend = (dateString: string): string | null => {
    if (!dateString?.trim()) return null;
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? null : date.toISOString().split("T")[0];
  };

  const handleRemoveRisk = (index: number) =>
    setRisks(risks.filter((_: string, i: number) => i !== index));

  const handleAddResponsibility = () =>
    setNewRole((prev: any) => ({
      ...prev,
      responsibilities: [...prev.responsibilities, ""],
    }));
  const handleUpdateResponsibility = (index: number, value: string) => {
    const newResp = [...newRole.responsibilities];
    newResp[index] = sanitizeInput(value);
    setNewRole((prev: any) => ({ ...prev, responsibilities: newResp }));
  };
  const handleRemoveResponsibility = (index: number) =>
    setNewRole((prev: any) => ({
      ...prev,
      responsibilities: prev.responsibilities.filter((_: string, i: number) => i !== index),
    }));

  const handleAddExpectation = () =>
    setNewRole((prev: any) => ({
      ...prev,
      expectations: [...prev.expectations, ""],
    }));
  const handleUpdateExpectation = (index: number, value: string) => {
    const newExp = [...newRole.expectations];
    newExp[index] = sanitizeInput(value);
    setNewRole((prev: any) => ({ ...prev, expectations: newExp }));
  };
  const handleRemoveExpectation = (index: number) =>
    setNewRole((prev: any) => ({
      ...prev,
      expectations: prev.expectations.filter((_: string, i: number) => i !== index),
    }));



  const handleRemoveRole = (id: string) =>
    setFormData((prev: any) => ({
      ...prev,
      rolesAndResponsibilities: prev.rolesAndResponsibilities.filter(
        (r: RoleResponsibility) => r.id !== id,
      ),
    }));



  const transformKRAFrontendToDb = (kra: KRA, order = 1): any => {
    return {
      title: kra.title || "",
      description: kra.description || "",
      weight: Number(kra.weight) || 0,
      displayOrder: kra.displayOrder || order,
      subKras: Array.isArray(kra.subKras)
        ? kra.subKras.map((sub, idx) => transformKRAFrontendToDb(sub, idx + 1))
        : [],
    };
  };

  const transformSuccessFactorsToCSFs = (
    successFactors: CriticalSuccessFactor[],
  ): any[] => {
    return successFactors.map((csf) => ({
      id: csf.id,
      objective: csf.csf,
      targetOutcome: csf.kras.map((kra) => kra.description || kra.title || "").filter(Boolean).join(", "),
      weight: csf.weight,
      trl: csf.trl || 1,
      startDate: csf.startDate || null,
      endDate: csf.deadline || null,
      budget: csf.budget,
      kras: csf.kras.map((kra, idx) => transformKRAFrontendToDb(kra, idx + 1)),
    }));
  };

  const handleSubmit = () => {
    let allValid = true;
    for (let s = 1; s <= 4; s++) {
      if (!validateStep(s)) {
        allValid = false;
        setCurrentStep(s);
        toast.error(`Please fix validation errors in Stage ${s}`);
        break;
      }
    }

    if (!allValid) return;

    // Use edited formData values or fall back to fetched metadata
    const transformedData: Partial<CharterVersion> = {
      projectName: formData.projectName || fetchedProjectName,
      projectType: formData.projectType,
      industry: formData.industry || fetchedIndustry,
      nicCode: formData.nicCode || fetchedNicCode,
      projectAim: formData.aim,
      mission: formData.mission,
      vision: formData.vision,
      problemIdentified: formData.problemIdentified,
      projectstart: formatDateForBackend(formData.timeline.startDate),
      projectend: formatDateForBackend(formData.timeline.endDate),
      rolesAndResponsibilities: formData.rolesAndResponsibilities,
      risksAndAssumptions: risks.filter((r) => r.trim()).join("\n") || null,
      successFactors: formData.successFactors,
      csfs: transformSuccessFactorsToCSFs(formData.successFactors),
      approvalDate: new Date().toISOString(),
      stakeholders: [],
    };

    clearSavedDraft();
    onSubmit(transformedData);
  };

  const completionPct = useMemo(() => {
    const completedStepsCount = [1, 2, 3, 4].filter((s) => isStepComplete(s)).length;
    return Math.round((completedStepsCount / 4) * 100);
  }, [isStepComplete]);

  /* ── Access denied view ──────────────── */

  if (!isLeader) {
    return (
      <div className="w-full">
        <div
          className="bg-white rounded-2xl p-12 text-center"
          style={{
            border: "1px solid #B8A790",
            boxShadow: "0 4px 24px rgba(45, 106, 79, 0.05)",
          }}
        >
          <div
            className="w-20 h-20 rounded-2xl mx-auto mb-6 flex items-center justify-center"
            style={{
              background: "linear-gradient(135deg, rgba(45, 106, 79, 0.08), rgba(45, 106, 79, 0.03))",
              border: "1px solid rgba(45, 106, 79, 0.15)",
            }}
          >
            <Shield size={36} className="text-[#2D6A4F]" />
          </div>
          <h3 className="text-xl font-bold mb-3 text-gray-900">
            Access Denied
          </h3>
          <p className="text-sm mb-6 text-gray-500 font-medium">
            Only project leaders can edit charters.
          </p>
          <button
            onClick={onCancel}
            className="px-6 py-2.5 rounded-xl text-sm font-semibold bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  /* ── Reusable input styles ───────────── */

  const inputCls =
    "w-full text-xs py-2 px-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 transition-shadow bg-white text-gray-800";
  const inputStyle = {
    border: "1px solid #B8A790",
  };
  const inputStyleError = {
    border: "1px solid rgba(239, 68, 68, 0.4)",
  };
  const labelCls =
    "block text-[9px] font-bold uppercase tracking-wider text-gray-400 mb-1";

  /* ═══════════════════════════════════════
     STEP CONFIGURATION
     ═══════════════════════════════════════ */

  const steps = [
    {
      label: "Scope & Objectives",
      icon: Target,
      description: "Define the project aim, problem statement, mission and vision.",
    },
    {
      label: "Project Timeline",
      icon: Calendar,
      description: "Set the project start and end dates.",
    },
    {
      label: "Success Metrics & KPIs",
      icon: Trophy,
      description: "Define Critical Success Factors and Key Result Areas.",
    },
    {
      label: "Stakeholders & Risk Register",
      icon: Users,
      description: "Assign roles, responsibilities and document risks.",
    },
  ];

  /* ═══════════════════════════════════════
     RENDER
     ═══════════════════════════════════════ */

  return (
    <div className="w-full lg:h-[calc(100vh-112px)] flex flex-col lg:flex-row gap-0 rounded-3xl border border-[#B8A790] overflow-hidden bg-[#BFB09C] shadow-xl">

      {/* ═══════ LEFT PANEL — Vertical Stepper ═══════ */}
      <div
        className="w-full lg:w-[350px] xl:w-[380px] flex-shrink-0 border-r border-[#B8A790] h-full flex flex-col"
        style={{
          background: "linear-gradient(180deg, #BFB09C 0%, #B0A18E 100%)",
        }}
      >
        <div className="p-5 lg:p-6 flex-1 flex flex-col justify-between overflow-y-auto">
          <div>
            {/* Header */}
            <div className="mb-6">
              <h3 className="text-sm font-black uppercase tracking-wider text-[#1B4332] mb-1">
                Project Charter
              </h3>
              <p className="text-[11px] text-[#1B4332]/60 font-semibold leading-relaxed">
                Complete each section to build your charter document.
              </p>
            </div>

            {/* Progress bar */}
            <div className="mb-7">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#1B4332]/60">
                  Progress
                </span>
                <span className="text-[10px] font-black text-[#2D6A4F]">
                  {completionPct}%
                </span>
              </div>
              <div className="w-full bg-[#A39480] h-2 rounded-full overflow-hidden border border-[#B8A790]">
                <motion.div
                  className="bg-[#2D6A4F] h-full rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${completionPct}%` }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                />
              </div>
            </div>

            {/* Vertical step list */}
            <div className="space-y-6 relative">
              {/* Continuous connector line */}
              {steps.length > 1 && (
                <div
                  className="absolute left-[38px] top-[42px] bottom-[42px] w-[2px] pointer-events-none z-0"
                  style={{
                    backgroundColor: "#1B4332",
                    opacity: 0.25,
                  }}
                />
              )}

              {steps.map((step, idx) => {
                const stepNum = idx + 1;
                const isActive = currentStep === stepNum;
                const isComplete = isStepComplete(stepNum);
                const StepIcon = step.icon;

                return (
                  <div key={stepNum} className="relative z-10">
                    <motion.button
                      type="button"
                      onClick={() => {
                        // Allow clicking completed steps or current step
                        let canNavigate = true;
                        for (let s = 1; s < stepNum; s++) {
                          if (!validateStep(s)) {
                            canNavigate = false;
                            break;
                          }
                        }
                        if (canNavigate) setCurrentStep(stepNum);
                      }}
                      whileHover={{ x: 2 }}
                      whileTap={{ scale: 0.98 }}
                      className={`w-full flex items-start gap-4 py-5 px-4 rounded-xl text-left transition-all duration-200 shadow-sm relative z-10 ${
                        isActive
                          ? "bg-[#E2ECE9] border border-[#2D6A4F]/40"
                          : "bg-white border border-[#B8A790]/35 hover:bg-gray-50"
                      }`}
                    >
                      {/* Step circle */}
                      <div
                        className={`w-[44px] h-[44px] rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-300 shadow-sm ${
                          isActive
                            ? "bg-[#1B4332] text-white ring-2 ring-[#2D6A4F]/30"
                            : isComplete
                            ? "bg-[#2D6A4F] text-white"
                            : "bg-[#DFD4C4] text-[#1B4332]/40 border border-[#B8A790]"
                        }`}
                      >
                        {isComplete ? (
                          <svg width="18" height="18" viewBox="0 0 16 16" fill="none">
                            <path d="M3.5 8.5L6.5 11.5L12.5 4.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        ) : (
                          <StepIcon size={18} className={isActive ? "animate-pulse" : ""} />
                        )}
                      </div>

                      {/* Step text */}
                      <div className="flex-1 min-w-0 pt-0.5">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[10px] font-black uppercase tracking-wider ${
                              isActive
                                ? "text-[#1B4332]"
                                : isComplete
                                ? "text-[#2D6A4F]"
                                : "text-[#1B4332]/45"
                            }`}
                          >
                            Step {stepNum}
                          </span>
                          {isComplete && (
                            <span className="text-[8px] font-bold uppercase tracking-wider text-[#2D6A4F] bg-[#2D6A4F]/10 px-1.5 py-0.5 rounded-full">
                              Done
                            </span>
                          )}
                        </div>
                        <p
                          className={`text-sm font-black mt-0.5 leading-snug ${
                            isActive ? "text-[#1B4332]" : isComplete ? "text-[#2D6A4F]/80" : "text-[#1B4332]/40"
                          }`}
                        >
                          {step.label}
                        </p>
                      </div>
                    </motion.button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ═══════ RIGHT PANEL — Form Content ═══════ */}
      <div className="flex-1 min-w-0 flex flex-col" style={{ background: "#F5F0E9" }}>
        {/* Step Header Bar */}
        <div
          className="px-6 py-4 border-b border-[#B8A790]/35 flex items-center justify-between"
          style={{ background: "linear-gradient(135deg, rgba(45,106,79,0.06), rgba(45,106,79,0.02))" }}
        >
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#2D6A4F]">
              Step {currentStep} of 4
            </p>
            <h2 className="text-base font-black text-[#1B4332] mt-0.5">
              {steps[currentStep - 1].label}
            </h2>
          </div>
        </div>

        {/* Scrollable form area */}
        <div className="flex-1 overflow-y-auto px-6 lg:px-8 py-4">
          <AnimatePresence mode="wait">
            {currentStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="space-y-5 max-w-4xl"
              >
                {/* Project Name (Editable Input) */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-2 md:items-center">
                  <label className={labelCls}>PROJECT NAME</label>
                  <div className="md:col-span-3">
                    <input
                      type="text"
                      value={formData.projectName}
                      onChange={(e) => {
                        const val = sanitizeInput(e.target.value);
                        setFormData((prev: any) => ({ ...prev, projectName: val }));
                      }}
                      className={inputCls}
                      style={inputStyle}
                      placeholder="Enter project name..."
                    />
                  </div>
                </div>

                {/* Project Details (Project Type & NIC Code with Info Icon & Need help link) */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-2 md:items-start">
                  <label className={`${labelCls} pt-3`}>PROJECT DETAILS</label>
                  <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <span className="text-[9px] font-bold text-gray-400 block mb-1 uppercase">Project Type</span>
                      <select
                        value={formData.projectType}
                        onChange={(e) =>
                          setFormData((prev: any) => ({
                            ...prev,
                            projectType: e.target.value as ProjectType,
                          }))
                        }
                        className={inputCls}
                        style={inputStyle}
                      >
                        <option value="PRODUCT">Product Development</option>
                        <option value="SERVICE">Service Delivery</option>
                        <option value="RESEARCH_INNOVATION">
                          Research & Innovation
                        </option>
                      </select>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[9px] font-bold text-gray-400 uppercase">NIC CODE</span>
                        <button
                          type="button"
                          onClick={() => {
                            const helpUrl: string = ""; // Set custom URL here when ready, e.g. "https://example.com/help"
                            if (helpUrl && helpUrl.trim() !== "") {
                              window.open(helpUrl, "_blank");
                            } else {
                              toast("Please search or select a NIC code from the dropdown list below.", { icon: "ℹ️" });
                            }
                          }}
                          className="text-[10px] font-bold text-[#2D6A4F] hover:text-[#1B4332] underline hover:no-underline transition-all"
                        >
                          Need help?
                        </button>
                      </div>
                      <div className="relative">
                        <input
                          type="text"
                          value={formData.nicCode}
                          onChange={(e) => {
                            const val = sanitizeInput(e.target.value);
                            setFormData((prev: any) => ({ ...prev, nicCode: val }));
                          }}
                          className={`${inputCls} pr-10`}
                          style={inputStyle}
                          placeholder="Enter NIC code..."
                        />
                        <button
                          type="button"
                          onClick={() => setIsNicModalOpen(true)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#2D6A4F] hover:text-[#1B4332] hover:bg-emerald-50 rounded-lg transition-all"
                          title="View NIC Code & Industry Details"
                        >
                          <Info size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Project Aim */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-2 md:items-start">
                  <label className={`${labelCls} pt-3`}>PROJECT AIM *</label>
                  <div className="md:col-span-3">
                    <textarea
                      value={formData.aim}
                      onChange={(e) => {
                        const val = sanitizeInput(e.target.value);
                        setFormData((prev: any) => ({ ...prev, aim: val }));
                      }}
                      className={`${inputCls} h-[88px] min-h-[88px] resize-none`}
                      style={formErrors.aim ? inputStyleError : inputStyle}
                      placeholder="Describe the project's main purpose and objectives..."
                    />
                    {formErrors.aim && (
                      <p className="text-[11px] text-red-500 mt-1 font-medium">
                        {formErrors.aim}
                      </p>
                    )}
                  </div>
                </div>

                {/* Mission & Vision */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-2 md:items-start">
                  <label className={`${labelCls} pt-3`}>MISSION & VISION</label>
                  <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <textarea
                      value={formData.mission}
                      onChange={(e) => {
                        const val = sanitizeInput(e.target.value);
                        setFormData((prev: any) => ({ ...prev, mission: val }));
                      }}
                      className={`${inputCls} h-[76px] min-h-[76px] resize-none`}
                      style={inputStyle}
                      placeholder="Mission Statement"
                    />
                    <textarea
                      value={formData.vision}
                      onChange={(e) => {
                        const val = sanitizeInput(e.target.value);
                        setFormData((prev: any) => ({ ...prev, vision: val }));
                      }}
                      className={`${inputCls} h-[76px] min-h-[76px] resize-none`}
                      style={inputStyle}
                      placeholder="Vision Statement"
                    />
                  </div>
                </div>

                {/* Problem Identified */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-2 md:items-start">
                  <label className={`${labelCls} pt-3`}>
                    PROBLEM STATEMENT
                  </label>
                  <div className="md:col-span-3">
                    <textarea
                      value={formData.problemIdentified}
                      onChange={(e) => {
                        const val = sanitizeInput(e.target.value);
                        setFormData((prev: any) => ({ ...prev, problemIdentified: val }));
                      }}
                      className={`${inputCls} h-[76px] min-h-[76px] resize-none`}
                      style={inputStyle}
                      placeholder="What problem does this project solve?"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {currentStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="space-y-6 max-w-4xl"
              >
                {/* Image 3 Layout: Two side-by-side cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                  {/* Left Card - Start Date */}
                  <div className="bg-white rounded-2xl p-6 border border-[#B8A790]/35 shadow-sm flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-start gap-3 mb-4">
                        <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-[#2D6A4F] flex-shrink-0">
                          <Calendar size={20} />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-gray-900 leading-snug">
                            When will your project officially begin?
                          </h4>
                          <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                            Specify the target launch date for when the core team and operations officially start.
                          </p>
                        </div>
                      </div>

                      <div className="space-y-1.5 mt-4">
                        <label className={labelCls}>START DATE *</label>
                        <CalendarDatePicker
                          value={formData.timeline.startDate}
                          onChange={handleTimelineStartDateChange}
                          placeholder="Select start date"
                        />
                      </div>
                    </div>

                    {/* Info Tooltip box */}
                    <div className="bg-emerald-50/70 border border-emerald-200/60 rounded-xl p-3.5 flex items-start gap-2.5">
                      <Info size={16} className="text-[#2D6A4F] flex-shrink-0 mt-0.5" />
                      <p className="text-xs text-emerald-900 font-medium leading-relaxed">
                        This is when your core team and operations will officially kick off.
                      </p>
                    </div>
                  </div>

                  {/* Right Card - End Date */}
                  <div className="bg-white rounded-2xl p-6 border border-[#B8A790]/35 shadow-sm flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-start gap-3 mb-4">
                        <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-[#2D6A4F] flex-shrink-0">
                          <Trophy size={20} />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-gray-900 leading-snug">
                            When do you plan to conclude all deliverables?
                          </h4>
                          <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                            Specify the target completion deadline for closing deliverables and milestones.
                          </p>
                        </div>
                      </div>

                      <div className="space-y-1.5 mt-4">
                        <label className={labelCls}>END DATE *</label>
                        <CalendarDatePicker
                          value={formData.timeline.endDate}
                          onChange={handleTimelineEndDateChange}
                          placeholder="Select end date"
                        />
                      </div>
                    </div>

                    {/* Info Tooltip box */}
                    <div className="bg-emerald-50/70 border border-emerald-200/60 rounded-xl p-3.5 flex items-start gap-2.5">
                      <Info size={16} className="text-[#2D6A4F] flex-shrink-0 mt-0.5" />
                      <p className="text-xs text-emerald-900 font-medium leading-relaxed">
                        This is the target date to complete all deliverables and close the project.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Auto-Calculated Project Duration Banner (Image 3 bottom component) */}
                <div className="bg-emerald-50/50 border border-emerald-200/80 rounded-2xl p-5 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#2D6A4F] flex items-center justify-center text-white flex-shrink-0 shadow-sm">
                    <Clock size={20} />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                      PROJECT DURATION
                    </span>
                    <p className="text-base font-black text-[#1B4332] mt-0.5">
                      {(() => {
                        const start = formData.timeline.startDate ? new Date(formData.timeline.startDate) : null;
                        const end = formData.timeline.endDate ? new Date(formData.timeline.endDate) : null;
                        if (start && end && !isNaN(start.getTime()) && !isNaN(end.getTime()) && end >= start) {
                          const diffTime = Math.abs(end.getTime() - start.getTime());
                          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                          const months = Math.floor(diffDays / 30);
                          const remDays = diffDays % 30;
                          let text = "";
                          if (months > 0) text += `${months} month${months > 1 ? "s" : ""}`;
                          if (remDays > 0) text += `${months > 0 ? ", " : ""}${remDays} day${remDays > 1 ? "s" : ""}`;
                          if (!text) text = "1 day";
                          return `${text} (${diffDays} days total)`;
                        }
                        return "--";
                      })()}
                    </p>
                  </div>
                </div>

                {formErrors.timeline && (
                  <p className="text-xs text-red-500 font-medium bg-red-50 border border-red-200 rounded-xl p-3">
                    {formErrors.timeline}
                  </p>
                )}
              </motion.div>
            )}

            {/* STEP 3: Success Metrics & KPIs (CSFs & KRAs) */}
            {currentStep === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="space-y-5 max-w-4xl"
              >
                {formErrors.csfs && (
                  <div
                    className="p-3 mb-4 rounded-xl"
                    style={{
                      background: "linear-gradient(135deg, #FFFBEB, #FFF8E1)",
                      border: "1px solid rgba(245, 158, 11, 0.25)",
                    }}
                  >
                    <p className="text-xs text-amber-600 font-semibold">
                      {formErrors.csfs}
                    </p>
                  </div>
                )}
                {formErrors.weight && (
                  <div
                    className="p-3 mb-4 rounded-xl"
                    style={{
                      background: "linear-gradient(135deg, #FEF2F2, #FFF1F2)",
                      border: "1px solid rgba(239, 68, 68, 0.2)",
                    }}
                  >
                    <p className="text-xs text-red-500 font-semibold">
                      {formErrors.weight}
                    </p>
                  </div>
                )}
                <CSFTable
                  successFactors={formData.successFactors}
                  readOnly={false}
                  onUpdate={handleCSFUpdate}
                  onValidationChange={handleCSFValidationChange}
                />
              </motion.div>
            )}

            {/* STEP 4: Stakeholders & Risk Register (Roles & Risks) */}
            {currentStep === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="space-y-6 max-w-4xl"
              >
                {/* 1. Roles & Responsibilities Section */}
                <div>
                  <div className="flex items-center justify-between mb-4 border-b border-[#B8A790]/30 pb-2">
                    <h3 className="text-xs font-black uppercase tracking-wider text-[#1B4332] flex items-center gap-2">
                      <Users size={16} className="text-[#2D6A4F]" />
                      Roles & Responsibilities
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingRoleId(null);
                        setNewRole({ role: "", responsibilities: [""], expectations: [""] });
                        setIsAddRoleModalOpen(true);
                      }}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 transition-all shadow-sm hover:shadow-md"
                      style={{ background: "linear-gradient(135deg, #2D6A4F, #1B4332)" }}
                    >
                      <Plus size={14} /> Add Role
                    </button>
                  </div>

                  {formErrors.roles && (
                    <p className="text-[11px] text-red-500 mb-4 font-medium">
                      {formErrors.roles}
                    </p>
                  )}

                  {/* Configured Roles Grid or Empty State */}
                  {formData.rolesAndResponsibilities.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                      {formData.rolesAndResponsibilities.map((role: RoleResponsibility) => (
                        <div
                          key={role.id}
                          className="p-4 rounded-2xl border border-[#B8A790]/40 bg-white shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-3 min-h-[160px]"
                        >
                          <div className="space-y-2">
                            <h4 className="text-xs font-bold text-gray-900 flex items-center justify-between border-b border-gray-100 pb-2">
                              <span className="truncate">{role.role}</span>
                            </h4>
                            {role.responsibilities.length > 0 && (
                              <div>
                                <span className="text-[8px] font-bold text-gray-400 uppercase tracking-wider block mb-0.5">
                                  Responsibilities
                                </span>
                                <ul className="list-disc list-inside space-y-0.5">
                                  {role.responsibilities.map((resp: string, i: number) => (
                                    <li key={i} className="text-[11px] text-gray-600 font-medium truncate">
                                      {resp}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            {role.expectations.length > 0 && (
                              <div>
                                <span className="text-[8px] font-bold text-gray-400 uppercase tracking-wider block mb-0.5">
                                  Expectations
                                </span>
                                <ul className="list-disc list-inside space-y-0.5">
                                  {role.expectations.map((exp: string, i: number) => (
                                    <li key={i} className="text-[11px] text-gray-600 font-medium truncate">
                                      {exp}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                          <div className="flex items-center justify-end gap-1 pt-2 border-t border-gray-100">
                            <button
                              type="button"
                              onClick={() => {
                                handleEditRole(role);
                                setIsAddRoleModalOpen(true);
                              }}
                              className="p-1.5 rounded-lg text-gray-500 hover:text-[#2D6A4F] hover:bg-emerald-50 transition-colors"
                              title="Edit Role"
                            >
                              <Edit2 size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveRole(role.id)}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                              title="Delete Role"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-8 rounded-2xl border-2 border-dashed border-[#B8A790]/50 bg-white/50 text-center space-y-3 flex flex-col items-center justify-center my-2">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-[#2D6A4F] flex items-center justify-center">
                        <Users size={22} />
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-gray-800 uppercase tracking-wider">No Roles Configured Yet</h4>
                        <p className="text-[11px] text-gray-500 max-w-sm mt-0.5 font-medium">
                          Define team roles, responsibilities, and performance expectations for this project.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingRoleId(null);
                          setNewRole({ role: "", responsibilities: [""], expectations: [""] });
                          setIsAddRoleModalOpen(true);
                        }}
                        className="px-4 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 shadow-sm hover:shadow"
                        style={{ background: "linear-gradient(135deg, #2D6A4F, #1B4332)" }}
                      >
                        <Plus size={14} /> Add First Role
                      </button>
                    </div>
                  )}
                </div>

                <hr className="border-[#B8A790]/35 my-6" />

                {/* 2. Risk Register & Assumptions Section */}
                <div>
                  <div className="flex items-center justify-between mb-4 border-b border-[#B8A790]/30 pb-2">
                    <h3 className="text-xs font-black uppercase tracking-wider text-[#1B4332] flex items-center gap-2">
                      <Shield size={16} className="text-[#2D6A4F]" />
                      Risk Register & Assumptions
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingRiskIndex(null);
                        setRiskInput("");
                        setIsAddRiskModalOpen(true);
                      }}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 transition-all shadow-sm hover:shadow-md"
                      style={{ background: "linear-gradient(135deg, #2D6A4F, #1B4332)" }}
                    >
                      <Plus size={14} /> Add Risk
                    </button>
                  </div>

                  {formErrors.risks && (
                    <p className="text-[11px] text-red-500 mb-4 font-medium">
                      {formErrors.risks}
                    </p>
                  )}

                  {/* Configured Risks Grid or Empty State */}
                  {risks.filter((r) => r && r.trim().length > 0).length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                      {risks.map((riskText: string, idx: number) => {
                        if (!riskText || !riskText.trim()) return null;
                        return (
                          <div
                            key={idx}
                            className="p-4 rounded-2xl border border-[#B8A790]/40 bg-white shadow-sm hover:shadow-md transition-all flex items-start justify-between gap-3 min-h-[90px]"
                          >
                            <div className="flex items-start gap-2.5 flex-1 min-w-0">
                              <span className="text-[10px] font-black text-[#2D6A4F] bg-emerald-50 border border-emerald-200/60 px-2 py-0.5 rounded-lg flex-shrink-0 mt-0.5">
                                #{idx + 1}
                              </span>
                              <p className="text-xs font-semibold text-gray-800 leading-relaxed break-words">
                                {riskText}
                              </p>
                            </div>
                            <div className="flex items-center gap-1 flex-shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingRiskIndex(idx);
                                  setRiskInput(riskText);
                                  setIsAddRiskModalOpen(true);
                                }}
                                className="p-1.5 rounded-lg text-gray-500 hover:text-[#2D6A4F] hover:bg-emerald-50 transition-colors"
                                title="Edit Risk"
                              >
                                <Edit2 size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveRisk(idx)}
                                className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                                title="Delete Risk"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="p-8 rounded-2xl border-2 border-dashed border-[#B8A790]/50 bg-white/50 text-center space-y-3 flex flex-col items-center justify-center my-2">
                      <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                        <Shield size={22} />
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-gray-800 uppercase tracking-wider">No Risks Logged Yet</h4>
                        <p className="text-[11px] text-gray-500 max-w-sm mt-0.5 font-medium">
                          Document potential project risks, constraints, dependencies, and assumptions.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingRiskIndex(null);
                          setRiskInput("");
                          setIsAddRiskModalOpen(true);
                        }}
                        className="px-4 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 shadow-sm hover:shadow"
                        style={{ background: "linear-gradient(135deg, #2D6A4F, #1B4332)" }}
                      >
                        <Plus size={14} /> Add First Risk
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer actions bar */}
        <div className="px-6 py-3 bg-[#EAE3DB] border-t border-[#B8A790]/40 flex items-center justify-between">
          <div>
            {currentStep > 1 && (
              <button
                type="button"
                onClick={() => setCurrentStep((prev) => prev - 1)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 bg-white text-[#1B4332] border border-[#B8A790] hover:bg-[#EAE3DB] transition-all shadow-sm"
              >
                <ArrowLeft size={14} /> Back
              </button>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                clearSavedDraft();
                onCancel();
              }}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-gray-500 bg-white/60 hover:bg-white hover:text-gray-700 transition-all border border-[#B8A790]/50"
            >
              Cancel & Discard
            </button>
            {currentStep < 4 ? (
              <button
                type="button"
                onClick={() => {
                  if (validateStep(currentStep)) {
                    setCurrentStep((prev) => prev + 1);
                  }
                }}
                className="px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 text-white transition-all hover:shadow-md"
                style={{
                  background: "linear-gradient(135deg, #2D6A4F, #1B4332)",
                }}
              >
                Next <ArrowRight size={14} />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                className="px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 text-white transition-all hover:shadow-md"
                style={{
                  background: "linear-gradient(135deg, #2D6A4F, #1B4332)",
                }}
              >
                <Save size={14} />
                {isCreatingNewVersion ? "Create Version" : "Save Charter"}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 1. NIC CODE INFO MODAL */}
      {createPortal(
        <AnimatePresence>
          {isNicModalOpen && (
            <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsNicModalOpen(false)}
                className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                className="relative bg-white rounded-2xl border border-[#B8A790] shadow-2xl p-6 max-w-lg w-full z-10 space-y-4 max-h-[85vh] flex flex-col"
                style={{ boxShadow: "0 20px 50px rgba(0,0,0,0.25)" }}
              >
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-emerald-100 text-[#2D6A4F] flex items-center justify-center">
                      <Info size={18} />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-[#1B4332]">NIC Code & Industry Info</h3>
                      <p className="text-[11px] text-gray-500 font-medium">National Industrial Classification Details</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsNicModalOpen(false)}
                    className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                  >
                    <X size={18} />
                  </button>
                </div>
                <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">
                      Selected NIC Code
                    </span>
                    <span className="text-xs font-black bg-[#2D6A4F] text-white px-2.5 py-0.5 rounded-full font-mono">
                      {formData.nicCode || fetchedNicCode || "Not Set"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-0.5">
                      Industry Name / Description
                    </span>
                    <p className="text-xs text-gray-900 font-semibold leading-relaxed">
                      {formData.industry || fetchedIndustry || "No description available for this NIC code."}
                    </p>
                  </div>
                </div>
                <div className="flex-1 min-h-0 flex flex-col space-y-2 pt-2 border-t border-gray-100">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    Select or Search NIC Code ({nicCodesList.length} items)
                  </label>
                  <input
                    type="text"
                    value={nicSearchQuery}
                    onChange={(e) => setNicSearchQuery(e.target.value)}
                    className="w-full text-xs py-2 px-3 rounded-xl border border-[#B8A790] focus:ring-2 focus:ring-[#2D6A4F]/25 focus:outline-none bg-gray-50/50"
                    placeholder="Type NIC code (e.g. 62011) or industry keyword..."
                  />
                  <div className="flex-1 overflow-y-auto max-h-48 space-y-1.5 pr-1 mt-1">
                    {nicCodesList.length === 0 ? (
                      <p className="text-xs text-gray-400 italic py-2 text-center">Loading NIC codes database...</p>
                    ) : (
                      nicCodesList
                        .filter((item: any) => {
                          if (!nicSearchQuery.trim()) return true;
                          const q = nicSearchQuery.toLowerCase();
                          const codeMatch = String(item.code || item.nicCode || "").toLowerCase().includes(q);
                          const descMatch = String(item.description || "").toLowerCase().includes(q);
                          return codeMatch || descMatch;
                        })
                        .map((item: any, idx: number) => {
                          const codeStr = String(item.code || item.nicCode || "");
                          const isSelected = codeStr === formData.nicCode;
                          return (
                            <div
                              key={idx}
                              onClick={() => {
                                setFormData((prev: any) => ({
                                  ...prev,
                                  nicCode: codeStr,
                                  industry: item.description || prev.industry,
                                }));
                                setIsNicModalOpen(false);
                              }}
                              className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between text-xs ${
                                isSelected
                                  ? "bg-[#2D6A4F] text-white font-bold shadow-sm"
                                  : "bg-gray-50/70 border-gray-200 text-gray-700 hover:bg-emerald-50 hover:border-emerald-200"
                              }`}
                            >
                              <span className="font-mono font-bold mr-3 text-xs">{codeStr}</span>
                              <span className="flex-1 truncate text-[11px] font-medium">{item.description}</span>
                            </div>
                          );
                        })
                    )}
                  </div>
                </div>
                <div className="pt-3 border-t border-gray-100 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setIsNicModalOpen(false)}
                    className="px-5 py-2 rounded-xl text-xs font-bold bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                  >
                    Close
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      )}

      {/* 2. ADD / EDIT ROLE MODAL */}
      {createPortal(
        <AnimatePresence>
          {isAddRoleModalOpen && (
            <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsAddRoleModalOpen(false)}
                className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                className="relative bg-white rounded-2xl border border-[#B8A790] shadow-2xl p-6 max-w-lg w-full z-10 space-y-4 max-h-[85vh] flex flex-col overflow-y-auto"
                style={{ boxShadow: "0 20px 50px rgba(0,0,0,0.25)" }}
              >
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-emerald-100 text-[#2D6A4F] flex items-center justify-center">
                      <Users size={18} />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-[#1B4332]">
                        {editingRoleId ? "Edit Role" : "Add New Role"}
                      </h3>
                      <p className="text-[11px] text-gray-500 font-medium">Define team role, responsibilities & expectations</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAddRoleModalOpen(false)}
                    className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div>
                  <label className={labelCls}>Role Name *</label>
                  <input
                    type="text"
                    value={newRole.role}
                    onChange={(e) =>
                      setNewRole((prev: any) => ({ ...prev, role: e.target.value }))
                    }
                    className={inputCls}
                    style={inputStyle}
                    placeholder="e.g. Lead Developer, Product Designer"
                  />
                </div>

                <div>
                  <label className={labelCls}>Responsibilities</label>
                  {newRole.responsibilities.map((resp: string, idx: number) => (
                    <div key={idx} className="flex items-center gap-2 mb-1.5">
                      <input
                        type="text"
                        value={resp}
                        onChange={(e) => handleUpdateResponsibility(idx, e.target.value)}
                        className={`flex-1 ${inputCls}`}
                        style={inputStyle}
                        placeholder={`Responsibility ${idx + 1}`}
                      />
                      {newRole.responsibilities.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveResponsibility(idx)}
                          className="p-1 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={handleAddResponsibility}
                    className="text-[10px] flex items-center gap-1 mt-1 text-[#2D6A4F] font-bold hover:text-[#1B4332] transition-colors"
                  >
                    <Plus size={11} /> Add Responsibility
                  </button>
                </div>

                <div>
                  <label className={labelCls}>Expectations</label>
                  {newRole.expectations.map((exp: string, idx: number) => (
                    <div key={idx} className="flex items-center gap-2 mb-1.5">
                      <input
                        type="text"
                        value={exp}
                        onChange={(e) => handleUpdateExpectation(idx, e.target.value)}
                        className={`flex-1 ${inputCls}`}
                        style={inputStyle}
                        placeholder={`Expectation ${idx + 1}`}
                      />
                      {newRole.expectations.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveExpectation(idx)}
                          className="p-1 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={handleAddExpectation}
                    className="text-[10px] flex items-center gap-1 mt-1 text-[#2D6A4F] font-bold hover:text-[#1B4332] transition-colors"
                  >
                    <Plus size={11} /> Add Expectation
                  </button>
                </div>

                <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      handleCancelRoleEdit();
                      setIsAddRoleModalOpen(false);
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleAddRole();
                      setIsAddRoleModalOpen(false);
                    }}
                    disabled={!newRole.role.trim()}
                    className="px-5 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 transition-all shadow-sm hover:shadow disabled:opacity-40"
                    style={{ background: "linear-gradient(135deg, #2D6A4F, #1B4332)" }}
                  >
                    {editingRoleId ? <Save size={14} /> : <Plus size={14} />}
                    {editingRoleId ? "Update Role" : "Add Role"}
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      )}

      {/* 3. ADD / EDIT RISK MODAL */}
      {createPortal(
        <AnimatePresence>
          {isAddRiskModalOpen && (
            <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsAddRiskModalOpen(false)}
                className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                className="relative bg-white rounded-2xl border border-[#B8A790] shadow-2xl p-6 max-w-md w-full z-10 space-y-4"
                style={{ boxShadow: "0 20px 50px rgba(0,0,0,0.25)" }}
              >
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                      <Shield size={18} />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-[#1B4332]">
                        {editingRiskIndex !== null ? "Edit Risk or Assumption" : "Add Risk or Assumption"}
                      </h3>
                      <p className="text-[11px] text-gray-500 font-medium">Log potential risk, constraint, or dependency</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAddRiskModalOpen(false)}
                    className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div>
                  <label className={labelCls}>Risk / Assumption Description *</label>
                  <textarea
                    rows={3}
                    value={riskInput}
                    onChange={(e) => setRiskInput(e.target.value)}
                    className={inputCls}
                    style={inputStyle}
                    placeholder="Describe a project risk, assumption, dependency, or technical constraint..."
                  />
                </div>

                <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAddRiskModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!riskInput.trim()) return;
                      const clean = sanitizeInput(riskInput);
                      if (editingRiskIndex !== null) {
                        const updated = [...risks];
                        updated[editingRiskIndex] = clean;
                        setRisks(updated);
                      } else {
                        const filtered = risks.filter((r) => r.trim().length > 0);
                        setRisks([...filtered, clean]);
                      }
                      setRiskInput("");
                      setEditingRiskIndex(null);
                      setIsAddRiskModalOpen(false);
                    }}
                    disabled={!riskInput.trim()}
                    className="px-5 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 transition-all shadow-sm hover:shadow disabled:opacity-40"
                    style={{ background: "linear-gradient(135deg, #2D6A4F, #1B4332)" }}
                  >
                    <Save size={14} />
                    {editingRiskIndex !== null ? "Update Risk" : "Add Risk"}
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
};