import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import {
  X,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Github,
  Linkedin,
  Globe,
  ChevronRight,
  UserPlus,
  Users,
  GraduationCap,
  Check,
  Send,
} from "lucide-react";
import { JoinRequest } from "@/pages/ProjectLeader/Dashboard/TeamTab/tsFiles/types";
import { getInitials } from "@/pages/ProjectLeader/Dashboard/TeamTab/tsFiles/utils";
import { getprojectroles } from "@/services/pis.service";

// #993300 based color theme
const modalColors = {
  primary: "#993300",
  primaryLight: "#CC4400",
  primaryDark: "#662200",
  primaryBg: "rgba(153, 51, 0, 0.1)",
  secondary: "#6366F1",
  success: "#10B981",
  warning: "#F59E0B",
  danger: "#EF4444",
  info: "#3B82F6",

  textPrimary: "#111827",
  textSecondary: "#4B5563",
  textTertiary: "#6B7280",

  background: "#F9FAFB",
  surface: "#FFFFFF",
  border: "#E5E7EB",
  divider: "#F3F4F6",
  highlight: "rgba(243, 244, 246, 0.8)",

  gradientPrimary: "linear-gradient(135deg, #993300, #CC4400)",
  gradientSecondary: "linear-gradient(135deg, #CC4400, #E55A1A)",
};

interface JoinRequestModalProps {
  request: JoinRequest;
  onClose: () => void;
  onAccept: (id: string, role: string) => Promise<void>;
  onReject: (id: string) => Promise<void>;
  isResponding: boolean;
  projectId: string; // Add projectId prop to fetch roles for this project
}

// Mentor roles (these are fixed mentor types, not from charter)
const mentorRoles = [
  { value: "Industry Mentor", label: "Industry Mentor", icon: "🎓", description: "Domain expertise guidance" },
  { value: "Functional Mentor", label: "Functional Mentor", icon: "🧠", description: "Technical functional guidance" },
];

interface RoleOption {
  value: string;
  label: string;
  description: string;
}

