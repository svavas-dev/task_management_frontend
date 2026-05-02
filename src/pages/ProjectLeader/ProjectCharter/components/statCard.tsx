// @/pages/ProjectLeader/ProjectCharter/components/statCard.tsx

import React from 'react';
import { colors } from '@/pages/ProjectLeader/ProjectCharter/types';

interface Props {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  onClick?: () => void;
}

export const StatCard: React.FC<Props> = ({ icon, label, value, trend, onClick }) => (
  <div 
    className={`bg-white rounded-xl border transition-all ${onClick ? 'cursor-pointer hover:shadow-md hover:scale-105' : 'hover:shadow-sm'}`}
    style={{ borderColor: colors.border }}
    onClick={onClick}
  >
    <div className="p-4">
      <div className="flex items-start justify-between mb-3">
        <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.primary}10` }}>
          <div style={{ color: colors.primary }}>{icon}</div>
        </div>
        {trend && (
          <div className={`flex items-center gap-1 px-1.5 py-0.5 rounded-full text-xs font-medium ${
            trend.isPositive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}>
            <span>{trend.isPositive ? '↑' : '↓'}</span>
            <span>{Math.abs(trend.value)}%</span>
          </div>
        )}
      </div>
      
      <div>
        <p className="text-2xl font-semibold" style={{ color: colors.textPrimary }}>
          {value}
        </p>
        <p className="text-xs font-medium mt-1 uppercase tracking-wide" style={{ color: colors.textTertiary }}>
          {label}
        </p>
      </div>
    </div>
  </div>
);