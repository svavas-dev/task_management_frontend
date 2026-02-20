// @/pages/SprintManager/progressBar.tsx

import React from 'react';

interface ProgressBarProps {
  progress: number; // 0-100
  height?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  labelPosition?: 'inside' | 'outside';
  color?: string;
}

const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  height = 'md',
  showLabel = false,
  labelPosition = 'outside',
  color = 'var(--primary)'
}) => {
  const clampedProgress = Math.min(100, Math.max(0, progress));
  
  const heightClasses = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3'
  };

  return (
    <div className="w-full">
      {showLabel && labelPosition === 'outside' && (
        <div className="flex justify-between items-center mb-1 text-sm">
          <span className="text-[var(--text-secondary)]">Progress</span>
          <span className="font-medium text-[var(--text-primary)]">{clampedProgress}%</span>
        </div>
      )}
      <div className={`w-full bg-[var(--highlight)] rounded-full overflow-hidden ${heightClasses[height]}`}>
        <div
          className="rounded-full transition-all duration-500 ease-out"
          style={{
            width: `${clampedProgress}%`,
            backgroundColor: color,
            height: '100%'
          }}
        >
          {showLabel && labelPosition === 'inside' && clampedProgress > 20 && (
            <span className="text-xs text-white px-2 leading-none flex items-center justify-end h-full">
              {clampedProgress}%
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProgressBar;