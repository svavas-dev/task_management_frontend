import React from 'react';
import { AlertOctagon, ArrowLeft, Mail, ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface DisqualifiedEventOverlayProps {
  status: 'disqualified' | 'rejected' | string;
  reason?: string;
  teamName?: string;
  eventName?: string;
  onAction?: () => void;
}

export const DisqualifiedEventOverlay: React.FC<DisqualifiedEventOverlayProps> = ({
  status,
  reason,
  teamName,
  eventName,
  onAction,
}) => {
  const navigate = useNavigate();
  const isDisqualified = status === 'disqualified';

  const title = isDisqualified
    ? 'Team Disqualified from Event'
    : 'Team Registration Rejected';

  const defaultReason = isDisqualified
    ? 'Your team has been disqualified from participating in this event by the organizing administration.'
    : 'Your team registration was not approved by the event coordinator.';

  const handleReturn = () => {
    if (onAction) {
      onAction();
    } else {
      navigate('/user-dashboard');
    }
  };

  return (
    <div className="fixed inset-0 z-[99999] bg-stone-950/85 backdrop-blur-md flex items-center justify-center p-4 font-sans select-none animate-fadeIn">
      <div className="bg-[#1E293B] border border-white/10 shadow-2xl rounded-3xl p-6 sm:p-8 max-w-lg w-full text-center space-y-6 text-white relative overflow-hidden">
        {/* Decorative Top Glow */}
        <div
          className={`absolute -top-24 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full blur-3xl pointer-events-none ${
            isDisqualified ? 'bg-rose-500/20' : 'bg-amber-500/20'
          }`}
        />

        {/* Icon */}
        <div className="flex justify-center relative">
          <div
            className={`w-16 h-16 rounded-2xl flex items-center justify-center border shadow-lg ${
              isDisqualified
                ? 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
            }`}
          >
            {isDisqualified ? (
              <AlertOctagon className="w-9 h-9 animate-pulse" />
            ) : (
              <ShieldAlert className="w-9 h-9" />
            )}
          </div>
        </div>

        {/* Title & Scope */}
        <div className="space-y-1.5 relative">
          <h2 className="text-xl sm:text-2xl font-black tracking-tight">{title}</h2>
          <p className="text-xs text-slate-300 font-medium">
            {teamName && <span className="font-bold text-white">{teamName}</span>}
            {teamName && eventName && ' • '}
            {eventName && <span className="text-slate-400">{eventName}</span>}
          </p>
        </div>

        {/* Reason Box */}
        <div className="bg-slate-900/70 border border-white/5 rounded-2xl p-4 text-left space-y-1.5 relative">
          <span className="text-[10px] font-black tracking-wider uppercase text-slate-400 block">
            Official Reason from Event Committee
          </span>
          <p className="text-xs sm:text-sm text-slate-200 font-medium leading-relaxed break-words whitespace-pre-wrap">
            {reason || defaultReason}
          </p>
        </div>

        {/* Guidance Callout */}
        <div className="flex items-center justify-center gap-2 text-xs text-slate-400 font-medium pt-1">
          <Mail className="w-4 h-4 text-slate-400 shrink-0" />
          <span>Please contact your event manager for further details or queries.</span>
        </div>

        {/* Action Button */}
        <div className="pt-2">
          <button
            type="button"
            onClick={handleReturn}
            className="w-full py-3 px-5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-black uppercase tracking-wider border border-white/15 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:scale-[1.01] active:scale-[0.99]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Dashboard</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default DisqualifiedEventOverlay;
