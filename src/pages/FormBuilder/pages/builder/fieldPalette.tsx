// @/pages/FormBuilder/pages/builder/fieldPalette.tsx

import {
  Type, AlignLeft, CircleDot, CheckSquare, ChevronDown,
  Calendar, Clock, Hash, Star, Upload, SplitSquareHorizontal
} from 'lucide-react';
import { FIELD_TYPES, type FieldType } from '@/pages/FormBuilder/types/form.types';

const ICON_MAP: Record<string, React.ElementType> = {
  Type, AlignLeft, CircleDot, CheckSquare, ChevronDown,
  Calendar, Clock, Hash, Star, Upload, SplitSquareHorizontal
};

interface FieldPaletteProps {
  onAddField: (type: FieldType) => void;
}

/* ──────────────────────────────────────────────
 *  Field Palette — sidebar toolbox for adding fields
 * ────────────────────────────────────────────── */

export default function FieldPalette({ onAddField }: FieldPaletteProps) {
  return (
    <div className="md:fixed md:left-[calc(50%+304px)] md:top-36 md:bottom-auto md:translate-x-0 fixed bottom-6 left-1/2 -translate-x-1/2 bg-white border border-[#264653]/15 shadow-xl rounded-2xl p-2 md:py-3 flex md:flex-col flex-row gap-2 z-30 max-w-[95vw] md:max-w-none overflow-x-auto md:overflow-visible scrollbar-none">
      {FIELD_TYPES.map((ft) => {
        const Icon = ICON_MAP[ft.icon] || Type;
        return (
          <div key={ft.type} className="relative group shrink-0">
            <button
              onClick={() => onAddField(ft.type)}
              className="w-10 h-10 rounded-xl bg-[#264653]/5 hover:bg-[#993300]/15 text-[#264653]/70 hover:text-[#993300] flex items-center justify-center transition-all duration-150 active:scale-95"
            >
              <Icon className="w-5 h-5" />
            </button>
            {/* Desktop Tooltip (right-pointing) */}
            <div className="hidden md:block absolute left-full top-1/2 -translate-y-1/2 ml-2 px-2.5 py-1.5 bg-[#264653] text-[#F5F0E9] text-[11px] font-semibold rounded-lg shadow-md opacity-0 group-hover:opacity-100 transition-all duration-150 translate-x-1 group-hover:translate-x-0 pointer-events-none whitespace-nowrap z-50">
              {ft.label}
              <div className="absolute right-full top-1/2 -translate-y-1/2 border-8 border-transparent border-r-[#264653]" />
            </div>
            {/* Mobile Tooltip (up-pointing) */}
            <div className="md:hidden absolute bottom-full left-1/2 -translate-x-1/2 mb-2.5 px-2.5 py-1.5 bg-[#264653] text-[#F5F0E9] text-[11px] font-semibold rounded-lg shadow-md opacity-0 group-hover:opacity-100 transition-all duration-150 translate-y-1 group-hover:translate-y-0 pointer-events-none whitespace-nowrap z-50">
              {ft.label}
              <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-[#264653]" />
            </div>
          </div>
        );
      })}
    </div>
  );
}
