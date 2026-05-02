// @/pages/ProjectLeader/ProjectCharter/components/validationPanel.tsx
import React from 'react';
import { CheckCircle, AlertCircle, XCircle } from 'lucide-react';
import { colors } from '@/pages/ProjectLeader/ProjectCharter/types';

interface ValidationData {
  validatedAt: string;
  smartScore: number;
  status?: 'passed' | 'failed' | 'pending';
  feedback?: string[];
  validatedBy?: string;
}

interface Props {
  validation: ValidationData | null;
}

export const ValidationPanel: React.FC<Props> = ({ validation }) => {
  if (!validation) return null;

  const getValidationConfig = () => {
    const status = validation.status || 'passed';
    switch (status) {
      case 'passed':
        return {
          icon: CheckCircle,
          color: colors.success,
          bg: `${colors.success}15`,
          title: 'Validation Passed',
          scoreColor: colors.success
        };
      case 'failed':
        return {
          icon: XCircle,
          color: colors.danger,
          bg: `${colors.danger}15`,
          title: 'Validation Failed',
          scoreColor: colors.danger
        };
      default:
        return {
          icon: AlertCircle,
          color: colors.warning,
          bg: `${colors.warning}15`,
          title: 'Pending Validation',
          scoreColor: colors.warning
        };
    }
  };

  const config = getValidationConfig();
  const Icon = config.icon;

  return (
    <div className="rounded-lg" style={{ backgroundColor: config.bg, border: `1px solid ${config.color}30` }}>
      <div className="p-4">
        <div className="flex items-start gap-3">
          <div className="p-1.5 rounded-lg flex-shrink-0" style={{ backgroundColor: `${config.color}20` }}>
            <Icon size={18} style={{ color: config.color }} />
          </div>
          
          <div className="flex-1">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="text-sm font-semibold" style={{ color: colors.textPrimary }}>
                  {config.title}
                </h3>
                <p className="text-xs mt-0.5" style={{ color: colors.textTertiary }}>
                  Validated on {new Date(validation.validatedAt).toLocaleDateString()}
                  {validation.validatedBy && ` by ${validation.validatedBy}`}
                </p>
              </div>
              
              <div className="text-right">
                <p className="text-xs font-medium mb-0.5" style={{ color: colors.textTertiary }}>SMART Score</p>
                <p className="text-2xl font-bold" style={{ color: config.scoreColor }}>
                  {validation.smartScore}
                </p>
                <p className="text-xs" style={{ color: colors.textTertiary }}>/100</p>
              </div>
            </div>

            {/* Feedback Section */}
            {validation.feedback && validation.feedback.length > 0 && (
              <div className="mt-3 pt-3 border-t" style={{ borderColor: colors.divider }}>
                <p className="text-xs font-medium mb-2" style={{ color: colors.textSecondary }}>
                  Feedback:
                </p>
                <ul className="space-y-1">
                  {validation.feedback.map((item, idx) => (
                    <li key={idx} className="text-xs flex items-start gap-1.5" style={{ color: colors.textSecondary }}>
                      <span className="mt-0.5">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};