import React from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, Calendar, GitBranch, Star, Award } from 'lucide-react';
import { MemberProfileModalProps } from './types';

const MemberProfileModal: React.FC<MemberProfileModalProps> = ({
  member,
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="fixed inset-0 flex items-center justify-center z-50 p-4"
      >
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-[#D2691E]/20">
          <div className="p-6">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-2xl font-bold text-[#2C1810]">Member Profile</h3>
                <p className="text-sm text-[#8B4513]">View detailed information about {member.name}</p>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-[#8B4513]" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Basic Info */}
              <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                <div className="flex items-center gap-4 mb-4">
                  <div 
                    className="w-20 h-20 rounded-xl flex items-center justify-center text-white font-bold text-2xl shadow-md"
                    style={{ backgroundColor: member.avatarColor }}
                  >
                    {member.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <h4 className="text-2xl font-bold text-[#2C1810]">{member.name}</h4>
                    <p className="text-lg text-[#8B4513]">{member.role}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className={`px-3 py-1 rounded-lg text-sm font-medium ${
                        member.status === 'active' ? 'bg-green-100 text-green-800 border border-green-200' :
                        member.status === 'busy' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                        'bg-gray-100 text-gray-800 border border-gray-200'
                      }`}>
                        {member.status}
                      </span>
                      <span className="text-sm text-gray-600">
                        Joined: {new Date(member.joinDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Mail size={16} className="text-[#8B4513]" />
                      <span className="text-[#2C1810]">{member.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone size={16} className="text-[#8B4513]" />
                      <span className="text-[#2C1810]">{member.phone}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <GitBranch size={16} className="text-[#8B4513]" />
                      <span className="text-[#2C1810]">{member.department}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar size={16} className="text-[#8B4513]" />
                      <span className="text-[#2C1810]">Since {new Date(member.joinDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Performance Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gradient-to-r from-[#8B4513]/10 to-[#D2691E]/10 p-4 rounded-xl border border-[#8B4513]/20">
                  <p className="text-sm text-[#8B4513] mb-1">Current Tasks</p>
                  <p className="text-2xl font-bold text-[#2C1810]">{member.currentTasks}</p>
                </div>
                <div className="bg-gradient-to-r from-[#8B4513]/10 to-[#D2691E]/10 p-4 rounded-xl border border-[#8B4513]/20">
                  <p className="text-sm text-[#8B4513] mb-1">Performance</p>
                  <div className="flex items-center">
                    <Star size={20} className="text-[#DAA520] fill-current" />
                    <span className="text-2xl font-bold text-[#2C1810] ml-2">{member.performance}</span>
                    <span className="text-sm text-[#8B4513] ml-2">/5.0</span>
                  </div>
                </div>
                <div className="bg-gradient-to-r from-[#8B4513]/10 to-[#D2691E]/10 p-4 rounded-xl border border-[#8B4513]/20">
                  <p className="text-sm text-[#8B4513] mb-1">Completed Tasks</p>
                  <p className="text-2xl font-bold text-[#2C1810]">{member.completedTasks}</p>
                </div>
              </div>

              {/* Skills */}
              <div>
                <h4 className="text-lg font-semibold text-[#2C1810] mb-3 flex items-center gap-2">
                  <Award size={20} className="text-[#8B4513]" />
                  Skills
                </h4>
                <div className="flex flex-wrap gap-2">
                  {member.skills.map((skill, idx) => (
                    <span key={idx} className="px-3 py-2 bg-gradient-to-r from-[#8B4513]/10 to-[#D2691E]/10 text-[#8B4513] rounded-lg font-medium border border-[#8B4513]/20">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </>
  );
};

export default MemberProfileModal;

// Temporary X component for modal
const X = ({ className, size = 20 }: { className?: string; size?: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="18" y1="6" x2="6" y2="18"></line>
    <line x1="6" y1="6" x2="18" y2="18"></line>
  </svg>
);