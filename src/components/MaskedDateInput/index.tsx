import React from "react";
import { CalendarDatePicker } from "@/components/CalendarDatePicker";

export const convertToDisplayDate = (isoDate: string): string => {
  if (!isoDate) return "";
  if (isoDate.includes("-")) {
    const parts = isoDate.split("T")[0].split("-");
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
  if (parts.length === 3 && parts[0].length === 2 && parts[2].length === 4) {
    const day = parseInt(parts[0]);
    const month = parseInt(parts[1]);
    const year = parseInt(parts[2]);
    if (day > 0 && day <= 31 && month > 0 && month <= 12 && year >= 1950 && year <= 2200) {
      return { isValid: true, error: "" };
    }
  }
  return { isValid: false, error: "Invalid date format" };
};

interface MaskedDateInputProps {
  value: string; // Accepts ISO date (YYYY-MM-DD) or DD-MM-YYYY
  onChange: (isoValue: string) => void;
  placeholder?: string;
  className?: string;
  style?: React.CSSProperties;
  disabled?: boolean;
  minDate?: string;
  maxDate?: string;
}

export const MaskedDateInput: React.FC<MaskedDateInputProps> = ({
  value,
  onChange,
  placeholder = "dd-mm-yyyy",
  className = "",
  style = {},
  disabled = false,
  minDate = "",
  maxDate = "",
}) => {
  return (
    <CalendarDatePicker
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className={className}
      style={style}
      disabled={disabled}
      minDate={minDate}
      maxDate={maxDate}
    />
  );
};
