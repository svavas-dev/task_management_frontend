// @/pages/User/Dashboard/components/EmptyColumn.tsx
import React from "react";
import { motion } from "framer-motion";

interface EmptyColumnProps {
  status: string;
  statusConfig: any;
  colors: any;
}

export const EmptyColumn: React.FC<EmptyColumnProps> = ({ status, statusConfig, colors }) => {
  const config = statusConfig[status];
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="h-32 rounded-lg flex flex-col items-center justify-center p-4 flex-shrink-0"
      style={{ 
        backgroundColor: `${colors.surface}CC`,
        backdropFilter: 'blur(4px)',
        border: `1.5px dashed ${config?.color || colors.border}`,
        boxShadow: `0 4px 8px ${colors.shadow}`,
      }}
    >
      <div 
        className="mb-1.5 opacity-40"
        style={{ color: config?.color || colors.textTertiary }}
      >
        {config?.icon}
      </div>
      <p 
        className="text-xs font-medium text-center"
        style={{ color: colors.textSecondary }}
      >
        No tasks
      </p>
      <p 
        className="text-[10px] text-center mt-0.5"
        style={{ color: colors.textTertiary }}
      >
        {config?.subtitle}
      </p>
    </motion.div>
  );
};