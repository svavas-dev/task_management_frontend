import React from 'react';
import { CheckCircle, Clock, AlertCircle, Eye, Edit, Trash2, Check, Lock } from 'lucide-react';
import { VersionListProps, CharterVersion } from '@/pages/ProjectLeader/ProjectCharter/types';

const VersionList: React.FC<VersionListProps> = ({ 
  versions, 
  activeVersionId, 
  userRole, 
  onViewVersion, 
  onEditVersion, 
  onMakeActive, 
  onDeleteVersion 
}) => {
  const isLeader = userRole === 'LEADER' || userRole === 'CO_LEADER';

  const getStatusIcon = (status: CharterVersion['status']) => {
    switch (status) {
      case 'ACCEPTED': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'DRAFT': return <Clock className="w-4 h-4 text-blue-500" />;
      case 'NEEDS_REVISION': return <AlertCircle className="w-4 h-4 text-orange-500" />;
      case 'REJECTED': return <AlertCircle className="w-4 h-4 text-red-500" />;
      case 'SUBMITTED': return <Clock className="w-4 h-4 text-purple-500" />;
      default: return null;
    }
  };

  const getStatusColor = (status: CharterVersion['status']) => {
    switch (status) {
      case 'ACCEPTED': return 'text-green-800 dark:text-green-300 bg-green-100 dark:bg-green-900/30';
      case 'DRAFT': return 'text-blue-800 dark:text-blue-300 bg-blue-100 dark:bg-blue-900/30';
      case 'NEEDS_REVISION': return 'text-orange-800 dark:text-orange-300 bg-orange-100 dark:bg-orange-900/30';
      case 'REJECTED': return 'text-red-800 dark:text-red-300 bg-red-100 dark:bg-red-900/30';
      case 'SUBMITTED': return 'text-purple-800 dark:text-purple-300 bg-purple-100 dark:bg-purple-900/30';
      default: return 'text-gray-800 dark:text-gray-300 bg-gray-100 dark:bg-gray-700';
    }
  };

  return (
    <div className="space-y-4">
      {versions.map((version) => (
        <div 
          key={version.id} 
          className={`p-4 rounded-lg border ${version.id === activeVersionId 
            ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' 
            : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'}`}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-3">
              <div className="flex items-center">
                <span className={`font-semibold ${version.id === activeVersionId ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-900 dark:text-white'}`}>
                  {version.version}
                </span>
                {version.id === activeVersionId && (
                  <span className="ml-2 px-2 py-0.5 text-xs bg-indigo-100 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-300 rounded-full">
                    Active
                  </span>
                )}
              </div>
              <div className="flex items-center">
                {getStatusIcon(version.status)}
                <span className={`ml-2 text-xs px-2 py-1 rounded-full ${getStatusColor(version.status)}`}>
                  {version.status.replace('_', ' ')}
                </span>
              </div>
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-500">
              {version.versionDate}
            </div>
          </div>
          
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
            {version.projectAim.substring(0, 100)}...
          </div>
          
          <div className="flex items-center justify-between">
            <div className="text-xs text-gray-500 dark:text-gray-500">
              {version.successFactors.length} CSFs • {version.stakeholders.length} Stakeholders
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={() => onViewVersion(version.id)}
                className="p-1.5 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                title="View Version"
              >
                <Eye className="w-4 h-4" />
              </button>
              
              {isLeader && (
                <>
                  {version.status === 'DRAFT' && (
                    <button
                      onClick={() => onEditVersion(version.id)}
                      className="p-1.5 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded"
                      title="Edit Draft"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                  )}
                  
                  {version.status === 'ACCEPTED' && version.id !== activeVersionId && (
                    <button
                      onClick={() => onMakeActive(version.id)}
                      className="p-1.5 text-green-600 hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-900/20 rounded"
                      title="Make Active Version"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                  
                  {version.status === 'DRAFT' && (
                    <button
                      onClick={() => onDeleteVersion(version.id)}
                      className="p-1.5 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                      title="Delete Draft"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </>
              )}
              
              {!isLeader && version.status === 'DRAFT' && (
                <span className="p-1.5 text-gray-400" title="View Only - Members cannot edit">
                  <Lock className="w-4 h-4" />
                </span>
              )}
            </div>
          </div>
        </div>
      ))}
      
      {versions.length === 0 && (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          No charter versions yet
        </div>
      )}
    </div>
  );
};

export default VersionList;