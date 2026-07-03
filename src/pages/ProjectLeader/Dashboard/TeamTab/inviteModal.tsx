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

// Charter-aligned forest green / warm brown color theme
const modalColors = {
  primary: "#2D6A4F",
  primaryLight: "#3D8B63",
  primaryDark: "#1B4332",
  primaryBg: "rgba(45, 106, 79, 0.1)",
  secondary: "#8B7E74",
  success: "#10B981",
  warning: "#F59E0B",
  danger: "#EF4444",
  info: "#3B82F6",

  textPrimary: "#1E2922",
  textSecondary: "#4A5D53",
  textTertiary: "#8C8375",

  background: "#FAF9F6",
  surface: "#FFFFFF",
  border: "#B8A790",
  divider: "#EAE3D8",
  highlight: "rgba(45, 106, 79, 0.06)",

  gradientPrimary: "linear-gradient(135deg, #1B4332, #2D6A4F)",
  gradientSecondary: "linear-gradient(135deg, #2D6A4F, #3D8B63)",
};

interface InviteModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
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
          backgroundColor: "rgba(0, 0, 0, 0.6)",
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
          {/* Header with gradient */}
          <div
            className="relative px-8 py-6"
            style={{ background: modalColors.gradientPrimary }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                  <UserPlus size={24} className="text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">
                    Invite Team Member
                  </h3>
                  <p className="text-white/80 text-sm mt-1">
                    Add new members to collaborate on your project
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-all duration-200"
              >
                <X size={20} className="text-white" />
              </button>
            </div>
          </div>

          {/* Two-column layout */}
          <div className="flex-1 overflow-y-auto">
            <div
              className="grid grid-cols-2 divide-x"
              style={{ borderColor: modalColors.divider }}
            >
              {/* Left Column - Selection */}
              <div className="p-6 space-y-6">
                {/* Member Type Selection - Card based */}
                <div>
                  <label
                    className="block text-xs font-semibold uppercase tracking-wider mb-3"
                    style={{ color: modalColors.textTertiary }}
                  >
                    Member Type
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => {
                        setRoleType("TEAM");
                        setSelectedRole("");
                        setRoleError(null);
                      }}
                      className={`p-4 rounded-xl text-left transition-all duration-200 ${roleType === "TEAM" ? "ring-2" : "hover:shadow-md"}`}
                      style={{
                        background:
                          roleType === "TEAM"
                            ? modalColors.primaryBg
                            : modalColors.background,
                        border: `2px solid ${roleType === "TEAM" ? modalColors.primary : modalColors.border}`,
                      }}
                    >
                      <Users
                        size={20}
                        style={{
                          color:
                            roleType === "TEAM"
                              ? modalColors.primary
                              : modalColors.textTertiary,
                        }}
                      />
                      <p
                        className="font-semibold mt-2"
                        style={{
                          color:
                            roleType === "TEAM"
                              ? modalColors.primary
                              : modalColors.textPrimary,
                        }}
                      >
                        Core Team
                      </p>
                      <p
                        className="text-xs mt-1"
                        style={{ color: modalColors.textTertiary }}
                      >
                        Project team member
                      </p>
                    </button>
                    <button
                      onClick={() => {
                        setRoleType("MENTOR");
                        setSelectedRole("");
                        setRoleError(null);
                      }}
                      className={`p-4 rounded-xl text-left transition-all duration-200 ${roleType === "MENTOR" ? "ring-2" : "hover:shadow-md"}`}
                      style={{
                        background:
                          roleType === "MENTOR"
                            ? modalColors.primaryBg
                            : modalColors.background,
                        border: `2px solid ${roleType === "MENTOR" ? modalColors.primary : modalColors.border}`,
                      }}
                    >
                      <GraduationCap
                        size={20}
                        style={{
                          color:
                            roleType === "MENTOR"
                              ? modalColors.primary
                              : modalColors.textTertiary,
                        }}
                      />
                      <p
                        className="font-semibold mt-2"
                        style={{
                          color:
                            roleType === "MENTOR"
                              ? modalColors.primary
                              : modalColors.textPrimary,
                        }}
                      >
                        Mentor
                      </p>
                      <p
                        className="text-xs mt-1"
                        style={{ color: modalColors.textTertiary }}
                      >
                        Industry expert guidance
                      </p>
                    </button>
                  </div>
                </div>

                {/* Role Selection - Professional Cards */}
                <div>
                  <label
                    className="block text-xs font-semibold uppercase tracking-wider mb-3"
                    style={{ color: modalColors.textTertiary }}
                  >
                    {roleType === "TEAM"
                      ? "Select Role from Charter"
                      : "Select Mentor Type"}
                  </label>

                  {roleType === "TEAM" && isLoadingRoles ? (
                    <div className="space-y-2">
                      {[1, 2].map((i) => (
                        <div
                          key={i}
                          className="w-full p-4 rounded-xl flex flex-col gap-2 animate-pulse"
                          style={{
                            backgroundColor: modalColors.background,
                            border: `1px solid ${modalColors.border}`,
                          }}
                        >
                          <div className="h-4 bg-gray-200 rounded w-1/3" />
                          <div className="h-3 bg-gray-200 rounded w-2/3" />
                        </div>
                      ))}
                    </div>
                  ) : roleType === "TEAM" && rolesError ? (
                    <div
                      className="p-4 rounded-xl text-center"
                      style={{
                        backgroundColor: `${modalColors.danger}10`,
                        border: `1px solid ${modalColors.danger}30`,
                      }}
                    >
                      <p
                        className="text-sm"
                        style={{ color: modalColors.danger }}
                      >
                        {rolesError}
                      </p>
                      <p
                        className="text-xs mt-2"
                        style={{ color: modalColors.textTertiary }}
                      >
                        Please define roles in the project charter first.
                      </p>
                    </div>
                  ) : currentRoles.length === 0 ? (
                    <div
                      className="p-4 rounded-xl text-center"
                      style={{
                        backgroundColor: `${modalColors.warning}10`,
                        border: `1px solid ${modalColors.warning}30`,
                      }}
                    >
                      <p
                        className="text-sm"
                        style={{ color: modalColors.warning }}
                      >
                        {roleType === "TEAM"
                          ? "No roles defined in project charter"
                          : "No mentor roles available"}
                      </p>
                      <p
                        className="text-xs mt-2"
                        style={{ color: modalColors.textTertiary }}
                      >
                        {roleType === "TEAM"
                          ? "Please define roles in the charter before inviting members."
                          : "Please select a mentor role to continue."}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                      {currentRoles.map((role, idx) => (
                        <button
                          key={(role as any).id || `${role.value}-${idx}`}
                          onClick={() => {
                            setSelectedRole(role.value);
                            setRoleError(null);
                          }}
                          className="w-full p-3 rounded-xl text-left transition-all duration-200 flex items-center justify-between group"
                          style={{
                            background:
                              selectedRole === role.value
                                ? modalColors.primaryBg
                                : modalColors.background,
                            border: `1px solid ${selectedRole === role.value ? modalColors.primary : modalColors.border}`,
                          }}
                        >
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              {roleType === "MENTOR" && (role as any).icon}
                              <p
                                className="font-semibold text-sm"
                                style={{
                                  color:
                                    selectedRole === role.value
                                      ? modalColors.primary
                                      : modalColors.textPrimary,
                                }}
                              >
                                {role.label}
                              </p>
                            </div>
                            {role.description && (
                              <p
                                className="text-xs mt-1"
                                style={{ color: modalColors.textTertiary }}
                              >
                                {role.description}
                              </p>
                            )}
                          </div>
                          {selectedRole === role.value && (
                            <Check
                              size={18}
                              style={{ color: modalColors.primary }}
                            />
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
              <div className="p-6 space-y-6">
                {/* Invite Method - Compact toggle */}
                <div>
                  <label
                    className="block text-xs font-semibold uppercase tracking-wider mb-3"
                    style={{ color: modalColors.textTertiary }}
                  >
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
                      className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${inviteType === "username" ? "shadow-md" : ""}`}
                      style={{
                        background:
                          inviteType === "username"
                            ? modalColors.gradientPrimary
                            : modalColors.background,
                        color:
                          inviteType === "username"
                            ? "white"
                            : modalColors.textSecondary,
                        border: `1px solid ${inviteType === "username" ? "transparent" : modalColors.border}`,
                      }}
                    >
                      <User size={14} /> By Username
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
                      className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${inviteType === "email" ? "shadow-md" : ""}`}
                      style={{
                        background:
                          inviteType === "email"
                            ? modalColors.gradientPrimary
                            : modalColors.background,
                        color:
                          inviteType === "email"
                            ? "white"
                            : modalColors.textSecondary,
                        border: `1px solid ${inviteType === "email" ? "transparent" : modalColors.border}`,
                      }}
                    >
                      <Mail size={14} /> By Email
                    </button>
                  </div>
                </div>

                {/* User/Email Input */}
                {inviteType === "username" ? (
                  !selectedUser ? (
                    <div className="space-y-3">
                      <div className="relative">
                        <Search
                          size={18}
                          className="absolute left-3 top-1/2 -translate-y-1/2"
                          style={{ color: modalColors.textTertiary }}
                        />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search by username..."
                          className={`w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none transition-all duration-200 focus:ring-2 focus:ring-[#2D6A4F] ${userError ? "border-red-500" : ""}`}
                          style={{
                            backgroundColor: modalColors.background,
                            color: modalColors.textPrimary,
                            border: `1px solid ${userError ? modalColors.danger : modalColors.border}`,
                          }}
                          autoFocus
                        />
                      </div>
                      {userError && (
                        <p className="text-xs text-red-500 font-medium">{userError}</p>
                      )}
                      {isSearching && (
                        <div className="space-y-2">
                          {[1, 2].map((i) => (
                            <div
                              key={i}
                              className="w-full p-3 rounded-xl flex items-center gap-3 animate-pulse"
                              style={{
                                backgroundColor: modalColors.background,
                                border: `1px solid ${modalColors.border}`,
                              }}
                            >
                              <div className="w-10 h-10 rounded-xl bg-gray-200 shrink-0" />
                              <div className="flex-grow space-y-2">
                                <div className="h-3 bg-gray-200 rounded w-1/3" />
                                <div className="h-2 bg-gray-200 rounded w-1/4" />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                      {searchError && !isSearching && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="text-center py-6"
                        >
                          <p
                            className="text-sm"
                            style={{ color: modalColors.danger }}
                          >
                            {searchError}
                          </p>
                        </motion.div>
                      )}
                      {!isSearching && searchResults.length > 0 && (
                        <div className="space-y-2 max-h-48 overflow-y-auto">
                          <p
                            className="text-xs font-semibold px-1"
                            style={{ color: modalColors.textTertiary }}
                          >
                            {searchResults.length} user
                            {searchResults.length !== 1 ? "s" : ""} found
                          </p>
                          {searchResults.map((user) => (
                            <motion.button
                              key={user.id}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              onClick={() => handleSelectUser(user)}
                              className="w-full p-3 rounded-xl text-left transition-all hover:shadow-md flex items-center gap-3"
                              style={{
                                backgroundColor: modalColors.background,
                                border: `1px solid ${modalColors.border}`,
                              }}
                            >
                              <div
                                className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-medium"
                                style={{
                                  backgroundColor: generateAvatarColor(
                                    user.fullName || user.username,
                                  ),
                                }}
                              >
                                {getInitials(user.fullName || user.username)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p
                                  className="text-sm font-semibold truncate"
                                  style={{ color: modalColors.textPrimary }}
                                >
                                  {user.fullName || user.username}
                                </p>
                                <p
                                  className="text-xs truncate"
                                  style={{ color: modalColors.textTertiary }}
                                >
                                  @{user.username}
                                </p>
                                {user.email && (
                                  <p
                                    className="text-xs truncate mt-0.5"
                                    style={{ color: modalColors.textTertiary }}
                                  >
                                    {user.email}
                                  </p>
                                )}
                              </div>
                              <ArrowRight
                                size={16}
                                style={{ color: modalColors.primary }}
                              />
                            </motion.button>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="p-4 rounded-xl"
                      style={{
                        background: modalColors.primaryBg,
                        border: `1px solid ${modalColors.border}`,
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg"
                          style={{
                            backgroundColor: generateAvatarColor(
                              selectedUser.fullName || selectedUser.username,
                            ),
                          }}
                        >
                          {getInitials(
                            selectedUser.fullName || selectedUser.username,
                          )}
                        </div>
                        <div className="flex-1">
                          <p
                            className="font-semibold text-base"
                            style={{ color: modalColors.textPrimary }}
                          >
                            {selectedUser.fullName || selectedUser.username}
                          </p>
                          <p
                            className="text-xs"
                            style={{ color: modalColors.textTertiary }}
                          >
                            @{selectedUser.username}
                          </p>
                          {selectedUser.email && (
                            <p
                              className="text-xs mt-1"
                              style={{ color: modalColors.textSecondary }}
                            >
                              {selectedUser.email}
                            </p>
                          )}
                        </div>
                        <button
                          onClick={() => setSelectedUser(null)}
                          className="p-2 rounded-lg"
                          style={{ backgroundColor: `${modalColors.danger}20` }}
                        >
                          <X size={14} style={{ color: modalColors.danger }} />
                        </button>
                      </div>
                    </motion.div>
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
                      className={`w-full px-4 py-3 rounded-xl text-sm outline-none transition-all duration-200 focus:ring-2 focus:ring-[#2D6A4F] ${emailError ? "border-red-500" : ""}`}
                      style={{
                        backgroundColor: modalColors.background,
                        color: modalColors.textPrimary,
                        border: `1px solid ${emailError ? modalColors.danger : modalColors.border}`,
                      }}
                    />
                    {emailError && (
                      <motion.p
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-xs"
                        style={{ color: modalColors.danger }}
                      >
                        {emailError}
                      </motion.p>
                    )}
                  </div>
                )}

                {/* Personal Message */}
                <div>
                  <label
                    className="block text-xs font-semibold uppercase tracking-wider mb-2"
                    style={{ color: modalColors.textTertiary }}
                  >
                    Personal Message (Optional)
                  </label>
                  <textarea
                    value={inviteMessage}
                    onChange={(e) => setInviteMessage(e.target.value)}
                    placeholder="Add a warm welcome message..."
                    rows={4}
                    className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all duration-200 focus:ring-2 focus:ring-[#2D6A4F] resize-none"
                    style={{
                      backgroundColor: modalColors.background,
                      color: modalColors.textPrimary,
                      border: `1px solid ${modalColors.border}`,
                    }}
                    disabled={inviteSending}
                  />
                  <p
                    className="text-xs mt-1"
                    style={{ color: modalColors.textTertiary }}
                  >
                    This message will be included in the invitation email
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer - Single action bar */}
          <div
            className="px-8 py-5 border-t flex justify-end gap-3"
            style={{
              borderColor: modalColors.divider,
              backgroundColor: modalColors.background,
            }}
          >
            <button
              onClick={handleClose}
              disabled={inviteSending}
              className="px-6 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 hover:bg-gray-100"
              style={{ color: modalColors.textSecondary }}
            >
              Cancel
            </button>
            <button
              onClick={handleSendInvite}
              disabled={inviteSending}
              className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white transition-all duration-200 flex items-center gap-2 shadow-lg hover:shadow-xl disabled:opacity-50"
              style={{ background: modalColors.gradientPrimary }}
            >
              {inviteSending ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />{" "}
                  Sending...
                </>
              ) : (
                <>
                  <Send size={16} /> Send Invitation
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
