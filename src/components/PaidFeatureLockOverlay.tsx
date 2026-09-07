import React from 'react';
import ReactDOM from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Lock,
  ArrowLeft,
  Mail,
  MessageSquare,
  FileText,
  CheckCircle2,
  FolderPlus,
  UserPlus,
  X,
} from 'lucide-react';
import { toast } from 'react-hot-toast';

export type PaidFeatureType = 'chatroom' | 'formBuilder' | 'createProject' | 'joinProject';

interface PaidFeatureLockOverlayProps {
  feature: PaidFeatureType;
  children?: React.ReactNode;
}

const getFeatureConfig = (feature: PaidFeatureType) => {
  switch (feature) {
    case 'chatroom':
      return {
        badge: 'Enterprise Add-On • Paid Version',
        title: 'Chatroom & Realtime Messaging',
        subtitle:
          'Interactive discussion channels, thread replies, and direct messaging are premium features currently available exclusively under the paid edition.',
        icon: MessageSquare,
        highlights: [
          'Realtime multi-channel group & direct messaging',
          'Pinned messages, conversation threads & file attachments',
          'Custom channel moderation, permissions & mention notifications',
        ],
      };
    case 'createProject':
      return {
        badge: 'Enterprise Add-On • Paid Version',
        title: 'Project Creation & Standalone Workspaces',
        subtitle:
          'Creating custom standalone institutional projects, workspace charters, and task boards are premium features currently available exclusively under the paid edition.',
        icon: FolderPlus,
        highlights: [
          'Collaborative standalone workspace creation with custom templates',
          'Role-based access control, task boards & milestone tracking',
          'Enterprise institutional audit logs & export capabilities',
        ],
      };
    case 'joinProject':
      return {
        badge: 'Enterprise Add-On • Paid Version',
        title: 'Join Standalone Project by Code',
        subtitle:
          'Joining standalone institutional projects via join codes or direct invitation is a premium feature currently available exclusively under the paid edition.',
        icon: UserPlus,
        highlights: [
          'Direct project invite code redemption & multi-organization collaboration',
          'Instant workspace synchronization & shared deliverables tracking',
          'Enterprise member onboarding & permission delegation',
        ],
      };
    case 'formBuilder':
    default:
      return {
        badge: 'Enterprise Add-On • Paid Version',
        title: 'Custom Form Builder & Surveys',
        subtitle:
          'Dynamic multi-step form creation, response collection, and analytics tracking are premium features currently available exclusively under the paid edition.',
        icon: FileText,
        highlights: [
          'Drag-and-drop form designer with rich input field types',
          'Submission tracking, CSV exports & detailed response analytics',
          'Embeddable public forms with custom branding and validation',
        ],
      };
  }
};

