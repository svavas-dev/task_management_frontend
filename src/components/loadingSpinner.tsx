import React from "react";
import { motion } from "framer-motion";
import { LayoutGrid } from "lucide-react";

const colors = {
  primary: "rgb(139, 105, 73)",
  background: "rgb(245, 240, 233)",
  surface: "rgb(255, 253, 250)",
  success: "rgb(135, 157, 115)",
  successLight: "rgb(155, 177, 135)",
};

const LoadingSpinner: React.FC = () => {
  return (
    <div
      className="flex items-center justify-center h-64 relative overflow-hidden"
      style={{ backgroundColor: colors.background }}
    >
      {/* Soft sage aura */}
      <motion.div
        className="absolute w-72 h-72 rounded-full"
        style={{
          background: `radial-gradient(circle, ${colors.success}30, transparent 70%)`,
          filter: "blur(28px)",
        }}
        animate={{ scale: [1, 1.15, 1] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Outer pulse ring */}
      <motion.div
        className="absolute w-32 h-32 rounded-full border"
        style={{ borderColor: `${colors.primary}25` }}
        animate={{ scale: [1, 1.2], opacity: [0.6, 0] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeOut" }}
      />

      {/* Main logo container */}
      <motion.div
        className="relative w-20 h-20 rounded-3xl flex items-center justify-center shadow-xl"
        style={{
          backgroundColor: colors.surface,
          boxShadow: `0 12px 24px ${colors.primary}25`,
        }}
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      >
        {/* Icon */}
        <motion.div
          animate={{ rotate: [0, 3, -3, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        >
          <LayoutGrid size={34} style={{ color: colors.primary }} />
        </motion.div>

        {/* Status dot */}
        <motion.div
          className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 flex items-center justify-center"
          style={{
            backgroundColor: colors.surface,
            borderColor: colors.primary,
          }}
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 1.6, repeat: Infinity }}
        >
          <div
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: colors.success }}
          />
        </motion.div>
      </motion.div>

      {/* Subtle loading text */}
      <motion.div
        className="absolute bottom-8 text-xs tracking-wide"
        style={{ color: colors.primary }}
        animate={{ opacity: [0.4, 0.8, 0.4] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        Preparing workspace…
      </motion.div>
    </div>
  );
};

export default LoadingSpinner;