import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  Award,
  Star,
  Calendar,
  Mail,
  UserPlus,
  Check,
  X,
  Send,
  UserCheck,
  Phone,
  Briefcase,
  MapPin,
  GraduationCap,
  Code,
  LayoutGrid,
  List,
  Building,
  Plus,
  User,
  ChevronDown,
  ChevronRight,
  Edit,
  Trash2,
  Save,
  XCircle,
  Users as UsersIcon,
  GitBranch,
  Eye,
  Download,
  Clock as ClockIcon,
} from "lucide-react";

// Import API services
import {
  sendInviteByUsername,
  getReceivedProjectRequests,
  respondToProjectRequest,
} from "@/services/pis.service";

// ==================== TYPES ====================
interface TeamMember {
  id: string;
  name: string;
  role: string;
  department: string;
  email: string;
  phone: string;
  joinDate: string;
  skills: string[];
  availability: number;
  currentTasks: number;
  completedTasks: number;
  performance: number;
  status: "active" | "on-leave" | "offline" | "busy";
  avatarColor: string;
}

interface Department {
  id: string;
  name: string;
  description?: string;
  color: string;
  members: TeamMember[];
  subDepartments?: Department[];
  parentId?: string;
  isExpanded?: boolean;
}

interface JoinRequest {
  id: string;
  name: string;
  email: string;
  role: string;
  skills: string[];
  requestedAt: string;
  status: "pending" | "accepted" | "rejected";
  avatarColor: string;
  phone?: string;
  location?: string;
  experience?: string;
  education?: string;
  bio?: string;
  portfolio?: string;
  github?: string;
  linkedin?: string;
  projectId?: string;
  userId?: string;
  _raw?: Record<string, unknown>;
}

interface Invitation {
  id: string;
  name: string;
  email: string;
  role: string;
  invitedAt: string;
  status: "pending" | "accepted" | "declined" | "expired";
  avatarColor: string;
  invitedBy: string;
  expiresAt: string;
}

interface TeamTabProps {
  projectId: string;
}

interface ApiJoinRequest {
  id?: string;
  requestId?: string;
  senderProfile?: {
    fullName?: string;
    username?: string;
    email?: string;
    role?: string;
    skills?: string[] | string;
    phone?: string;
    phoneNumber?: string;
    location?: string;
    city?: string;
    country?: string;
    experience?: string;
    yearsOfExperience?: string;
    education?: string;
    qualification?: string;
    bio?: string;
    about?: string;
    description?: string;
    portfolio?: string;
    website?: string;
    github?: string;
    githubUrl?: string;
    linkedin?: string;
    linkedinUrl?: string;
    id?: string;
  };
  profile?: {
    fullName?: string;
    username?: string;
    email?: string;
    role?: string;
    skills?: string[] | string;
    phone?: string;
    phoneNumber?: string;
    location?: string;
    city?: string;
    country?: string;
    experience?: string;
    yearsOfExperience?: string;
    education?: string;
    qualification?: string;
    bio?: string;
    about?: string;
    description?: string;
    portfolio?: string;
    website?: string;
    github?: string;
    githubUrl?: string;
    linkedin?: string;
    linkedinUrl?: string;
    id?: string;
  };
  senderName?: string;
  senderId?: string;
  senderEmail?: string;
  role?: string;
  skills?: string[];
  createdAt?: string;
  status?: string;
  projectId?: string;
  project_id?: string;
}

interface ApiResponse {
  data?: {
    requests?: ApiJoinRequest[];
    data?: ApiJoinRequest[];
  };
}

// ==================== HELPER COMPONENTS ====================

// TeamHeader Component
interface TeamHeaderProps {
  activeTab: "team" | "org";
  setActiveTab: (tab: "team" | "org") => void;
  setShowInviteModal: (show: boolean) => void;
}

