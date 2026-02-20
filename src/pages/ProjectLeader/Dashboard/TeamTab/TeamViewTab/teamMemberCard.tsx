import React from 'react';
import { motion } from 'framer-motion';
import { Mail, Calendar, GitBranch, Star, Eye } from 'lucide-react';
import { TeamMemberCardProps } from './types';

const TeamMemberCard: React.FC<TeamMemberCardProps> = ({ member, getStatusColor, onViewProfile }) => {
  return (
    <motion.div
      whileHover={{ y: -5, scale: 1.02 }}
      className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200 hover:border-[#D2691E]/30 hover:shadow-xl transition-all cursor-pointer"
      onClick={() => onViewProfile(member)}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div 
            className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-md"
            style={{ backgroundColor: member.avatarColor }}
          >
            {member.name.split(' ').map(n => n[0]).join('')}
          </div>
          <div>
            <h3 className="font-bold text-[#2C1810] text-lg">{member.name}</h3>
            <p className="text-sm text-[#8B4513]">{member.role}</p>
          </div>
        </div>
        <span className={`px-3 py-1 rounded-lg text-sm font-medium ${getStatusColor(member.status)} border`}>
          {member.status}
        </span>
      </div>

      <div className="space-y-3 mb-4">
        <div className="flex items-center gap-2 text-sm text-[#8B4513]">
          <Mail size={16} />
          <span className="truncate">{member.email}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-[#8B4513]">
          <Calendar size={16} />
          <span>Joined {new Date(member.joinDate).toLocaleDateString()}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-[#8B4513]">
          <GitBranch size={16} />
          <span>{member.department}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="text-center p-3 bg-gradient-to-r from-[#8B4513]/10 to-[#D2691E]/10 rounded-xl border border-[#8B4513]/20">
          <p className="text-sm text-[#8B4513]">Tasks</p>
          <p className="text-xl font-bold text-[#2C1810]">{member.currentTasks}</p>
        </div>
        <div className="text-center p-3 bg-gradient-to-r from-[#8B4513]/10 to-[#D2691E]/10 rounded-xl border border-[#8B4513]/20">
          <p className="text-sm text-[#8B4513]">Performance</p>
          <div className="flex items-center justify-center">
            <Star size={16} className="text-[#DAA520] fill-current" />
            <span className="text-xl font-bold text-[#2C1810] ml-1">{member.performance}</span>
          </div>
        </div>
      </div>

      <div className="text-center">
        <button className="text-sm text-[#8B4513] font-medium hover:text-[#D2691E] transition-colors flex items-center gap-1 justify-center">
          <Eye size={16} />
          View Profile
        </button>
      </div>
    </motion.div>
  );
};

export default TeamMemberCard;