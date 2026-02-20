// @/pages/SprintManager/StatusBadge.tsx

import React from 'react';
import { TaskStatus } from "@/pages/SprintManager/types/sprint.types";
import { STATUS_COLORS, STATUS_LABELS } from "@/pages/SprintManager/utils/constants";

interface StatusBadgeProps {
  status: TaskStatus;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ 
  status, 
  size = 'md', 
  showLabel = true 
}) => {
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
    lg: 'px-3 py-1.5 text-base'
  };

  const statusColor = STATUS_COLORS[status];
  const statusLabel = STATUS_LABELS[status];

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full ${sizeClasses[size]}`}
      style={{
        backgroundColor: `${statusColor}20`,
        color: statusColor,
        border: `1px solid ${statusColor}30`
      }}
    >
      <span 
        className="w-1.5 h-1.5 rounded-full mr-1.5"
        style={{ backgroundColor: statusColor }}
      />
      {showLabel && statusLabel}
    </span>
  );
};

export default StatusBadge;