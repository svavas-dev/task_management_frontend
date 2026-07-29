import React from 'react';
import { Sparkles, TrendingDown, TrendingUp, AlertTriangle, Lightbulb } from 'lucide-react';

const mockInsights = [
  {
    id: 1,
    type: 'risk',
    title: 'Milestone Risk Detected',
    description: '18 teams are likely to miss their next milestone ("Prototype Submission") based on their current commit frequency and mentor meeting attendance.',
    action: 'Send Intervention Notice',
    icon: AlertTriangle,
    color: 'text-[#C66344]',
    bg: 'bg-[#FFF5F2]'
  },
  {
    id: 2,
    type: 'trend',
    title: 'PO Attainment Drop',
    description: 'PO7 (Environment and Sustainability) attainment has declined by 12% compared to last year. Consider adjusting the evaluation rubric in the Innovation Challenge.',
    action: 'Review Rubrics',
    icon: TrendingDown,
    color: 'text-[#C66344]',
    bg: 'bg-[#FFF5F2]'
  },
  {
    id: 3,
    type: 'observation',
    title: 'Evaluator Variance',
    description: 'Industry mentors rated student communication skills lower than faculty by an average of 15% across all mid-term presentations.',
    action: 'View Evaluation Report',
    icon: Lightbulb,
    color: 'text-[#D4B57E]',
    bg: 'bg-[#F4F1EA]'
  },
  {
    id: 4,
    type: 'compliance',
    title: 'Accreditation Readiness Alert',
    description: 'Three required evidence items for NAAC (Criteria 1.3) are currently missing from the "Department Mini Project 2026" activity repository.',
    action: 'Open Completeness Matrix',
    icon: ShieldCheckIcon,
    color: 'text-[#C66344]',
    bg: 'bg-[#FFF5F2]'
  },
  {
    id: 5,
    type: 'positive',
    title: 'Positive Performance Trend',
    description: "Faculty Dr. Sharma's mentored teams consistently perform 14% higher in teamwork and documentation compared to the cohort average.",
    action: 'View Faculty Report',
    icon: TrendingUp,
    color: 'text-[#688E75]',
    bg: 'bg-[#E3EFE8]'
  }
];

function ShieldCheckIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

const InsightsView: React.FC = () => {
  return (
    <div className="w-full h-full flex flex-col bg-white rounded-[24px] shadow-sm border border-[#E8DFD1] overflow-hidden">
      {/* Header */}
      <div className="p-8 border-b border-[#E8DFD1] bg-gradient-to-r from-[#F9F8F6] to-white relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-[#E3EFE8] rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <Sparkles className="w-6 h-6 text-[#D4B57E]" />
            <h2 className="text-2xl font-black text-[#2A2B2A]">AI Insights & Recommendations</h2>
          </div>
          <p className="text-[#6E6259] text-sm max-w-2xl">
            Sthitih AI analyzes your PBL ecosystem in real-time, detecting risks, surfacing accreditation compliance gaps, and identifying performance trends across students and faculty.
          </p>
        </div>
      </div>

      {/* Feed */}
      <div className="flex-1 overflow-y-auto p-8 bg-[#F4F1EA]/30">
        <div className="max-w-3xl mx-auto space-y-6">
          {mockInsights.map((insight) => (
            <div key={insight.id} className="bg-white p-6 rounded-2xl border border-[#E8DFD1] shadow-sm flex gap-6 group hover:border-[#D4B57E] transition-colors">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${insight.bg}`}>
                <insight.icon className={`w-6 h-6 ${insight.color}`} />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-[#2A2B2A] mb-2">{insight.title}</h3>
                <p className="text-[#6E6259] text-sm leading-relaxed mb-4">
                  {insight.description}
                </p>
                <button className="text-xs font-bold text-[#2A2B2A] bg-[#F4F1EA] px-4 py-2 rounded-lg hover:bg-[#E8DFD1] transition-colors">
                  {insight.action}
                </button>
              </div>
            </div>
          ))}

          <div className="text-center pt-8 pb-4">
            <p className="text-xs font-bold text-[#8B7E74] uppercase tracking-wider flex items-center justify-center gap-2">
              <Sparkles className="w-4 h-4" /> End of Insights Feed
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InsightsView;
