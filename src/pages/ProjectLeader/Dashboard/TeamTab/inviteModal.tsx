import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import ReactDOM from "react-dom";
import { motion } from "framer-motion";
import {
  UserPlus,
  Send,
  Search,
  X,
  Mail,
  User,
  Briefcase,
  Users,
  GraduationCap,
  Check,
  ArrowRight,
} from "lucide-react";
import { sendInvite, getprojectroles } from "@/services/pis.service";
import { searchUsers as searchUsersApi } from "@/services/auth.service";
import { toast } from "react-hot-toast";
import debounce from "lodash/debounce";
import {
  SearchUser,
  RoleOption,
} from "@/pages/ProjectLeader/Dashboard/TeamTab/tsFiles/types";
import {
  generateAvatarColor,
  getInitials,
  handleApiError,
} from "@/pages/ProjectLeader/Dashboard/TeamTab/tsFiles/utils";

// Charter-aligned warm brown / beige / green theme colors
const modalColors = {
  primary: "#8B7E74",           // Signature Brown
  primaryLight: "#B8A790",
  primaryDark: "#6E6259",
  primaryBg: "rgba(139, 126, 116, 0.08)",
  secondary: "#BFB09C",         // Sand Beige
  success: "#2D6A4F",           // Soft green for success indicators
  warning: "#F59E0B",
  danger: "#EF4444",
  info: "#6B7280",

  textPrimary: "#3D342E",       // Muted Dark Brown/Charcoal
  textSecondary: "#6E6259",     // Medium Brown
  textTertiary: "#8C8375",      // Sand Grey

  background: "#FAF9F6",        // Warm Cream
  surface: "#FFFFFF",
  border: "#B8A790",
  divider: "#EAE3D8",
  highlight: "rgba(139, 126, 116, 0.06)",

  gradientPrimary: "linear-gradient(135deg, #6E6259, #8B7E74)",
  gradientSecondary: "linear-gradient(135deg, #8B7E74, #B8A790)",
};

interface InviteModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
  onSuccess?: () => void;
}

const mentorRoles = [
  {
    id: "mentor-industry",
    value: "Industry Mentor",
    label: "Industry Mentor",
    description: "Industry/domain guidance",
    icon: <Briefcase size={16} />,
  },
  {
    id: "mentor-functional",
    value: "Functional Mentor",
    label: "Functional Mentor",
    description: "Technical and functional guidance",
    icon: <GraduationCap size={16} />,
  },
];

