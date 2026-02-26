import React from 'react';
import { FileText, Award, PenLine, Copy } from 'lucide-react';
import { colors, CharterVersion, UserRole } from '@/pages/ProjectLeader/ProjectCharter/types';
import { StatusBadge } from '@/pages/ProjectLeader/ProjectCharter/components/statusBadge';

interface Props {
  charter: CharterVersion;
  userRole: UserRole;
  onCreateNewVersion: () => void;
  onEditDraft: () => void;
}

export const CharterHeader: React.FC<Props> = ({ 
  charter, 
  userRole, 
  onCreateNewVersion, 
  onEditDraft 
}) => {
  const isLeader = userRole === 'LEADER' || userRole === 'CO_LEADER';
  
  return (
    <div className="bg-white rounded-xl border overflow-hidden" style={{ borderColor: colors.divider }}>
      {/* Hero Section */}
      <div className="relative px-6 py-8" style={{ background: `linear-gradient(135deg, ${colors.primary.soft} 0%, ${colors.surface} 100%)` }}>
        <div className="absolute top-0 right-0 w-64 h-64 opacity-5">
          <Award size={256} style={{ color: colors.primary.DEFAULT }} />
        </div>
        
        <div className="relative">
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 rounded-xl bg-white shadow-sm">
                  <FileText size={24} style={{ color: colors.primary.DEFAULT }} />
                </div>
                <div>
                  <h1 className="text-2xl font-light tracking-tight" style={{ color: colors.neutral[800] }}>
                    Project Charter
                  </h1>
                  <div className="flex items-center gap-2 mt-1">
                    <StatusBadge status={charter.status} isActive={charter.isActive} />
                    <span className="text-xs" style={{ color: colors.neutral[400] }}>
                      Last updated {new Date(charter.updatedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {isLeader && (
              <div className="flex gap-2">
                {(charter.status === 'DRAFT' || charter.status === 'NEEDS_REVISION') ? (
                  <button
                    onClick={onEditDraft}
                    className="px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all hover:shadow-md"
                    style={{ 
                      backgroundColor: colors.primary.DEFAULT,
                      color: 'white'
                    }}
                  >
                    <PenLine size={16} />
                    Edit Charter
                  </button>
                ) : (
                  <button
                    onClick={onCreateNewVersion}
                    className="px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all hover:shadow-md"
                    style={{ 
                      backgroundColor: colors.secondary.DEFAULT,
                      color: 'white'
                    }}
                  >
                    <Copy size={16} />
                    New Version
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Project Aim - Featured */}
          <div className="mt-6 p-5 rounded-xl bg-white/60 backdrop-blur-sm border" style={{ borderColor: colors.border }}>
            <p className="text-lg font-light leading-relaxed" style={{ color: colors.neutral[700] }}>
              {charter.projectAim}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};