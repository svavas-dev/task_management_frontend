// @/pages/FormBuilder/components/FormThemeDrawer.tsx

import { useState } from "react";
import { X, Palette as PaletteIcon, Check, Plus, Image as ImageIcon } from "lucide-react";
import FormMediaModal from "@/pages/FormBuilder/components/FormMediaModal";
import toast from "react-hot-toast";

export interface ThemeConfig {
  headerFont: string;
  headerSize: number;
  questionFont: string;
  questionSize: number;
  textFont: string;
  textSize: number;
  headerImage: string | null;
  themeColor: string;
  backgroundColor: string;
}

interface FormThemeDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  theme: ThemeConfig;
  onUpdateTheme: (newTheme: Partial<ThemeConfig>) => void;
}

const PALETTE_COLORS = [
  { hex: "#DB4437", name: "Red" },
  { hex: "#673AB7", name: "Purple" },
  { hex: "#3F51B5", name: "Indigo" },
  { hex: "#4285F4", name: "Blue" },
  { hex: "#03A9F4", name: "Sky Blue" },
  { hex: "#00BCD4", name: "Cyan" },
  { hex: "#FF5722", name: "Deep Orange" },
  { hex: "#FF9800", name: "Amber" },
  { hex: "#009688", name: "Teal" },
  { hex: "#4CAF50", name: "Green" },
  { hex: "#607D8B", name: "Blue Grey" },
  { hex: "#9E9E9E", name: "Grey" },
];

const FONTS = ["Roboto", "Arial", "Inter", "Playfair Display", "Courier New"];

export default function FormThemeDrawer({
  isOpen,
  onClose,
  theme,
  onUpdateTheme,
}: FormThemeDrawerProps) {
  const [headerMediaModalOpen, setHeaderMediaModalOpen] = useState(false);

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-y-0 right-0 z-50 w-80 bg-white border-l border-stone-200 shadow-2xl flex flex-col text-stone-800 animate-slide-left select-none">
        {/* Drawer Header */}
        <div className="p-4 border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <PaletteIcon className="w-5 h-5 text-stone-700" />
            <h2 className="text-base font-normal text-stone-900">Theme</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-stone-400 hover:text-stone-700 rounded-full cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6 text-xs">
          {/* TEXT STYLE SECTION */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider">Text style</h3>

            {/* Header Font & Size */}
            <div className="space-y-1">
              <label className="text-stone-600 font-semibold">Header</label>
              <div className="flex gap-2">
                <select
                  value={theme.headerFont}
                  onChange={(e) => onUpdateTheme({ headerFont: e.target.value })}
                  className="flex-1 p-2 bg-white border border-stone-300 rounded-lg text-xs font-medium outline-none"
                >
                  {FONTS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
                <select
                  value={theme.headerSize}
                  onChange={(e) => onUpdateTheme({ headerSize: Number(e.target.value) })}
                  className="w-20 p-2 bg-white border border-stone-300 rounded-lg text-xs font-medium outline-none"
                >
                  {[24, 20, 18, 16].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Question Font & Size */}
            <div className="space-y-1">
              <label className="text-stone-600 font-semibold">Question</label>
              <div className="flex gap-2">
                <select
                  value={theme.questionFont}
                  onChange={(e) => onUpdateTheme({ questionFont: e.target.value })}
                  className="flex-1 p-2 bg-white border border-stone-300 rounded-lg text-xs font-medium outline-none"
                >
                  {FONTS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
                <select
                  value={theme.questionSize}
                  onChange={(e) => onUpdateTheme({ questionSize: Number(e.target.value) })}
                  className="w-20 p-2 bg-white border border-stone-300 rounded-lg text-xs font-medium outline-none"
                >
                  {[14, 13, 12, 11].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Text Font & Size */}
            <div className="space-y-1">
              <label className="text-stone-600 font-semibold">Text</label>
              <div className="flex gap-2">
                <select
                  value={theme.textFont}
                  onChange={(e) => onUpdateTheme({ textFont: e.target.value })}
                  className="flex-1 p-2 bg-white border border-stone-300 rounded-lg text-xs font-medium outline-none"
                >
                  {FONTS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
                <select
                  value={theme.textSize}
                  onChange={(e) => onUpdateTheme({ textSize: Number(e.target.value) })}
                  className="w-20 p-2 bg-white border border-stone-300 rounded-lg text-xs font-medium outline-none"
                >
                  {[12, 11, 10, 9].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="h-px bg-stone-200" />

          {/* HEADER IMAGE SECTION (Opens FormMediaModal) */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider">Header</h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setHeaderMediaModalOpen(true)}
                className="px-4 py-2 border border-stone-300 hover:bg-stone-50 rounded-lg text-blue-600 font-bold flex items-center gap-2 cursor-pointer transition-colors"
              >
                <ImageIcon className="w-4 h-4" />
                <span>{theme.headerImage ? "Change Image" : "Choose Image"}</span>
              </button>
              {theme.headerImage && (
                <button
                  type="button"
                  onClick={() => {
                    onUpdateTheme({ headerImage: null });
                    toast.success("Header image removed");
                  }}
                  className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Remove
                </button>
              )}
            </div>
          </div>

          <div className="h-px bg-stone-200" />

          {/* COLOUR SECTION */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider">Colour</h3>
            <div className="grid grid-cols-6 gap-2.5">
              {PALETTE_COLORS.map((c) => {
                const isSelected = theme.themeColor === c.hex;
                return (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => onUpdateTheme({ themeColor: c.hex })}
                    style={{ backgroundColor: c.hex }}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white shadow-2xs hover:scale-110 transition-transform cursor-pointer"
                    title={c.name}
                  >
                    {isSelected && <Check className="w-4 h-4 stroke-[3]" />}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  const custom = prompt("Enter custom hex color:", theme.themeColor);
                  if (custom) onUpdateTheme({ themeColor: custom });
                }}
                className="w-8 h-8 rounded-full bg-stone-100 border border-stone-300 flex items-center justify-center text-stone-600 hover:bg-stone-200 cursor-pointer"
                title="Add custom color"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* BACKGROUND SECTION */}
          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider">Background</h3>
            <div className="flex items-center gap-3">
              {[
                "bg-[#EDE7F6]/40",
                "bg-[#EDE7F6]/80",
                "bg-stone-100",
                "bg-white",
              ].map((bgClass, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onUpdateTheme({ backgroundColor: bgClass })}
                  className={`w-9 h-9 rounded-full border border-stone-300 shadow-2xs flex items-center justify-center cursor-pointer ${bgClass}`}
                >
                  {theme.backgroundColor === bgClass && (
                    <Check className="w-4 h-4 text-stone-800 stroke-[2.5]" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Header Image Modal with By URL & Device Tabs */}
      <FormMediaModal
        isOpen={headerMediaModalOpen}
        onClose={() => setHeaderMediaModalOpen(false)}
        mediaType="header_image"
        onSelectMedia={(url) => onUpdateTheme({ headerImage: url })}
      />
    </>
  );
}
