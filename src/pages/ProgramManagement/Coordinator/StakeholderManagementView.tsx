import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Plus, Shield, Trash2, UserPlus } from 'lucide-react';

const STAKEHOLDER_ROLES = [
  'Dean', 'Director', 'HOD', 'Faculty', 'External Mentor', 
  'Industry Expert', 'Alumni Mentor', 'Evaluator', 'Teaching Assistant'
];

const PERMISSIONS = [
  'Evaluate Teams',
  'Mentor Teams',
  'Approve Milestones',
  'Manage Students',
  'View Reports',
];

const StakeholderManagementView: React.FC = () => {
  const [activeRole, setActiveRole] = useState(STAKEHOLDER_ROLES[3]); // Default to Faculty
  const [showInviteModal, setShowInviteModal] = useState(false);

  // Mock list of invited stakeholders
  const stakeholders = [
    { id: 1, name: 'Dr. Sarah Connor', email: 'sarah@university.edu', role: 'Faculty', status: 'Active', permissions: ['Evaluate Teams', 'Mentor Teams'] },
    { id: 2, name: 'John Smith', email: 'john@industry.com', role: 'Industry Expert', status: 'Pending', permissions: ['Evaluate Teams'] },
  ].filter(s => s.role === activeRole);

  return (
    <div className="w-full h-full p-6 space-y-6 flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center bg-white p-6 rounded-[24px] shadow-sm border border-[#E8DFD1]">
        <div>
          <h2 className="text-2xl font-bold text-[#2A2B2A]">Stakeholder Management</h2>
          <p className="text-[#6E6259] text-sm mt-1">Invite and manage permissions for all program participants.</p>
        </div>
        <button 
          onClick={() => setShowInviteModal(true)}
          className="bg-[#C66344] hover:bg-[#A85135] text-white px-6 py-2.5 rounded-xl font-bold transition-colors flex items-center gap-2"
        >
          <UserPlus className="w-4 h-4" />
          Invite Stakeholder
        </button>
      </div>

      <div className="flex gap-6 flex-1 min-h-0">
        {/* Role Sidebar */}
        <div className="w-64 bg-white rounded-[24px] shadow-sm border border-[#E8DFD1] p-4 flex flex-col overflow-y-auto custom-scrollbar">
          <h3 className="text-[10px] font-black text-[#A39A8D] uppercase tracking-wider mb-4 px-2">Filter by Role</h3>
          <div className="space-y-1">
            {STAKEHOLDER_ROLES.map(role => (
              <button
                key={role}
                onClick={() => setActiveRole(role)}
                className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  activeRole === role
                    ? 'bg-[#F0EBE1] text-[#C66344]'
                    : 'text-[#6E6259] hover:bg-[#F4F1EA] hover:text-[#2A2B2A]'
                }`}
              >
                {role}
              </button>
            ))}
          </div>
        </div>

        {/* Stakeholder List */}
        <div className="flex-1 bg-white rounded-[24px] shadow-sm border border-[#E8DFD1] p-6 overflow-y-auto">
          <h3 className="text-lg font-bold text-[#2A2B2A] mb-6">{activeRole} Directory</h3>
          
          {stakeholders.length === 0 ? (
            <div className="text-center py-12">
              <Shield className="w-12 h-12 text-[#E8DFD1] mx-auto mb-3" />
              <p className="text-[#8B7E74] font-semibold">No users found for this role.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {stakeholders.map(user => (
                <div key={user.id} className="p-4 border border-[#E8DFD1] rounded-2xl flex flex-col md:flex-row justify-between md:items-center gap-4 hover:shadow-md transition-shadow">
                  <div>
                    <h4 className="font-bold text-[#2A2B2A]">{user.name}</h4>
                    <p className="text-sm text-[#6E6259] flex items-center gap-1 mt-0.5">
                      <Mail className="w-3 h-3" /> {user.email}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {user.permissions.map(p => (
                        <span key={p} className="px-2.5 py-1 bg-[#E3EFE8] text-[#435C4A] text-[10px] font-bold rounded-full uppercase tracking-wider">
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      user.status === 'Active' ? 'bg-[#E3EFE8] text-[#435C4A]' : 'bg-[#FFF3CD] text-[#856404]'
                    }`}>
                      {user.status}
                    </span>
                    <button className="p-2 text-[#8B7E74] hover:bg-[#F4F1EA] rounded-full transition-colors">
                      <Settings className="w-4 h-4" />
                    </button>
                    <button className="p-2 text-[#8B7E74] hover:text-[#C66344] hover:bg-[#F4F1EA] rounded-full transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Invite Modal Mock */}
      <AnimatePresence>
        {showInviteModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-[#FFFDF8] rounded-[24px] shadow-2xl p-8 max-w-md w-full border border-[#E8DFD1]"
            >
              <h3 className="text-xl font-bold text-[#2A2B2A] mb-6">Invite New {activeRole}</h3>
              
              <div className="space-y-4 mb-6">
                <div>
                  <label className="text-xs font-bold text-[#8B7E74] uppercase tracking-wider block mb-1.5">Email Address</label>
                  <input type="email" className="form-input w-full bg-white" placeholder="colleague@university.edu" />
                </div>
                
                <div>
                  <label className="text-xs font-bold text-[#8B7E74] uppercase tracking-wider block mb-2">Assign Permissions</label>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {PERMISSIONS.map(p => (
                      <label key={p} className="flex items-center gap-3 p-2 hover:bg-[#F4F1EA] rounded-lg cursor-pointer transition-colors">
                        <input type="checkbox" className="form-checkbox text-[#C66344] rounded" />
                        <span className="text-sm font-semibold text-[#2A2B2A]">{p}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <button 
                  onClick={() => setShowInviteModal(false)}
                  className="px-5 py-2 rounded-xl text-sm font-bold text-[#6E6259] hover:bg-[#E8DFD1] transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => setShowInviteModal(false)}
                  className="bg-[#C66344] hover:bg-[#A85135] text-white px-5 py-2 rounded-xl text-sm font-bold transition-colors"
                >
                  Send Invitation
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Assuming Settings icon is needed but not imported above
import { Settings } from 'lucide-react';

export default StakeholderManagementView;
