import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, AlertTriangle, X, CheckCircle, ArrowRight } from 'lucide-react';

export interface RuleViolationAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  violations: string[];
  remedyGuide?: string;
}

export const RuleViolationAlertModal: React.FC<RuleViolationAlertModalProps> = ({
  isOpen,
  onClose,
  title = "Team Creation Blocked by Event Governance Policy",
  violations,
  remedyGuide = "Please adjust your team members or role assignments to satisfy all event policy requirements before re-submitting.",
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="relative w-full max-w-lg bg-white rounded-3xl border border-rose-200 shadow-2xl overflow-hidden"
        >
          {/* Top Red Header */}
          <div className="px-6 py-5 bg-gradient-to-r from-rose-700 via-rose-600 to-rose-800 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-white shrink-0">
                <ShieldAlert className="w-6 h-6 stroke-[2.2]" />
              </div>
              <div>
                <span className="text-[10px] font-black tracking-widest uppercase bg-white/20 px-2 py-0.5 rounded text-white/90">
                  Governance Policy Gate
                </span>
                <h3 className="text-base font-black text-white leading-snug mt-0.5">
                  {title}
                </h3>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body Content */}
          <div className="p-6 space-y-5 bg-[#FAF9F6]">
            <div className="p-4 rounded-2xl bg-rose-50/80 border border-rose-200/80 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-rose-900 uppercase tracking-wide">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>Detected Governance Violations ({violations.length})</span>
              </div>

              <ul className="space-y-2 text-xs font-semibold text-stone-800">
                {violations.map((violation, index) => (
                  <li key={index} className="flex items-start gap-2 bg-white p-3 rounded-xl border border-rose-100 shadow-sm">
                    <span className="w-5 h-5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5">
                      {index + 1}
                    </span>
                    <span className="leading-relaxed text-rose-950">{violation}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Actionable Remedy Instructions */}
            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/70 text-amber-900 space-y-1.5 text-xs font-medium">
              <div className="font-bold flex items-center gap-1.5 text-amber-950 text-xs">
                <CheckCircle className="w-4 h-4 text-amber-700 shrink-0" />
                <span>How to Fix:</span>
              </div>
              <p className="text-stone-700 leading-relaxed text-[11px] pl-5">
                {remedyGuide}
              </p>
            </div>

            {/* Footer Action */}
            <div className="pt-2 flex justify-end">
              <button
                onClick={onClose}
                className="px-6 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold shadow-md transition-all flex items-center gap-2"
              >
                <span>Understand & Edit Team Roles</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