export const JoinRequestModal: React.FC<JoinRequestModalProps> = ({
  request,
  onClose,
  onAccept,
  onReject,
  isResponding,
  projectId, // Add projectId prop
}) => {
  const [selectedRole, setSelectedRole] = useState("");
  const [roleType, setRoleType] = useState<"TEAM" | "MENTOR">("TEAM");
  const [showAssignment, setShowAssignment] = useState(false);
  
  // State for charter roles
  const [availableRoles, setAvailableRoles] = useState<RoleOption[]>([]);
  const [isLoadingRoles, setIsLoadingRoles] = useState(false);
  const [rolesError, setRolesError] = useState<string | null>(null);

  // Fetch roles from project charter when modal opens
  useEffect(() => {
    const fetchProjectRoles = async () => {
      if (!projectId || !showAssignment) return;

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
            "No roles defined in project charter. Please define roles first."
          );
          setAvailableRoles([]);
        } else {
          const roleOptions = rolesData.map((role: any) => ({
            value: role.role,
            label: role.role,
            description: `${role.responsibilities?.length || 0} responsibilities • ${role.expectations?.length || 0} expectations`,
          }));
          setAvailableRoles(roleOptions);
          // Auto-select first role if none selected
          if (roleOptions.length > 0 && !selectedRole && roleType === "TEAM") {
            setSelectedRole(roleOptions[0].value);
          }
        }
      } catch (error) {
        console.error("Failed to fetch project roles:", error);
        setRolesError("Failed to load roles from charter. Please check project settings.");
        setAvailableRoles([]);
      } finally {
        setIsLoadingRoles(false);
      }
    };

    fetchProjectRoles();
  }, [projectId, showAssignment, roleType]);

  const handleAcceptClick = () => {
    setShowAssignment(true);
  };

  const handleConfirmAccept = () => {
    if (selectedRole) {
      onAccept(request.id, selectedRole);
    }
  };

  const handleBack = () => {
    setShowAssignment(false);
    setSelectedRole("");
    setRoleType("TEAM");
  };

  // Get current role options based on selected type
  const currentRoleOptions = roleType === "TEAM" ? availableRoles : mentorRoles;

  return createPortal(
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
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="fixed inset-0 flex items-center justify-center z-[9999] p-4 pointer-events-none"
      >
        <div
          className="rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col pointer-events-auto shadow-2xl overflow-hidden"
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
                    {!showAssignment ? "Join Request" : "Assign Role"}
                  </h3>
                  <p className="text-white/80 text-sm mt-1">
                    {!showAssignment
                      ? "Review applicant profile and assign role"
                      : "Select the role for this member"}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-all duration-200"
                disabled={isResponding}
              >
                <X size={20} className="text-white" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {!showAssignment ? (
              // Step 1: Review Request Details
              <div className="p-8 space-y-6">
                {/* Applicant Profile Card */}
                <div
                  className="p-6 rounded-xl"
                  style={{ backgroundColor: modalColors.background }}
                >
                  <div className="flex items-center gap-4 mb-6">
                    <div
                      className="w-16 h-16 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-md"
                      style={{ backgroundColor: request.avatarColor }}
                    >
                      {getInitials(request.name)}
                    </div>
                    <div>
                      <h4
                        className="text-lg font-bold"
                        style={{ color: modalColors.textPrimary }}
                      >
                        {request.name}
                      </h4>
                      <p
                        className="text-sm"
                        style={{ color: modalColors.textSecondary }}
                      >
                        {request.role}
                      </p>
                      <p
                        className="text-xs mt-1"
                        style={{ color: modalColors.textTertiary }}
                      >
                        Requested:{" "}
                        {new Date(request.requestedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-2">
                      <Mail size={14} style={{ color: modalColors.textTertiary }} />
                      <span
                        className="text-sm"
                        style={{ color: modalColors.textSecondary }}
                      >
                        {request.email}
                      </span>
                    </div>
                    {request.phone && (
                      <div className="flex items-center gap-2">
                        <Phone
                          size={14}
                          style={{ color: modalColors.textTertiary }}
                        />
                        <span
                          className="text-sm"
                          style={{ color: modalColors.textSecondary }}
                        >
                          {request.phone}
                        </span>
                      </div>
                    )}
                    {request.location && (
                      <div className="flex items-center gap-2">
                        <MapPin
                          size={14}
                          style={{ color: modalColors.textTertiary }}
                        />
                        <span
                          className="text-sm"
                          style={{ color: modalColors.textSecondary }}
                        >
                          {request.location}
                        </span>
                      </div>
                    )}
                    {request.experience && (
                      <div className="flex items-center gap-2">
                        <Briefcase
                          size={14}
                          style={{ color: modalColors.textTertiary }}
                        />
                        <span
                          className="text-sm"
                          style={{ color: modalColors.textSecondary }}
                        >
                          {request.experience}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Bio Section */}
                {request.bio && (
                  <div>
                    <label
                      className="block text-xs font-semibold uppercase tracking-wider mb-2"
                      style={{ color: modalColors.textTertiary }}
                    >
                      About
                    </label>
                    <p
                      className="text-sm p-4 rounded-xl"
                      style={{
                        backgroundColor: modalColors.background,
                        color: modalColors.textSecondary,
                      }}
                    >
                      {request.bio}
                    </p>
                  </div>
                )}

                {/* Skills Section */}
                <div>
                  <label
                    className="block text-xs font-semibold uppercase tracking-wider mb-2"
                    style={{ color: modalColors.textTertiary }}
                  >
                    Skills
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {request.skills.map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1.5 text-xs rounded-lg"
                        style={{
                          backgroundColor: modalColors.highlight,
                          color: modalColors.textSecondary,
                        }}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Education & Links Section */}
                {(request.education ||
                  request.portfolio ||
                  request.github ||
                  request.linkedin) && (
                  <div className="grid grid-cols-2 gap-4">
                    {request.education && (
                      <div>
                        <label
                          className="block text-xs font-semibold uppercase tracking-wider mb-2"
                          style={{ color: modalColors.textTertiary }}
                        >
                          Education
                        </label>
                        <p
                          className="text-xs p-3 rounded-lg"
                          style={{
                            backgroundColor: modalColors.background,
                            color: modalColors.textSecondary,
                          }}
                        >
                          {request.education}
                        </p>
                      </div>
                    )}

                    {(request.portfolio ||
                      request.github ||
                      request.linkedin) && (
                      <div>
                        <label
                          className="block text-xs font-semibold uppercase tracking-wider mb-2"
                          style={{ color: modalColors.textTertiary }}
                        >
                          Links
                        </label>
                        <div className="space-y-2">
                          {request.portfolio && (
                            <div className="text-xs flex items-center gap-2">
                              <Globe
                                size={12}
                                style={{ color: modalColors.textTertiary }}
                              />
                              <span style={{ color: modalColors.textSecondary }}>
                                {request.portfolio}
                              </span>
                            </div>
                          )}
                          {request.github && (
                            <div className="text-xs flex items-center gap-2">
                              <Github
                                size={12}
                                style={{ color: modalColors.textTertiary }}
                              />
                              <span style={{ color: modalColors.textSecondary }}>
                                {request.github}
                              </span>
                            </div>
                          )}
                          {request.linkedin && (
                            <div className="text-xs flex items-center gap-2">
                              <Linkedin
                                size={12}
                                style={{ color: modalColors.textTertiary }}
                              />
                              <span style={{ color: modalColors.textSecondary }}>
                                {request.linkedin}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => onReject(request.id)}
                    disabled={isResponding}
                    className="flex-1 px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-200 hover:bg-gray-100"
                    style={{ color: modalColors.textSecondary }}
                  >
                    {isResponding ? "Processing..." : "Reject Request"}
                  </button>
                  <button
                    onClick={handleAcceptClick}
                    disabled={isResponding}
                    className="flex-1 px-6 py-3 rounded-xl text-sm font-semibold text-white transition-all duration-200 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
                    style={{ background: modalColors.gradientPrimary }}
                  >
                    <ChevronRight size={16} />
                    Continue to Assign Role
                  </button>
                </div>
              </div>
            ) : (
              // Step 2: Assign Role
              <div className="p-8 space-y-6">
                {/* Selected User Summary */}
                <div
                  className="p-4 rounded-xl flex items-center gap-3"
                  style={{ backgroundColor: modalColors.background }}
                >
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-medium"
                    style={{ backgroundColor: request.avatarColor }}
                  >
                    {getInitials(request.name)}
                  </div>
                  <div>
                    <p
                      className="font-medium"
                      style={{ color: modalColors.textPrimary }}
                    >
                      {request.name}
                    </p>
                    <p
                      className="text-xs"
                      style={{ color: modalColors.textTertiary }}
                    >
                      {request.email}
                    </p>
                  </div>
                </div>

                {/* Member Type Selection */}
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
                        setSelectedRole(availableRoles[0]?.value || "");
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
                        Project team member from charter
                      </p>
                    </button>
                    <button
                      onClick={() => {
                        setRoleType("MENTOR");
                        setSelectedRole("");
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

                {/* Role Selection - Shows charter roles when "Core Team" is selected */}
                <div>
                  <label
                    className="block text-xs font-semibold uppercase tracking-wider mb-3"
                    style={{ color: modalColors.textTertiary }}
                  >
                    {roleType === "TEAM" ? "Select Role from Charter" : "Select Mentor Type"}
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
                  ) : currentRoleOptions.length === 0 ? (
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
                          ? "Please define roles in the charter before adding team members."
                          : "Please select a mentor role to continue."}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                      {currentRoleOptions.map((role) => (
                        <button
                          key={role.value}
                          onClick={() => setSelectedRole(role.value)}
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
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={handleBack}
                    disabled={isResponding}
                    className="flex-1 px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-200 hover:bg-gray-100"
                    style={{ color: modalColors.textSecondary }}
                  >
                    Back
                  </button>
                  <button
                    onClick={handleConfirmAccept}
                    disabled={!selectedRole || isResponding || (roleType === "TEAM" && availableRoles.length === 0)}
                    className="flex-1 px-6 py-3 rounded-xl text-sm font-semibold text-white transition-all duration-200 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl disabled:opacity-50"
                    style={{ background: modalColors.gradientPrimary }}
                  >
                    {isResponding ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                        Accepting...
                      </>
                    ) : (
                      <>
                        <Send size={16} />
                        Confirm & Accept
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </>,
    document.body
  );
};