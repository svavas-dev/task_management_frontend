// src/pages/GuestView/FooterSection.tsx

import React from "react";
import { Heart, Mail, MapPin, Globe, Linkedin, Twitter, Instagram, Facebook } from "lucide-react";
import logoImg from "@/assets/Sthitih_Logo.png";

const FooterSection: React.FC = () => {
  const handleAnchorClick = (href: string) => {
    if (href.startsWith("#")) {
      const el = document.querySelector(href);
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <footer className="relative bg-gradient-to-br from-[#1B4332] to-[#396845] text-[#FAF9F6] overflow-hidden">
      {/* Top wave divider */}
      <div className="absolute top-0 left-0 right-0 -translate-y-[98%]">
        <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
          <path
            d="M0 60L48 55C96 50 192 40 288 35C384 30 480 30 576 32C672 34 768 38 864 40C960 42 1056 42 1152 38C1248 34 1344 26 1392 22L1440 18V60H0Z"
            fill="#1B4332"
          />
        </svg>
      </div>

      <div className="max-w-[1800px] mx-auto px-6 sm:px-10 lg:px-16 pt-20 pb-12 text-left">
        {/* Filled Footer Columns Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          
          {/* Column 1: Sthitih Logo & Socials */}
          <div className="lg:col-span-2 flex flex-col items-center lg:items-start justify-start">
            <div className="flex flex-col items-center w-full max-w-[230px]">
              <div className="mb-6 flex justify-center w-full">
                <img
                  src={logoImg}
                  alt="Sthitih Logo"
                  className="h-14 sm:h-16 w-auto object-contain brightness-0 invert"
                />
              </div>
              
              {/* Subtle faint horizontal line */}
              <div className="w-full border-t border-[#FAF9F6]/15 mb-4" />

              <div className="flex justify-between items-center w-full">
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-[#BFB09C] hover:text-[#1B4332] transition-colors cursor-pointer"
                >
                  <Linkedin size={16} />
                </a>
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-[#BFB09C] hover:text-[#1B4332] transition-colors cursor-pointer"
                >
                  <Twitter size={16} />
                </a>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-[#BFB09C] hover:text-[#1B4332] transition-colors cursor-pointer"
                >
                  <Instagram size={16} />
                </a>
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-[#BFB09C] hover:text-[#1B4332] transition-colors cursor-pointer"
                >
                  <Facebook size={16} />
                </a>
              </div>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs sm:text-sm font-bold uppercase tracking-widest text-[#FAF9F6]/50">
              Quick Links
            </h4>
            <ul className="space-y-2">
              {[
                { label: "Story", href: "#story" },
                { label: "Stakeholders", href: "#stakeholders" },
                // { label: "Pricing", href: "#pricing" },
              ].map((link, i) => (
                <li key={i}>
                  <button
                    onClick={() => handleAnchorClick(link.href)}
                    className="text-sm text-[#FAF9F6]/80 hover:text-[#BFB09C] transition-colors font-medium cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Contact & Locations */}
          <div className="space-y-3">
            <h4 className="text-xs sm:text-sm font-bold uppercase tracking-widest text-[#FAF9F6]/50">
              Contact Us
            </h4>
            <ul className="space-y-2 text-sm font-medium text-[#FAF9F6]/80">
              <li className="flex items-center gap-2">
                <Mail size={12} className="text-[#BFB09C]" />
                <span>support@sthitih.com</span>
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
            <p className="text-xs sm:text-sm text-[#FAF9F6]/60 font-normal">
              DEVELOPED BY SVAVAS TECHNOLOGIES PRIVATE LIMITED.
            </p>
            <p className="flex items-center gap-1.5 text-xs sm:text-sm text-[#FAF9F6]/60 font-normal">
              Made with <Heart size={12} className="text-[#FF0303] fill-[#FF0303]" /> for teams everywhere
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default FooterSection;
