// @/pages/ProjectMember/Dashboard/teamsTab.tsx

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Users,
  User as UserIcon,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Loader2,
} from "lucide-react";
import { getProjectTeamMembers } from "@/services/pis.service";

// White background theme with brand colors
const colors = {
  primary: "#993300",
  primaryDark: "#662200",
  primaryLight: "#CC4400",
  surface: "#FFFFFF",
  background: "#FFFFFF",
  border: "#E5E7EB",
  borderDark: "#D1D5DB",
  textPrimary: "#111827",
  textSecondary: "#6B7280",
  textTertiary: "#9CA3AF",
  inputBg: "#F9FAFB",
  gradientPrimary: "linear-gradient(135deg, #993300 0%, #CC4400 100%)",
  gradientSecondary: "linear-gradient(135deg, #CC4400 0%, #993300 100%)",
  shadow: "rgba(0, 0, 0, 0.05)",
};

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
  phone?: string;
  location?: string;
  joinedDate?: string;
  skills?: string[];
  status: "active" | "busy" | "offline";
}

interface TeamTabProps {
  projectId: string;
}

const TeamTab: React.FC<TeamTabProps> = ({ projectId }) => {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const fetchTeamMembers = async () => {
    if (!projectId) return;

    try {
      setLoading(true);
      const response = await getProjectTeamMembers(projectId);
      const members = response.data?.data || [];
      
      const transformedMembers: TeamMember[] = members.map((member: any) => ({
        id: member.id || member.userId,
        name: member.name || member.fullName || `${member.firstName || ''} ${member.lastName || ''}`.trim(),
        email: member.email,
        role: member.role || member.designation || "Team Member",
        phone: member.phone || member.mobile,
        location: member.location || member.city,
        joinedDate: member.joinedAt || member.createdAt,
        skills: member.skills || [],
        status: member.status === "ACTIVE" ? "active" : member.status === "BUSY" ? "busy" : "offline",
      }));
      
      setTeamMembers(transformedMembers);
    } catch (error) {
      console.error("Failed to fetch team members:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeamMembers();
  }, [projectId]);

  const getStatusBadgeColor = (status: TeamMember["status"]): string => {
    switch (status) {
      case "active": return "bg-green-100 text-green-700";
      case "busy": return "bg-red-100 text-red-700";
      case "offline": return "bg-gray-100 text-gray-700";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  const getStatusLabelForMember = (status: TeamMember["status"]): string => {
    switch (status) {
      case "active": return "Active";
      case "busy": return "Busy";
      case "offline": return "Offline";
      default: return "Unknown";
    }
  };

  const filteredTeamMembers = teamMembers.filter((member) =>
    member.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    member.role?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    member.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const stats = {
    total: teamMembers.length,
    active: teamMembers.filter(m => m.status === "active").length,
    busy: teamMembers.filter(m => m.status === "busy").length,
    offline: teamMembers.filter(m => m.status === "offline").length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-3" style={{ color: colors.primary }} />
          <p style={{ color: colors.textSecondary }}>Loading team members...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Team Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="rounded-lg p-4" style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm" style={{ color: colors.textSecondary }}>Total Members</p>
              <p className="text-2xl font-bold" style={{ color: colors.textPrimary }}>{stats.total}</p>
            </div>
            <div className="p-3 rounded-full" style={{ backgroundColor: `${colors.primary}10` }}>
              <Users className="w-5 h-5" style={{ color: colors.primary }} />
            </div>
          </div>
        </div>
        <div className="rounded-lg p-4" style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm" style={{ color: colors.textSecondary }}>Active</p>
              <p className="text-2xl font-bold" style={{ color: "#10B981" }}>{stats.active}</p>
            </div>
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
          </div>
        </div>
        <div className="rounded-lg p-4" style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm" style={{ color: colors.textSecondary }}>Busy</p>
              <p className="text-2xl font-bold" style={{ color: "#F59E0B" }}>{stats.busy}</p>
            </div>
            <div className="w-2 h-2 rounded-full bg-amber-500"></div>
          </div>
        </div>
        <div className="rounded-lg p-4" style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm" style={{ color: colors.textSecondary }}>Offline</p>
              <p className="text-2xl font-bold" style={{ color: colors.textTertiary }}>{stats.offline}</p>
            </div>
            <div className="w-2 h-2 rounded-full bg-gray-400"></div>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <input
          type="text"
          placeholder="Search team members by name, role, or email..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-4 py-2 pl-10 rounded-lg focus:outline-none focus:ring-2"
          style={{
            border: `1px solid ${colors.borderDark}`,
            backgroundColor: colors.inputBg,
            color: colors.textPrimary,
          }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = colors.primary;
            e.currentTarget.style.boxShadow = `0 0 0 3px ${colors.primary}20`;
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = colors.borderDark;
            e.currentTarget.style.boxShadow = "none";
          }}
        />
        <UserIcon className="absolute left-3 top-2.5 w-4 h-4" style={{ color: colors.textTertiary }} />
      </div>

      {/* Team Members Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTeamMembers.map((member) => (
          <motion.div
            key={member.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -4 }}
            className="rounded-lg overflow-hidden transition-all duration-200"
            style={{
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
              boxShadow: `0 1px 3px ${colors.shadow}`,
            }}
          >
            <div className="relative h-20" style={{ background: colors.gradientPrimary }} />
            <div className="relative px-4 pb-4">
              <div className="flex justify-center -mt-8 mb-3">
                <div
                  className="w-14 h-14 rounded-full flex items-center justify-center text-white text-lg font-semibold shadow-lg"
                  style={{ background: colors.gradientSecondary }}
                >
                  {member.name?.charAt(0) || "U"}
                </div>
              </div>
              <div className="text-center">
                <h3 className="font-semibold text-base" style={{ color: colors.textPrimary }}>{member.name}</h3>
                <p className="text-sm mt-0.5" style={{ color: colors.textSecondary }}>{member.role}</p>
                <span
                  className="inline-block px-2 py-0.5 rounded-full text-xs font-medium mt-2"
                  style={{ backgroundColor: `${getStatusBadgeColor(member.status)}` }}
                >
                  {getStatusLabelForMember(member.status)}
                </span>
              </div>
              <div className="mt-3 space-y-2">
                <div className="flex items-center text-sm" style={{ color: colors.textSecondary }}>
                  <Mail className="w-3.5 h-3.5 mr-2" style={{ color: colors.textTertiary }} />
                  <span className="truncate">{member.email}</span>
                </div>
                {member.phone && (
                  <div className="flex items-center text-sm" style={{ color: colors.textSecondary }}>
                    <Phone className="w-3.5 h-3.5 mr-2" style={{ color: colors.textTertiary }} />
                    {member.phone}
                  </div>
                )}
                {member.location && (
                  <div className="flex items-center text-sm" style={{ color: colors.textSecondary }}>
                    <MapPin className="w-3.5 h-3.5 mr-2" style={{ color: colors.textTertiary }} />
                    {member.location}
                  </div>
                )}
                {member.joinedDate && (
                  <div className="flex items-center text-sm" style={{ color: colors.textSecondary }}>
                    <Calendar className="w-3.5 h-3.5 mr-2" style={{ color: colors.textTertiary }} />
                    Joined {new Date(member.joinedDate).toLocaleDateString()}
                  </div>
                )}
              </div>
              {member.skills && member.skills.length > 0 && (
                <div className="mt-3 pt-3" style={{ borderTop: `1px solid ${colors.border}` }}>
                  <div className="flex flex-wrap gap-1.5">
                    {member.skills.slice(0, 3).map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded-full text-xs"
                        style={{
                          backgroundColor: `${colors.primary}10`,
                          color: colors.primary,
                        }}
                      >
                        {skill}
                      </span>
                    ))}
                    {member.skills.length > 3 && (
                      <span className="px-2 py-0.5 rounded-full text-xs" style={{ color: colors.textTertiary }}>
                        +{member.skills.length - 3}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {filteredTeamMembers.length === 0 && (
        <div className="text-center py-12">
          <Users className="w-12 h-12 mx-auto mb-3" style={{ color: colors.textTertiary }} />
          <p className="text-sm" style={{ color: colors.textSecondary }}>No team members found</p>
        </div>
      )}
    </div>
  );
};

export default TeamTab;