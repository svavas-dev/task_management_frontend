import React from 'react';
import { Users } from 'lucide-react';
import TeamMemberCard from '@/pages/ProjectLeader/Dashboard/TeamTab/TeamViewTab/teamMemberCard';
import { TeamMembersGridProps } from '@/pages/ProjectLeader/Dashboard/TeamTab/TeamViewTab/types';

const TeamMembersGrid: React.FC<TeamMembersGridProps> = ({
  teamMembers,
  getStatusColor,
  onViewProfile,
}) => {
  if (teamMembers.length === 0) {
    return (
      <div className="text-center py-16 bg-white rounded-2xl border-2 border-dashed border-gray-300">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-[#8B4513]/10 mb-6">
          <Users className="text-[#8B4513]" size={32} />
        </div>
        <h4 className="text-xl font-semibold text-[#2C1810] mb-3">No Team Members</h4>
        <p className="text-[#8B4513] max-w-md mx-auto">
          Invite team members to join your project or accept join requests to build your team.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {teamMembers.map((member) => (
        <TeamMemberCard
          key={member.id}
          member={member}
          getStatusColor={getStatusColor}
          onViewProfile={onViewProfile}
        />
      ))}
    </div>
  );
};

export default TeamMembersGrid;