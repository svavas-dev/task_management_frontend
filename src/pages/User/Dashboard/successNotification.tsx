// @/pages/User/Dashboard/successNotification.tsx
import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, RefreshCw } from "lucide-react";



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
  duration = 5000,
}) => {
  const [timeLeft, setTimeLeft] = useState(Math.round(duration / 1000));

  useEffect(() => {
    if (!isVisible) return;
    
    setTimeLeft(Math.round(duration / 1000));
    
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          onClose();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isVisible, onClose, duration]);

  return (
    <AnimatePresence>
      {isVisible && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", stiffness: 400, damping: 28 }}
            className="w-full max-w-sm overflow-hidden rounded-[2rem] border shadow-2xl p-7 flex flex-col items-center text-center relative"
            style={{
              backgroundColor: "#F5F0E9",
              borderColor: "rgba(45, 106, 79, 0.2)",
            }}
          >
            {/* Animated check icon */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{
                type: "spring",
                stiffness: 300,
                damping: 20,
                delay: 0.15,
              }}
              className="mb-5 flex-shrink-0"
            >
              <div className="w-16 h-16 rounded-full flex items-center justify-center shadow-lg border"
                   style={{ backgroundColor: "rgba(45, 106, 79, 0.1)", borderColor: "rgba(45, 106, 79, 0.2)" }}>
                <CheckCircle className="w-9 h-9" style={{ color: "#2D6A4F" }} />
              </div>
            </motion.div>

            {/* Message content */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="space-y-2 mb-6"
            >
              <h3 className="text-xl font-extrabold tracking-tight" style={{ color: "#2D6A4F" }}>Project Created!</h3>
              <p className="font-semibold text-sm leading-relaxed" style={{ color: "#1B4332" }}>{message}</p>
              <p className="text-xs font-semibold" style={{ color: "rgba(45, 106, 79, 0.7)" }}>Your workspace and channels are ready.</p>
            </motion.div>

            {/* Okay Button with countdown */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onClose}
              className="w-full py-3 font-extrabold rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 text-sm text-white"
              style={{
                backgroundColor: "#2D6A4F",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "#1B4332"; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "#2D6A4F"; }}
            >
              <RefreshCw className="w-4 h-4" />
              Go to Dashboard ({timeLeft}s)
            </motion.button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default SuccessNotification;