export const PaidFeatureLockOverlay: React.FC<PaidFeatureLockOverlayProps> = ({
  feature,
  children,
}) => {
  const navigate = useNavigate();
  const config = getFeatureConfig(feature);
  const IconComp = config.icon;

  const handleContactSupport = () => {
    toast.success('Opening mailing app for services@sthitih.com');
    window.location.href = 'mailto:services@sthitih.com?subject=Upgrade%20to%20Paid%20Edition%20-%20' + encodeURIComponent(config.title);
  };

  const handleGoBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/participant-dashboard');
    }
  };

  return (
    <div className="relative w-full min-h-screen overflow-hidden">
      {/* ── BACKGROUND LAYER: RENDERED UI WITH PURE BLUR (NO WHITE WASH) ── */}
      <div 
        aria-hidden="true" 
        className="w-full min-h-screen filter blur-md pointer-events-none select-none overflow-hidden max-h-screen transition-all"
      >
        {children}
      </div>

      {/* ── FOREGROUND LAYER: FIXED PREMIUM LOCKED MODAL / BANNER ── */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-stone-950/40 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.24, ease: 'easeOut' }}
          className="relative max-w-lg w-full bg-white/95 backdrop-blur-xl rounded-3xl border-2 border-[#D8CFBC] shadow-2xl p-6 sm:p-8 space-y-6 overflow-hidden"
        >
          {/* Subtle decorative background gradient pill */}
          <div className="absolute -top-16 -right-16 w-36 h-36 bg-amber-200/40 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-36 h-36 bg-emerald-200/30 rounded-full blur-2xl pointer-events-none" />

          {/* Top Hero Icon */}
          <div className="flex items-center justify-between">
            <div className="relative">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-700 text-white flex items-center justify-center shadow-lg shadow-amber-600/20">
                <Lock className="w-7 h-7" />
              </div>
            </div>

            <span className="inline-flex items-center px-3 py-1 rounded-full bg-amber-100/80 border border-amber-300 text-amber-900 text-[10px] font-black uppercase tracking-wider shadow-2xs">
              <span>{config.badge}</span>
            </span>
          </div>

          {/* Content Headings */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-stone-500">
              <IconComp className="w-4 h-4 text-[#1B4332]" />
              <span>{config.title}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-stone-900 tracking-tight leading-snug">
              This Feature is Under the Paid Version
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 font-medium leading-relaxed">
              {config.subtitle}
            </p>
          </div>

          {/* Feature Highlights Card */}
          <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E8DFD1] space-y-2.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-stone-500 block">
              Unlocked in the Paid Edition:
            </span>
            <ul className="space-y-2">
              {config.highlights.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-stone-700 font-semibold leading-snug">
                  <CheckCircle2 className="w-4 h-4 text-[#2D6A4F] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
            <button
              type="button"
              onClick={handleGoBack}
              className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <button
              type="button"
              onClick={handleContactSupport}
              className="w-full sm:w-auto py-3 px-4 rounded-xl bg-white border border-[#D8CFBC] hover:bg-[#FAF7F2] text-stone-800 text-xs font-black shadow-2xs flex items-center justify-center gap-2 transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
            >
              <Mail className="w-4 h-4 text-[#8B5A2B]" />
              <span>Contact Sales</span>
            </button>
          </div>

          <p className="text-[10px] text-center text-stone-400 font-medium">
            Need immediate access for your institution? Contact your organization administrator or Sthitih Enterprise Sales.
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export interface PaidFeatureModalProps {
  isOpen: boolean;
  onClose: () => void;
  feature: PaidFeatureType;
}

export const PaidFeatureModal: React.FC<PaidFeatureModalProps> = ({
  isOpen,
  onClose,
  feature,
}) => {
  if (!isOpen) return null;

  const config = getFeatureConfig(feature);
  const IconComp = config.icon;

  const handleContactSupport = () => {
    toast.success('Opening mailing app for services@sthitih.com');
    window.location.href = 'mailto:services@sthitih.com?subject=Upgrade%20to%20Paid%20Edition%20-%20' + encodeURIComponent(config.title);
  };

  return ReactDOM.createPortal(
    <AnimatePresence>
      <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-stone-950/60 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 16 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          className="relative max-w-lg w-full bg-white rounded-3xl border-2 border-[#D8CFBC] shadow-2xl p-6 sm:p-8 space-y-6 overflow-hidden z-10 my-auto"
        >
          {/* Subtle decorative background gradient pill */}
          <div className="absolute -top-16 -right-16 w-36 h-36 bg-amber-200/40 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-36 h-36 bg-emerald-200/30 rounded-full blur-2xl pointer-events-none" />

          {/* Top Hero Icon & Close Button */}
          <div className="flex items-center justify-between">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-700 text-white flex items-center justify-center shadow-lg shadow-amber-600/20">
              <Lock className="w-7 h-7" />
            </div>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-amber-100/80 border border-amber-300 text-amber-900 text-[10px] font-black uppercase tracking-wider shadow-2xs">
                <span>{config.badge}</span>
              </span>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Content Headings */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-stone-500">
              <IconComp className="w-4 h-4 text-[#1B4332]" />
              <span>{config.title}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-stone-900 tracking-tight leading-snug">
              This Feature is Under the Paid Version
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 font-medium leading-relaxed">
              {config.subtitle}
            </p>
          </div>

          {/* Feature Highlights Card */}
          <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E8DFD1] space-y-2.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-stone-500 block">
              Unlocked in the Paid Edition:
            </span>
            <ul className="space-y-2">
              {config.highlights.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-stone-700 font-semibold leading-snug">
                  <CheckCircle2 className="w-4 h-4 text-[#2D6A4F] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-black shadow-2xs flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <span>Close</span>
            </button>

            <button
              type="button"
              onClick={handleContactSupport}
              className="w-full sm:w-auto py-3 px-5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
            >
              <Mail className="w-4 h-4 text-amber-300" />
              <span>Contact Sales</span>
            </button>
          </div>

          <p className="text-[10px] text-center text-stone-400 font-medium">
            Need immediate access for your institution? Contact your organization administrator or Sthitih Enterprise Sales.
          </p>
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body
  );
};

export default PaidFeatureLockOverlay;