export const InviteModal: React.FC<InviteModalProps> = ({
  isOpen,
  onClose,
  projectId,
  onSuccess,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchUser[]>([]);
  const [selectedUser, setSelectedUser] = useState<SearchUser | null>(null);
  const [inviteMessage, setInviteMessage] = useState("");
  const [inviteSending, setInviteSending] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] = useState<string>("");
  const [roleType, setRoleType] = useState<"TEAM" | "MENTOR">("TEAM");
  const [inviteType, setInviteType] = useState<"username" | "email">(
    "username",
  );
  const [emailInput, setEmailInput] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [availableRoles, setAvailableRoles] = useState<RoleOption[]>([]);
  const [isLoadingRoles, setIsLoadingRoles] = useState(false);
  const [rolesError, setRolesError] = useState<string | null>(null);
  const [roleError, setRoleError] = useState<string | null>(null);
  const [userError, setUserError] = useState<string | null>(null);

  const modalContentRef = useRef<HTMLDivElement>(null);

  const handleClickOutside = useCallback(
    (event: MouseEvent) => {
      if (
        modalContentRef.current &&
        !modalContentRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    },
    [onClose],
  );

  const handleEscapeKey = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    },
    [onClose],
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEscapeKey);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscapeKey);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, handleClickOutside, handleEscapeKey]);

  useEffect(() => {
    const fetchProjectRoles = async () => {
      if (!projectId || !isOpen) return;

      setIsLoadingRoles(true);
      setRolesError(null);

      try {
        const response = await getprojectroles(projectId);

        let rolesData = [];
        if (response?.data?.data && Array.isArray(response.data.data)) {
          rolesData = response.data.data;
        } else if (response?.data && Array.isArray(response.data)) {
          rolesData = response.data;
        } else if (Array.isArray(response)) {
          rolesData = response;
        } else if (
          response?.data?.rolesAndResponsibilities &&
          Array.isArray(response.data.rolesAndResponsibilities)
        ) {
          rolesData = response.data.rolesAndResponsibilities;
        }

        if (rolesData.length === 0) {
          setRolesError(
            "No roles defined in project charter. Please define roles first.",
          );
          setAvailableRoles([]);
        } else {
          const roleOptions = rolesData.map((role: any) => ({
            id: role.id || `role-${role.role}-${Math.random()}`,
            value: role.role,
            label: role.role,
            description: `${role.responsibilities?.length || 0} responsibilities • ${role.expectations?.length || 0} expectations`,
          }));
          setAvailableRoles(roleOptions);
          if (roleOptions.length > 0 && !selectedRole && roleType === "TEAM") {
            setSelectedRole(roleOptions[0].value);
          }
        }
      } catch (error) {
        console.error("Failed to fetch project roles:", error);
        setRolesError(
          handleApiError(error, "Failed to load roles from charter"),
        );
        setAvailableRoles([]);
      } finally {
        setIsLoadingRoles(false);
      }
    };

    fetchProjectRoles();
  }, [projectId, isOpen, roleType]);

  const searchUsers = useCallback(
    async (query: string): Promise<SearchUser[]> => {
      try {
        const users = await searchUsersApi(query);
        if (!Array.isArray(users)) return [];
        return users.map((u: any) => ({
          id: u.userId || u.id || `user-${Date.now()}`,
          username: u.username || "",
          fullName:
            `${u.Firstname || ""} ${u.lastname || ""}`.trim() ||
            u.username ||
            "Unknown User",
          email: u.username || "",
          bio: u.about || "",
          location: u.city || "",
          skills: u.skills
            ? Array.isArray(u.skills)
              ? u.skills
              : [u.skills]
            : [],
          github: u.links?.github || "",
          linkedin: u.links?.linkedin || "",
          portfolio: u.links?.portfolio || "",
        }));
      } catch (error) {
        setSearchError(handleApiError(error, "Failed to search users"));
        return [];
      }
    },
    [],
  );

  const debouncedSearch = useMemo(
    () =>
      debounce(async (query: string) => {
        if (!query.trim() || query.length < 2) {
          setSearchResults([]);
          setIsSearching(false);
          setSearchError(null);
          return;
        }
        setIsSearching(true);
        setSearchError(null);
        try {
          const users = await searchUsers(query);
          setSearchResults(users);
          if (users.length === 0) setSearchError("No users found");
        } catch (error) {
          setSearchResults([]);
          setSearchError(handleApiError(error, "Error searching users"));
        } finally {
          setIsSearching(false);
        }
      }, 500),
    [searchUsers],
  );

  useEffect(() => {
    debouncedSearch(searchQuery);
    return () => debouncedSearch.cancel();
  }, [searchQuery, debouncedSearch]);

  const handleSelectUser = (user: SearchUser) => {
    setSelectedUser(user);
    setSearchQuery("");
    setSearchResults([]);
    setSearchError(null);
    setUserError(null);
    setInviteType("username");
  };

  const handleSendInvite = async () => {
    setRoleError(null);
    setUserError(null);
    setEmailError(null);

    let hasError = false;

    if (!selectedRole) {
      setRoleError("Please select a role for the invitation");
      hasError = true;
    }

    if (inviteType === "username") {
      if (!selectedUser) {
        setUserError("Please select a user to invite");
        hasError = true;
      }
    } else {
      if (!emailInput.trim()) {
        setEmailError("Please enter an email address");
        hasError = true;
      } else {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailInput.trim())) {
          setEmailError("Please enter a valid email address");
          hasError = true;
        }
      }
    }

    if (hasError) {
      return;
    }

    setInviteSending(true);
    try {
      const payload: any = {
        projectId,
        role: selectedRole,
        message: inviteMessage.trim() || undefined,
      };

      if (inviteType === "username") {
        payload.username = selectedUser!.username;
      } else {
        payload.email = emailInput.trim();
      }

      const response = await sendInvite(payload);
      if (response.status === 201 || response.status === 200) {
        toast.success("Invitation sent successfully!");
        onSuccess?.();
        handleClose();
      }
    } catch (error) {
      toast.error(handleApiError(error, "Failed to send invitation"));
    } finally {
      setInviteSending(false);
    }
  };

  const handleClose = () => {
    setSearchQuery("");
    setSearchResults([]);
    setSelectedUser(null);
    setInviteMessage("");
    setInviteSending(false);
    setSearchError(null);
    setEmailInput("");
    setEmailError(null);
    setRoleError(null);
    setUserError(null);
    setSelectedRole("");
    setRoleType("TEAM");
    setInviteType("username");
    onClose();
  };

  const currentRoles = roleType === "TEAM" ? availableRoles : mentorRoles;

  if (!isOpen) return null;

  const modalContent = (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[9998]"
        style={{
          backgroundColor: "rgba(0, 0, 0, 0.5)",
          backdropFilter: "blur(4px)",
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="fixed inset-0 flex items-center justify-center z-[9999] p-4 pointer-events-none"
      >
        <div
          ref={modalContentRef}
          className="rounded-2xl w-full max-w-5xl max-h-[90vh] flex flex-col pointer-events-auto shadow-2xl overflow-hidden"
          style={{ background: modalColors.surface }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-8 py-5 border-b shrink-0 bg-white" style={{ borderColor: modalColors.border }}>
            <div>
              <h3 className="text-xl font-bold flex items-center gap-2" style={{ color: modalColors.textPrimary }}>
                <UserPlus className="w-5 h-5 text-[#8B7E74]" />
                Invite Team Member
              </h3>
              <p className="text-xs mt-0.5" style={{ color: modalColors.textTertiary }}>
                Add new members and mentors to collaborate on your project
              </p>
            </div>
            <button
              onClick={handleClose}
              className="p-2 rounded-lg transition-colors hover:bg-gray-100"
              style={{ color: modalColors.textSecondary }}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Two-column layout */}
          <div className="flex-1 flex overflow-hidden min-h-0 bg-[#FAF9F6]">
            {/* Left Column - Selection */}
            <div className="flex-1 overflow-y-auto p-8 space-y-6 scrollbar-thin">
              {/* Member Type Selection */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-2" style={{ color: modalColors.textSecondary }}>
                  Member Type
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => {
                      setRoleType("TEAM");
                      setSelectedRole("");
                      setRoleError(null);
                    }}
                    className="p-4 rounded-xl text-left transition-all duration-200 cursor-pointer flex flex-col gap-1 border-2"
                    style={{
                      background: roleType === "TEAM" ? "#FFFFFF" : "rgba(255, 255, 255, 0.4)",
                      borderColor: roleType === "TEAM" ? modalColors.primary : "transparent",
                      borderLeftWidth: roleType === "TEAM" ? "4px" : "2px",
                      borderLeftColor: roleType === "TEAM" ? modalColors.primary : "transparent",
                      boxShadow: roleType === "TEAM" ? "0 4px 6px -1px rgba(0, 0, 0, 0.05)" : "none",
                    }}
                  >
                    <Users size={18} style={{ color: roleType === "TEAM" ? modalColors.primary : modalColors.textTertiary }} />
                    <p className="font-bold text-sm mt-1" style={{ color: roleType === "TEAM" ? modalColors.primary : modalColors.textPrimary }}>
                      Core Team
                    </p>
                    <p className="text-xs" style={{ color: modalColors.textTertiary }}>
                      Project team member
                    </p>
                  </button>

                  <button
                    onClick={() => {
                      setRoleType("MENTOR");
                      setSelectedRole("");
                      setRoleError(null);
                    }}
                    className="p-4 rounded-xl text-left transition-all duration-200 cursor-pointer flex flex-col gap-1 border-2"
                    style={{
                      background: roleType === "MENTOR" ? "#FFFFFF" : "rgba(255, 255, 255, 0.4)",
                      borderColor: roleType === "MENTOR" ? modalColors.primary : "transparent",
                      borderLeftWidth: roleType === "MENTOR" ? "4px" : "2px",
                      borderLeftColor: roleType === "MENTOR" ? modalColors.primary : "transparent",
                      boxShadow: roleType === "MENTOR" ? "0 4px 6px -1px rgba(0, 0, 0, 0.05)" : "none",
                    }}
                  >
                    <GraduationCap size={18} style={{ color: roleType === "MENTOR" ? modalColors.primary : modalColors.textTertiary }} />
                    <p className="font-bold text-sm mt-1" style={{ color: roleType === "MENTOR" ? modalColors.primary : modalColors.textPrimary }}>
                      Mentor
                    </p>
                    <p className="text-xs" style={{ color: modalColors.textTertiary }}>
                      Industry expert guidance
                    </p>
                  </button>
                </div>
              </div>

              {/* Role Selection */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-3" style={{ color: modalColors.textSecondary }}>
                  {roleType === "TEAM" ? "Select Role from Charter" : "Select Mentor Type"}
                </label>

                {roleType === "TEAM" && isLoadingRoles ? (
                  <div className="space-y-2">
                    {[1, 2].map((i) => (
                      <div
                        key={i}
                        className="w-full p-4 rounded-xl flex flex-col gap-2 animate-pulse bg-white/50 border"
                        style={{ borderColor: modalColors.border }}
                      />
                    ))}
                  </div>
                ) : roleType === "TEAM" && rolesError ? (
                  <div className="p-4 rounded-xl text-center border" style={{ backgroundColor: "rgba(239, 68, 68, 0.05)", borderColor: "rgba(239, 68, 68, 0.2)" }}>
                    <p className="text-sm font-semibold text-red-600">{rolesError}</p>
                    <p className="text-xs mt-1 text-gray-500">Please define roles in the project charter first.</p>
                  </div>
                ) : currentRoles.length === 0 ? (
                  <div className="p-4 rounded-xl text-center border" style={{ backgroundColor: "rgba(245, 158, 11, 0.05)", borderColor: "rgba(245, 158, 11, 0.2)" }}>
                    <p className="text-sm font-semibold text-amber-600">
                      {roleType === "TEAM" ? "No roles defined in project charter" : "No mentor roles available"}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1 scrollbar-thin">
                    {currentRoles.map((role, idx) => (
                      <button
                        key={(role as any).id || `${role.value}-${idx}`}
                        onClick={() => {
                          setSelectedRole(role.value);
                          setRoleError(null);
                        }}
                        className="w-full p-3 rounded-xl text-left transition-all duration-200 flex items-center justify-between cursor-pointer border"
                        style={{
                          background: selectedRole === role.value ? "#FFFFFF" : "rgba(255, 255, 255, 0.4)",
                          borderColor: selectedRole === role.value ? modalColors.primary : modalColors.border,
                          boxShadow: selectedRole === role.value ? "0 4px 6px -1px rgba(0, 0, 0, 0.05)" : "none",
                        }}
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            {roleType === "MENTOR" && (role as any).icon}
                            <p className="font-bold text-sm" style={{ color: selectedRole === role.value ? modalColors.primary : modalColors.textPrimary }}>
                              {role.label}
                            </p>
                          </div>
                          {role.description && (
                            <p className="text-xs mt-0.5 text-gray-500">{role.description}</p>
                          )}
                        </div>
                        {selectedRole === role.value && (
                          <Check size={16} style={{ color: modalColors.primary }} />
                        )}
                      </button>
                    ))}
                  </div>
                )}
                {roleError && (
                  <p className="text-xs text-red-500 mt-2 font-medium">{roleError}</p>
                )}
              </div>
            </div>

            {/* Right Column - Invite Details */}
            <div className="w-[42%] border-l overflow-y-auto p-8 space-y-6 shrink-0 bg-[#BFB09C]" style={{ borderColor: modalColors.border }}>
              <div>
                <span className="text-[9px] font-extrabold uppercase tracking-widest text-[#1B4332] bg-white/40 px-2 py-1 rounded">
                  Invitation Details
                </span>
                <h4 className="text-lg font-extrabold mt-2 text-[#1B4332]">
                  Send Invitation
                </h4>
                <p className="text-xs text-[#3D342E] mt-1 font-semibold opacity-90">
                  Search user or use email address to extend a formal invitation to join this project.
                </p>
              </div>

              {/* Invite Method */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-2 text-[#1B4332]">
                  Invite Method
                </label>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setInviteType("username");
                      setSelectedUser(null);
                      setSearchQuery("");
                      setSearchResults([]);
                      setUserError(null);
                      setEmailError(null);
                    }}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 border cursor-pointer"
                    style={{
                      background: inviteType === "username" ? "#2D6A4F" : "rgba(255,255,255,0.4)",
                      color: inviteType === "username" ? "white" : "#1B4332",
                      borderColor: inviteType === "username" ? "transparent" : "rgba(45, 106, 79, 0.3)",
                    }}
                  >
                    <User size={13} /> By Username
                  </button>
                  <button
                    onClick={() => {
                      setInviteType("email");
                      setSelectedUser(null);
                      setSearchQuery("");
                      setSearchResults([]);
                      setUserError(null);
                      setEmailError(null);
                    }}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 border cursor-pointer"
                    style={{
                      background: inviteType === "email" ? "#2D6A4F" : "rgba(255,255,255,0.4)",
                      color: inviteType === "email" ? "white" : "#1B4332",
                      borderColor: inviteType === "email" ? "transparent" : "rgba(45, 106, 79, 0.3)",
                    }}
                  >
                    <Mail size={13} /> By Email
                  </button>
                </div>
              </div>

              {/* User/Email Input */}
              {inviteType === "username" ? (
                !selectedUser ? (
                  <div className="space-y-3">
                    <div className="relative">
                      <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search by username..."
                        className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 focus:border-[#2D6A4F] bg-white border border-[#B8A790]"
                        autoFocus
                      />
                    </div>
                    {userError && (
                      <p className="text-xs text-red-600 font-semibold">{userError}</p>
                    )}
                    {searchError && (
                      <p className="text-xs text-red-600 font-semibold">{searchError}</p>
                    )}
                    {isSearching && (
                      <div className="space-y-2">
                        {[1, 2].map((i) => (
                          <div key={i} className="w-full h-10 rounded-xl animate-pulse bg-white/50 border" />
                        ))}
                      </div>
                    )}
                    {!isSearching && searchResults.length > 0 && (
                      <div className="space-y-2 max-h-48 overflow-y-auto pr-1 scrollbar-thin">
                        {searchResults.map((user) => (
                          <button
                            key={user.id}
                            onClick={() => handleSelectUser(user)}
                            className="w-full p-2.5 rounded-xl text-left bg-white border hover:border-[#2D6A4F] transition-all flex items-center gap-3 cursor-pointer shadow-sm"
                          >
                            <div
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-xs shrink-0"
                              style={{ backgroundColor: generateAvatarColor(user.fullName || user.username) }}
                            >
                              {getInitials(user.fullName || user.username)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-bold text-gray-800 truncate">{user.fullName || user.username}</p>
                              <p className="text-[10px] text-gray-500 truncate">@{user.username}</p>
                            </div>
                            <ArrowRight size={14} className="text-[#2D6A4F]" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-3.5 rounded-xl bg-white border border-[#2D6A4F]/30 shadow-sm flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-black text-sm shrink-0"
                      style={{ backgroundColor: generateAvatarColor(selectedUser.fullName || selectedUser.username) }}
                    >
                      {getInitials(selectedUser.fullName || selectedUser.username)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-gray-800 truncate">{selectedUser.fullName || selectedUser.username}</p>
                      <p className="text-[10px] text-gray-500 truncate">@{selectedUser.username}</p>
                    </div>
                    <button
                      onClick={() => setSelectedUser(null)}
                      className="p-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors cursor-pointer"
                    >
                      <X size={14} />
                    </button>
                  </div>
                )
              ) : (
                <div className="space-y-2">
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => {
                      setEmailInput(e.target.value);
                      setEmailError(null);
                    }}
                    placeholder="colleague@company.com"
                    className="w-full px-4 py-2.5 text-xs rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 focus:border-[#2D6A4F] bg-white border border-[#B8A790]"
                  />
                  {emailError && (
                    <p className="text-xs text-red-600 font-semibold">{emailError}</p>
                  )}
                </div>
              )}

              {/* Personal Message */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-2 text-[#1B4332]">
                  Personal Message
                </label>
                <textarea
                  value={inviteMessage}
                  onChange={(e) => setInviteMessage(e.target.value)}
                  placeholder="Add a warm welcome message..."
                  rows={4}
                  className="w-full px-4 py-2.5 text-xs rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 focus:border-[#2D6A4F] bg-white border border-[#B8A790] resize-none"
                  disabled={inviteSending}
                />
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="px-8 py-5 border-t flex gap-3 shrink-0 bg-white" style={{ borderColor: modalColors.border }}>
            <button
              onClick={handleClose}
              disabled={inviteSending}
              className="flex-1 px-4 py-3 text-xs font-bold rounded-xl transition-all border cursor-pointer hover:bg-gray-50 text-center"
              style={{
                backgroundColor: 'transparent',
                color: modalColors.textSecondary,
                borderColor: modalColors.border
              }}
            >
              Cancel
            </button>
            <button
              onClick={handleSendInvite}
              disabled={inviteSending}
              className="flex-1 px-4 py-3 text-xs font-bold rounded-xl transition-all text-white shadow-md hover:shadow-lg disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
              style={{ background: "linear-gradient(135deg, #2D6A4F 0%, #1B4332 100%)" }}
            >
              {inviteSending ? (
                <>
                  <div className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent" />
                  Sending...
                </>
              ) : (
                <>
                  <Send size={13} /> Send Invitation
                </>
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </>
  );

  return ReactDOM.createPortal(modalContent, document.body);
};

export default InviteModal;
