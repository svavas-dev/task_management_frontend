// src/pages/GuestView/StatsSection.tsx

import React, { useState, useEffect, useRef } from "react";
import { motion, useInView } from "framer-motion";

interface StatItem {
  value: number;
  suffix: string;
  label: string;
  color: string;
}

const stats: StatItem[] = [
  { value: 500, suffix: "+", label: "Projects Managed", color: "#FF8C42" },
  { value: 10000, suffix: "+", label: "Tasks Completed", color: "#2A9D8F" },
  { value: 2000, suffix: "+", label: "Team Members", color: "#E76F51" },
  { value: 99, suffix: "%", label: "Uptime Reliability", color: "#2D6A4F" },
];

const CountUp: React.FC<{ target: number; suffix: string; color: string; inView: boolean }> = ({
  target,
  suffix,
  color,
  inView,
}) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView) return;

    let start = 0;
    const duration = 2000;
    const increment = target / (duration / 16);
    let rafId: number;

    const step = () => {
      start += increment;
      if (start >= target) {
        setCount(target);
        return;
      }
      setCount(Math.floor(start));
      rafId = requestAnimationFrame(step);
    };

    // Small delay for visual effect
    const timeout = setTimeout(() => {
      rafId = requestAnimationFrame(step);
    }, 200);

    return () => {
      clearTimeout(timeout);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [inView, target]);

  const formatNumber = (n: number) => {
    if (n >= 10000) return `${(n / 1000).toFixed(0)}K`;
    if (n >= 1000) return n.toLocaleString();
    return n.toString();
  };

  return (
    <span
      className="text-5xl sm:text-6xl lg:text-7xl font-black tabular-nums landing-count-animate"
      style={{ color }}
    >
      {formatNumber(count)}
      {suffix}
    </span>
  );
};

const StatsSection: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="stats" className="relative py-24 sm:py-32 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#F4F1DE] via-[#E9C46A]/10 to-[#F4F1DE]" />

      {/* Decorative orbs */}
      <div className="landing-orb-2 absolute top-[10%] left-[5%] w-60 h-60 rounded-full opacity-10 blur-3xl pointer-events-none"
        style={{ background: "radial-gradient(circle, #FF8C42, transparent 70%)" }}
      />
      <div className="landing-orb-3 absolute bottom-[10%] right-[5%] w-72 h-72 rounded-full opacity-10 blur-3xl pointer-events-none"
        style={{ background: "radial-gradient(circle, #2A9D8F, transparent 70%)" }}
      />

      <div ref={ref} className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16 sm:mb-20"
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-[#FF8C42]/10 text-[#FF8C42] text-xs font-bold uppercase tracking-widest mb-4">
            By The Numbers
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#264653] tracking-tight mb-4">
            Trusted by{" "}
            <span className="bg-gradient-to-r from-[#2A9D8F] to-[#2D6A4F] bg-clip-text text-transparent">
              Growing Teams
            </span>
          </h2>
          <p className="text-lg text-[#264653]/60 max-w-2xl mx-auto font-medium">
            Join teams who are already building better projects with Sthitih.
          </p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{
                duration: 0.5,
                delay: index * 0.1,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="text-center p-6 sm:p-8 rounded-2xl bg-white/60 backdrop-blur-sm border border-white/60
                         hover:bg-white/80 hover:shadow-lg hover:shadow-[#264653]/5
                         transition-all duration-500"
            >
              <CountUp
                target={stat.value}
                suffix={stat.suffix}
                color={stat.color}
                inView={isInView}
              />
              <p className="mt-3 text-sm sm:text-base font-semibold text-[#264653]/60">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsSection;
