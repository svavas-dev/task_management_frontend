// src/pages/GuestView/PricingSection.tsx

import React from "react";
import { motion } from "framer-motion";

const PricingSection: React.FC = () => {
  return (
    <section 
      id="pricing" 
      className="relative py-16 sm:py-20 bg-[#FAF9F6] overflow-hidden border-b border-[#EEDDCC]/40" 
      style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
    >
      <div className="absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none" />
      
      <div className="relative z-10 max-w-[1550px] mx-auto px-6 sm:px-10 lg:px-16 w-full flex items-center justify-center">
        
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-5xl rounded-[36px] bg-[#BFB09C]/15 border-2 border-dashed border-[#993300]/25 shadow-xl p-8 sm:p-12 relative overflow-hidden group hover:shadow-2xl transition-all duration-300"
        >


          <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-center justify-between">
            
            {/* Left Side: Premium Ticket Price Callout (35% width) */}
            <div className="w-full lg:w-[35%] text-center lg:text-left space-y-3.5 border-b lg:border-b-0 lg:border-r border-[#BFB09C]/40 pb-6 lg:pb-0 lg:pr-8 flex flex-col justify-center">

              
              <div className="flex flex-col items-center lg:items-start leading-none">
                <span className="text-6xl sm:text-7xl lg:text-8xl font-black text-[#1B4332] tracking-tighter leading-none">
                  ₹0.49
                </span>
                <span className="text-[10px] sm:text-xs font-black uppercase tracking-[0.25em] text-[#993300] mt-2 block">
                  per student / day
                </span>
              </div>
            </div>

            {/* Right Side: Copy & Call To Action (65% width) */}
            <div className="w-full lg:w-[65%] text-left space-y-4">
              <h3 className="text-xl sm:text-2xl font-black text-[#3E2C20] leading-snug">
                That's all it takes to keep great innovations alive—long enough to change the world.
              </h3>
              
              <p className="text-xs sm:text-sm text-[#5E4B42] font-semibold leading-relaxed text-justify">
                Instead of spending lakhs funding projects that quietly disappear, invest less than ₹0.49/day to preserve every idea, every document, every experiment, and every lesson learned.
              </p>

              <div className="pt-2">
                <button className="w-full sm:w-auto bg-[#1B4332] text-white px-8 py-3.5 rounded-2xl text-[10.5px] font-black uppercase tracking-wider hover:bg-[#2D6A4F] hover:shadow-lg transition-all duration-300">
                  Activate Campus Continuity
                </button>
              </div>
            </div>

          </div>

        </motion.div>

      </div>
    </section>
  );
};

export default PricingSection;
