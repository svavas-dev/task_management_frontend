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

export const PhaseCard: React.FC<PhaseCardProps> = ({ phase, isSelected, onClick, colors }) => {
  const Icon = phase.icon;
  
  return (
    <motion.button
      whileHover={{ y: -4, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="relative overflow-hidden rounded-xl p-4 text-left transition-all"
      style={{
        background: isSelected 
          ? phase.gradient
          : colors.surface.DEFAULT,
        border: `2px solid ${isSelected ? phase.color : colors.border}`,
        boxShadow: isSelected ? `0 10px 20px -5px ${phase.color}40` : 'none',
      }}
    >
      {isSelected && (
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute top-0 right-0 w-24 h-24 opacity-10"
          style={{
            background: `radial-gradient(circle at top right, ${phase.color}, transparent)`,
          }}
        />
      )}
      
      <div className="relative z-10">
        <div className="flex items-start gap-3">
          <div
            className="p-2 rounded-lg"
            style={{
              background: isSelected ? 'rgba(255,255,255,0.2)' : colors.primary.soft,
            }}
          >
            <Icon
              className="w-5 h-5"
              style={{ color: isSelected ? 'white' : phase.color }}
            />
          </div>
          <div className="flex-1">
            <h4
              className="font-semibold text-sm mb-1"
              style={{ color: isSelected ? 'white' : colors.text.primary }}
            >
              {phase.name}
            </h4>
            <p
              className="text-xs"
              style={{ color: isSelected ? 'rgba(255,255,255,0.9)' : colors.text.tertiary }}
            >
              {phase.description}
            </p>
          </div>
          {isSelected && (
            <CheckCircle2 className="w-5 h-5 text-white" />
          )}
        </div>
        
        <AnimatePresence>
          {isSelected && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-3 pt-3 text-xs border-t border-white/20"
            >
              <p style={{ color: 'rgba(255,255,255,0.9)' }}>
                {phase.details}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.button>
  );
};