// src/pages/GuestView/FooterSection.tsx

import React from "react";
import { Heart, Mail, MapPin, Globe } from "lucide-react";

const FooterSection: React.FC = () => {
  const handleAnchorClick = (href: string) => {
    if (href.startsWith("#")) {
      const el = document.querySelector(href);
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <footer className="relative bg-[#1B4332] text-[#FAF9F6] overflow-hidden" style={{ fontFamily: "Arial, Helvetica, sans-serif" }}>
      {/* Top wave divider */}
      <div className="absolute top-0 left-0 right-0 -translate-y-[98%]">
        <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
          <path
            d="M0 60L48 55C96 50 192 40 288 35C384 30 480 30 576 32C672 34 768 38 864 40C960 42 1056 42 1152 38C1248 34 1344 26 1392 22L1440 18V60H0Z"
            fill="#1B4332"
          />
        </svg>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8 text-left">
        {/* Filled Footer Columns Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
          
          {/* Column 1: Sthitih About */}
          <div className="lg:col-span-2 space-y-4">
            <span className="text-2xl font-black tracking-wider text-white block">Sthitih</span>
            <p className="text-white/80 text-sm leading-relaxed max-w-sm font-bold">
              Let's Build Your Project Emphatically. Sthitih integrates interactive Project Charters, fluid Kanban boards, and team velocity metrics into a comprehensive collaborative platform.
            </p>
          </div>

          {/* Column 2: Platform Map */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-widest text-[#FAF9F6]/40">
              Platform
            </h4>
            <ul className="space-y-2">
              {[
                { label: "Features", href: "#features" },
                { label: "Testimonials", href: "#testimonials" },
                { label: "Pricing Options", href: "#pricing" },
              ].map((link, i) => (
                <li key={i}>
                  <button
                    onClick={() => handleAnchorClick(link.href)}
                    className="text-xs text-[#FAF9F6]/80 hover:text-[#BFB09C] transition-colors font-bold cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Resource Map */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-widest text-[#FAF9F6]/40">
              Resources
            </h4>
            <ul className="space-y-2 text-xs font-bold text-[#FAF9F6]/80">
              <li>
                <span className="hover:text-[#BFB09C] cursor-pointer">Interactive Docs</span>
              </li>
              <li>
                <span className="hover:text-[#BFB09C] cursor-pointer">Developer Guides</span>
              </li>
              <li>
                <span className="hover:text-[#BFB09C] cursor-pointer">Support Center</span>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Locations */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-widest text-[#FAF9F6]/40">
              Contact Us
            </h4>
            <ul className="space-y-2 text-xs font-bold text-[#FAF9F6]/80">
              <li className="flex items-center gap-2">
                <Mail size={12} className="text-[#BFB09C]" />
                <span>support@sthitih.org</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin size={12} className="text-[#BFB09C]" />
                <span>Pune, India</span>
              </li>
              <li className="flex items-center gap-2">
                <Globe size={12} className="text-[#BFB09C]" />
                <span>www.sthitih.com</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom row copyright custom signature line */}
        <div className="border-t border-[#FAF9F6]/10 pt-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-[#FAF9F6]/60 font-bold">
              Made by SVAVAS TECHNOLOGIES PRIVATE LIMITED.
            </p>
            <p className="flex items-center gap-1.5 text-xs text-[#FAF9F6]/60 font-bold">
              Made with <Heart size={12} className="text-[#BFB09C] fill-[#BFB09C]" /> for teams everywhere
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default FooterSection;
