import React, { useState, useEffect } from "react";

/* ─────────────────────────────────────────────
   Date Masking & Formatting Helpers
   ───────────────────────────────────────────── */

const formatDateMask = (value: string, prevValue: string): string => {
  const digits = value.replace(/\D/g, "");
  let cleanDigits = digits.slice(0, 8);
  const isDeleting = value.length < prevValue.length;

  // Real-time clamping of values
  if (cleanDigits.length >= 2) {
    const day = parseInt(cleanDigits.slice(0, 2));
    if (day > 31) {
      cleanDigits = "31" + cleanDigits.slice(2);
    }
  }
  if (cleanDigits.length >= 4) {
    const month = parseInt(cleanDigits.slice(2, 4));
    if (month > 12) {
      cleanDigits = cleanDigits.slice(0, 2) + "12" + cleanDigits.slice(4);
    }
  }

  let formatted = "";
  if (cleanDigits.length > 0) {
    formatted += cleanDigits.slice(0, 2);
  }
  if (cleanDigits.length > 2) {
    formatted += "-" + cleanDigits.slice(2, 4);
  } else if (cleanDigits.length === 2 && !isDeleting && value.endsWith("-")) {
    formatted += "-";
  }
  if (cleanDigits.length > 4) {
    formatted += "-" + cleanDigits.slice(4, 8);
  }
  return formatted;
};

export const convertToDisplayDate = (isoDate: string): string => {
  if (!isoDate) return "";
  // Check if it is already in DD-MM-YYYY format
  if (isoDate.includes("-")) {
    const parts = isoDate.split("-");
    if (parts.length === 3 && parts[0].length === 4) {
      return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
  }
  return isoDate;
};

export const convertToIsoDate = (displayDate: string): string => {
  if (!displayDate) return "";
  const parts = displayDate.split("-");
  if (parts.length === 3 && parts[0].length === 2 && parts[2].length === 4) {
    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  }
  return displayDate;
};

export const validateDisplayDate = (displayDate: string): { isValid: boolean; error: string } => {
  if (!displayDate) return { isValid: true, error: "" };
  
  const parts = displayDate.split("-");
  
  if (parts.length >= 1 && parts[0]) {
    const day = parseInt(parts[0]);
    if (day === 0) {
      return { isValid: false, error: "Day cannot be 00." };
    }
    if (day > 31) {
      return { isValid: false, error: "Day must be between 01 and 31." };
    }
  }
  
  if (parts.length >= 2 && parts[1]) {
    const month = parseInt(parts[1]);
    if (month === 0) {
      return { isValid: false, error: "Month cannot be 00." };
    }
    if (month > 12) {
      return { isValid: false, error: "Month must be between 01 and 12." };
    }
    
    const day = parseInt(parts[0]);
    // Check months with 30 days
    if (day === 31 && [4, 6, 9, 11].includes(month)) {
      return { isValid: false, error: "This month has only 30 days." };
    }
    
    // Check February
    if (month === 2) {
      if (day > 29) {
        return { isValid: false, error: "February has at most 29 days." };
      }
    }
  }
  
  if (parts.length === 3 && parts[2] && parts[2].length === 4) {
    const day = parseInt(parts[0]);
    const month = parseInt(parts[1]);
    const year = parseInt(parts[2]);
    
    if (year === 0) {
      return { isValid: false, error: "Year cannot be 0000." };
    }
    if (year < 1950 || year > 2200) {
      return { isValid: false, error: "Year must be between 1950 and 2200." };
    }

    // Check leap year for Feb 29
    if (month === 2 && day === 29) {
      const isLeap = (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
      if (!isLeap) {
        return { isValid: false, error: `${year} is not a leap year. February has 28 days.` };
      }
    }
  }
  
  return { isValid: true, error: "" };
};

/* ─────────────────────────────────────────────
   Component Definition
   ───────────────────────────────────────────── */

interface MaskedDateInputProps {
  value: string; // Accepts ISO date (YYYY-MM-DD)
  onChange: (isoValue: string) => void;
  placeholder?: string;
  className?: string;
  style?: React.CSSProperties;
  disabled?: boolean;
}

export const MaskedDateInput: React.FC<MaskedDateInputProps> = ({
  value,
  onChange,
  placeholder = "dd-mm-yyyy",
  className = "",
  style = {},
  disabled = false,
}) => {
  const [displayVal, setDisplayVal] = useState("");
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    const display = convertToDisplayDate(value || "");
    setDisplayVal(display);
    const validation = validateDisplayDate(display);
    setValidationError(validation.isValid ? "" : validation.error);
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value;
    const formatted = formatDateMask(rawVal, displayVal);
    setDisplayVal(formatted);

    const validation = validateDisplayDate(formatted);
    setValidationError(validation.isValid ? "" : validation.error);

    if (formatted.length === 0) {
      onChange("");
    } else if (formatted.length === 10 && validation.isValid) {
      const iso = convertToIsoDate(formatted);
      onChange(iso);
    } else {
      // Send empty string if incomplete or invalid to trigger validation correctly
      onChange("");
    }
  };

  return (
    <div className="w-full flex flex-col gap-1">
      <input
        type="text"
        maxLength={10}
        value={displayVal}
        onChange={handleChange}
        disabled={disabled}
        placeholder={placeholder}
        className={`${className} focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 transition-shadow`}
        style={style}
      />
      {validationError && (
        <span className="text-[10px] text-red-500 font-semibold mt-0.5 leading-relaxed bg-red-50 border border-red-200/40 rounded px-1.5 py-0.5 w-max">
          {validationError}
        </span>
      )}
    </div>
  );
};
