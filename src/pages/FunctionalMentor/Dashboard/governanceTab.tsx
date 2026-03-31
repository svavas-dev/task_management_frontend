// src/pages/FunctionalMentor/Dashboard/governanceTab.tsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  ShieldCheck, 
  RotateCcw, 
  AlertCircle, 
  CheckCircle2, 
  Clock,
  ExternalLink,
  ShieldAlert
} from 'lucide-react';
import { GovernanceAction } from '@/pages/FunctionalMentor/types';

interface GovernanceTabProps {
  colors: any;
}

const GovernanceTab: React.FC<GovernanceTabProps> = ({ colors }) => {
  const [actions, setActions] = useState<GovernanceAction[]>([
    {
      id: '1',
      title: 'Update Project Charter - Technical Specs',
      project: 'E-Commerce Platform Redesign',
      status: 'Mentor Review',
      timestamp: '10 mins ago',
      requiresCompliance: true
    },
    {
      id: '2',
      title: 'Revised Risk Mitigation Plan',
      project: 'Mobile Banking App',
      status: 'Approved',
      timestamp: '2 hours ago',
      requiresCompliance: true
    },
    {
      id: '3',
      title: 'New CSF Definition: "Zero Trust"',
      project: 'Healthcare Portal',
      status: 'Mentor Review',
      timestamp: '5 mins ago',
      requiresCompliance: false
    }
  ]);

  const [showComplianceDisclaimer, setShowComplianceDisclaimer] = useState(true);

  const handleUndoReview = (id: string) => {
    // api to be implemented here
    // Simulation: Revert status to 'Pending' if Mentor Review was selected
    setActions(prev => prev.map(action => 
      action.id === id && action.status === 'Mentor Review' 
        ? { ...action, status: 'Pending' } 
        : action
    ));
    console.log(`Review undone for action ${id}`);
  };

  return (
    <div className="space-y-6">
      {/* Compliance Disclaimer Overlay/Top Bar */}
      {showComplianceDisclaimer && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-xl p-4 flex items-start space-x-4 shadow-sm"
          style={{ backgroundColor: `${colors.desertSaddle}10`, border: `1px solid ${colors.desertSaddle}30` }}
        >
          <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.desertSaddle}20` }}>
            <ShieldAlert className="w-5 h-5" style={{ color: colors.desertSaddle }} />
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-sm" style={{ color: colors.espresso }}>Action Governance Compliance</h4>
            <p className="text-xs mt-1 leading-relaxed" style={{ color: colors.weatheredSaddle }}>
              Every action taken within this dashboard is subject to Mentor Review by default to ensure alignment with industry standards.
              By undoing a review, you acknowledge that the risk mitigation oversight is bypassed.
            </p>
          </div>
          <button 
            onClick={() => setShowComplianceDisclaimer(false)}
            className="text-xs font-medium hover:underline" style={{ color: colors.desertSaddle }}
          >
            Acknowledge
          </button>
        </motion.div>
      )}

      {/* Actions Requiring Review */}
      <div className="grid grid-cols-1 gap-4">
        <h3 className="text-lg font-semibold flex items-center space-x-2" style={{ color: colors.espresso }}>
          <ShieldCheck className="w-5 h-5" />
          <span>Governance Queue</span>
        </h3>
        
        {actions.map((action, index) => (
          <motion.div
            key={action.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="rounded-xl p-5 flex items-center justify-between shadow-sm hover:shadow-md transition-all"
            style={{ backgroundColor: colors.cream, border: `1px solid ${colors.weatheredSaddle}20` }}
          >
            <div className="flex items-center space-x-4">
              <div className={`p-3 rounded-xl ${action.status === 'Mentor Review' ? 'animate-pulse' : ''}`} 
                   style={{ backgroundColor: action.status === 'Approved' ? `${colors.espresso}10` : `${colors.desertSaddle}10` }}>
                {action.status === 'Approved' ? (
                  <CheckCircle2 className="w-5 h-5" style={{ color: colors.espresso }} />
                ) : (
                  <Clock className="w-5 h-5" style={{ color: colors.desertSaddle }} />
                )}
              </div>
              <div>
                <h4 className="font-medium" style={{ color: colors.espresso }}>{action.title}</h4>
                <div className="flex items-center space-x-2 mt-1">
                  <span className="text-xs" style={{ color: colors.weatheredSaddle }}>{action.project}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full" 
                        style={{ backgroundColor: `${colors.weatheredSaddle}15`, color: colors.weatheredSaddle }}>
                    {action.timestamp}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="text-right mr-4">
                <span className="text-xs font-bold uppercase tracking-wider" 
                      style={{ color: action.status === 'Mentor Review' ? colors.desertSaddle : colors.espresso }}>
                  {action.status}
                </span>
                {action.requiresCompliance && (
                  <p className="text-[10px] mt-0.5 flex items-center justify-end" style={{ color: colors.weatheredSaddle }}>
                    <ShieldCheck className="w-3 h-3 mr-1" /> Bound by Compliance
                  </p>
                )}
              </div>

              {action.status === 'Mentor Review' && (
                <button 
                  onClick={() => handleUndoReview(action.id)}
                  className="p-2 rounded-lg transition-colors hover:bg-red-50 group"
                  title="Undo Mentor Review"
                >
                  <RotateCcw className="w-4 h-4 transition-transform group-hover:-rotate-90" style={{ color: colors.desertSaddle }} />
                </button>
              )}
              
              <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
                <ExternalLink className="w-4 h-4 text-gray-400" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Summary Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
        <div className="rounded-xl p-6 border-2 border-dashed" style={{ borderColor: `${colors.weatheredSaddle}20` }}>
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-sm font-semibold" style={{ color: colors.espresso }}>Governance Health</h4>
            <AlertCircle className="w-4 h-4" style={{ color: colors.weatheredSaddle }} />
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center text-xs">
              <span style={{ color: colors.weatheredSaddle }}>Review Adherence</span>
              <span className="font-bold" style={{ color: colors.espresso }}>98.4%</span>
            </div>
            <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-espresso w-[98.4%] rounded-full shadow-inner" style={{ backgroundColor: colors.espresso }} />
            </div>
            <p className="text-[10px] italic" style={{ color: colors.weatheredSaddle }}>*Only 2 actions bypassed via Undo in last 30 days*</p>
          </div>
        </div>

        <div className="rounded-xl p-6 shadow-inner" style={{ backgroundColor: `${colors.espresso}05` }}>
          <h4 className="text-sm font-semibold mb-3" style={{ color: colors.espresso }}>Upcoming Governance Audit</h4>
          <p className="text-[11px] leading-relaxed mb-4" style={{ color: colors.weatheredSaddle }}>
            The quarterly governance audit is scheduled for April 15. All "Undo" actions will be flagged for secondary mentor verification.
          </p>
          <button className="w-full py-2 rounded-lg text-xs font-semibold shadow-sm transition-all hover:shadow-md" 
                  style={{ backgroundColor: colors.espresso, color: colors.cream }}>
            Review Audit Guidelines
          </button>
        </div>
      </div>
    </div>
  );
};

export default GovernanceTab;
