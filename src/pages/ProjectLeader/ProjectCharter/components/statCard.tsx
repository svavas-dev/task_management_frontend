import React from 'react';
import { colors } from '@/pages/ProjectLeader/ProjectCharter/types';

interface Props {
  icon: React.ReactNode;
  label: string;
  value: string | number;
}

export const StatCard: React.FC<Props> = ({ icon, label, value }) => (
  <div className="bg-white rounded-xl p-4 border transition-all hover:shadow-md"
    style={{ borderColor: colors.divider }}
  >
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs font-medium mb-1" style={{ color: colors.neutral[500] }}>{label}</p>
        <p className="text-2xl font-light" style={{ color: colors.primary.DEFAULT }}>{value}</p>
      </div>
      <div className="p-2 rounded-lg" style={{ backgroundColor: colors.neutral[100] }}>
        <div style={{ color: colors.secondary.DEFAULT }}>{icon}</div>
      </div>
    </div>
  </div>
);