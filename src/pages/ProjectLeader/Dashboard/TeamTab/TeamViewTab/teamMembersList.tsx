import React from 'react';
import { motion } from 'framer-motion';
import { List, Star } from 'lucide-react';
import { TeamMembersListProps } from './types';

const TeamMembersList: React.FC<TeamMembersListProps> = ({
  teamMembers,
  getStatusColor,
  onViewProfile,
}) => {
  if (teamMembers.length === 0) {
    return (
      <div className="text-center py-16 bg-white rounded-2xl border-2 border-dashed border-gray-300">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-[#8B4513]/10 mb-6">
          <List className="text-[#8B4513]" size={32} />
        </div>
        <h4 className="text-xl font-semibold text-[#2C1810] mb-3">No Team Members</h4>
        <p className="text-[#8B4513] max-w-md mx-auto">
          Invite team members to join your project or accept join requests to build your team.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-200">
      <table className="w-full">
        <thead className="bg-gradient-to-r from-[#8B4513]/10 to-[#D2691E]/10">
          <tr>
            <th className="py-4 px-6 text-left text-[#8B4513] font-medium">Team Member</th>
            <th className="py-4 px-6 text-left text-[#8B4513] font-medium">Department</th>
            <th className="py-4 px-6 text-left text-[#8B4513] font-medium">Tasks</th>
            <th className="py-4 px-6 text-left text-[#8B4513] font-medium">Performance</th>
            <th className="py-4 px-6 text-left text-[#8B4513] font-medium">Status</th>
            <th className="py-4 px-6 text-left text-[#8B4513] font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {teamMembers.map((member) => (
            <motion.tr
              key={member.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="border-t border-gray-100 hover:bg-gray-50"
            >
              <td className="py-4 px-6">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-medium shadow-sm"
                    style={{ backgroundColor: member.avatarColor }}
                  >
                    {member.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <p className="font-medium text-[#2C1810]">{member.name}</p>
                    <p className="text-sm text-[#8B4513]">{member.role}</p>
                  </div>
                </div>
              </td>
              <td className="py-4 px-6">
                <span className="px-3 py-1 rounded-lg text-sm font-medium bg-gradient-to-r from-[#8B4513]/10 to-[#D2691E]/10 text-[#8B4513] border border-[#8B4513]/20">
                  {member.department}
                </span>
              </td>
              <td className="py-4 px-6">
                <div>
                  <p className="font-medium text-[#2C1810]">{member.currentTasks} active</p>
                  <p className="text-sm text-[#8B4513]">{member.completedTasks} completed</p>
                </div>
              </td>
              <td className="py-4 px-6">
                <div className="flex items-center">
                  <Star size={16} className="text-[#DAA520] fill-current" />
                  <span className="ml-2 font-medium text-[#2C1810]">{member.performance}</span>
                  <span className="text-sm text-[#8B4513] ml-2">/5.0</span>
                </div>
              </td>
              <td className="py-4 px-6">
                <span className={`px-3 py-1 rounded-lg text-sm font-medium ${getStatusColor(member.status)} border`}>
                  {member.status}
                </span>
              </td>
              <td className="py-4 px-6">
                <button
                  onClick={() => onViewProfile(member)}
                  className="px-3 py-1 text-sm bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white rounded-lg hover:shadow-md transition-shadow"
                >
                  View
                </button>
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TeamMembersList;