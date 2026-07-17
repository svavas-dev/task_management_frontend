// src/pages/GuestView/Navbar.tsx

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import logoImg from "@/assets/Sthitih_Logo.png";

const navLinks = [
  { label: "Story", href: "#story" },
  { label: "Stakeholders", href: "#stakeholders" },
  // { label: "Pricing", href: "#pricing" },
];

const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleAnchorClick = (href: string) => {
    setMobileOpen(false);
    const el = document.querySelector(href);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <motion.nav
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed top-3 left-0 right-0 z-50 landing-navbar-glass transition-all duration-300 ${
        scrolled
          ? "bg-[#FAF9F6]/95 border-b border-[#2D6A4F]/10 shadow-lg shadow-[#1B4332]/5"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-[1800px] mx-auto px-6 sm:px-10 lg:px-16">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo on top-left */}
          <motion.div
            className="flex items-center gap-3 cursor-pointer"
            whileHover={{ scale: 1.02 }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            <img
              src={logoImg}
              alt="Sthitih Logo"
              className="h-20 sm:h-18 w-auto object-contain"
            />
          </motion.div>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <button
                key={link.label}
                onClick={() => handleAnchorClick(link.href)}
                className="px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 cursor-pointer text-[#1B4332]/85 hover:text-[#1B4332] hover:bg-[#2D6A4F]/10"
              >
                {link.label}
              </button>
            ))}
          </div>

          {/* Desktop CTA Buttons */}
          <div className="hidden md:flex items-center gap-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/request-quote")}
              className="px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 cursor-pointer text-[#1B4332] bg-[#FAF9F6] border border-[#1B4332]/25 hover:bg-[#1B4332]/10"
            >
              Request Quote
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/login")}
              className="px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 cursor-pointer text-[#1B4332] border border-[#1B4332]/25 hover:bg-[#1B4332]/10"
            >
              Sign In
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/register")}
              className="px-5 py-2.5 rounded-xl text-sm font-bold text-white cursor-pointer bg-gradient-to-r from-[#2D6A4F] to-[#1B4332] hover:shadow-lg hover:shadow-[#2D6A4F]/20 transition-all duration-300"
            >
              Get Started
            </motion.button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden p-2 rounded-lg cursor-pointer text-[#1B4332]"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <motion.div
        initial={false}
        animate={mobileOpen ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="md:hidden overflow-hidden bg-[#FAF9F6] border-b border-[#2D6A4F]/10 shadow-xl"
      >
        <div className="px-4 py-4 space-y-2">
          {navLinks.map((link) => (
            <button
              key={link.label}
              onClick={() => handleAnchorClick(link.href)}
              className="block w-full text-left px-4 py-3 rounded-xl text-[#1B4332]/85 hover:text-[#1B4332] hover:bg-[#2D6A4F]/10 text-sm font-semibold transition-all cursor-pointer"
            >
              {link.label}
            </button>
          ))}
          <div className="pt-3 border-t border-[#2D6A4F]/10 flex flex-col gap-2">
            <button
              onClick={() => { setMobileOpen(false); navigate("/request-quote"); }}
              className="px-4 py-3 rounded-xl text-[#1B4332] bg-[#FAF9F6] border border-[#1B4332]/25 text-sm font-bold text-center hover:bg-[#1B4332]/10 transition-all cursor-pointer"
            >
              Request Quote
            </button>
            <button
              onClick={() => { setMobileOpen(false); navigate("/login"); }}
              className="px-4 py-3 rounded-xl text-[#1B4332] border border-[#1B4332]/25 text-sm font-bold text-center hover:bg-[#1B4332]/10 transition-all cursor-pointer"
            >
              Sign In
            </button>
            <button
              onClick={() => { setMobileOpen(false); navigate("/register"); }}
              className="px-4 py-3 rounded-xl text-white text-sm font-bold text-center cursor-pointer bg-gradient-to-r from-[#2D6A4F] to-[#1B4332] transition-all"
            >
              Get Started
            </button>
          </div>
        </div>
      </motion.div>
    </motion.nav>
  );
};

export default Navbar;
