import React from 'react';
import { motion } from 'framer-motion';
import { 
  Mail, Phone, MapPin, Briefcase, GraduationCap, Code 
} from 'lucide-react';
import { JoinRequestModalProps } from './types';

const JoinRequestModal: React.FC<JoinRequestModalProps> = ({
  selectedRequest,
  getRequestStatusColor,
  setShowRequestModal,
  handleAcceptRequest,
  handleRejectRequest,
  isResponding = false,
}) => {
  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
        onClick={() => setShowRequestModal(false)}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="fixed inset-0 flex items-center justify-center z-50 p-4"
      >
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto border border-[#D2691E]/20">
          <div className="p-6">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-2xl font-bold text-[#2C1810]">Join Request Details</h3>
                <p className="text-sm text-[#8B4513]">Review applicant profile before making a decision</p>
              </div>
              <button
                onClick={() => setShowRequestModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                disabled={isResponding}
              >
                <X className="w-5 h-5 text-[#8B4513]" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Basic Info */}
              <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                <div className="flex items-center gap-4 mb-4">
                  <div 
                    className="w-16 h-16 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-md"
                    style={{ backgroundColor: selectedRequest.avatarColor }}
                  >
                    {selectedRequest.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-[#2C1810]">{selectedRequest.name}</h4>
                    <p className="text-lg text-[#8B4513]">{selectedRequest.role}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`px-3 py-1 rounded-lg text-sm font-medium ${getRequestStatusColor(selectedRequest.status)} border`}>
                        {selectedRequest.status}
                      </span>
                      <span className="text-sm text-gray-600">
                        Requested: {new Date(selectedRequest.requestedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Mail size={16} className="text-[#8B4513]" />
                      <span className="text-[#2C1810]">{selectedRequest.email}</span>
                    </div>
                    {selectedRequest.phone && (
                      <div className="flex items-center gap-2">
                        <Phone size={16} className="text-[#8B4513]" />
                        <span className="text-[#2C1810]">{selectedRequest.phone}</span>
                      </div>
                    )}
                  </div>
                  <div className="space-y-2">
                    {selectedRequest.location && (
                      <div className="flex items-center gap-2">
                        <MapPin size={16} className="text-[#8B4513]" />
                        <span className="text-[#2C1810]">{selectedRequest.location}</span>
                      </div>
                    )}
                    {selectedRequest.experience && (
                      <div className="flex items-center gap-2">
                        <Briefcase size={16} className="text-[#8B4513]" />
                        <span className="text-[#2C1810]">{selectedRequest.experience}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Bio */}
              {selectedRequest.bio && (
                <div>
                  <h4 className="text-sm font-medium text-[#8B4513] mb-3">About</h4>
                  <p className="text-[#2C1810] bg-gray-50 p-4 rounded-xl border border-gray-200">
                    {selectedRequest.bio}
                  </p>
                </div>
              )}

              {/* Skills */}
              <div>
                <h4 className="text-sm font-medium text-[#8B4513] mb-3">Skills</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedRequest.skills.map((skill, idx) => (
                    <span key={idx} className="px-3 py-2 bg-gradient-to-r from-[#8B4513]/10 to-[#D2691E]/10 text-[#8B4513] rounded-lg font-medium border border-[#8B4513]/20">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Education & Links */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {selectedRequest.education && (
                  <div>
                    <h4 className="text-sm font-medium text-[#8B4513] mb-3 flex items-center gap-2">
                      <GraduationCap size={16} />
                      Education
                    </h4>
                    <p className="text-[#2C1810] bg-gray-50 p-4 rounded-xl border border-gray-200">
                      {selectedRequest.education}
                    </p>
                  </div>
                )}

                {(selectedRequest.portfolio || selectedRequest.github || selectedRequest.linkedin) && (
                  <div>
                    <h4 className="text-sm font-medium text-[#8B4513] mb-3 flex items-center gap-2">
                      <Code size={16} />
                      Links
                    </h4>
                    <div className="space-y-2 bg-gray-50 p-4 rounded-xl border border-gray-200">
                      {selectedRequest.portfolio && (
                        <div>
                          <span className="text-sm text-[#8B4513]">Portfolio:</span>
                          <p className="text-[#2C1810] font-medium">{selectedRequest.portfolio}</p>
                        </div>
                      )}
                      {selectedRequest.github && (
                        <div>
                          <span className="text-sm text-[#8B4513]">GitHub:</span>
                          <p className="text-[#2C1810] font-medium">{selectedRequest.github}</p>
                        </div>
                      )}
                      {selectedRequest.linkedin && (
                        <div>
                          <span className="text-sm text-[#8B4513]">LinkedIn:</span>
                          <p className="text-[#2C1810] font-medium">{selectedRequest.linkedin}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              {selectedRequest.status === 'pending' && (
                <div className="flex gap-4 pt-6">
                  <button
                    onClick={() => handleRejectRequest(selectedRequest.id)}
                    disabled={isResponding}
                    className={`flex-1 px-6 py-3 rounded-xl transition-all flex items-center justify-center gap-2 ${
                      isResponding 
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200' 
                        : 'bg-gray-100 text-[#2C1810] hover:bg-gray-200 border border-gray-300'
                    }`}
                  >
                    <X size={20} />
                    {isResponding ? 'Processing...' : 'Reject Request'}
                  </button>
                  <button
                    onClick={() => handleAcceptRequest(selectedRequest.id)}
                    disabled={isResponding}
                    className={`flex-1 px-6 py-3 rounded-xl transition-all flex items-center justify-center gap-2 ${
                      isResponding 
                        ? 'bg-gradient-to-r from-gray-400 to-gray-500 text-white cursor-not-allowed border border-gray-400' 
                        : 'bg-gradient-to-r from-[#228B22] to-[#32CD32] text-white hover:shadow-lg border border-[#228B22]/30'
                    }`}
                  >
                    <Check size={20} />
                    {isResponding ? 'Processing...' : 'Accept to Team'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </>
  );
};

export default JoinRequestModal;

// Temporary X and Check components for modals
const X = ({ className, size = 20 }: { className?: string; size?: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="18" y1="6" x2="6" y2="18"></line>
    <line x1="6" y1="6" x2="18" y2="18"></line>
  </svg>
);

const Check = ({ className, size = 20 }: { className?: string; size?: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polyline points="20 6 9 17 4 12"></polyline>
  </svg>
);