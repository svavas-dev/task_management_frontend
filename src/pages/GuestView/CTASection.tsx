// src/pages/GuestView/CTASection.tsx

import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";

const CTASection: React.FC = () => {
  const navigate = useNavigate();

  return (
    <section className="relative py-24 sm:py-32 overflow-hidden">
      {/* Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#264653] via-[#2A9D8F] to-[#264653] landing-gradient-bg" />

      {/* Decorative Elements */}
      <div
        className="landing-orb-1 absolute top-[20%] left-[5%] w-64 h-64 rounded-full opacity-10 blur-3xl pointer-events-none"
        style={{ background: "radial-gradient(circle, #E9C46A, transparent 70%)" }}
      />
      <div
        className="landing-orb-2 absolute bottom-[10%] right-[10%] w-80 h-80 rounded-full opacity-10 blur-3xl pointer-events-none"
        style={{ background: "radial-gradient(circle, #FF8C42, transparent 70%)" }}
      />

      {/* Pattern overlay */}
      <div className="absolute inset-0 opacity-5">
        <div
          className="w-full h-full"
          style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, rgba(255,255,255,0.3) 1px, transparent 0)`,
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm
                          text-[#E9C46A] text-xs font-bold uppercase tracking-widest mb-8">
            <Sparkles size={14} />
            Start Today
          </div>

          {/* Headline */}
          <h2 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-black text-white tracking-tight mb-6 leading-tight">
            Ready to Build Your
            <br />
            <span className="bg-gradient-to-r from-[#E9C46A] to-[#FF8C42] bg-clip-text text-transparent">
              Project Empire?
            </span>
          </h2>

          {/* Subtitle */}
          <p className="text-lg sm:text-xl text-white/60 max-w-2xl mx-auto mb-10 font-medium leading-relaxed">
            Join Sthitih and experience project management the way it should be — clear, collaborative, and empowering.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <motion.button
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate("/register")}
              className="group px-10 py-4 rounded-2xl text-[#264653] font-bold text-lg cursor-pointer
                         bg-gradient-to-r from-[#E9C46A] to-[#FF8C42]
                         hover:shadow-2xl hover:shadow-[#FF8C42]/30
                         transition-all duration-300
                         flex items-center gap-3"
            >
              Start Your Project Journey
              <ArrowRight
                size={20}
                className="group-hover:translate-x-1 transition-transform duration-300"
              />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate("/login")}
              className="px-10 py-4 rounded-2xl text-white font-semibold text-lg cursor-pointer
                         border-2 border-white/20 hover:border-white/40
                         hover:bg-white/10
                         transition-all duration-300"
            >
              Sign In
            </motion.button>
          </div>

          {/* Trust note */}
          <p className="mt-8 text-sm text-white/30 font-medium">
            Free to get started • No credit card required
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default CTASection;
