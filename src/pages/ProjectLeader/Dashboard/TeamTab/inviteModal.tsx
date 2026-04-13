// @/pages/ProjectLeader/Dashboard/TeamTab/inviteModal.tsx

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import { UserPlus, Send, Search, X, Mail, User, Briefcase } from "lucide-react";
import { sendInvite, getprojectroles } from "@/services/pis.service";
import { searchUsers as searchUsersApi } from "@/services/auth.service";
import debounce from "lodash/debounce";
import { colors } from "@/pages/ProjectLeader/Dashboard/TeamTab/tsFiles/constants";
import {
  SearchUser,
  RoleOption,
} from "@/pages/ProjectLeader/Dashboard/TeamTab/tsFiles/types";
import {
  generateAvatarColor,
  getInitials,
  handleApiError,
} from "@/pages/ProjectLeader/Dashboard/TeamTab/tsFiles/utils";

interface InviteModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
}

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
  const [selectedCategory, setSelectedCategory] = useState<string>("TEAM");
  const [inviteType, setInviteType] = useState<"username" | "email">(
    "username",
  );
  const [emailInput, setEmailInput] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [availableRoles, setAvailableRoles] = useState<RoleOption[]>([]);
  const [isLoadingRoles, setIsLoadingRoles] = useState(false);
  const [rolesError, setRolesError] = useState<string | null>(null);

  const categoryOptions = [
    {
      value: "TEAM",
      label: "Core Team",
      icon: "⭐",
      description: "Full-time team members",
      color: "#8b5cf6",
    },
    {
      value: "MANAGEMENT",
      label: "Management",
      icon: "👔",
      description: "Leadership and management",
      color: "#3b82f6",
    },
    {
      value: "STAKEHOLDER",
      label: "Stakeholder",
      icon: "🤝",
      description: "External stakeholders",
      color: "#10b981",
    },
    {
      value: "EXTERNAL",
      label: "External",
      icon: "🌐",
      description: "External collaborators",
      color: "#f59e0b",
    },
    {
      value: "CONTRACTOR",
      label: "Contractor",
      icon: "📝",
      description: "Contract-based members",
      color: "#ef4444",
    },
  ];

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
            value: role.role.toUpperCase().replace(/\s+/g, "_"),
            label: role.role,
            description: `${role.responsibilities?.length || 0} responsibilities • ${role.expectations?.length || 0} expectations`,
          }));
          setAvailableRoles(roleOptions);
          if (roleOptions.length > 0 && !selectedRole) {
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
  }, [projectId, isOpen, selectedRole]);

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
    setInviteType("username");
  };

  const handleSendInvite = async () => {
    setInviteSending(true);
    setEmailError(null);

    try {
      if (!selectedRole) {
        alert("Please select a role for the invitation");
        setInviteSending(false);
        return;
      }

      const payload: any = {
        projectId,
        role: selectedRole,
        category: selectedCategory,
        message: inviteMessage.trim() || undefined,
      };

      if (inviteType === "username") {
        if (!selectedUser) {
          alert("Please select a user to invite");
          setInviteSending(false);
          return;
        }
        payload.username = selectedUser.username;
      } else {
        if (!emailInput.trim()) {
          setEmailError("Please enter an email address");
          setInviteSending(false);
          return;
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailInput.trim())) {
          setEmailError("Please enter a valid email address");
          setInviteSending(false);
          return;
        }
        payload.email = emailInput.trim();
      }

      const response = await sendInvite(payload);

      if (response.status === 201 || response.status === 200) {
        alert(`✨ Invitation sent successfully!`);
        handleClose();
      }
    } catch (error) {
      alert(handleApiError(error, "Failed to send invitation"));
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
    setSelectedRole("");
    setSelectedCategory("TEAM");
    setInviteType("username");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-md z-50"
        onClick={handleClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="fixed inset-0 flex items-center justify-center z-50 p-4"
      >
        <div
          className="rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl"
          style={{
            background: `linear-gradient(135deg, ${colors.surface} 0%, ${colors.background} 100%)`,
            border: `1px solid ${colors.border}`,
          }}
        >
          <div
            className="relative px-6 py-5 border-b"
            style={{
              background: `linear-gradient(135deg, ${colors.primary}10 0%, ${colors.secondary}10 100%)`,
              borderColor: colors.divider,
            }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: colors.gradientPrimary }}
                >
                  <UserPlus size={20} className="text-white" />
                </div>
                <div>
                  <h3
                    className="text-xl font-bold"
                    style={{ color: colors.textPrimary }}
                  >
                    Invite Team Member
                  </h3>
                  <p
                    className="text-xs mt-0.5"
                    style={{ color: colors.textTertiary }}
                  >
                    Add new members to collaborate on your project
                  </p>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="p-2 rounded-xl transition-all duration-200 hover:scale-110"
                style={{ backgroundColor: `${colors.primary}10` }}
              >
                <X size={18} style={{ color: colors.textSecondary }} />
              </button>
            </div>
          </div>

          <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)] space-y-6">
            <div className="space-y-2">
              <label
                className="block text-xs font-semibold uppercase tracking-wider"
                style={{ color: colors.textTertiary }}
              >
                Invitation Method
              </label>
              <div
                className="flex gap-2 p-1 rounded-xl"
                style={{ backgroundColor: colors.highlight }}
              >
                <button
                  onClick={() => {
                    setInviteType("username");
                    setSelectedUser(null);
                    setSearchQuery("");
                    setSearchResults([]);
                  }}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                    inviteType === "username" ? "text-white shadow-lg" : ""
                  }`}
                  style={
                    inviteType === "username"
                      ? { background: colors.gradientPrimary }
                      : { color: colors.textSecondary }
                  }
                >
                  <User size={16} /> By Username
                </button>
                <button
                  onClick={() => {
                    setInviteType("email");
                    setSelectedUser(null);
                    setSearchQuery("");
                    setSearchResults([]);
                  }}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                    inviteType === "email" ? "text-white shadow-lg" : ""
                  }`}
                  style={
                    inviteType === "email"
                      ? { background: colors.gradientPrimary }
                      : { color: colors.textSecondary }
                  }
                >
                  <Mail size={16} /> By Email
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label
                className="block text-xs font-semibold uppercase tracking-wider items-center gap-2"
                style={{ color: colors.textTertiary }}
              >
                <Briefcase size={12} />
                Role from Charter <span className="text-red-500">*</span>
              </label>

              {isLoadingRoles ? (
                <div className="text-center py-8">
                  <div
                    className="inline-block animate-spin rounded-full h-8 w-8 border-2"
                    style={{
                      borderColor: `${colors.primary} transparent ${colors.primary} transparent`,
                    }}
                  />
                  <p
                    className="text-xs mt-3"
                    style={{ color: colors.textTertiary }}
                  >
                    Loading roles from charter...
                  </p>
                </div>
              ) : rolesError ? (
                <div
                  className="p-4 rounded-xl text-center"
                  style={{
                    backgroundColor: `${colors.danger}10`,
                    border: `1px solid ${colors.danger}30`,
                  }}
                >
                  <p className="text-sm" style={{ color: colors.danger }}>
                    {rolesError}
                  </p>
                  <p
                    className="text-xs mt-2"
                    style={{ color: colors.textTertiary }}
                  >
                    Please define roles in the project charter first.
                  </p>
                </div>
              ) : availableRoles.length === 0 ? (
                <div
                  className="p-4 rounded-xl text-center"
                  style={{
                    backgroundColor: `${colors.warning}10`,
                    border: `1px solid ${colors.warning}30`,
                  }}
                >
                  <p className="text-sm" style={{ color: colors.warning }}>
                    No roles defined in project charter
                  </p>
                  <p
                    className="text-xs mt-2"
                    style={{ color: colors.textTertiary }}
                  >
                    Please define roles in the charter before inviting members.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2">
                  {availableRoles.map((role) => (
                    <motion.button
                      key={role.value}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => setSelectedRole(role.value)}
                      className="p-3 rounded-xl text-left transition-all duration-200"
                      style={{
                        background:
                          selectedRole === role.value
                            ? `linear-gradient(135deg, ${colors.primary}20, ${colors.secondary}20)`
                            : colors.background,
                        border: `2px solid ${selectedRole === role.value ? colors.primary : colors.border}`,
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <p
                            className="text-sm font-semibold"
                            style={{ color: colors.textPrimary }}
                          >
                            {role.label}
                          </p>
                          {role.description && (
                            <p
                              className="text-xs mt-1"
                              style={{ color: colors.textTertiary }}
                            >
                              {role.description}
                            </p>
                          )}
                        </div>
                        {selectedRole === role.value && (
                          <div
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: colors.primary }}
                          />
                        )}
                      </div>
                    </motion.button>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label
                className="block text-xs font-semibold uppercase tracking-wider"
                style={{ color: colors.textTertiary }}
              >
                Category <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-1 gap-2">
                {categoryOptions.map((category) => (
                  <motion.button
                    key={category.value}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => setSelectedCategory(category.value)}
                    className="p-3 rounded-xl text-left transition-all duration-200"
                    style={{
                      background:
                        selectedCategory === category.value
                          ? `linear-gradient(135deg, ${category.color}20, ${category.color}10)`
                          : colors.background,
                      border: `2px solid ${selectedCategory === category.value ? category.color : colors.border}`,
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-lg"
                        style={{ backgroundColor: `${category.color}20` }}
                      >
                        {category.icon}
                      </div>
                      <div className="flex-1">
                        <p
                          className="text-sm font-medium"
                          style={{ color: colors.textPrimary }}
                        >
                          {category.label}
                        </p>
                        <p
                          className="text-xs mt-0.5"
                          style={{ color: colors.textTertiary }}
                        >
                          {category.description}
                        </p>
                      </div>
                      {selectedCategory === category.value && (
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: category.color }}
                        />
                      )}
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>

            {inviteType === "username" ? (
              !selectedUser ? (
                <div className="space-y-3">
                  <div className="relative">
                    <Search
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2"
                      style={{ color: colors.textTertiary }}
                    />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search by username..."
                      className="w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none transition-all duration-200 focus:ring-2"
                      style={{
                        backgroundColor: colors.background,
                        color: colors.textPrimary,
                        border: `1px solid ${colors.border}`,
                      }}
                      autoFocus
                    />
                  </div>
                  {isSearching && (
                    <div className="text-center py-8">
                      <div
                        className="inline-block animate-spin rounded-full h-8 w-8 border-2"
                        style={{
                          borderColor: `${colors.primary} transparent ${colors.primary} transparent`,
                        }}
                      />
                      <p
                        className="text-xs mt-3"
                        style={{ color: colors.textTertiary }}
                      >
                        Searching users...
                      </p>
                    </div>
                  )}
                  {searchError && !isSearching && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-center py-6"
                    >
                      <p className="text-sm" style={{ color: colors.danger }}>
                        {searchError}
                      </p>
                    </motion.div>
                  )}
                  {!isSearching && searchResults.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="space-y-2 max-h-64 overflow-y-auto"
                    >
                      <p
                        className="text-xs font-semibold px-1"
                        style={{ color: colors.textTertiary }}
                      >
                        {searchResults.length} user
                        {searchResults.length !== 1 ? "s" : ""} found
                      </p>
                      {searchResults.map((user, idx) => (
                        <motion.div
                          key={user.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className="flex items-center justify-between p-3 rounded-xl transition-all duration-200 hover:shadow-md"
                          style={{
                            backgroundColor: colors.background,
                            border: `1px solid ${colors.border}`,
                          }}
                        >
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <div
                              className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-medium shrink-0 shadow-sm"
                              style={{
                                backgroundColor: generateAvatarColor(
                                  user.fullName || user.username,
                                ),
                              }}
                            >
                              {getInitials(user.fullName || user.username)}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p
                                className="text-sm font-semibold truncate"
                                style={{ color: colors.textPrimary }}
                              >
                                {user.fullName || user.username}
                              </p>
                              <p
                                className="text-xs truncate mt-0.5"
                                style={{ color: colors.textTertiary }}
                              >
                                @{user.username}
                              </p>
                            </div>
                          </div>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleSelectUser(user)}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200"
                            style={{
                              background: colors.gradientPrimary,
                              color: "white",
                            }}
                          >
                            Select
                          </motion.button>
                        </motion.div>
                      ))}
                    </motion.div>
                  )}
                </div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-4 rounded-xl"
                  style={{
                    background: `linear-gradient(135deg, ${colors.primary}10, ${colors.secondary}10)`,
                    border: `1px solid ${colors.border}`,
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-14 h-14 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-md"
                      style={{
                        backgroundColor: generateAvatarColor(
                          selectedUser?.fullName ||
                            selectedUser?.username ||
                            "",
                        ),
                      }}
                    >
                      {getInitials(
                        selectedUser?.fullName || selectedUser?.username || "",
                      )}
                    </div>
                    <div className="flex-1">
                      <p
                        className="font-semibold text-base"
                        style={{ color: colors.textPrimary }}
                      >
                        {selectedUser?.fullName || selectedUser?.username}
                      </p>
                      <p
                        className="text-xs mt-0.5"
                        style={{ color: colors.textTertiary }}
                      >
                        @{selectedUser?.username}
                      </p>
                      <p
                        className="text-xs mt-1"
                        style={{ color: colors.textSecondary }}
                      >
                        {selectedUser?.email}
                      </p>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setSelectedUser(null)}
                      className="p-2 rounded-lg"
                      style={{ backgroundColor: `${colors.danger}20` }}
                    >
                      <X size={14} style={{ color: colors.danger }} />
                    </motion.button>
                  </div>
                </motion.div>
              )
            ) : (
              <div className="space-y-2">
                <label
                  className="block text-xs font-semibold uppercase tracking-wider"
                  style={{ color: colors.textTertiary }}
                >
                  Email Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => {
                    setEmailInput(e.target.value);
                    setEmailError(null);
                  }}
                  placeholder="colleague@company.com"
                  className={`w-full px-4 py-3 rounded-xl text-sm outline-none transition-all duration-200 focus:ring-2 ${emailError ? "border-red-500" : ""}`}
                  style={{
                    backgroundColor: colors.background,
                    color: colors.textPrimary,
                    border: `1px solid ${emailError ? colors.danger : colors.border}`,
                  }}
                  disabled={inviteSending}
                />
                {emailError && (
                  <motion.p
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-xs"
                    style={{ color: colors.danger }}
                  >
                    {emailError}
                  </motion.p>
                )}
              </div>
            )}

            <div className="space-y-2">
              <label
                className="block text-xs font-semibold uppercase tracking-wider"
                style={{ color: colors.textTertiary }}
              >
                Personal Message
              </label>
              <textarea
                value={inviteMessage}
                onChange={(e) => setInviteMessage(e.target.value)}
                placeholder="Add a warm welcome message..."
                rows={3}
                className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all duration-200 focus:ring-2 resize-none"
                style={{
                  backgroundColor: colors.background,
                  color: colors.textPrimary,
                  border: `1px solid ${colors.border}`,
                }}
                disabled={inviteSending}
              />
            </div>

            <div className="flex gap-3 pt-4">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleClose}
                disabled={inviteSending}
                className="flex-1 px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-200"
                style={{
                  backgroundColor: colors.highlight,
                  color: colors.textSecondary,
                  border: `1px solid ${colors.border}`,
                  opacity: inviteSending ? 0.5 : 1,
                }}
              >
                Cancel
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSendInvite}
                disabled={
                  inviteSending ||
                  (inviteType === "username" && !selectedUser) ||
                  !selectedRole ||
                  availableRoles.length === 0
                }
                className="flex-1 px-6 py-3 rounded-xl text-sm font-semibold text-white transition-all duration-200 flex items-center justify-center gap-2 shadow-lg"
                style={{
                  background: colors.gradientPrimary,
                  opacity:
                    inviteSending ||
                    (inviteType === "username" && !selectedUser) ||
                    !selectedRole ||
                    availableRoles.length === 0
                      ? 0.5
                      : 1,
                }}
              >
                {inviteSending ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send size={16} />
                    Send Invitation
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
