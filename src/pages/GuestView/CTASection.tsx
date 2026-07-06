// src/pages/GuestView/CTASection.tsx

import React from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const CTASection: React.FC = () => {
  const navigate = useNavigate();

  return (
    <section 
      className="relative py-16 sm:py-20 bg-[#FAF7F5] overflow-hidden border-b border-[#EEDDCC]/40 text-center"
      style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
    >
      {/* Background accents: Warm clay and gold glowing orbs */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full bg-gradient-to-tr from-[#993300]/5 to-transparent blur-3xl -z-10 pointer-events-none" />

      <div className="relative z-10 max-w-4xl mx-auto px-6 sm:px-10 lg:px-16">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-8"
        >
          {/* Main Headline with multi-brand gradient */}
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#993300] via-[#5E4B42] to-[#1B4332] tracking-tight leading-tight">
            Let's Build Your Projects Emphatically.
          </h2>



          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <button
              onClick={() => navigate("/register")}
              className="group px-8 py-3.5 rounded-2xl text-white font-black text-xs uppercase tracking-wider cursor-pointer
                         bg-gradient-to-r from-[#2D6A4F] to-[#1B4332]
                         hover:shadow-lg transition-all duration-300
                         flex items-center gap-2"
            >
              Get Started Now
              <ArrowRight
                size={14}
                className="group-hover:translate-x-0.5 transition-transform duration-300"
              />
            </button>

            <button
              onClick={() => navigate("/login")}
              className="px-8 py-3.5 rounded-2xl text-[#1B4332] font-black text-xs uppercase tracking-wider cursor-pointer
                         border-2 border-[#1B4332]/25 hover:border-[#1B4332]/50
                         hover:bg-[#1B4332]/5
                         transition-all duration-300"
            >
              Sign In
            </button>
          </div>

        </motion.div>
      </div>
    </section>
  );
};

export default CTASection;
