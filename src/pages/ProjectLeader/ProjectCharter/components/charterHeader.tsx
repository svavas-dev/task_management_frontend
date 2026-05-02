// @/pages/ProjectLeader/ProjectCharter/components/charterHeader.tsx

import React from 'react';
import { FileText, Award, PenLine, Copy, Target, Briefcase } from 'lucide-react';
import { colors, CharterVersion, UserRole, getProjectTypeLabel, getProjectTypeIcon } from '@/pages/ProjectLeader/ProjectCharter/types';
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
  
  // Use new fields with fallback to old ones for backward compatibility
  const projectName = charter.projectName || 'Untitled Project';
  const projectType = charter.projectType || 'PRODUCT';
  const industry = charter.industry || 'Not specified';
  const aim = charter.aim || charter.projectAim || '';
  const mission = charter.mission || '';
  const vision = charter.vision || '';
  const problemIdentified = charter.problemIdentified || '';
  
  return (
    <div className="bg-white rounded-xl border overflow-hidden" style={{ borderColor: colors.border }}>
      {/* Hero Section */}
      <div className="relative px-6 py-8" style={{ background: `linear-gradient(135deg, ${colors.highlight} 0%, ${colors.surface} 100%)` }}>
        <div className="absolute top-0 right-0 w-64 h-64 opacity-5">
          <Award size={256} style={{ color: colors.primary }} />
        </div>
        
        <div className="relative">
          <div className="flex items-start justify-between mb-6">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 rounded-xl bg-white shadow-sm">
                  <FileText size={24} style={{ color: colors.primary }} />
                </div>
                <div>
                  <h1 className="text-2xl font-light tracking-tight" style={{ color: colors.textPrimary }}>
                    Project Charter
                  </h1>
                  <div className="flex items-center gap-2 mt-1">
                    <StatusBadge status={charter.status} isActive={charter.isActive} />
                    <span className="text-xs" style={{ color: colors.textTertiary }}>
                      v{charter.versionNumber} • Updated {new Date(charter.updatedAt).toLocaleDateString()}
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
                      background: colors.gradientPrimary,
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
                      backgroundColor: colors.secondary,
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

          {/* Project Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="p-4 rounded-lg bg-white/60 backdrop-blur-sm border" style={{ borderColor: colors.border }}>
              <div className="flex items-center gap-2 mb-2">
                <Briefcase size={14} style={{ color: colors.primary }} />
                <span className="text-xs font-medium uppercase tracking-wide" style={{ color: colors.textTertiary }}>Project Name</span>
              </div>
              <p className="font-semibold" style={{ color: colors.textPrimary }}>{projectName}</p>
            </div>
            
            <div className="p-4 rounded-lg bg-white/60 backdrop-blur-sm border" style={{ borderColor: colors.border }}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-sm">{getProjectTypeIcon(projectType)}</span>
                <span className="text-xs font-medium uppercase tracking-wide" style={{ color: colors.textTertiary }}>Project Type</span>
              </div>
              <p className="font-semibold" style={{ color: colors.textPrimary }}>{getProjectTypeLabel(projectType)}</p>
            </div>
            
            <div className="p-4 rounded-lg bg-white/60 backdrop-blur-sm border" style={{ borderColor: colors.border }}>
              <div className="flex items-center gap-2 mb-2">
                <Target size={14} style={{ color: colors.primary }} />
                <span className="text-xs font-medium uppercase tracking-wide" style={{ color: colors.textTertiary }}>Industry</span>
              </div>
              <p className="font-semibold" style={{ color: colors.textPrimary }}>{industry}</p>
            </div>
          </div>

          {/* Aim Section */}
          {aim && (
            <div className="mb-6 p-5 rounded-xl bg-white/60 backdrop-blur-sm border" style={{ borderColor: colors.border }}>
              <div className="flex items-center gap-2 mb-3">
                <Target size={16} style={{ color: colors.accentWarm }} />
                <span className="text-sm font-medium uppercase tracking-wide" style={{ color: colors.textSecondary }}>Project Aim</span>
              </div>
              <p className="text-base font-light leading-relaxed" style={{ color: colors.textSecondary }}>
                {aim}
              </p>
            </div>
          )}

          {/* Mission & Vision Grid */}
          {(mission || vision) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {mission && (
                <div className="p-4 rounded-lg bg-white/60 backdrop-blur-sm border" style={{ borderColor: colors.border }}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm">🎯</span>
                    <span className="text-xs font-medium uppercase tracking-wide" style={{ color: colors.textTertiary }}>Mission</span>
                  </div>
                  <p className="text-sm leading-relaxed" style={{ color: colors.textSecondary }}>{mission}</p>
                </div>
              )}
              
              {vision && (
                <div className="p-4 rounded-lg bg-white/60 backdrop-blur-sm border" style={{ borderColor: colors.border }}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm">👁️</span>
                    <span className="text-xs font-medium uppercase tracking-wide" style={{ color: colors.textTertiary }}>Vision</span>
                  </div>
                  <p className="text-sm leading-relaxed" style={{ color: colors.textSecondary }}>{vision}</p>
                </div>
              )}
            </div>
          )}

          {/* Problem Identified */}
          {problemIdentified && (
            <div className="p-5 rounded-xl border" style={{ backgroundColor: `${colors.warning}10`, borderColor: `${colors.warning}30` }}>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm">⚠️</span>
                <span className="text-sm font-medium uppercase tracking-wide" style={{ color: colors.warning }}>Problem Identified</span>
              </div>
              <p className="text-sm leading-relaxed" style={{ color: colors.textSecondary }}>
                {problemIdentified}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};