// src/pages/GuestView/PricingSection.tsx

import React from "react";
import { motion } from "framer-motion";
import { Check, Shield } from "lucide-react";

const tiers = [
  {
    name: "Student Plan",
    price: "₹15",
    period: "per student/month",
    subtext: "(just 49 paise per student/day)",
    description: "Tailored workspace features for academic project execution.",
    features: [
      "Custom Project Charter framework",
      "Interactive workspace milestones",
      "Integrated initiative tracking",
      "Team collaboration hubs",
      "Standard document logs",
    ],
    buttonText: "Start Now",
    borderColor: "border-[#2D6A4F]/35 shadow-lg shadow-[#1B4332]/5",
    buttonStyle: "text-white bg-gradient-to-r from-[#2D6A4F] to-[#1B4332] hover:shadow-md",
    featured: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "Institutional layout",
    subtext: "Contact for pricing",
    description: "Complete governance and custom tools for large institutions.",
    features: [
      "Custom framework integrations",
      "Advanced Mentor & Advisor portals",
      "Ecosystem activity logging",
      "Unlimited member management",
      "Institutional compliance logs",
      "Priority assistance support",
    ],
    buttonText: "Contact Us Directly",
    borderColor: "border-[#2D6A4F]/10",
    buttonStyle: "text-[#1B4332] border border-[#1B4332] hover:bg-[#1B4332]/10",
    featured: false,
  },
];

const PricingSection: React.FC = () => {
  return (
    <section id="pricing" className="relative py-16 sm:py-24 bg-[#FAF9F6] overflow-hidden" style={{ fontFamily: "Arial, Helvetica, sans-serif" }}>
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-[#2D6A4F]/10 text-[#1B4332] text-xs font-black uppercase tracking-widest mb-3">
            Pricing Plans
          </span>
          <h2 className="text-3xl font-black text-[#1B4332] tracking-tight">
            Flexible Plans for Any <span className="text-[#2D6A4F]">Ecosystem</span>
          </h2>
        </motion.div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto items-stretch">
          {tiers.map((tier, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className={`relative rounded-3xl p-8 flex flex-col justify-between border bg-[#BFB09C]/45 ${tier.borderColor} transition-all duration-300`}
            >
              {tier.featured && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[#1B4332] text-white text-[9px] font-black uppercase tracking-widest flex items-center gap-1 shadow-md">
                  <Shield size={10} /> Recommended
                </span>
              )}

              {/* Title & Price Header */}
              <div className="space-y-4 text-left">
                <div>
                  <h3 className="text-xl font-black text-[#1B4332]">{tier.name}</h3>
                  <p className="text-xs text-[#2C1810] font-bold mt-1 min-h-[32px]">{tier.description}</p>
                </div>
                <div className="space-y-1">
                  <div className="flex items-baseline gap-1 text-[#1B4332]">
                    <span className="text-4xl font-black">{tier.price}</span>
                    <span className="text-xs font-black uppercase tracking-wide opacity-80">{tier.period}</span>
                  </div>
                  <p className="text-[10px] text-[#2D6A4F] font-black">{tier.subtext}</p>
                </div>
                
                {/* Features Divider */}
                <div className="border-t border-[#2D6A4F]/10 pt-4 space-y-3.5">
                  {tier.features.map((feature, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-xs font-bold text-[#1B4332]">
                      <Check size={14} className="text-[#2D6A4F] flex-shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Select Button */}
              <div className="pt-8">
                <button
                  className={`w-full py-3 rounded-xl text-xs font-black transition-all duration-300 cursor-pointer ${tier.buttonStyle}`}
                >
                  {tier.buttonText}
                </button>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default PricingSection;
