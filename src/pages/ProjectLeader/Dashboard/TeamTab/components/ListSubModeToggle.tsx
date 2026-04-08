import React from 'react';
import { LayoutGrid, List } from 'lucide-react';
import { colors } from '../constants/colors';
import { ListSubMode } from '../types';

interface ListSubModeToggleProps {
  listSubMode: ListSubMode;
  setListSubMode: (mode: ListSubMode) => void;
}

export const ListSubModeToggle: React.FC<ListSubModeToggleProps> = ({ listSubMode, setListSubMode }) => (
  <div className="flex rounded-lg border" style={{ borderColor: colors.border }}>
    <button
      onClick={() => setListSubMode('grid')}
      className="p-2"
      style={{
        backgroundColor: listSubMode === 'grid' ? colors.highlight : 'transparent',
        borderTopLeftRadius: '0.5rem',
        borderBottomLeftRadius: '0.5rem',
      }}
      title="Grid View"
    >
      <LayoutGrid className="w-4 h-4" style={{ color: colors.textSecondary }} />
    </button>
    <button
      onClick={() => setListSubMode('table')}
      className="p-2"
      style={{
        backgroundColor: listSubMode === 'table' ? colors.highlight : 'transparent',
        borderTopRightRadius: '0.5rem',
        borderBottomRightRadius: '0.5rem',
        borderLeft: `1px solid ${colors.border}`,
      }}
      title="Table View"
    >
      <List className="w-4 h-4" style={{ color: colors.textSecondary }} />
    </button>
  </div>
);