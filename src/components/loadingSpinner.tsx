import React from "react";
import { motion } from "framer-motion";
import logoImg from "@/assets/Sthitih_Logo.png";

interface LoadingSpinnerProps {
  message?: string;
  fullScreen?: boolean;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  message = "Preparing workspace…",
  fullScreen = true,
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center relative overflow-hidden select-none ${
        fullScreen ? "min-h-screen w-full" : "min-h-[360px] h-full w-full"
      } bg-[#FAF8F5]`}
    >
      {/* Ambient Sthitih Emerald & Warm Gold Aura */}
      <motion.div
        className="absolute w-96 h-96 rounded-full pointer-events-none"
        style={{
          background: "radial-gradient(circle, rgba(27, 67, 50, 0.08) 0%, rgba(212, 196, 154, 0.12) 45%, transparent 70%)",
          filter: "blur(40px)",
        }}
        animate={{ scale: [1, 1.12, 1], opacity: [0.7, 0.95, 0.7] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Outer Concentric Orbit Ring 1 */}
      <motion.div
        className="absolute w-44 h-44 rounded-full border border-dashed border-[#1B4332]/20 pointer-events-none"
        animate={{ rotate: 360 }}
        transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
      />

      {/* Outer Concentric Orbit Ring 2 */}
      <motion.div
        className="absolute w-36 h-36 rounded-full border border-[#D4C49A]/40 pointer-events-none"
        animate={{ scale: [1, 1.08, 1], opacity: [0.5, 0.8, 0.5] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Main Sthitih Emblem Card */}
      <motion.div
        className="relative z-10 w-24 h-24 rounded-3xl bg-white/90 backdrop-blur-md flex items-center justify-center shadow-xl border-2 border-[#E8DFD1]/80"
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      >
        {/* Sthitih Official Brand Logo */}
        <motion.img
          src={logoImg}
          alt="Sthitih"
          className="w-16 h-16 object-contain drop-shadow-xs"
          animate={{ scale: [0.97, 1.02, 0.97] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Live Synchronized Status Dot */}
        <motion.div
          className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-white border-2 border-[#1B4332] flex items-center justify-center shadow-xs"
          animate={{ scale: [1, 1.15, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <span className="w-2.5 h-2.5 rounded-full bg-[#1B4332] animate-pulse" />
        </motion.div>
      </motion.div>

      {/* Typographic Branding & Live Status */}
      <div className="relative z-10 mt-6 flex flex-col items-center text-center space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-black uppercase tracking-[0.28em] text-[#1B4332]">
            STHITIH
          </span>
          <span className="w-1 h-1 rounded-full bg-[#8B6949]" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
            Workspace
          </span>
        </div>

        {/* Dynamic Status Text */}
        <motion.p
          className="text-xs font-semibold text-stone-600 tracking-wide"
          animate={{ opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 2.2, repeat: Infinity }}
        >
          {message}
        </motion.p>

        {/* Progress Loading Track */}
        <div className="w-40 h-1 bg-[#E8DFD1] rounded-full overflow-hidden mt-1 relative">
          <motion.div
            className="h-full bg-gradient-to-r from-[#1B4332] via-[#8B6949] to-[#1B4332] rounded-full"
            animate={{ x: ["-100%", "100%"] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            style={{ width: "60%" }}
          />
        </div>
      </div>
    </div>
  );
};

export default LoadingSpinner;