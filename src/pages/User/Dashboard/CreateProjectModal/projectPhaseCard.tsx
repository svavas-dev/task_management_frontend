// @/pages/User/Dashboard/CreateProjectModal/projectPhaseCard.tsx
import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

interface ProjectPhase {
  id: string;
  name: string;
  icon: React.ElementType;
  description: string;
  color: string;
  details: string;
  gradient: string;
}

interface PhaseCardProps {
  phase: ProjectPhase;
  isSelected: boolean;
  onClick: () => void;
  colors: any;
}

const getSoftBgColor = (color: string) => {
  if (color.startsWith("rgb(")) {
    return color.replace("rgb(", "rgba(").replace(")", ", 0.08)");
  }
  if (color.startsWith("#")) {
    return `${color}15`;
  }
  return color;
};

export const PhaseCard: React.FC<PhaseCardProps> = ({ phase, isSelected, onClick, colors }) => {
  const Icon = phase.icon;
  const softBg = getSoftBgColor(phase.color);
  
  return (
    <motion.button
      whileHover={{ y: -4, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="relative overflow-hidden rounded-xl p-4 text-left transition-all"
      style={{
        background: isSelected 
          ? softBg
          : colors.surface.DEFAULT,
        border: `2px solid ${isSelected ? phase.color : colors.border}`,
        boxShadow: isSelected ? `0 10px 20px -5px ${phase.color}25` : 'none',
      }}
    >
      
      <div className="relative z-10">
        <div className="flex items-start gap-3">
          <div
            className="p-2 rounded-lg"
            style={{
              background: isSelected ? 'rgba(255, 255, 255, 0.7)' : colors.primary.soft,
            }}
          >
            <Icon
              className="w-5 h-5"
              style={{ color: phase.color }}
            />
          </div>
          <div className="flex-1">
            <h4
              className="font-semibold text-sm mb-1"
              style={{ color: colors.text.primary }}
            >
              {phase.name}
            </h4>
            <p
              className="text-xs"
              style={{ color: colors.text.secondary }}
            >
              {phase.description}
            </p>
          </div>
          {isSelected && (
            <CheckCircle2 className="w-5 h-5" style={{ color: phase.color }} />
          )}
        </div>
        
        <AnimatePresence>
          {isSelected && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-3 pt-3 text-xs border-t"
              style={{ borderColor: colors.border }}
            >
              <p style={{ color: colors.text.secondary }}>
                {phase.details}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.button>
  );
};