import React from 'react';
import { CheckCircle, Clock, AlertCircle, Edit, Plus, FileText, Check, RefreshCw } from 'lucide-react';
import { CharterHeaderProps, CharterStatus } from '@/pages/ProjectLeader/ProjectCharter/types';
import { acceptCharterVersion } from '@/services/pis.service'; // Import the API function

const CharterHeader: React.FC<CharterHeaderProps> = ({ 
  charter, 
  userRole, 
  onCreateNewVersion, 
  onEditDraft,
  onAcceptVersion, // Use this prop if provided by parent
  onStatusChange
}) => {
  const isLeader = userRole === 'LEADER' || userRole === 'CO_LEADER';
  const isDraft = charter.status === 'DRAFT';
  const isAccepted = charter.status === 'ACCEPTED';
  const isActive = charter.isActive; // Check if this is marked as active
  const canAccept = isLeader && (isDraft || charter.status === 'SUBMITTED');
  
  // Determine display date - use versionDate if available, otherwise format createdAt
  const displayDate = charter.versionDate || new Date(charter.createdAt).toLocaleDateString();
  
  const handleAcceptCharter = async () => {
    if (!canAccept) return;
    
    try {
      // Show confirmation dialog
      const confirmed = window.confirm(
        `Are you sure you want to accept version ${charter.version} as the active charter?\n\n` +
        `This will mark it as ACCEPTED and it will become the official project charter.`
      );
      
      if (!confirmed) return;
      
      // If parent provided a handler, use it
      if (onAcceptVersion) {
        onAcceptVersion();
        return;
      }
      
      // Otherwise, call the API directly
      await acceptCharterVersion(charter.id);
      
      // Notify parent component about the status change
      if (onStatusChange) {
        onStatusChange('ACCEPTED');
      }
      
      // Optionally show success message
      alert(`Charter version ${charter.version} has been accepted!`);
      
    } catch (error) {
      console.error('Failed to accept charter version:', error);
      alert('Failed to accept charter version. Please try again.');
    }
  };
  
  // Get status display properties
  const getStatusProperties = (status: CharterStatus) => {
    switch (status) {
      case 'ACCEPTED':
        return {
          bg: 'bg-gradient-to-r from-green-500 to-emerald-500',
          badge: 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300',
          icon: <CheckCircle className="w-3 h-3 mr-1" />,
          text: 'ACCEPTED'
        };
      case 'DRAFT':
        return {
          bg: 'bg-gradient-to-r from-blue-500 to-cyan-500',
          badge: 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300',
          icon: <Clock className="w-3 h-3 mr-1" />,
          text: 'DRAFT'
        };
      case 'SUBMITTED':
        return {
          bg: 'bg-gradient-to-r from-yellow-500 to-orange-500',
          badge: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300',
          icon: <Clock className="w-3 h-3 mr-1" />,
          text: 'SUBMITTED'
        };
      case 'NEEDS_REVISION':
        return {
          bg: 'bg-gradient-to-r from-orange-500 to-red-500',
          badge: 'bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300',
          icon: <RefreshCw className="w-3 h-3 mr-1" />,
          text: 'NEEDS REVISION'
        };
      case 'REJECTED':
        return {
          bg: 'bg-gradient-to-r from-red-500 to-rose-500',
          badge: 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300',
          icon: <AlertCircle className="w-3 h-3 mr-1" />,
          text: 'REJECTED'
        };
      default:
        return {
          bg: 'bg-gradient-to-r from-gray-500 to-gray-600',
          badge: 'bg-gray-100 dark:bg-gray-900/30 text-gray-800 dark:text-gray-300',
          icon: <FileText className="w-3 h-3 mr-1" />,
          text: status
        };
    }
  };
  
  const statusProps = getStatusProperties(charter.status);
  
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center space-x-3 mb-2">
            <div className={`p-2 rounded-lg ${statusProps.bg}`}>
              <FileText className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Project Charter</h2>
              <div className="flex flex-wrap items-center gap-2 md:gap-4 mt-1">
                <span className="text-sm text-gray-600 dark:text-gray-400">Version: {charter.version}</span>
                <span className="text-sm text-gray-600 dark:text-gray-400">Date: {displayDate}</span>
                <span className={`px-2 py-1 text-xs rounded-full flex items-center ${statusProps.badge}`}>
                  {statusProps.icon}
                  {statusProps.text}
                </span>
                {isActive && (
                  <span className="px-2 py-1 text-xs rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-300 flex items-center">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    ACTIVE
                  </span>
                )}
              </div>
            </div>
          </div>
          {charter.approvalDate && (
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Approved: {charter.approvalDate}
            </p>
          )}
        </div>

        {isLeader && (
          <div className="flex flex-wrap gap-2">
            {isDraft || charter.status === 'NEEDS_REVISION' ? (
              <>
                {canAccept && (
                  <button
                    onClick={handleAcceptCharter}
                    className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-sm font-medium rounded-lg hover:shadow-lg transition-shadow flex items-center"
                    title="Accept this charter version"
                  >
                    <Check className="w-4 h-4 mr-2" />
                    Accept Charter
                  </button>
                )}
                <button
                  onClick={onEditDraft}
                  className="px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white text-sm font-medium rounded-lg hover:shadow-lg transition-shadow flex items-center"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Draft
                </button>
              </>
            ) : isAccepted && isActive ? (
              <div className="px-4 py-2 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 text-sm font-medium rounded-lg flex items-center">
                <CheckCircle className="w-4 h-4 mr-2" />
                Active Charter
              </div>
            ) : (
              <>
                {!isActive && canAccept && (
                  <button
                    onClick={handleAcceptCharter}
                    className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-sm font-medium rounded-lg hover:shadow-lg transition-shadow flex items-center"
                    title="Accept this version"
                  >
                    <Check className="w-4 h-4 mr-2" />
                    Accept Version
                  </button>
                )}
                <button
                  onClick={onCreateNewVersion}
                  className="px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-sm font-medium rounded-lg hover:shadow-lg transition-shadow flex items-center"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  New Version
                </button>
              </>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
        <div>
          <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Sponsor</h4>
          <p className="text-gray-900 dark:text-white truncate">{charter.sponsor}</p>
        </div>
        <div>
          <h4 className="text-sm font-medium text-gray:500 dark:text-gray-400 mb-1">Created By</h4>
          <p className="text-gray-900 dark:text-white truncate">{charter.createdBy}</p>
        </div>
        <div>
          <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Last Updated</h4>
          <p className="text-gray-900 dark:text-white">
            {new Date(charter.updatedAt).toLocaleDateString()}
          </p>
        </div>
      </div>
    </div>
  );
};

export default CharterHeader;