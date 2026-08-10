import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, ChevronLeft, ChevronRight, X, RotateCcw } from "lucide-react";

/* ─────────────────────────────────────────────
   Date Helpers
   ───────────────────────────────────────────── */

export const convertToDisplayDate = (dateStr: string): string => {
  if (!dateStr) return "";
  const parts = dateStr.split("T")[0].split("-");
  if (parts.length === 3) {
    if (parts[0].length === 4) {
      return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
    return dateStr;
  }
  return dateStr;
};

export const convertToIsoDate = (displayStr: string): string => {
  if (!displayStr) return "";
  const parts = displayStr.split("-");
  if (parts.length === 3 && parts[0].length === 2 && parts[2].length === 4) {
    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  }
  return displayStr;
};

const parseDateObject = (dateStr: string): Date | null => {
  if (!dateStr) return null;
  const iso = convertToIsoDate(dateStr);
  const d = new Date(iso);
  return isNaN(d.getTime()) ? null : d;
};

const formatDateIso = (year: number, month: number, day: number): string => {
  const y = String(year);
  const m = String(month + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

interface CalendarDatePickerProps {
  value: string; // ISO format YYYY-MM-DD or DD-MM-YYYY
  onChange: (isoVal: string) => void;
  placeholder?: string;
  disabled?: boolean;
  minDate?: string; // ISO date string or DD-MM-YYYY
  maxDate?: string; // ISO date string or DD-MM-YYYY
  className?: string;
  style?: React.CSSProperties;
}

export const CalendarDatePicker: React.FC<CalendarDatePickerProps> = ({
  value,
  onChange,
  placeholder = "Select Date",
  disabled = false,
  minDate = "",
  maxDate = "",
  className = "",
  style = {},
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const displayValue = convertToDisplayDate(value || "");

  const currentDateObj = parseDateObject(value || "") || new Date();
  const [viewYear, setViewYear] = useState<number>(currentDateObj.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(currentDateObj.getMonth());

  useEffect(() => {
    const parsed = parseDateObject(value || "");
    if (parsed) {
      setViewYear(parsed.getFullYear());
      setViewMonth(parsed.getMonth());
    }
  }, [value]);

  const minDateObj = parseDateObject(minDate || "");
  const maxDateObj = parseDateObject(maxDate || "");

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();

  const isDateDisabled = (day: number): boolean => {
    const target = new Date(viewYear, viewMonth, day);
    target.setHours(0, 0, 0, 0);

    if (minDateObj) {
      const minCopy = new Date(minDateObj);
      minCopy.setHours(0, 0, 0, 0);
      if (target < minCopy) return true;
    }
    if (maxDateObj) {
      const maxCopy = new Date(maxDateObj);
      maxCopy.setHours(0, 0, 0, 0);
      if (target > maxCopy) return true;
    }
    return false;
  };

  const handleSelectDay = (day: number) => {
    if (isDateDisabled(day)) return;
    const isoStr = formatDateIso(viewYear, viewMonth, day);
    onChange(isoStr);
    setIsOpen(false);
  };

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((prev) => prev - 1);
    } else {
      setViewMonth((prev) => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((prev) => prev + 1);
    } else {
      setViewMonth((prev) => prev + 1);
    }
  };

  const handleSelectToday = () => {
    const today = new Date();
    const isoStr = formatDateIso(today.getFullYear(), today.getMonth(), today.getDate());
    onChange(isoStr);
    setIsOpen(false);
  };

  const handleClear = () => {
    onChange("");
    setIsOpen(false);
  };

  // Generate years list (1950 - 2050)
  const yearsList: number[] = [];
  for (let y = 1950; y <= 2050; y++) {
    yearsList.push(y);
  }

  const selectedDateObj = parseDateObject(value || "");

  return (
    <div className="relative w-full">
      {/* Trigger Input Box */}
      <div
        onClick={() => {
          if (!disabled) setIsOpen(true);
        }}
        className={`w-full text-xs py-2.5 px-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
          disabled
            ? "bg-gray-100/70 text-gray-400 border-gray-200 cursor-not-allowed"
            : "bg-white text-gray-800 border-[#B8A790] hover:border-[#2D6A4F] focus:ring-2 focus:ring-[#2D6A4F]/20"
        } ${className}`}
        style={style}
      >
        <span className={displayValue ? "font-semibold text-gray-900" : "text-gray-400 font-medium"}>
          {displayValue || placeholder}
        </span>
        <Calendar size={15} className={displayValue ? "text-[#2D6A4F]" : "text-gray-400"} />
      </div>

      {/* DatePicker Modal Dialog Portal */}
      {createPortal(
        <AnimatePresence>
          {isOpen && (
            <div data-datepicker-portal="true" className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
              {/* Backdrop Blur */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsOpen(false)}
                className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              />

              {/* Modal Box */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                className="relative bg-white rounded-2xl border border-[#B8A790] shadow-2xl p-5 max-w-sm w-full z-10 space-y-4"
                style={{ boxShadow: "0 20px 50px rgba(0,0,0,0.25)" }}
              >
                {/* Header */}
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-emerald-100 text-[#2D6A4F] flex items-center justify-center">
                      <Calendar size={18} />
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-[#1B4332] uppercase tracking-wider">
                        Select Date
                      </h4>
                      <p className="text-[10px] text-gray-500 font-medium">
                        {displayValue ? `Current: ${displayValue}` : "Choose a target date"}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                  >
                    <X size={16} />
                  </button>
                </div>

                {/* Month & Year Selectors Header */}
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={handlePrevMonth}
                    className="p-1.5 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
                  >
                    <ChevronLeft size={16} />
                  </button>

                  <div className="flex items-center gap-1.5 flex-1 justify-center">
                    {/* Month Dropdown */}
                    <select
                      value={viewMonth}
                      onChange={(e) => setViewMonth(parseInt(e.target.value))}
                      className="text-xs font-bold text-[#1B4332] bg-gray-50 border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-[#2D6A4F]"
                    >
                      {MONTH_NAMES.map((name, i) => (
                        <option key={i} value={i}>
                          {name}
                        </option>
                      ))}
                    </select>

                    {/* Year Dropdown */}
                    <select
                      value={viewYear}
                      onChange={(e) => setViewYear(parseInt(e.target.value))}
                      className="text-xs font-bold text-[#1B4332] bg-gray-50 border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-[#2D6A4F]"
                    >
                      {yearsList.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={handleNextMonth}
                    className="p-1.5 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>

                {/* Days of week header */}
                <div className="grid grid-cols-7 gap-1 text-center border-b border-gray-100 pb-1">
                  {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day, i) => (
                    <span key={i} className="text-[10px] font-bold text-gray-400 uppercase">
                      {day}
                    </span>
                  ))}
                </div>

                {/* Days grid */}
                <div className="grid grid-cols-7 gap-1 text-center">
                  {/* Empty offset slots */}
                  {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                    <div key={`empty-${i}`} />
                  ))}

                  {/* Day cells */}
                  {Array.from({ length: daysInMonth }).map((_, i) => {
                    const dayNum = i + 1;
                    const isDisabled = isDateDisabled(dayNum);

                    const isSelected =
                      selectedDateObj &&
                      selectedDateObj.getFullYear() === viewYear &&
                      selectedDateObj.getMonth() === viewMonth &&
                      selectedDateObj.getDate() === dayNum;

                    const isToday =
                      new Date().getFullYear() === viewYear &&
                      new Date().getMonth() === viewMonth &&
                      new Date().getDate() === dayNum;

                    return (
                      <button
                        key={dayNum}
                        type="button"
                        disabled={isDisabled}
                        onClick={() => handleSelectDay(dayNum)}
                        className={`w-8 h-8 rounded-xl text-xs font-bold transition-all flex items-center justify-center mx-auto ${
                          isSelected
                            ? "bg-[#2D6A4F] text-white shadow-md"
                            : isToday
                            ? "border border-[#2D6A4F] text-[#2D6A4F] bg-emerald-50"
                            : isDisabled
                            ? "text-gray-300 opacity-40 cursor-not-allowed"
                            : "text-gray-700 hover:bg-emerald-50 hover:text-[#2D6A4F]"
                        }`}
                      >
                        {dayNum}
                      </button>
                    );
                  })}
                </div>

                {/* Footer Quick Action Buttons */}
                <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={handleClear}
                    className="text-[11px] font-semibold text-gray-500 hover:text-red-500 flex items-center gap-1 transition-colors"
                  >
                    <RotateCcw size={12} /> Clear
                  </button>
                  <button
                    type="button"
                    onClick={handleSelectToday}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#2D6A4F] text-white hover:bg-[#1B4332] transition-colors"
                  >
                    Today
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
