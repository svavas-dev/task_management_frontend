import React, { useState } from 'react';
import ReportsDashboard from './ReportsDashboard';
import EvidenceRepository from './EvidenceRepository';
import InsightsView from './InsightsView';
import { BarChart3, FolderArchive, Lightbulb } from 'lucide-react';

const ReportsAndEvidenceView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'reports' | 'evidence' | 'insights'>('reports');

  return (
    <div className="w-full h-full flex flex-col gap-6">
      {/* Top Level Navigation */}
      <div className="flex bg-white rounded-[24px] shadow-sm border border-[#E8DFD1] p-2">
        <button
          onClick={() => setActiveTab('reports')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold transition-all ${
            activeTab === 'reports'
              ? 'bg-[#E3EFE8] text-[#435C4A]'
              : 'text-[#8B7E74] hover:bg-[#F9F8F6] hover:text-[#2A2B2A]'
          }`}
        >
          <BarChart3 className="w-5 h-5" />
          Reports (BI Dashboard)
        </button>
        <button
          onClick={() => setActiveTab('evidence')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold transition-all ${
            activeTab === 'evidence'
              ? 'bg-[#E3EFE8] text-[#435C4A]'
              : 'text-[#8B7E74] hover:bg-[#F9F8F6] hover:text-[#2A2B2A]'
          }`}
        >
          <FolderArchive className="w-5 h-5" />
          Evidence Library
        </button>
        <button
          onClick={() => setActiveTab('insights')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold transition-all ${
            activeTab === 'insights'
              ? 'bg-[#E3EFE8] text-[#435C4A]'
              : 'text-[#8B7E74] hover:bg-[#F9F8F6] hover:text-[#2A2B2A]'
          }`}
        >
          <Lightbulb className="w-5 h-5" />
          Insights & Analytics
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'reports' && <ReportsDashboard />}
        {activeTab === 'evidence' && <EvidenceRepository />}
        {activeTab === 'insights' && <InsightsView />}
      </div>
    </div>
  );
};

export default ReportsAndEvidenceView;
