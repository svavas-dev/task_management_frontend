// src/pages/GuestView/TestimonialsSection.tsx

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Quote, ChevronLeft, ChevronRight, MessageSquare, Send } from "lucide-react";
import { toast } from "react-hot-toast";

interface Testimonial {
  name: string;
  role: string;
  quote: string;
  initials: string;
  gradient: string;
}

const initialTestimonials: Testimonial[] = [
  {
    name: "Arjun Mehta",
    role: "Project Leader",
    quote:
      "Sthitih transformed how our team manages projects. The charter system ensures everyone's aligned from day one, and the Kanban boards keep us focused.",
    initials: "AM",
    gradient: "from-[#2D6A4F] to-[#1B4332]",
  },
  {
    name: "Priya Sharma",
    role: "Technical Mentor",
    quote:
      "As a mentor, I can oversee multiple projects effortlessly. The governance tools and analytics give me deep visibility without micromanaging.",
    initials: "PS",
    gradient: "from-[#1B4332] to-[#BFB09C]",
  },
  {
    name: "Rahul Verma",
    role: "Team Member",
    quote:
      "The sprint manager and task tracking are incredibly intuitive. I always know exactly what's expected of me and when things are due.",
    initials: "RV",
    gradient: "from-[#2D6A4F] to-[#BFB09C]",
  },
];

const TestimonialsSection: React.FC = () => {
  const [list, setList] = useState<Testimonial[]>(initialTestimonials);
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Form states
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [quote, setQuote] = useState("");

  const next = useCallback(() => {
    setCurrent((prev) => (prev + 1) % list.length);
  }, [list.length]);

  const prev = () => {
    setCurrent((prev) => (prev - 1 + list.length) % list.length);
  };

  // Auto-rotate every 5 seconds
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [isPaused, next]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !role.trim() || !quote.trim()) {
      toast.error("Please fill in all fields");
      return;
    }

    const initials = name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

    const newTestimonial: Testimonial = {
      name,
      role,
      quote,
      initials: initials || "U",
      gradient: "from-[#2D6A4F] to-[#1B4332]",
    };

    setList((prev) => [...prev, newTestimonial]);
    setName("");
    setRole("");
    setQuote("");
    toast.success("Thank you! Your testimonial has been added.");
    setCurrent(list.length); // switch to the newly added one
  };

  const testimonial = list[current] || list[0];

  return (
    <section id="testimonials" className="relative py-12 bg-[#FAF9F6] overflow-hidden" style={{ fontFamily: "Arial, Helvetica, sans-serif" }}>
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-10"
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-[#2D6A4F]/10 text-[#1B4332] text-xs font-black uppercase tracking-widest mb-3">
            User Testimonials
          </span>
          <h2 className="text-3xl font-black text-[#1B4332] tracking-tight">
            What Teams Say About <span className="text-[#2D6A4F]">Sthitih</span>
          </h2>
        </motion.div>

        {/* Carousel & Add Form side-by-side */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
          
          {/* Left Column: Carousel */}
          <div 
            className="flex flex-col justify-between p-6 sm:p-8 rounded-3xl bg-[#BFB09C] border border-[#2D6A4F]/15 shadow-xl shadow-[#1B4332]/5 h-full relative"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            {/* Quote Icon */}
            <div className="absolute top-6 right-8 opacity-10 pointer-events-none">
              <Quote size={56} className="text-[#1B4332]" />
            </div>

            <div className="flex-1 flex flex-col justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.4 }}
                  className="space-y-6"
                >
                  <p className="text-base sm:text-lg text-[#2C1810] font-bold leading-relaxed italic text-left">
                    "{testimonial?.quote}"
                  </p>
                  
                  <div className="flex items-center gap-4 text-left">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${testimonial?.gradient} flex items-center justify-center text-white font-black text-sm shadow-md`}>
                      {testimonial?.initials}
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-[#1B4332]">
                        {testimonial?.name}
                      </h4>
                      <p className="text-xs text-[#1B4332]/75 font-bold">
                        {testimonial?.role}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Navigation row inside card */}
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-[#2D6A4F]/10">
              {/* Dots */}
              <div className="flex items-center gap-1.5">
                {list.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrent(i)}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      i === current ? "w-6 bg-[#1B4332]" : "w-1.5 bg-[#1B4332]/20 hover:bg-[#1B4332]/40"
                    }`}
                  />
                ))}
              </div>

              {/* Arrows */}
              <div className="flex items-center gap-2">
                <button
                  onClick={prev}
                  className="w-8 h-8 rounded-lg bg-white/70 border border-[#2D6A4F]/10 flex items-center justify-center text-[#1B4332] hover:bg-[#1B4332] hover:text-white transition-all cursor-pointer"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={next}
                  className="w-8 h-8 rounded-lg bg-white/70 border border-[#2D6A4F]/10 flex items-center justify-center text-[#1B4332] hover:bg-[#1B4332] hover:text-white transition-all cursor-pointer"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Share testimonial Form */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white/60 border border-[#2D6A4F]/15 shadow-xl shadow-[#1B4332]/5 flex flex-col justify-between">
            <div className="text-left space-y-2 mb-4">
              <div className="flex items-center gap-2 text-[#1B4332] font-black text-sm">
                <MessageSquare size={16} className="text-[#2D6A4F]" />
                Share Your Experience
              </div>
              <p className="text-xs text-[#2C1810] font-bold">
                Let others know how Sthitih is helping your team build projects.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5 text-left">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-[#1B4332] uppercase tracking-wider block">Your Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Arjun Mehta"
                    className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#2D6A4F]/15 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#2D6A4F] text-[#1B4332] font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-[#1B4332] uppercase tracking-wider block">Your Role</label>
                  <input
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="Project Leader"
                    className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#2D6A4F]/15 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#2D6A4F] text-[#1B4332] font-bold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-black text-[#1B4332] uppercase tracking-wider block">Your Review</label>
                <textarea
                  value={quote}
                  onChange={(e) => setQuote(e.target.value)}
                  placeholder="It changed how we handle deadlines..."
                  rows={3}
                  className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#2D6A4F]/15 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#2D6A4F] text-[#1B4332] font-bold resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#2D6A4F] to-[#1B4332] text-white font-black text-xs flex items-center justify-center gap-2 hover:shadow-lg transition-all cursor-pointer"
              >
                <Send size={12} />
                Submit Testimonial
              </button>
            </form>
          </div>

        </div>

      </div>
    </section>
  );
};

export default TestimonialsSection;
