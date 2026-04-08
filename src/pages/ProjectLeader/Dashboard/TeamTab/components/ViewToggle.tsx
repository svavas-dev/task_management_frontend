import React from 'react';
import { List, Network } from 'lucide-react';
import { colors } from '../constants/colors';
import { DisplayMode } from '../types';

interface ViewToggleProps {
  displayMode: DisplayMode;
  setDisplayMode: (mode: DisplayMode) => void;
}

export const ViewToggle: React.FC<ViewToggleProps> = ({ displayMode, setDisplayMode }) => (
  <div className="flex items-center gap-2 p-1 rounded-lg" style={{ backgroundColor: colors.highlight }}>
    <button
      onClick={() => setDisplayMode('list')}
      className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all"
      style={{
        backgroundColor: displayMode === 'list' ? colors.surface : 'transparent',
        color: displayMode === 'list' ? colors.primary : colors.textSecondary,
        boxShadow: displayMode === 'list' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none',
      }}
    >
      <List size={16} />
      <span className="hidden sm:inline">Team View</span>
    </button>
    <button
      onClick={() => setDisplayMode('tree')}
      className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all"
      style={{
        backgroundColor: displayMode === 'tree' ? colors.surface : 'transparent',
        color: displayMode === 'tree' ? colors.primary : colors.textSecondary,
        boxShadow: displayMode === 'tree' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none',
      }}
    >
      <Network size={16} />
      <span className="hidden sm:inline">Organization View</span>
    </button>
  </div>
);