import React from 'react';
import { Eye, Edit, CheckCircle, Trash2, Check, GitBranch, Users } from 'lucide-react';
import { colors, CharterVersion, UserRole } from '@/pages/ProjectLeader/ProjectCharter/types';
import { StatusBadge } from '@/pages/ProjectLeader/ProjectCharter/components/statusBadge';

interface Props {
  versions: CharterVersion[];
  activeVersionId: string | null;
  userRole: UserRole;
  onViewVersion: (versionId: string) => void;
  onEditVersion: (versionId: string) => void;
  onAcceptVersion: (versionId: string) => void;
  onMakeActive: (versionId: string) => void;
  onDeleteVersion: (versionId: string) => void;
}

export const VersionList: React.FC<Props> = ({
  versions,
  activeVersionId,
  userRole,
  onViewVersion,
  onEditVersion,
  onAcceptVersion,
  onMakeActive,
  onDeleteVersion,
}) => {
  const isLeader = userRole === 'LEADER' || userRole === 'CO_LEADER';
  const sortedVersions = [...versions].sort((a, b) => b.versionNumber - a.versionNumber);

  return (
    <div className="space-y-2">
      {sortedVersions.map((version) => {
        const isActive = version.id === activeVersionId;
        
        return (
          <div 
            key={version.id} 
            className="group relative p-4 rounded-xl border bg-white hover:shadow-md transition-all"
            style={{ 
              borderColor: isActive ? colors.primary.DEFAULT : colors.divider,
              boxShadow: isActive ? `0 0 0 2px ${colors.primary.soft}` : 'none'
            }}
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium" style={{ color: colors.neutral[800] }}>
                  Version {version.versionNumber}
                </span>
                <StatusBadge status={version.status} isActive={isActive} />
              </div>
              <span className="text-xs" style={{ color: colors.neutral[400] }}>
                {new Date(version.createdAt).toLocaleDateString()}
              </span>
            </div>
            
            <p className="text-sm line-clamp-2 mb-3" style={{ color: colors.neutral[600] }}>
              {version.projectAim}
            </p>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-xs" style={{ color: colors.neutral[400] }}>
                <span className="flex items-center gap-1">
                  <GitBranch size={12} />
                  {version.successFactors.length} CSFs
                </span>
                <span className="flex items-center gap-1">
                  <Users size={12} />
                  {version.stakeholders.length}
                </span>
              </div>
              
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => onViewVersion(version.id)}
                  className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                  style={{ color: colors.neutral[500] }}
                  title="View Version"
                >
                  <Eye size={14} />
                </button>
                
                {isLeader && version.status === 'DRAFT' && (
                  <>
                    <button
                      onClick={() => onAcceptVersion(version.id)}
                      className="p-1.5 rounded-lg hover:bg-green-50 transition-colors"
                      style={{ color: colors.success.DEFAULT }}
                      title="Accept Version"
                    >
                      <CheckCircle size={14} />
                    </button>
                    <button
                      onClick={() => onEditVersion(version.id)}
                      className="p-1.5 rounded-lg hover:bg-blue-50 transition-colors"
                      style={{ color: colors.primary.DEFAULT }}
                      title="Edit Version"
                    >
                      <Edit size={14} />
                    </button>
                    <button
                      onClick={() => onDeleteVersion(version.id)}
                      className="p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                      style={{ color: colors.danger.DEFAULT }}
                      title="Delete Version"
                    >
                      <Trash2 size={14} />
                    </button>
                  </>
                )}
                
                {isLeader && version.status === 'ACCEPTED' && !isActive && (
                  <button
                    onClick={() => onMakeActive(version.id)}
                    className="p-1.5 rounded-lg hover:bg-green-50 transition-colors"
                    style={{ color: colors.success.DEFAULT }}
                    title="Make Active"
                  >
                    <Check size={14} />
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};