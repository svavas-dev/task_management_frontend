// @/pages/ProjectMember/Dashboard/teamsTab.tsx

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { createPortal } from "react-dom";
import {
  Users,
  User as UserIcon,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Loader2,
  Linkedin,
  Github,
  Globe,
  FileText,
  Briefcase,
  GraduationCap,
  Award,
  Twitter,
} from "lucide-react";
import { getProjectTeamMembers } from "@/services/pis.service";
import { getProfileByUserId } from "@/services/auth.service";

// Clean premium theme matching other tabs
const colors = {
  primary: "#993300",
  primaryLight: "#CC4400",
  primaryDark: "#662200",
  surface: "#FFFFFF",
  background: "#F9FAFB",
  border: "#E5E7EB",
  textPrimary: "#111827",
  textSecondary: "#6B7280",
  textTertiary: "#9CA3AF",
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
  isMentorOrAdvisor?: boolean;
}

interface TeamTabProps {
  projectId: string;
}

const TeamTab: React.FC<TeamTabProps> = ({ projectId }) => {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [selectedMemberProfile, setSelectedMemberProfile] = useState<any | null>(null);
  const [profileLoading, setProfileLoading] = useState<boolean>(false);

  const fetchTeamMembers = async () => {
    if (!projectId) return;

    try {
      setLoading(true);
      const response = await getProjectTeamMembers(projectId);
      const members = response.data?.data || [];
      
      const transformedMembers: TeamMember[] = members.map((member: any) => {
        const role = member.role || member.designation || "Team Member";
        const isMentorOrAdvisor =
          member.category?.toUpperCase() === "MENTORSHIP_AND_ADVISORY" ||
          String(role).toLowerCase().includes("mentor") ||
          String(role).toLowerCase().includes("advisor");

        return {
          id: member.userId || member.user_id || member.id,
          name: member.name || member.fullName || `${member.firstName || ''} ${member.lastName || ''}`.trim(),
          email: member.email,
          role,
          phone: member.phone || member.mobile,
          location: member.location || member.city,
          joinedDate: member.joinedAt || member.createdAt,
          skills: member.skills || [],
          status: member.status === "ACTIVE" ? "active" : member.status === "BUSY" ? "busy" : "offline",
          isMentorOrAdvisor,
        };
      });
      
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

  const handleViewProfile = async (member: TeamMember) => {
    setSelectedMember(member);
    setProfileLoading(true);
    setSelectedMemberProfile(null);
    try {
      const profileData = await getProfileByUserId(member.id);
      const profile = profileData?.data || profileData;
      setSelectedMemberProfile(profile);
    } catch (error) {
      console.error("Failed to fetch user profile:", error);
    } finally {
      setProfileLoading(false);
    }
  };

  const handleCloseProfile = () => {
    setSelectedMember(null);
    setSelectedMemberProfile(null);
    setProfileLoading(false);
  };

  // Segregate core team and mentors/advisors
  const { coreTeam, mentorsAdvisors } = useMemo(() => {
    const core = teamMembers.filter((m) => !m.isMentorOrAdvisor);
    const mentors = teamMembers.filter((m) => m.isMentorOrAdvisor);
    return { coreTeam: core, mentorsAdvisors: mentors };
  }, [teamMembers]);

  const renderMemberCard = (member: TeamMember) => {
    return (
      <div
        key={member.id}
        onClick={() => handleViewProfile(member)}
        className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col h-full group relative cursor-pointer"
      >
        {/* Card Header Pattern/Banner */}
        <div className="h-16 w-full bg-gradient-to-r from-orange-50 to-orange-100/50 border-b border-gray-100" />
        
        {/* Card Body */}
        <div className="px-5 pb-5 flex-1 flex flex-col items-center -mt-8">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center text-lg font-bold select-none shrink-0 border-4 border-white shadow-sm bg-orange-50 text-orange-700"
            style={{
              border: `1px solid ${colors.primary}20`,
            }}
          >
            {member.name?.charAt(0).toUpperCase() || "U"}
          </div>

          <h3 className="font-bold text-gray-900 text-sm mt-3 text-center group-hover:text-orange-700 transition-colors">
            {member.name}
          </h3>
          <p className="text-xs text-gray-500 font-medium text-center mt-1 bg-gray-50 px-2.5 py-0.5 rounded-full border border-gray-100 max-w-full truncate">
            {member.role}
          </p>

          {/* Quick Contacts */}
          <div className="w-full mt-4 space-y-2 border-t border-gray-100 pt-4 text-xs text-gray-505">
            <div className="flex items-center gap-2 truncate justify-start">
              <Mail size={12} className="text-gray-400 shrink-0" />
              <span className="truncate" title={member.email}>
                {member.email}
              </span>
            </div>
            {member.phone && (
              <div className="flex items-center gap-2 justify-start">
                <Phone size={12} className="text-gray-400 shrink-0" />
                <span className="truncate">{member.phone}</span>
              </div>
            )}
          </div>

          {/* Skills / Focus areas tags list */}
          {member.skills && member.skills.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-4 justify-start w-full">
              {member.skills.slice(0, 3).map((skill, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded-full text-[10px] whitespace-nowrap"
                  style={{
                    backgroundColor: `${colors.primary}10`,
                    color: colors.primary,
                  }}
                >
                  {skill}
                </span>
              ))}
              {member.skills.length > 3 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-gray-100 text-gray-500">
                  +{member.skills.length - 3}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-3" style={{ color: colors.primary }} />
          <p className="text-sm" style={{ color: colors.textSecondary }}>Loading team details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 mt-4">
      {/* Core Team Members Section */}
      <div>
        <div className="flex items-center justify-between mb-5 border-b pb-2">
          <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
            <Users size={18} className="text-orange-700" />
            Core Team Members
          </h2>
          <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-gray-100 text-gray-600">
            {coreTeam.length}
          </span>
        </div>
        {coreTeam.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {coreTeam.map((member) => renderMemberCard(member))}
          </div>
        ) : (
          <div className="text-center py-10 bg-gray-50 border border-dashed border-gray-200 rounded-xl">
            <Users className="w-8 h-8 mx-auto mb-2 text-gray-400" />
            <p className="text-sm text-gray-500">No team members assigned yet.</p>
          </div>
        )}
      </div>

      {/* Industry Mentors & Advisors Section */}
      <div>
        <div className="flex items-center justify-between mb-5 border-b pb-2">
          <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
            <UserIcon size={18} className="text-orange-700" />
            Industry Mentors & Advisors
          </h2>
          <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-gray-100 text-gray-600">
            {mentorsAdvisors.length}
          </span>
        </div>
        {mentorsAdvisors.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {mentorsAdvisors.map((member) => renderMemberCard(member))}
          </div>
        ) : (
          <div className="text-center py-10 bg-gray-50 border border-dashed border-gray-200 rounded-xl">
            <UserIcon className="w-8 h-8 mx-auto mb-2 text-gray-400" />
            <p className="text-sm text-gray-500">No mentors or advisors assigned yet.</p>
          </div>
        )}
      </div>

      {/* Profile Details Modal */}
      {createPortal(
        <AnimatePresence>
          {selectedMember && (
            <div className="fixed inset-0 flex items-center justify-center z-[10000] px-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={handleCloseProfile}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                className="relative bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden z-10 border border-gray-100 flex flex-col max-h-[90vh]"
                onClick={(e) => e.stopPropagation()}
              >
                {profileLoading ? (
                  <div className="flex flex-col items-center justify-center py-24 px-6">
                    <Loader2 className="w-8 h-8 animate-spin text-orange-700 mb-3" />
                    <p className="text-sm text-gray-500">Fetching profile details...</p>
                  </div>
                ) : selectedMemberProfile ? (
                  <>
                    {/* Cover Banner */}
                    <div className="h-24 bg-gradient-to-r from-orange-100/70 to-orange-200/40 w-full relative border-b border-gray-100 shrink-0" />
                    
                    {/* Modal close button */}
                    <button
                      onClick={handleCloseProfile}
                      className="absolute right-4 top-4 text-gray-500 hover:text-gray-700 bg-white/70 hover:bg-white p-1.5 rounded-full transition-colors z-20 border border-gray-150 shadow-sm"
                    >
                      ✕
                    </button>

                    {/* Scrollable Content */}
                    <div className="p-6 overflow-y-auto space-y-5">
                      {/* Avatar & Basic Title */}
                      <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-14 mb-2">
                        {selectedMemberProfile.profilePhoto ? (
                          <img
                            src={selectedMemberProfile.profilePhoto}
                            alt={selectedMember.name}
                            className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-md bg-white shrink-0"
                          />
                        ) : (
                          <div className="w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold select-none border-4 border-white shadow-md shrink-0 text-orange-700 bg-orange-50">
                            {selectedMember.name?.charAt(0).toUpperCase() || "U"}
                          </div>
                        )}
                        <div className="mb-1">
                          <h3 className="font-bold text-gray-900 text-lg">
                            {(() => {
                              const firstName = selectedMemberProfile.Firstname || selectedMember.name || "";
                              const middleName = selectedMemberProfile.middlename || "";
                              const lastName = selectedMemberProfile.lastname || "";
                              return [firstName, middleName, lastName].filter(Boolean).join(" ") || selectedMember.name;
                            })()}
                          </h3>
                          {selectedMemberProfile.username && (
                            <p className="text-xs font-semibold text-orange-700 mt-0.5">
                              @{selectedMemberProfile.username}
                            </p>
                          )}
                          <p className="text-xs text-gray-500 font-medium mt-0.5">
                            {selectedMember.role}
                          </p>
                        </div>
                      </div>

                      {/* Info sections */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Contact details */}
                        <div className="space-y-2">
                          <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Contact Details</h4>
                          <div className="space-y-2 text-sm text-gray-700">
                            <div className="flex items-center">
                              <Mail className="w-4 h-4 mr-2.5 text-gray-400 shrink-0" />
                              <span className="truncate">{selectedMemberProfile.email || selectedMember.email}</span>
                            </div>
                            {(selectedMemberProfile.phone || selectedMember.phone) && (
                              <div className="flex items-center">
                                <Phone className="w-4 h-4 mr-2.5 text-gray-400 shrink-0" />
                                <span>{selectedMemberProfile.phone || selectedMember.phone}</span>
                              </div>
                            )}
                            {(selectedMemberProfile.country || selectedMemberProfile.pincode) && (
                              <div className="flex items-center">
                                <MapPin className="w-4 h-4 mr-2.5 text-gray-400 shrink-0" />
                                <span className="truncate">
                                  {[selectedMemberProfile.country, selectedMemberProfile.pincode].filter(Boolean).join(", ")}
                                </span>
                              </div>
                            )}
                            {selectedMemberProfile.gender && (
                              <div className="flex items-center">
                                <UserIcon className="w-4 h-4 mr-2.5 text-gray-400 shrink-0" />
                                <span className="capitalize">{selectedMemberProfile.gender.toLowerCase()}</span>
                              </div>
                            )}
                            {selectedMember.joinedDate && (
                              <div className="flex items-center">
                                <Calendar className="w-4 h-4 mr-2.5 text-gray-400 shrink-0" />
                                <span>Joined {new Date(selectedMember.joinedDate).toLocaleDateString()}</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Professional or Academic context */}
                        <div className="space-y-2">
                          <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                            {selectedMember.isMentorOrAdvisor ? "Advisory context" : "Academic context"}
                          </h4>
                          <div className="space-y-2 text-sm text-gray-700">
                            <div className="flex items-start">
                              <Briefcase className="w-4 h-4 mr-2.5 mt-0.5 text-gray-400 shrink-0" />
                              <div>
                                <span className="text-[10px] text-gray-400 font-semibold block uppercase">
                                  {selectedMember.isMentorOrAdvisor ? "Organization" : "Institute / University"}
                                </span>
                                <span className="font-medium">
                                  {selectedMemberProfile.institute || "Not specified"}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-start">
                              <GraduationCap className="w-4 h-4 mr-2.5 mt-0.5 text-gray-400 shrink-0" />
                              <div>
                                <span className="text-[10px] text-gray-400 font-semibold block uppercase">
                                  {selectedMember.isMentorOrAdvisor ? "Designation / Position" : "Course / Degree"}
                                </span>
                                <span className="font-medium">
                                  {selectedMemberProfile.course || "Not specified"}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-start">
                              <Award className="w-4 h-4 mr-2.5 mt-0.5 text-gray-400 shrink-0" />
                              <div>
                                <span className="text-[10px] text-gray-400 font-semibold block uppercase">
                                  {selectedMember.isMentorOrAdvisor ? "Years of Industry Experience" : "Year of Passing"}
                                </span>
                                <span className="font-medium">
                                  {selectedMemberProfile.yearofpassing || "Not specified"}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Bio / About section */}
                      {selectedMemberProfile.about && (
                        <div className="space-y-1.5 pt-3 border-t border-gray-100">
                          <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">About / Bio</h4>
                          <p className="text-xs text-gray-600 leading-relaxed bg-gray-50/50 p-3 rounded-lg border border-gray-100">
                            {selectedMemberProfile.about}
                          </p>
                        </div>
                      )}

                      {/* Skills Tags */}
                      {selectedMemberProfile.skills && selectedMemberProfile.skills.length > 0 && (
                        <div className="space-y-2 pt-3 border-t border-gray-100">
                          <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Skills & Focus Area</h4>
                          <div className="flex flex-wrap gap-1.5">
                            {selectedMemberProfile.skills.map((skill: string, idx: number) => (
                              <span
                                key={idx}
                                className="px-2.5 py-0.5 rounded-full text-xs font-medium"
                                style={{
                                  backgroundColor: `${colors.primary}10`,
                                  color: colors.primary,
                                }}
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Network & Social links */}
                      {selectedMemberProfile.links && (
                        <div className="flex flex-wrap gap-2 pt-3 border-t border-gray-100">
                          {selectedMemberProfile.links.linkedin && (
                            <a
                              href={selectedMemberProfile.links.linkedin}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-blue-200 text-blue-700 bg-blue-50 hover:bg-blue-100 transition-all"
                            >
                              <Linkedin size={14} />
                              LinkedIn
                            </a>
                          )}
                          {selectedMemberProfile.links.github && (
                            <a
                              href={selectedMemberProfile.links.github}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-gray-300 text-gray-750 bg-gray-50 hover:bg-gray-100 transition-all"
                            >
                              <Github size={14} />
                              GitHub
                            </a>
                          )}
                          {selectedMemberProfile.links.portfolio && (
                            <a
                              href={selectedMemberProfile.links.portfolio}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-orange-200 text-orange-700 bg-orange-50 hover:bg-orange-100 transition-all"
                            >
                              <Globe size={14} />
                              Portfolio
                            </a>
                          )}
                          {selectedMemberProfile.links.twitter && (
                            <a
                              href={selectedMemberProfile.links.twitter}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-sky-200 text-sky-700 bg-sky-50 hover:bg-sky-100 transition-all"
                            >
                              <Twitter size={14} />
                              Twitter
                            </a>
                          )}
                        </div>
                      )}

                      {/* Resume link */}
                      {selectedMemberProfile.links?.resume && (
                        <div className="pt-3 border-t border-gray-100">
                          <a
                            href={selectedMemberProfile.links.resume}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold border border-orange-200 text-orange-700 bg-orange-50 hover:bg-orange-100 transition-all shadow-sm"
                          >
                            <FileText size={14} />
                            View Resume / CV
                          </a>
                        </div>
                      )}
                    </div>

                    {/* Modal Footer */}
                    <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end shrink-0">
                      <button
                        onClick={handleCloseProfile}
                        className="px-4 py-2 text-sm font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors shadow-sm"
                      >
                        Close Profile
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="p-6">
                    <button
                      onClick={handleCloseProfile}
                      className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      ✕
                    </button>
                    <div className="flex items-center gap-4 mt-2 mb-6">
                      <div
                        className="w-14 h-14 rounded-full flex items-center justify-center text-white text-lg font-bold select-none shrink-0"
                        style={{ backgroundColor: colors.primary }}
                      >
                        {selectedMember.name?.charAt(0).toUpperCase() || "U"}
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900 text-base">
                          {selectedMember.name}
                        </h3>
                        <p className="text-xs text-gray-500 mt-0.5">{selectedMember.role}</p>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Contact Details</h4>
                        <div className="space-y-2.5">
                          <div className="flex items-center text-sm text-gray-700">
                            <Mail className="w-4 h-4 mr-3 text-gray-400 shrink-0" />
                            <span>{selectedMember.email}</span>
                          </div>
                          {selectedMember.phone && (
                            <div className="flex items-center text-sm text-gray-700">
                              <Phone className="w-4 h-4 mr-3 text-gray-400 shrink-0" />
                              <span>{selectedMember.phone}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
};

export default TeamTab;