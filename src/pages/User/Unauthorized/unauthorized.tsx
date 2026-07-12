// src/pages/User/Unauthorized/unauthorized.tsx
import React from "react";
import { motion } from "framer-motion";
import { ShieldOff, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

const colors = {
  espresso: "#2C1810",
  weatheredSaddle: "#8B5A2B",
  desertSaddle: "#C66B3D",
  cream: "#FDF6E9",
  beige: "#FAF3E5",
};

const Unauthorized: React.FC = () => {
  const navigate = useNavigate();
  const auth = useAuth();

  const handleGoToDashboard = () => {
    // Navigate to the appropriate dashboard based on user roles
    if (auth.isMentorOrAdvisor && !auth.isNormalUser) {
      localStorage.setItem("activeView", "mentor");
      navigate(auth.mentorDashboardPath, { replace: true });
    } else {
      localStorage.setItem("activeView", "student");
      navigate("/user-dashboard", { replace: true });
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-6"
      style={{ backgroundColor: "#F9FAFB" }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center max-w-md"
      >
        {/* Shield Icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="w-24 h-24 mx-auto mb-8 rounded-3xl flex items-center justify-center"
          style={{
            background: `linear-gradient(135deg, ${colors.desertSaddle}15, ${colors.weatheredSaddle}10)`,
            border: `2px solid ${colors.desertSaddle}20`,
          }}
        >
          <ShieldOff
            className="w-10 h-10"
            style={{ color: colors.desertSaddle }}
          />
        </motion.div>

        {/* Title */}
        <h1
          className="text-3xl font-black tracking-tight mb-3"
          style={{ color: colors.espresso, letterSpacing: "-0.02em" }}
        >
          Access Denied
        </h1>

        {/* Description */}
        <p
          className="text-sm leading-relaxed mb-8 max-w-sm mx-auto"
          style={{ color: colors.weatheredSaddle }}
        >
          You don't have permission to access this page. This area is restricted
          based on your current role assignments across projects.
        </p>

        {/* Go to Dashboard Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleGoToDashboard}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold transition-all duration-200"
          style={{
            backgroundColor: colors.espresso,
            color: colors.cream,
          }}
        >
          <ArrowLeft className="w-4 h-4" />
          Go to My Dashboard
        </motion.button>
      </motion.div>
    </div>
  );
};

export default Unauthorized;
