import { type LucideIcon, Inbox } from 'lucide-react';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void };
}

/* ── Empty State placeholder ── */
export default function EmptyState({ icon: Icon = Inbox, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 animate-fade-in">
      <div className="w-16 h-16 rounded-2xl bg-[#993300]/10 flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-[#993300]" />
      </div>
      <h3 className="text-lg font-semibold text-[#264653] mb-1">{title}</h3>
      {description && <p className="text-sm text-[#264653]/60 mb-5 max-w-sm text-center">{description}</p>}
      {action && (
        <button
          onClick={action.onClick}
          className="px-5 py-2 bg-gradient-to-r from-[#FF8C42] to-[#E76F51] text-white rounded-lg text-sm font-semibold hover:from-[#E76F51] hover:to-[#993300] shadow-md transition-all duration-300"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
