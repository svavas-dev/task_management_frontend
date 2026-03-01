// @/pages/User/Dashboard/successNotification.tsx
import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, X } from "lucide-react";

// Color theme from sidebar
const colors = {
  success: "rgb(135, 157, 115)",
  successLight: "rgb(155, 177, 135)",
  successDark: "rgb(115, 137, 95)",
  accentCool: "rgb(156, 141, 124)",
  surface: "rgb(255, 253, 250)",
  textPrimary: "rgb(79, 60, 42)",
  gradientSuccess: "linear-gradient(135deg, rgb(135, 157, 115), rgb(156, 141, 124))",
};

interface SuccessNotificationProps {
  message: string;
  isVisible: boolean;
  onClose: () => void;
  duration?: number;
}

const SuccessNotification: React.FC<SuccessNotificationProps> = ({
  message,
  isVisible,
  onClose,
  duration = 3000,
}) => {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose, duration]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -50, scale: 0.9 }}
          transition={{
            type: "spring",
            stiffness: 500,
            damping: 30,
          }}
          className="fixed top-6 right-6 z-[10000]"
        >
          <motion.div
            initial={{ boxShadow: `0 0 0 ${colors.success}00` }}
            animate={{ boxShadow: `0 10px 30px -5px ${colors.success}80` }}
            transition={{ duration: 0.3 }}
            className="relative overflow-hidden rounded-2xl"
            style={{
              background: colors.gradientSuccess,
              border: "1px solid rgba(255, 255, 255, 0.2)",
            }}
          >
            {/* Success shine animation */}
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: "200%" }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "linear",
              }}
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
            />

            <div className="relative flex items-center gap-4 px-6 py-4 pr-12">
              {/* Animated check icon */}
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 300,
                  damping: 20,
                  delay: 0.1,
                }}
                className="flex-shrink-0"
              >
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-white" />
                </div>
              </motion.div>

              {/* Message */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
              >
                <p className="text-white font-medium text-base">{message}</p>
                <p className="text-white/80 text-sm mt-0.5">Your workspace is ready</p>
              </motion.div>

              {/* Close button */}
              <motion.button
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4 text-white/70" />
              </motion.button>
            </div>

            {/* Progress bar */}
            <motion.div
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{
                duration: duration / 1000,
                ease: "linear",
              }}
              style={{ originX: 0 }}
              className="absolute bottom-0 left-0 right-0 h-1 bg-white/30"
            >
              <div className="h-full w-full bg-white/40" />
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SuccessNotification;