const TeamHeader: React.FC<TeamHeaderProps> = ({
  activeTab,
  setActiveTab,
  setShowInviteModal,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl shadow-xl p-6 border border-[#D2691E]/20"
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-2">
        <div>
          <h2 className="text-2xl font-bold text-[#2C1810]">Team Management</h2>
          <p className="text-[#8B4513] mt-1">
            Manage your team and organizational structure
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowInviteModal(true)}
          className="px-4 py-2 bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white rounded-xl font-medium flex items-center gap-2 shadow-md hover:shadow-lg transition-shadow"
        >
          <UserPlus size={20} />
          Invite Member
        </motion.button>
      </div>

      {/* Tab Switcher */}
      <div className="flex border-b border-[#8B4513]/10">
        {(
          [
            { key: "team", label: "Team View", icon: <Users size={18} /> },
            { key: "org", label: "Organization", icon: <Building size={18} /> },
          ] as const
        ).map((tab) => (
          <motion.button
            key={tab.key}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setActiveTab(tab.key)}
            className={`px-6 py-3 font-medium flex items-center gap-2 transition-all relative ${
              activeTab === tab.key
                ? "text-[#8B4513]"
                : "text-[#8B4513]/70 hover:text-[#8B4513]"
            }`}
          >
            {tab.icon}
            {tab.label}
            {activeTab === tab.key && (
              <motion.div
                layoutId="activeTab"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#8B4513] to-[#D2691E]"
              />
            )}
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
};

// JoinRequestsSection Component with Invitations switcher
interface JoinRequestsSectionProps {
  joinRequests: JoinRequest[];
  invitations: Invitation[];
  getRequestStatusColor: (status: JoinRequest["status"]) => string;
  getInvitationStatusColor: (status: Invitation["status"]) => string;
  handleViewRequest: (request: JoinRequest) => void;
  activeSubTab: "requests" | "invitations";
  setActiveSubTab: (tab: "requests" | "invitations") => void;
  isLoading?: boolean;
  onRefresh?: () => void;
}

const JoinRequestsSection: React.FC<JoinRequestsSectionProps> = ({
  joinRequests,
  invitations,
  getRequestStatusColor,
  getInvitationStatusColor,
  handleViewRequest,
  activeSubTab,
  setActiveSubTab,
  isLoading = false,
  onRefresh,
}) => {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    if (!onRefresh) return;

    setIsRefreshing(true);
    await onRefresh();

    // Simulate loading for 3 seconds
    setTimeout(() => {
      setIsRefreshing(false);
    }, 3000);
  };

  const renderRequests = () => {
    if (isLoading && joinRequests.length === 0) {
      return (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#8B4513] mb-4"></div>
          <p className="text-[#8B4513] font-medium">Loading join requests...</p>
        </div>
      );
    }

    if (joinRequests.length === 0) {
      return (
        <div className="text-center py-12 bg-white/50 rounded-xl border border-[#D2691E]/10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#8B4513]/10 mb-4">
            <UserCheck className="text-[#8B4513]" size={28} />
          </div>
          <h4 className="text-lg font-semibold text-[#2C1810] mb-2">
            No Join Requests
          </h4>
          <p className="text-[#8B4513] max-w-md mx-auto mb-6">
            You don't have any pending join requests at the moment.
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="px-6 py-2 bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white rounded-xl hover:shadow-md transition-shadow font-medium flex items-center gap-2 mx-auto"
          >
            {isRefreshing ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Checking...
              </>
            ) : (
              "Check for new requests"
            )}
          </motion.button>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {joinRequests.map((request) => (
          <motion.button
            key={request.id}
            onClick={() => handleViewRequest(request)}
            whileHover={{ y: -4, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="bg-white/90 p-5 rounded-xl shadow-sm border border-[#8B4513]/10 text-left w-full hover:shadow-md transition-all backdrop-blur-sm"
            disabled={isLoading}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div
                  className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-medium shrink-0 shadow-md"
                  style={{ backgroundColor: request.avatarColor }}
                >
                  {request.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-[#2C1810] truncate text-lg">
                    {request.name}
                  </p>
                  <p className="text-sm text-[#8B4513] truncate max-w-[140px]">
                    {request.role}
                  </p>
                </div>
              </div>
              <span
                className={`px-3 py-1 text-xs rounded-lg ${getRequestStatusColor(request.status)} shrink-0 ml-2 border`}
              >
                {request.status}
              </span>
            </div>

            <div className="space-y-3 mb-4">
              <div className="flex items-center gap-2 text-sm">
                <Mail size={14} className="text-[#8B4513] shrink-0" />
                <span className="text-[#8B4513] truncate">{request.email}</span>
              </div>
              <div className="text-xs text-gray-600 bg-gray-50 px-2 py-1 rounded">
                Requested: {new Date(request.requestedAt).toLocaleDateString()}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              {request.skills.slice(0, 2).map((skill, idx) => (
                <span
                  key={idx}
                  className="px-2 py-1 text-xs bg-gradient-to-r from-[#8B4513]/10 to-[#D2691E]/10 text-[#8B4513] rounded-lg truncate max-w-[100px] border border-[#8B4513]/20"
                >
                  {skill}
                </span>
              ))}
              {request.skills.length > 2 && (
                <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-lg border">
                  +{request.skills.length - 2}
                </span>
              )}
            </div>

            <div className="text-sm text-[#8B4513] font-medium flex items-center gap-1">
              Click to review
              <ChevronRight size={16} />
            </div>
          </motion.button>
        ))}
      </div>
    );
  };

  const renderInvitations = () => {
    if (invitations.length === 0) {
      return (
        <div className="text-center py-12 bg-white/50 rounded-xl border border-[#D2691E]/10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#8B4513]/10 mb-4">
            <Send className="text-[#8B4513]" size={28} />
          </div>
          <h4 className="text-lg font-semibold text-[#2C1810] mb-2">
            No Pending Invitations
          </h4>
          <p className="text-[#8B4513] max-w-md mx-auto mb-6">
            You haven't sent any invitations or all invitations have been
            responded to.
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="px-6 py-2 bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white rounded-xl hover:shadow-md transition-shadow font-medium flex items-center gap-2 mx-auto"
          >
            {isRefreshing ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Refreshing...
              </>
            ) : (
              "Refresh invitations"
            )}
          </motion.button>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {invitations.map((invitation) => (
          <motion.div
            key={invitation.id}
            whileHover={{ y: -4, scale: 1.02 }}
            className="bg-white/90 p-5 rounded-xl shadow-sm border border-[#8B4513]/10 backdrop-blur-sm"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div
                  className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-medium shrink-0 shadow-md"
                  style={{ backgroundColor: invitation.avatarColor }}
                >
                  {invitation.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-[#2C1810] truncate text-lg">
                    {invitation.name}
                  </p>
                  <p className="text-sm text-[#8B4513] truncate max-w-[140px]">
                    {invitation.role}
                  </p>
                </div>
              </div>
              <span
                className={`px-3 py-1 text-xs rounded-lg ${getInvitationStatusColor(invitation.status)} shrink-0 ml-2 border`}
              >
                {invitation.status}
              </span>
            </div>

            <div className="space-y-3 mb-4">
              <div className="flex items-center gap-2 text-sm">
                <Mail size={14} className="text-[#8B4513] shrink-0" />
                <span className="text-[#8B4513] truncate">
                  {invitation.email}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <User size={14} className="text-[#8B4513] shrink-0" />
                <span className="text-[#8B4513] truncate">
                  Invited by: {invitation.invitedBy}
                </span>
              </div>
              <div className="flex flex-col gap-1 text-xs">
                <div className="text-gray-600 bg-gray-50 px-2 py-1 rounded">
                  Sent: {new Date(invitation.invitedAt).toLocaleDateString()}
                </div>
                {invitation.status === "pending" && (
                  <div className="text-amber-600 bg-amber-50 px-2 py-1 rounded flex items-center gap-1">
                    <ClockIcon size={12} />
                    Expires:{" "}
                    {new Date(invitation.expiresAt).toLocaleDateString()}
                  </div>
                )}
              </div>
            </div>

            <div className="text-sm text-[#8B4513] font-medium flex items-center justify-between">
              <div className="flex items-center gap-1">
                Status: {invitation.status}
              </div>
              {invitation.status === "pending" && (
                <button className="px-3 py-1 text-xs bg-red-50 text-red-600 rounded-lg border border-red-200 hover:bg-red-100 transition-colors">
                  Resend
                </button>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl shadow-lg p-6 border border-[#D2691E]/20"
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-r from-[#8B4513] to-[#D2691E] rounded-lg">
            <UserCheck className="text-white" size={24} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-[#2C1810]">
              Join Requests & Invitations
            </h3>
            <p className="text-sm text-[#8B4513]">
              Manage join requests and sent invitations
            </p>
          </div>
        </div>

        {/* Sub-tab switcher */}
        <div className="flex bg-[#8B4513]/10 rounded-xl p-1">
          {(
            [
              {
                key: "requests",
                label: "Join Requests",
                icon: <UserCheck size={16} />,
              },
              {
                key: "invitations",
                label: "Invitations",
                icon: <Send size={16} />,
              },
            ] as const
          ).map((tab) => (
            <motion.button
              key={tab.key}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveSubTab(tab.key)}
              className={`px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-all ${
                activeSubTab === tab.key
                  ? "bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white shadow-md"
                  : "text-[#8B4513] hover:bg-[#8B4513]/10"
              }`}
            >
              {tab.icon}
              {tab.label}
            </motion.button>
          ))}
        </div>
      </div>

      {activeSubTab === "requests" ? renderRequests() : renderInvitations()}
    </motion.div>
  );
};

// Organization Chart Component
interface OrganizationChartProps {
  departments: Department[];
  teamMembers: TeamMember[];
  onCreateDepartment: () => void;
  onEditDepartment: (dept: Department) => void;
  onDeleteDepartment: (deptId: string) => void;
  onToggleExpand: (deptId: string) => void;
  onAddMember: (deptId: string) => void;
  onRemoveMember: (deptId: string, memberId: string) => void;
}

const OrganizationChart: React.FC<OrganizationChartProps> = ({
  departments,
  teamMembers,
  onCreateDepartment,
  onEditDepartment,
  onDeleteDepartment,
  onToggleExpand,
  onAddMember,
  onRemoveMember,
}) => {
  const unassignedMembers = teamMembers.filter(
    (member) =>
      !departments.some((dept) => dept.members.some((m) => m.id === member.id)),
  );

  const renderDepartmentTree = (dept: Department, level = 0) => {
    const hasSubDepts = dept.subDepartments && dept.subDepartments.length > 0;

    return (
      <motion.div
        key={dept.id}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="mb-4"
      >
        {/* Department Header */}
        <div
          className="flex items-center justify-between p-4 rounded-xl mb-2 border transition-all hover:shadow-md"
          style={{
            backgroundColor: `${dept.color}15`,
            borderColor: `${dept.color}30`,
            marginLeft: `${level * 24}px`,
          }}
        >
          <div className="flex items-center gap-3">
            {hasSubDepts && (
              <button
                onClick={() => onToggleExpand(dept.id)}
                className="p-1 hover:bg-white/30 rounded"
              >
                {dept.isExpanded ? (
                  <ChevronDown className="text-[#8B4513]" size={20} />
                ) : (
                  <ChevronRight className="text-[#8B4513]" size={20} />
                )}
              </button>
            )}
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold shadow-sm"
              style={{ backgroundColor: dept.color }}
            >
              {dept.name.charAt(0)}
            </div>
            <div>
              <h4 className="font-bold text-[#2C1810]">{dept.name}</h4>
              {dept.description && (
                <p className="text-sm text-[#8B4513]">{dept.description}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-white/50 text-[#8B4513] text-sm rounded-lg border border-[#8B4513]/20">
              {dept.members.length} members
            </span>
            <button
              onClick={() => onAddMember(dept.id)}
              className="p-2 bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white rounded-lg hover:shadow-md transition-shadow"
              title="Add member"
            >
              <Plus size={18} />
            </button>
            <button
              onClick={() => onEditDepartment(dept)}
              className="p-2 bg-white/80 text-[#8B4513] rounded-lg hover:bg-white border border-[#8B4513]/20"
              title="Edit department"
            >
              <Edit size={18} />
            </button>
            <button
              onClick={() => onDeleteDepartment(dept.id)}
              className="p-2 bg-white/80 text-[#B22222] rounded-lg hover:bg-white border border-[#B22222]/20"
              title="Delete department"
            >
              <Trash2 size={18} />
            </button>
          </div>
        </div>

        {/* Department Members (shown when expanded) */}
        {dept.isExpanded && dept.members.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="ml-12 mb-3"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {dept.members.map((member) => (
                <motion.div
                  key={member.id}
                  whileHover={{ scale: 1.02 }}
                  className="bg-white/80 p-3 rounded-lg border border-[#8B4513]/10 flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm"
                      style={{ backgroundColor: member.avatarColor }}
                    >
                      {member.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </div>
                    <div>
                      <p className="font-medium text-[#2C1810] text-sm">
                        {member.name}
                      </p>
                      <p className="text-xs text-[#8B4513]">{member.role}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => onRemoveMember(dept.id, member.id)}
                    className="p-1 hover:bg-red-50 text-red-600 rounded"
                    title="Remove from department"
                  >
                    <XCircle size={16} />
                  </button>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Sub-departments */}
        {dept.isExpanded && hasSubDepts && (
          <div className="ml-12">
            {dept.subDepartments?.map((subDept) =>
              renderDepartmentTree(subDept, level + 1),
            )}
          </div>
        )}
      </motion.div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Tree Visualization Section */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-[#D2691E]/20">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-r from-[#8B4513] to-[#D2691E] rounded-lg">
              <GitBranch className="text-white" size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-[#2C1810]">
                Organization Tree
              </h3>
              <p className="text-sm text-[#8B4513]">
                Visual representation of your team structure
              </p>
            </div>
          </div>
        </div>

        {departments.length === 0 ? (
          <div className="text-center py-16 bg-white/50 rounded-xl border-2 border-dashed border-[#D2691E]/20">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-[#8B4513]/10 mb-6">
              <Building className="text-[#8B4513]" size={32} />
            </div>
            <h4 className="text-xl font-semibold text-[#2C1810] mb-3">
              No Departments Created
            </h4>
            <p className="text-[#8B4513] max-w-md mx-auto mb-8">
              Create departments to visualize your organizational structure.
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onCreateDepartment}
              className="px-6 py-3 bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white rounded-xl hover:shadow-lg transition-shadow font-medium flex items-center gap-2 mx-auto"
            >
              <Plus size={20} />
              Create First Department
            </motion.button>
          </div>
        ) : (
          <div className="space-y-4">
            {departments
              .filter((dept) => !dept.parentId)
              .map((dept) => renderDepartmentTree(dept))}
          </div>
        )}
      </div>

      {/* Department Management Section */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-[#D2691E]/20">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-r from-[#8B4513] to-[#D2691E] rounded-lg">
              <Building className="text-white" size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-[#2C1810]">
                Manage Departments
              </h3>
              <p className="text-sm text-[#8B4513]">
                Create and organize departments
              </p>
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onCreateDepartment}
            className="px-4 py-2 bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white rounded-xl font-medium flex items-center gap-2 shadow-md hover:shadow-lg transition-shadow"
          >
            <Plus size={20} />
            Create Department
          </motion.button>
        </div>

        {/* Unassigned Members Section */}
        {unassignedMembers.length > 0 && (
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-4">
              <UsersIcon className="text-[#8B4513]" size={24} />
              <h4 className="text-lg font-semibold text-[#2C1810]">
                Unassigned Team Members
              </h4>
              <span className="px-3 py-1 bg-white/50 text-[#8B4513] text-sm rounded-lg border border-[#8B4513]/20">
                {unassignedMembers.length} members
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {unassignedMembers.map((member) => (
                <motion.div
                  key={member.id}
                  whileHover={{ scale: 1.02 }}
                  className="bg-white/80 p-4 rounded-xl border border-[#8B4513]/10"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold shadow-sm"
                      style={{ backgroundColor: member.avatarColor }}
                    >
                      {member.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </div>
                    <div>
                      <p className="font-bold text-[#2C1810]">{member.name}</p>
                      <p className="text-sm text-[#8B4513]">{member.role}</p>
                    </div>
                  </div>
                  <div className="text-sm text-[#8B4513] bg-[#8B4513]/5 px-2 py-1 rounded">
                    Available for department assignment
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-gradient-to-r from-[#8B4513]/10 to-[#D2691E]/10 p-4 rounded-xl border border-[#8B4513]/20">
            <h4 className="font-semibold text-[#2C1810] mb-2">
              Create Department
            </h4>
            <p className="text-sm text-[#8B4513] mb-3">
              Organize team members into departments
            </p>
            <button
              onClick={onCreateDepartment}
              className="text-[#8B4513] font-medium text-sm hover:text-[#D2691E] transition-colors"
            >
              Create new →
            </button>
          </div>

          <div className="bg-gradient-to-r from-[#8B4513]/10 to-[#D2691E]/10 p-4 rounded-xl border border-[#8B4513]/20">
            <h4 className="font-semibold text-[#2C1810] mb-2">
              Assign Members
            </h4>
            <p className="text-sm text-[#8B4513] mb-3">
              Move members between departments
            </p>
            <button className="text-[#8B4513] font-medium text-sm hover:text-[#D2691E] transition-colors">
              View all members →
            </button>
          </div>

          <div className="bg-gradient-to-r from-[#8B4513]/10 to-[#D2691E]/10 p-4 rounded-xl border border-[#8B4513]/20">
            <h4 className="font-semibold text-[#2C1810] mb-2">
              Export Structure
            </h4>
            <p className="text-sm text-[#8B4513] mb-3">
              Download organizational chart
            </p>
            <button className="text-[#8B4513] font-medium text-sm hover:text-[#D2691E] transition-colors">
              <Download size={16} className="inline mr-1" />
              Export PDF →
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// Department Modal Component
interface DepartmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    name: string;
    description: string;
    color: string;
  }) => void;
  initialData?: { name: string; description?: string; color: string }; // Make description optional
}
const DepartmentModal: React.FC<DepartmentModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
}) => {
  const [name, setName] = useState(initialData?.name || "");
  const [description, setDescription] = useState(
    initialData?.description || "",
  );
  const [color, setColor] = useState(initialData?.color || "#8B4513");

  const colors = [
    { value: "#8B4513", name: "Savanna Brown" },
    { value: "#D2691E", name: "Chocolate" },
    { value: "#A0522D", name: "Sienna" },
    { value: "#228B22", name: "Forest Green" },
    { value: "#DAA520", name: "Golden Rod" },
    { value: "#B22222", name: "Fire Brick" },
    { value: "#4682B4", name: "Steel Blue" },
    { value: "#8A2BE2", name: "Blue Violet" },
  ];

  const handleSubmit = () => {
    if (!name.trim()) {
      alert("Please enter a department name");
      return;
    }
    onSubmit({
      name: name.trim(),
      description: description.trim(),
      color,
    });
    setName("");
    setDescription("");
    setColor("#8B4513");
    onClose();
  };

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
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 border border-[#D2691E]/20">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-xl font-bold text-[#2C1810]">
                {initialData ? "Edit Department" : "Create Department"}
              </h3>
              <p className="text-sm text-[#8B4513]">
                {initialData
                  ? "Update department details"
                  : "Add a new department to your organization"}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-[#8B4513]" />
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#8B4513] mb-2">
                Department Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Engineering, Design, Marketing"
                className="w-full px-4 py-3 bg-gray-50 border border-[#D2691E]/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8B4513]/50 focus:border-transparent"
                autoFocus
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#8B4513] mb-2">
                Description (Optional)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief description of the department's purpose"
                rows={3}
                className="w-full px-4 py-3 bg-gray-50 border border-[#D2691E]/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8B4513]/50 focus:border-transparent resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#8B4513] mb-3">
                Color Theme
              </label>
              <div className="grid grid-cols-4 gap-2">
                {colors.map((c) => (
                  <button
                    key={c.value}
                    onClick={() => setColor(c.value)}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      color === c.value
                        ? "border-[#2C1810] scale-105"
                        : "border-transparent hover:border-[#8B4513]/30"
                    }`}
                    style={{ backgroundColor: `${c.value}20` }}
                    title={c.name}
                  >
                    <div
                      className="w-8 h-8 rounded-lg mx-auto"
                      style={{ backgroundColor: c.value }}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-4 pt-6">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onClose}
                className="flex-1 px-4 py-3 bg-gray-100 text-[#2C1810] rounded-xl hover:bg-gray-200 border border-gray-300 transition-all font-medium"
              >
                Cancel
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSubmit}
                disabled={!name.trim()}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white rounded-xl hover:shadow-lg transition-all disabled:opacity-50 font-medium flex items-center justify-center gap-2"
              >
                <Save size={18} />
                {initialData ? "Update Department" : "Create Department"}
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>
    </>
  );
};

// Add Member Modal Component
interface AddMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  departmentId: string;
  availableMembers: TeamMember[];
  onAddMember: (deptId: string, memberId: string) => void;
}

const AddMemberModal: React.FC<AddMemberModalProps> = ({
  isOpen,
  onClose,
  departmentId,
  availableMembers,
  onAddMember,
}) => {
  const [selectedMember, setSelectedMember] = useState<string>("");

  const handleAddMember = () => {
    if (!selectedMember) {
      alert("Please select a team member");
      return;
    }
    onAddMember(departmentId, selectedMember);
    setSelectedMember("");
    onClose();
  };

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
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 border border-[#D2691E]/20">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-xl font-bold text-[#2C1810]">
                Add Team Member
              </h3>
              <p className="text-sm text-[#8B4513]">
                Select a team member to add to this department
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-[#8B4513]" />
            </button>
          </div>

          {availableMembers.length === 0 ? (
            <div className="text-center py-8">
              <Users className="text-[#8B4513] mx-auto mb-4" size={48} />
              <p className="text-[#8B4513] font-medium">
                No available team members to assign
              </p>
              <p className="text-sm text-[#8B4513] mt-2">
                All team members are already assigned to departments
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#8B4513] mb-2">
                  Select Team Member *
                </label>
                <div className="max-h-60 overflow-y-auto space-y-2">
                  {availableMembers.map((member) => (
                    <motion.button
                      key={member.id}
                      whileHover={{ scale: 1.01 }}
                      onClick={() => setSelectedMember(member.id)}
                      className={`w-full p-3 rounded-xl text-left transition-all ${
                        selectedMember === member.id
                          ? "bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white"
                          : "bg-gray-50 hover:bg-gray-100 border border-gray-200"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-medium"
                          style={{
                            backgroundColor:
                              selectedMember === member.id
                                ? "#FFFFFF40"
                                : member.avatarColor,
                          }}
                        >
                          {member.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </div>
                        <div>
                          <p className="font-medium">{member.name}</p>
                          <p className="text-sm opacity-80">{member.role}</p>
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onClose}
                  className="flex-1 px-4 py-3 bg-gray-100 text-[#2C1810] rounded-xl hover:bg-gray-200 border border-gray-300 transition-all font-medium"
                >
                  Cancel
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleAddMember}
                  disabled={!selectedMember}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white rounded-xl hover:shadow-lg transition-all disabled:opacity-50 font-medium flex items-center justify-center gap-2"
                >
                  <UserPlus size={18} />
                  Add to Department
                </motion.button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </>
  );
};

// Member Profile Modal Component
interface MemberProfileModalProps {
  member: TeamMember;
  isOpen: boolean;
  onClose: () => void;
}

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
                <h3 className="text-2xl font-bold text-[#2C1810]">
                  Member Profile
                </h3>
                <p className="text-sm text-[#8B4513]">
                  View detailed information about {member.name}
                </p>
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
                    {member.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <div>
                    <h4 className="text-2xl font-bold text-[#2C1810]">
                      {member.name}
                    </h4>
                    <p className="text-lg text-[#8B4513]">{member.role}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span
                        className={`px-3 py-1 rounded-lg text-sm font-medium ${
                          member.status === "active"
                            ? "bg-green-100 text-green-800 border border-green-200"
                            : member.status === "busy"
                              ? "bg-amber-100 text-amber-800 border border-amber-200"
                              : "bg-gray-100 text-gray-800 border border-gray-200"
                        }`}
                      >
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
                      <span className="text-[#2C1810]">
                        {member.department}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar size={16} className="text-[#8B4513]" />
                      <span className="text-[#2C1810]">
                        Since {new Date(member.joinDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Performance Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gradient-to-r from-[#8B4513]/10 to-[#D2691E]/10 p-4 rounded-xl border border-[#8B4513]/20">
                  <p className="text-sm text-[#8B4513] mb-1">Current Tasks</p>
                  <p className="text-2xl font-bold text-[#2C1810]">
                    {member.currentTasks}
                  </p>
                </div>
                <div className="bg-gradient-to-r from-[#8B4513]/10 to-[#D2691E]/10 p-4 rounded-xl border border-[#8B4513]/20">
                  <p className="text-sm text-[#8B4513] mb-1">Performance</p>
                  <div className="flex items-center">
                    <Star size={20} className="text-[#DAA520] fill-current" />
                    <span className="text-2xl font-bold text-[#2C1810] ml-2">
                      {member.performance}
                    </span>
                    <span className="text-sm text-[#8B4513] ml-2">/5.0</span>
                  </div>
                </div>
                <div className="bg-gradient-to-r from-[#8B4513]/10 to-[#D2691E]/10 p-4 rounded-xl border border-[#8B4513]/20">
                  <p className="text-sm text-[#8B4513] mb-1">Completed Tasks</p>
                  <p className="text-2xl font-bold text-[#2C1810]">
                    {member.completedTasks}
                  </p>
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
                    <span
                      key={idx}
                      className="px-3 py-2 bg-gradient-to-r from-[#8B4513]/10 to-[#D2691E]/10 text-[#8B4513] rounded-lg font-medium border border-[#8B4513]/20"
                    >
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

// JoinRequestModal Component
interface JoinRequestModalProps {
  selectedRequest: JoinRequest;
  getRequestStatusColor: (status: JoinRequest["status"]) => string;
  setShowRequestModal: (show: boolean) => void;
  handleAcceptRequest: (requestId: string) => void;
  handleRejectRequest: (requestId: string) => void;
  isResponding?: boolean;
}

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
                <h3 className="text-2xl font-bold text-[#2C1810]">
                  Join Request Details
                </h3>
                <p className="text-sm text-[#8B4513]">
                  Review applicant profile before making a decision
                </p>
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
                    {selectedRequest.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-[#2C1810]">
                      {selectedRequest.name}
                    </h4>
                    <p className="text-lg text-[#8B4513]">
                      {selectedRequest.role}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className={`px-3 py-1 rounded-lg text-sm font-medium ${getRequestStatusColor(selectedRequest.status)} border`}
                      >
                        {selectedRequest.status}
                      </span>
                      <span className="text-sm text-gray-600">
                        Requested:{" "}
                        {new Date(
                          selectedRequest.requestedAt,
                        ).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Mail size={16} className="text-[#8B4513]" />
                      <span className="text-[#2C1810]">
                        {selectedRequest.email}
                      </span>
                    </div>
                    {selectedRequest.phone && (
                      <div className="flex items-center gap-2">
                        <Phone size={16} className="text-[#8B4513]" />
                        <span className="text-[#2C1810]">
                          {selectedRequest.phone}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="space-y-2">
                    {selectedRequest.location && (
                      <div className="flex items-center gap-2">
                        <MapPin size={16} className="text-[#8B4513]" />
                        <span className="text-[#2C1810]">
                          {selectedRequest.location}
                        </span>
                      </div>
                    )}
                    {selectedRequest.experience && (
                      <div className="flex items-center gap-2">
                        <Briefcase size={16} className="text-[#8B4513]" />
                        <span className="text-[#2C1810]">
                          {selectedRequest.experience}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Bio */}
              {selectedRequest.bio && (
                <div>
                  <h4 className="text-sm font-medium text-[#8B4513] mb-3">
                    About
                  </h4>
                  <p className="text-[#2C1810] bg-gray-50 p-4 rounded-xl border border-gray-200">
                    {selectedRequest.bio}
                  </p>
                </div>
              )}

              {/* Skills */}
              <div>
                <h4 className="text-sm font-medium text-[#8B4513] mb-3">
                  Skills
                </h4>
                <div className="flex flex-wrap gap-2">
                  {selectedRequest.skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-2 bg-gradient-to-r from-[#8B4513]/10 to-[#D2691E]/10 text-[#8B4513] rounded-lg font-medium border border-[#8B4513]/20"
                    >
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

                {(selectedRequest.portfolio ||
                  selectedRequest.github ||
                  selectedRequest.linkedin) && (
                  <div>
                    <h4 className="text-sm font-medium text-[#8B4513] mb-3 flex items-center gap-2">
                      <Code size={16} />
                      Links
                    </h4>
                    <div className="space-y-2 bg-gray-50 p-4 rounded-xl border border-gray-200">
                      {selectedRequest.portfolio && (
                        <div>
                          <span className="text-sm text-[#8B4513]">
                            Portfolio:
                          </span>
                          <p className="text-[#2C1810] font-medium">
                            {selectedRequest.portfolio}
                          </p>
                        </div>
                      )}
                      {selectedRequest.github && (
                        <div>
                          <span className="text-sm text-[#8B4513]">
                            GitHub:
                          </span>
                          <p className="text-[#2C1810] font-medium">
                            {selectedRequest.github}
                          </p>
                        </div>
                      )}
                      {selectedRequest.linkedin && (
                        <div>
                          <span className="text-sm text-[#8B4513]">
                            LinkedIn:
                          </span>
                          <p className="text-[#2C1810] font-medium">
                            {selectedRequest.linkedin}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              {selectedRequest.status === "pending" && (
                <div className="flex gap-4 pt-6">
                  <button
                    onClick={() => handleRejectRequest(selectedRequest.id)}
                    disabled={isResponding}
                    className={`flex-1 px-6 py-3 rounded-xl transition-all flex items-center justify-center gap-2 ${
                      isResponding
                        ? "bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200"
                        : "bg-gray-100 text-[#2C1810] hover:bg-gray-200 border border-gray-300"
                    }`}
                  >
                    <X size={20} />
                    {isResponding ? "Processing..." : "Reject Request"}
                  </button>
                  <button
                    onClick={() => handleAcceptRequest(selectedRequest.id)}
                    disabled={isResponding}
                    className={`flex-1 px-6 py-3 rounded-xl transition-all flex items-center justify-center gap-2 ${
                      isResponding
                        ? "bg-gradient-to-r from-gray-400 to-gray-500 text-white cursor-not-allowed border border-gray-400"
                        : "bg-gradient-to-r from-[#228B22] to-[#32CD32] text-white hover:shadow-lg border border-[#228B22]/30"
                    }`}
                  >
                    <Check size={20} />
                    {isResponding ? "Processing..." : "Accept to Team"}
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

// InviteModal Component
interface InviteModalProps {
  inviteUsername: string;
  setInviteUsername: (username: string) => void;
  inviteMessage: string;
  setInviteMessage: (message: string) => void;
  inviteSending: boolean;
  setShowInviteModal: (show: boolean) => void;
  handleSendInvite: () => void;
  projectId: string;
}

const InviteModal: React.FC<InviteModalProps> = ({
  inviteUsername,
  setInviteUsername,
  inviteMessage,
  setInviteMessage,
  inviteSending,
  setShowInviteModal,
  handleSendInvite,
}) => {
  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
        onClick={() => setShowInviteModal(false)}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="fixed inset-0 flex items-center justify-center z-50 p-4"
      >
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 border border-[#D2691E]/20">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-xl font-bold text-[#2C1810]">
                Invite Team Member
              </h3>
              <p className="text-sm text-[#8B4513]">
                Send invitation by username to join the project
              </p>
            </div>
            <button
              onClick={() => setShowInviteModal(false)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-[#8B4513]" />
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#8B4513] mb-2">
                Username *
              </label>
              <input
                type="text"
                value={inviteUsername}
                onChange={(e) => setInviteUsername(e.target.value)}
                placeholder="Enter username"
                className="w-full px-4 py-3 bg-gray-50 border border-[#D2691E]/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8B4513]/50 focus:border-transparent"
                disabled={inviteSending}
              />
              <p className="text-xs text-[#8B4513]/70 mt-1">
                Invitation will be sent to this username
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#8B4513] mb-2">
                Invitation Message (Optional)
              </label>
              <textarea
                value={inviteMessage}
                onChange={(e) => setInviteMessage(e.target.value)}
                placeholder="Add a personal message to the invitation"
                rows={3}
                className="w-full px-4 py-3 bg-gray-50 border border-[#D2691E]/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8B4513]/50 focus:border-transparent resize-none"
                disabled={inviteSending}
              />
            </div>

            <div className="flex gap-4 pt-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowInviteModal(false)}
                disabled={inviteSending}
                className="flex-1 px-4 py-3 bg-gray-100 text-[#2C1810] rounded-xl hover:bg-gray-200 border border-gray-300 transition-all font-medium"
              >
                Cancel
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSendInvite}
                disabled={inviteSending || !inviteUsername.trim()}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white rounded-xl hover:shadow-lg transition-all disabled:opacity-50 font-medium flex items-center justify-center gap-2"
              >
                {inviteSending ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Sending...
                  </>
                ) : (
                  <>
                    <Send size={18} />
                    Send Invite
                  </>
                )}
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>
    </>
  );
};

// TeamMemberCard Component
interface TeamMemberCardProps {
  member: TeamMember;
  getStatusColor: (status: TeamMember["status"]) => string;
  onViewProfile: (member: TeamMember) => void;
}

const TeamMemberCard: React.FC<TeamMemberCardProps> = ({
  member,
  getStatusColor,
  onViewProfile,
}) => {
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
            {member.name
              .split(" ")
              .map((n) => n[0])
              .join("")}
          </div>
          <div>
            <h3 className="font-bold text-[#2C1810] text-lg">{member.name}</h3>
            <p className="text-sm text-[#8B4513]">{member.role}</p>
          </div>
        </div>
        <span
          className={`px-3 py-1 rounded-lg text-sm font-medium ${getStatusColor(member.status)} border`}
        >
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
          <p className="text-xl font-bold text-[#2C1810]">
            {member.currentTasks}
          </p>
        </div>
        <div className="text-center p-3 bg-gradient-to-r from-[#8B4513]/10 to-[#D2691E]/10 rounded-xl border border-[#8B4513]/20">
          <p className="text-sm text-[#8B4513]">Performance</p>
          <div className="flex items-center justify-center">
            <Star size={16} className="text-[#DAA520] fill-current" />
            <span className="text-xl font-bold text-[#2C1810] ml-1">
              {member.performance}
            </span>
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

// TeamMembersGrid Component
interface TeamMembersGridProps {
  teamMembers: TeamMember[];
  getStatusColor: (status: TeamMember["status"]) => string;
  onViewProfile: (member: TeamMember) => void;
}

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
        <h4 className="text-xl font-semibold text-[#2C1810] mb-3">
          No Team Members
        </h4>
        <p className="text-[#8B4513] max-w-md mx-auto">
          Invite team members to join your project or accept join requests to
          build your team.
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

// TeamMembersList Component
interface TeamMembersListProps {
  teamMembers: TeamMember[];
  getStatusColor: (status: TeamMember["status"]) => string;
  onViewProfile: (member: TeamMember) => void;
}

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
        <h4 className="text-xl font-semibold text-[#2C1810] mb-3">
          No Team Members
        </h4>
        <p className="text-[#8B4513] max-w-md mx-auto">
          Invite team members to join your project or accept join requests to
          build your team.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-200">
      <table className="w-full">
        <thead className="bg-gradient-to-r from-[#8B4513]/10 to-[#D2691E]/10">
          <tr>
            <th className="py-4 px-6 text-left text-[#8B4513] font-medium">
              Team Member
            </th>
            <th className="py-4 px-6 text-left text-[#8B4513] font-medium">
              Department
            </th>
            <th className="py-4 px-6 text-left text-[#8B4513] font-medium">
              Tasks
            </th>
            <th className="py-4 px-6 text-left text-[#8B4513] font-medium">
              Performance
            </th>
            <th className="py-4 px-6 text-left text-[#8B4513] font-medium">
              Status
            </th>
            <th className="py-4 px-6 text-left text-[#8B4513] font-medium">
              Actions
            </th>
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
                    {member.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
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
                  <p className="font-medium text-[#2C1810]">
                    {member.currentTasks} active
                  </p>
                  <p className="text-sm text-[#8B4513]">
                    {member.completedTasks} completed
                  </p>
                </div>
              </td>
              <td className="py-4 px-6">
                <div className="flex items-center">
                  <Star size={16} className="text-[#DAA520] fill-current" />
                  <span className="ml-2 font-medium text-[#2C1810]">
                    {member.performance}
                  </span>
                  <span className="text-sm text-[#8B4513] ml-2">/5.0</span>
                </div>
              </td>
              <td className="py-4 px-6">
                <span
                  className={`px-3 py-1 rounded-lg text-sm font-medium ${getStatusColor(member.status)} border`}
                >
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

// ==================== MAIN TEAMTAB COMPONENT ====================

const TeamTab: React.FC<TeamTabProps> = ({ projectId }) => {
  // Team members state
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([
    {
      id: "1",
      name: "Alex Johnson",
      role: "Lead Developer",
      department: "Engineering",
      email: "alex@example.com",
      phone: "+1-555-1234",
      joinDate: "2022-03-15",
      skills: ["React", "Node.js", "TypeScript", "AWS"],
      availability: 80,
      currentTasks: 5,
      completedTasks: 42,
      performance: 4.8,
      status: "active",
      avatarColor: "#8B4513",
    },
    {
      id: "2",
      name: "Maria Garcia",
      role: "UX Designer",
      department: "Design",
      email: "maria@example.com",
      phone: "+1-555-5678",
      joinDate: "2021-08-22",
      skills: ["Figma", "Sketch", "UI/UX", "Prototyping"],
      availability: 90,
      currentTasks: 3,
      completedTasks: 38,
      performance: 4.5,
      status: "active",
      avatarColor: "#D2691E",
    },
    {
      id: "3",
      name: "David Chen",
      role: "Project Manager",
      department: "Management",
      email: "david@example.com",
      phone: "+1-555-9012",
      joinDate: "2020-11-10",
      skills: ["Agile", "Scrum", "Risk Management", "Budgeting"],
      availability: 70,
      currentTasks: 8,
      completedTasks: 56,
      performance: 4.9,
      status: "busy",
      avatarColor: "#228B22",
    },
    {
      id: "4",
      name: "Sarah Wilson",
      role: "QA Engineer",
      department: "Quality Assurance",
      email: "sarah@example.com",
      phone: "+1-555-3456",
      joinDate: "2023-01-05",
      skills: ["Testing", "Automation", "Selenium", "Jest"],
      availability: 95,
      currentTasks: 4,
      completedTasks: 25,
      performance: 4.2,
      status: "active",
      avatarColor: "#B22222",
    },
    {
      id: "5",
      name: "John Smith",
      role: "DevOps Engineer",
      department: "Engineering",
      email: "john@example.com",
      phone: "+1-555-7890",
      joinDate: "2022-06-18",
      skills: ["Docker", "Kubernetes", "CI/CD", "AWS"],
      availability: 85,
      currentTasks: 6,
      completedTasks: 31,
      performance: 4.6,
      status: "active",
      avatarColor: "#DAA520",
    },
    {
      id: "6",
      name: "Emma Davis",
      role: "Business Analyst",
      department: "Business",
      email: "emma@example.com",
      phone: "+1-555-2345",
      joinDate: "2021-09-30",
      skills: ["Requirements", "Documentation", "Analysis", "Stakeholder"],
      availability: 75,
      currentTasks: 7,
      completedTasks: 45,
      performance: 4.7,
      status: "on-leave",
      avatarColor: "#8B4513",
    },
  ]);

  // Departments state
  const [departments, setDepartments] = useState<Department[]>([
    {
      id: "dept1",
      name: "Engineering",
      description: "Software development and engineering teams",
      color: "#8B4513",
      members: [
        teamMembers[0], // Alex Johnson
        teamMembers[4], // John Smith
      ],
      isExpanded: true,
    },
    {
      id: "dept2",
      name: "Design",
      description: "User experience and interface design",
      color: "#D2691E",
      members: [teamMembers[1]], // Maria Garcia
      isExpanded: true,
    },
    {
      id: "dept3",
      name: "Management",
      description: "Project leadership and coordination",
      color: "#228B22",
      members: [teamMembers[2]], // David Chen
      isExpanded: true,
    },
    {
      id: "dept4",
      name: "Quality Assurance",
      description: "Testing and quality control",
      color: "#B22222",
      members: [teamMembers[3]], // Sarah Wilson
      isExpanded: true,
    },
    {
      id: "dept5",
      name: "Business",
      description: "Business analysis and strategy",
      color: "#DAA520",
      members: [teamMembers[5]], // Emma Davis
      isExpanded: true,
    },
  ]);

  // UI state
  const [joinRequests, setJoinRequests] = useState<JoinRequest[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([
    {
      id: "inv1",
      name: "Michael Brown",
      email: "michael.brown@example.com",
      role: "Senior Frontend Developer",
      invitedAt: "2024-01-10",
      status: "pending",
      avatarColor: "#4682B4",
      invitedBy: "David Chen",
      expiresAt: "2024-01-20",
    },
    {
      id: "inv2",
      name: "Lisa Wang",
      email: "lisa.wang@example.com",
      role: "Backend Developer",
      invitedAt: "2024-01-08",
      status: "accepted",
      avatarColor: "#8A2BE2",
      invitedBy: "Alex Johnson",
      expiresAt: "2024-01-18",
    },
    {
      id: "inv3",
      name: "Robert Kim",
      email: "robert.kim@example.com",
      role: "Data Analyst",
      invitedAt: "2024-01-05",
      status: "declined",
      avatarColor: "#228B22",
      invitedBy: "Emma Davis",
      expiresAt: "2024-01-15",
    },
  ]);

  const [activeTab, setActiveTab] = useState<"team" | "org">("team");
  const [activeSubTab, setActiveSubTab] = useState<"requests" | "invitations">(
    "requests",
  );
  const [activeView, setActiveView] = useState<"grid" | "list">("grid");

  const [showInviteModal, setShowInviteModal] = useState<boolean>(false);
  const [showRequestModal, setShowRequestModal] = useState<boolean>(false);
  const [showDepartmentModal, setShowDepartmentModal] =
    useState<boolean>(false);
  const [showAddMemberModal, setShowAddMemberModal] = useState<boolean>(false);
  const [showProfileModal, setShowProfileModal] = useState<boolean>(false);

  const [selectedRequest, setSelectedRequest] = useState<JoinRequest | null>(
    null,
  );
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [selectedDepartment, setSelectedDepartment] =
    useState<Department | null>(null);
  const [selectedDeptForMember, setSelectedDeptForMember] =
    useState<string>("");

  const [isLoadingRequests, setIsLoadingRequests] = useState<boolean>(true);
  const [isRespondingToRequest, setIsRespondingToRequest] =
    useState<boolean>(false);

  // Invitation state
  const [inviteUsername, setInviteUsername] = useState<string>("");
  const [inviteMessage, setInviteMessage] = useState<string>("");
  const [inviteSending, setInviteSending] = useState<boolean>(false);

  // Helper function to generate consistent avatar color based on name
  const generateAvatarColor = (name: string): string => {
    if (!name || name.trim() === "") return "#8B4513";

    const colors = [
      "#8B4513",
      "#D2691E",
      "#228B22",
      "#B22222",
      "#DAA520",
      "#4682B4",
      "#8A2BE2",
    ];

    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }

    const index = Math.abs(hash) % colors.length;
    return colors[index];
  };

  // Helper function to map API status to local status
  const mapRequestStatus = (
    apiStatus: string | undefined,
  ): JoinRequest["status"] => {
    if (!apiStatus) return "pending";

    const statusString = String(apiStatus).toUpperCase();
    switch (statusString) {
      case "PENDING":
        return "pending";
      case "ACCEPTED":
      case "APPROVED":
        return "accepted";
      case "REJECTED":
      case "DECLINED":
        return "rejected";
      default:
        return "pending";
    }
  };

  // Fetch received project requests on component mount
  const fetchReceivedRequests = useCallback(async () => {
    if (!projectId) {
      console.warn("No projectId available, skipping fetch");
      setIsLoadingRequests(false);
      return;
    }

    setIsLoadingRequests(true);
    try {
      const response: ApiResponse = await getReceivedProjectRequests();
      console.log("Received project requests API response:", response.data);

      let requestsData = response.data?.requests || response.data?.data || [];

      requestsData = requestsData.filter(
        (request: ApiJoinRequest) =>
          request.projectId === projectId || request.project_id === projectId,
      );

      if (!Array.isArray(requestsData)) {
        console.warn(
          "Expected array but got:",
          typeof requestsData,
          requestsData,
        );
        requestsData = [];
      }

      const transformedRequests: JoinRequest[] = requestsData.map(
        (request: ApiJoinRequest) => {
          const profile = request.senderProfile || request.profile || {};
          const requestData = request;

          let skillsArray: string[] = [];
          if (Array.isArray(profile.skills)) {
            skillsArray = profile.skills;
          } else if (typeof profile.skills === "string") {
            skillsArray = [profile.skills];
          } else if (Array.isArray(requestData.skills)) {
            skillsArray = requestData.skills;
          }

          return {
            id:
              requestData.id ||
              requestData.requestId ||
              `req-${Date.now()}-${Math.random()}`,
            name:
              profile.fullName ||
              profile.username ||
              requestData.senderName ||
              requestData.senderId ||
              "Unknown User",
            email: profile.email || requestData.senderEmail || "",
            role: requestData.role || profile.role || "Team Member",
            skills: skillsArray,
            requestedAt: requestData.createdAt
              ? new Date(requestData.createdAt).toISOString().split("T")[0]
              : new Date().toISOString().split("T")[0],
            status: mapRequestStatus(requestData.status),
            avatarColor: generateAvatarColor(
              profile.fullName ||
                profile.username ||
                requestData.senderId ||
                "",
            ),
            phone: profile.phone || profile.phoneNumber || "",
            location: profile.location || profile.city || profile.country || "",
            experience: profile.experience || profile.yearsOfExperience || "",
            education: profile.education || profile.qualification || "",
            bio: profile.bio || profile.about || profile.description || "",
            portfolio: profile.portfolio || profile.website || "",
            github: profile.github || profile.githubUrl || "",
            linkedin: profile.linkedin || profile.linkedinUrl || "",
            projectId: requestData.projectId || projectId,
            userId: requestData.senderId || profile.id,
            _raw: { requestData, profile },
          };
        },
      );

      console.log("Transformed requests:", transformedRequests);
      setJoinRequests(transformedRequests);
    } catch (error: unknown) {
      console.error("Error fetching received project requests:", error);
      const err = error as { response?: { data?: unknown } };
      console.error("Error details:", err.response?.data);

      setJoinRequests([]);
    } finally {
      setIsLoadingRequests(false);
    }
  }, [projectId]);

  useEffect(() => {
    fetchReceivedRequests();
  }, [fetchReceivedRequests]);

  const handleViewRequest = (request: JoinRequest) => {
    setSelectedRequest(request);
    setShowRequestModal(true);
  };

  const handleAcceptRequest = async (requestId: string) => {
    setIsRespondingToRequest(true);
    try {
      const payload = {
        requestId: requestId,
        action: "ACCEPTED" as const,
      };

      const response = await respondToProjectRequest(payload);
      console.log("Accept request response:", response.data);

      setJoinRequests((prev) =>
        prev.map((req) =>
          req.id === requestId ? { ...req, status: "accepted" } : req,
        ),
      );

      const request = joinRequests.find((req) => req.id === requestId);
      if (request && request.status === "pending") {
        const newMember: TeamMember = {
          id: `tm${Date.now()}`,
          name: request.name,
          role: request.role,
          department: "Unassigned",
          email: request.email,
          phone: request.phone || "N/A",
          joinDate: new Date().toISOString().split("T")[0],
          skills: request.skills,
          availability: 100,
          currentTasks: 0,
          completedTasks: 0,
          performance: 4.0,
          status: "active",
          avatarColor: request.avatarColor,
        };

        setTeamMembers((prev) => [...prev, newMember]);
      }

      alert("Join request accepted successfully!");
    } catch (error: unknown) {
      console.error("Error accepting request:", error);
      const err = error as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "Failed to accept request";
      alert(`Error: ${errorMessage}`);

      setJoinRequests((prev) =>
        prev.map((req) =>
          req.id === requestId ? { ...req, status: "pending" } : req,
        ),
      );
    } finally {
      setIsRespondingToRequest(false);
      setShowRequestModal(false);
      setSelectedRequest(null);
    }
  };

  const handleRejectRequest = async (requestId: string) => {
    setIsRespondingToRequest(true);
    try {
      const payload = {
        requestId: requestId,
        action: "REJECTED" as const,
      };

      const response = await respondToProjectRequest(payload);
      console.log("Reject request response:", response.data);

      setJoinRequests((prev) =>
        prev.map((req) =>
          req.id === requestId ? { ...req, status: "rejected" } : req,
        ),
      );

      alert("Join request rejected successfully!");
    } catch (error: unknown) {
      console.error("Error rejecting request:", error);
      const err = error as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "Failed to reject request";
      alert(`Error: ${errorMessage}`);

      setJoinRequests((prev) =>
        prev.map((req) =>
          req.id === requestId ? { ...req, status: "pending" } : req,
        ),
      );
    } finally {
      setIsRespondingToRequest(false);
      setShowRequestModal(false);
      setSelectedRequest(null);
    }
  };

  const handleSendInvite = async () => {
    if (!inviteUsername.trim()) {
      alert("Please enter a username");
      return;
    }

    if (!projectId) {
      alert(
        "Project ID not found. Please ensure you are viewing a valid project.",
      );
      return;
    }

    setInviteSending(true);

    try {
      const payload = {
        projectId: projectId,
        username: inviteUsername.trim(),
        message: inviteMessage.trim() || undefined,
      };

      console.log("Sending invite with payload:", payload);

      const response = await sendInviteByUsername(payload);

      console.log("Invite response:", response.data);

      if (response.status === 201 || response.status === 200) {
        alert(`Invitation sent successfully to @${inviteUsername}!`);

        // Add to invitations list
        const newInvitation: Invitation = {
          id: `inv${Date.now()}`,
          name: inviteUsername,
          email: `${inviteUsername}@example.com`,
          role: "Team Member",
          invitedAt: new Date().toISOString().split("T")[0],
          status: "pending",
          avatarColor: generateAvatarColor(inviteUsername),
          invitedBy: "You",
          expiresAt: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000)
            .toISOString()
            .split("T")[0], // 10 days from now
        };

        setInvitations((prev) => [newInvitation, ...prev]);

        fetchReceivedRequests();

        setInviteUsername("");
        setInviteMessage("");
        setShowInviteModal(false);
      }
    } catch (error: unknown) {
      console.error("Error sending invite:", error);

      const err = error as {
        response?: {
          status?: number;
          data?: {
            message?: string;
            error?: string;
          };
        };
        message?: string;
      };

      const errorMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Unknown error occurred";

      if (err.response?.status === 404) {
        alert(
          `User "@${inviteUsername}" not found. Please check the username and try again.`,
        );
      } else if (err.response?.status === 400) {
        if (
          errorMessage.toLowerCase().includes("cannot invite yourself") ||
          errorMessage.toLowerCase().includes("self-invite")
        ) {
          alert("You cannot invite yourself to the project.");
        } else if (
          errorMessage.toLowerCase().includes("already") ||
          errorMessage.toLowerCase().includes("duplicate")
        ) {
          alert(`An invitation has already been sent to @${inviteUsername}.`);
        } else {
          alert(`Invalid request: ${errorMessage}`);
        }
      } else if (err.response?.status === 401) {
        alert("Your session has expired. Please log in again.");
      } else if (err.response?.status === 403) {
        alert("You do not have permission to invite members to this project.");
      } else if (err.response?.status === 500) {
        alert("Server error. Please try again later.");
      } else if (!err.response) {
        alert("Network error. Please check your connection and try again.");
      } else {
        alert(`Failed to send invitation: ${errorMessage}`);
      }
    } finally {
      setInviteSending(false);
    }
  };

  // Department management functions
  const handleCreateDepartment = () => {
    setSelectedDepartment(null);
    setShowDepartmentModal(true);
  };

  const handleEditDepartment = (dept: Department) => {
    setSelectedDepartment(dept);
    setShowDepartmentModal(true);
  };

  const handleDeleteDepartment = (deptId: string) => {
    if (
      window.confirm(
        "Are you sure you want to delete this department? All members will be unassigned.",
      )
    ) {
      const dept = departments.find((d) => d.id === deptId);
      if (dept) {
        const updatedMembers = teamMembers.map((member) => {
          if (dept.members.some((m) => m.id === member.id)) {
            return { ...member, department: "Unassigned" };
          }
          return member;
        });
        setTeamMembers(updatedMembers);
      }

      setDepartments((prev) => prev.filter((dept) => dept.id !== deptId));
    }
  };

  const handleToggleExpand = (deptId: string) => {
    setDepartments((prev) =>
      prev.map((dept) =>
        dept.id === deptId ? { ...dept, isExpanded: !dept.isExpanded } : dept,
      ),
    );
  };

  const handleAddMember = (deptId: string) => {
    setSelectedDeptForMember(deptId);
    setShowAddMemberModal(true);
  };

  const handleRemoveMember = (deptId: string, memberId: string) => {
    if (window.confirm("Remove this member from the department?")) {
      setDepartments((prev) =>
        prev.map((dept) =>
          dept.id === deptId
            ? {
                ...dept,
                members: dept.members.filter((m) => m.id !== memberId),
              }
            : dept,
        ),
      );

      setTeamMembers((prev) =>
        prev.map((member) =>
          member.id === memberId
            ? { ...member, department: "Unassigned" }
            : member,
        ),
      );
    }
  };

  const handleDepartmentSubmit = (data: {
    name: string;
    description: string;
    color: string;
  }) => {
    if (selectedDepartment) {
      setDepartments((prev) =>
        prev.map((dept) =>
          dept.id === selectedDepartment.id
            ? {
                ...dept,
                ...data,
                description: data.description || dept.description, // Preserve existing if empty
              }
            : dept,
        ),
      );
    } else {
      const newDepartment: Department = {
        id: `dept${Date.now()}`,
        name: data.name,
        description: data.description, // This is now a string from the modal
        color: data.color,
        members: [],
        isExpanded: true,
      };
      setDepartments((prev) => [...prev, newDepartment]);
    }
    setShowDepartmentModal(false);
    setSelectedDepartment(null);
  };

  const handleAddMemberToDepartment = (deptId: string, memberId: string) => {
    const member = teamMembers.find((m) => m.id === memberId);
    const department = departments.find((d) => d.id === deptId);

    if (!member || !department) return;

    const updatedDepartments = departments.map((dept) => ({
      ...dept,
      members:
        dept.id === deptId
          ? [...dept.members, member]
          : dept.members.filter((m) => m.id !== memberId),
    }));

    setDepartments(updatedDepartments);

    setTeamMembers((prev) =>
      prev.map((m) =>
        m.id === memberId ? { ...m, department: department.name } : m,
      ),
    );
  };

  const handleViewProfile = (member: TeamMember) => {
    setSelectedMember(member);
    setShowProfileModal(true);
  };

  const getStatusColor = (status: TeamMember["status"]): string => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800 border border-green-200";
      case "busy":
        return "bg-amber-100 text-amber-800 border border-amber-200";
      case "on-leave":
        return "bg-yellow-100 text-yellow-800 border border-yellow-200";
      case "offline":
        return "bg-gray-100 text-gray-800 border border-gray-200";
      default:
        return "bg-gray-100 text-gray-800 border border-gray-200";
    }
  };

  const getRequestStatusColor = (status: JoinRequest["status"]): string => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 border border-yellow-200";
      case "accepted":
        return "bg-green-100 text-green-800 border border-green-200";
      case "rejected":
        return "bg-red-100 text-red-800 border border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border border-gray-200";
    }
  };

  const getInvitationStatusColor = (status: Invitation["status"]): string => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 border border-yellow-200";
      case "accepted":
        return "bg-green-100 text-green-800 border border-green-200";
      case "declined":
        return "bg-red-100 text-red-800 border border-red-200";
      case "expired":
        return "bg-gray-100 text-gray-800 border border-gray-200";
      default:
        return "bg-gray-100 text-gray-800 border border-gray-200";
    }
  };

  // Get available members for department assignment
  const getAvailableMembersForDepartment = (deptId: string) => {
    const department = departments.find((d) => d.id === deptId);
    if (!department) return [];

    return teamMembers.filter(
      (member) => !department.members.some((m) => m.id === member.id),
    );
  };

  return (
    <div className="space-y-6">
      <TeamHeader
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        setShowInviteModal={setShowInviteModal}
      />

      {/* Team View Tab Content */}
      {activeTab === "team" ? (
        <motion.div
          key="team-tab"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="space-y-6"
        >
          <JoinRequestsSection
            joinRequests={joinRequests}
            invitations={invitations}
            getRequestStatusColor={getRequestStatusColor}
            getInvitationStatusColor={getInvitationStatusColor}
            handleViewRequest={handleViewRequest}
            activeSubTab={activeSubTab}
            setActiveSubTab={setActiveSubTab}
            isLoading={isLoadingRequests}
            onRefresh={fetchReceivedRequests}
          />

          <div className="bg-white rounded-2xl shadow-lg p-6 border border-[#D2691E]/20">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
              <div>
                <h3 className="text-xl font-bold text-[#2C1810]">
                  Team Members ({teamMembers.length})
                </h3>
                <p className="text-sm text-[#8B4513]">
                  Manage your project team members
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-[#8B4513]">View:</span>
                  <div className="flex gap-1">
                    {(["grid", "list"] as const).map((view) => (
                      <motion.button
                        key={view}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setActiveView(view)}
                        className={`p-2 rounded-lg transition-all ${
                          activeView === view
                            ? "bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white shadow-md"
                            : "bg-gray-100 text-[#2C1810] hover:bg-gray-200 border border-gray-300"
                        }`}
                        title={`${view === "grid" ? "Grid" : "List"} View`}
                      >
                        {view === "grid" ? (
                          <LayoutGrid size={20} />
                        ) : (
                          <List size={20} />
                        )}
                      </motion.button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {activeView === "grid" ? (
              <TeamMembersGrid
                teamMembers={teamMembers}
                getStatusColor={getStatusColor}
                onViewProfile={handleViewProfile}
              />
            ) : (
              <TeamMembersList
                teamMembers={teamMembers}
                getStatusColor={getStatusColor}
                onViewProfile={handleViewProfile}
              />
            )}
          </div>
        </motion.div>
      ) : (
        <OrganizationChart
          departments={departments}
          teamMembers={teamMembers}
          onCreateDepartment={handleCreateDepartment}
          onEditDepartment={handleEditDepartment}
          onDeleteDepartment={handleDeleteDepartment}
          onToggleExpand={handleToggleExpand}
          onAddMember={handleAddMember}
          onRemoveMember={handleRemoveMember}
        />
      )}

      {/* Modals */}
      <AnimatePresence>
        {showInviteModal && (
          <InviteModal
            inviteUsername={inviteUsername}
            setInviteUsername={setInviteUsername}
            inviteMessage={inviteMessage}
            setInviteMessage={setInviteMessage}
            inviteSending={inviteSending}
            setShowInviteModal={setShowInviteModal}
            handleSendInvite={handleSendInvite}
            projectId={projectId}
          />
        )}
        {showRequestModal && selectedRequest && (
          <JoinRequestModal
            selectedRequest={selectedRequest}
            getRequestStatusColor={getRequestStatusColor}
            setShowRequestModal={setShowRequestModal}
            handleAcceptRequest={handleAcceptRequest}
            handleRejectRequest={handleRejectRequest}
            isResponding={isRespondingToRequest}
          />
        )}
        {showDepartmentModal && (
          <DepartmentModal
            isOpen={showDepartmentModal}
            onClose={() => {
              setShowDepartmentModal(false);
              setSelectedDepartment(null);
            }}
            onSubmit={handleDepartmentSubmit}
            initialData={
              selectedDepartment
                ? {
                    name: selectedDepartment.name,
                    description: selectedDepartment.description || "", 
                    color: selectedDepartment.color,
                  }
                : undefined
            }
          />
        )}
        {showAddMemberModal && (
          <AddMemberModal
            isOpen={showAddMemberModal}
            onClose={() => {
              setShowAddMemberModal(false);
              setSelectedDeptForMember("");
            }}
            departmentId={selectedDeptForMember}
            availableMembers={getAvailableMembersForDepartment(
              selectedDeptForMember,
            )}
            onAddMember={handleAddMemberToDepartment}
          />
        )}
        {showProfileModal && selectedMember && (
          <MemberProfileModal
            member={selectedMember}
            isOpen={showProfileModal}
            onClose={() => {
              setShowProfileModal(false);
              setSelectedMember(null);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default TeamTab;
