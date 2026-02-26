import React from 'react';
import { CheckCircle } from 'lucide-react';
import { colors } from '@/pages/ProjectLeader/ProjectCharter/types';

interface Props {
  validation: any | null;
}

export const ValidationPanel: React.FC<Props> = ({ validation }) => {
  if (!validation) return null;

  return (
    <div className="bg-white rounded-xl border p-5" style={{ borderColor: colors.divider }}>
      <div className="flex items-start gap-4">
        <div className="p-2 rounded-lg" style={{ backgroundColor: colors.success.soft }}>
          <CheckCircle size={20} style={{ color: colors.success.DEFAULT }} />
        </div>
        <div className="flex-1">
          <h3 className="text-sm font-medium mb-1" style={{ color: colors.neutral[800] }}>
            Validation Passed
          </h3>
          <p className="text-xs" style={{ color: colors.neutral[500] }}>
            Validated on {new Date(validation.validatedAt).toLocaleDateString()}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs mb-1" style={{ color: colors.neutral[500] }}>SMART Score</p>
          <p className="text-2xl font-light" style={{ color: colors.success.DEFAULT }}>{validation.smartScore}</p>
        </div>
      </div>
    </div>
  );
};