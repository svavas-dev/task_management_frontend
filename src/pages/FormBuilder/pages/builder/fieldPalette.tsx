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
    <div className="w-64 bg-white border-r border-surface-200 flex flex-col h-full overflow-hidden">
      <div className="px-4 py-4 border-b border-surface-200">
        <h3 className="text-sm font-semibold text-surface-800">Field Types</h3>
        <p className="text-xs text-surface-400 mt-0.5">Click to add a field</p>
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
        {FIELD_TYPES.map((ft) => {
          const Icon = ICON_MAP[ft.icon] || Type;
          return (
            <button
              key={ft.type}
              onClick={() => onAddField(ft.type)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left
                         hover:bg-primary-50 hover:text-primary-700 text-surface-600
                         transition-all duration-150 group"
            >
              <div className="w-8 h-8 rounded-lg bg-surface-100 group-hover:bg-primary-100 flex items-center justify-center transition-colors">
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-medium leading-tight">{ft.label}</p>
                <p className="text-[11px] text-surface-400 group-hover:text-primary-400">{ft.description}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
