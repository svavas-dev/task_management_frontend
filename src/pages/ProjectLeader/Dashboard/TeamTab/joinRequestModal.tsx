import React, { useState } from "react";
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
} from "lucide-react";
import { colors } from "@/pages/ProjectLeader/Dashboard/TeamTab/tsFiles/constants";
import { JoinRequest } from "@/pages/ProjectLeader/Dashboard/TeamTab/tsFiles/types";
import { getInitials } from "@/pages/ProjectLeader/Dashboard/TeamTab/tsFiles/utils";

interface JoinRequestModalProps {
  request: JoinRequest;
  onClose: () => void;
  onAccept: (id: string, role: string) => Promise<void>;
  onReject: (id: string) => Promise<void>;
  isResponding: boolean;
}

// Team role options - use actual role names as backend expects
const roleOptions = [
  { value: "Frontend Developer", label: "Frontend Developer", icon: "💻" },
  { value: "Backend Developer", label: "Backend Developer", icon: "⚙️" },
  { value: "Fullstack Developer", label: "Fullstack Developer", icon: "🔄" },
  { value: "UX Designer", label: "UX Designer", icon: "🎨" },
  { value: "QA Engineer", label: "QA Engineer", icon: "🔍" },
  { value: "DevOps Engineer", label: "DevOps Engineer", icon: "🚀" },
  { value: "AI Engineer", label: "AI Engineer", icon: "🤖" },
  { value: "Senior Developer", label: "Senior Developer", icon: "👨‍💻" },
  { value: "Product Manager", label: "Product Manager", icon: "📋" },
  { value: "Team Lead", label: "Team Lead", icon: "👥" },
  { value: "Member", label: "Team Member", icon: "🤝" },
];

// Mentor roles
const mentorRoles = [
  { value: "Industry Mentor", label: "Industry Mentor", icon: "🎓" },
  { value: "Functional Mentor", label: "Functional Mentor", icon: "🧠" },
];

export const JoinRequestModal: React.FC<JoinRequestModalProps> = ({
  request,
  onClose,
  onAccept,
  onReject,
  isResponding,
}) => {
  const [selectedRole, setSelectedRole] = useState("");
  const [roleType, setRoleType] = useState<"TEAM" | "MENTOR">("TEAM");
  const [showAssignment, setShowAssignment] = useState(false);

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
  const currentRoleOptions = roleType === "TEAM" ? roleOptions : mentorRoles;

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-md z-50"
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="fixed inset-0 flex items-center justify-center z-50 p-4"
      >
        <div
          className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          style={{ border: `1px solid ${colors.border}` }}
        >
          <div
            className="sticky top-0 bg-white border-b px-6 py-4"
            style={{
              background: `linear-gradient(135deg, ${colors.primary}10 0%, ${colors.secondary}10 100%)`,
              borderColor: colors.divider,
            }}
          >
            <div className="flex justify-between items-center">
              <div>
                <h3
                  className="text-xl font-bold"
                  style={{ color: colors.textPrimary }}
                >
                  {!showAssignment
                    ? "Join Request Details"
                    : "Assign Role"}
                </h3>
                <p
                  className="text-sm mt-1"
                  style={{ color: colors.textTertiary }}
                >
                  {!showAssignment
                    ? "Review applicant profile"
                    : "Select role for this member"}
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-xl transition-all duration-200 hover:scale-110"
                style={{ backgroundColor: `${colors.primary}10` }}
                disabled={isResponding}
              >
                <X
                  className="w-5 h-5"
                  style={{ color: colors.textSecondary }}
                />
              </button>
            </div>
          </div>

          <div className="p-6">
            {!showAssignment ? (
              <div className="space-y-6">
                <div
                  className="p-4 rounded-xl"
                  style={{ backgroundColor: colors.background }}
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div
                      className="w-16 h-16 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-md"
                      style={{ backgroundColor: request.avatarColor }}
                    >
                      {getInitials(request.name)}
                    </div>
                    <div>
                      <h4
                        className="text-lg font-bold"
                        style={{ color: colors.textPrimary }}
                      >
                        {request.name}
                      </h4>
                      <p
                        className="text-sm"
                        style={{ color: colors.textSecondary }}
                      >
                        {request.role}
                      </p>
                      <p
                        className="text-xs mt-1"
                        style={{ color: colors.textTertiary }}
                      >
                        Requested:{" "}
                        {new Date(request.requestedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-2">
                      <Mail size={14} style={{ color: colors.textTertiary }} />
                      <span
                        className="text-sm"
                        style={{ color: colors.textSecondary }}
                      >
                        {request.email}
                      </span>
                    </div>
                    {request.phone && (
                      <div className="flex items-center gap-2">
                        <Phone
                          size={14}
                          style={{ color: colors.textTertiary }}
                        />
                        <span
                          className="text-sm"
                          style={{ color: colors.textSecondary }}
                        >
                          {request.phone}
                        </span>
                      </div>
                    )}
                    {request.location && (
                      <div className="flex items-center gap-2">
                        <MapPin
                          size={14}
                          style={{ color: colors.textTertiary }}
                        />
                        <span
                          className="text-sm"
                          style={{ color: colors.textSecondary }}
                        >
                          {request.location}
                        </span>
                      </div>
                    )}
                    {request.experience && (
                      <div className="flex items-center gap-2">
                        <Briefcase
                          size={14}
                          style={{ color: colors.textTertiary }}
                        />
                        <span
                          className="text-sm"
                          style={{ color: colors.textSecondary }}
                        >
                          {request.experience}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {request.bio && (
                  <div>
                    <h5
                      className="text-sm font-medium mb-2"
                      style={{ color: colors.textTertiary }}
                    >
                      About
                    </h5>
                    <p
                      className="text-sm p-4 rounded-xl"
                      style={{
                        backgroundColor: colors.background,
                        color: colors.textSecondary,
                      }}
                    >
                      {request.bio}
                    </p>
                  </div>
                )}

                <div>
                  <h5
                    className="text-sm font-medium mb-2"
                    style={{ color: colors.textTertiary }}
                  >
                    Skills
                  </h5>
                  <div className="flex flex-wrap gap-2">
                    {request.skills.map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1.5 text-xs rounded-lg"
                        style={{
                          backgroundColor: colors.highlight,
                          color: colors.textSecondary,
                        }}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {(request.education ||
                  request.portfolio ||
                  request.github ||
                  request.linkedin) && (
                  <div className="grid grid-cols-2 gap-4">
                    {request.education && (
                      <div>
                        <h5
                          className="text-sm font-medium mb-2"
                          style={{ color: colors.textTertiary }}
                        >
                          Education
                        </h5>
                        <p
                          className="text-xs p-3 rounded-lg"
                          style={{
                            backgroundColor: colors.background,
                            color: colors.textSecondary,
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
                        <h5
                          className="text-sm font-medium mb-2"
                          style={{ color: colors.textTertiary }}
                        >
                          Links
                        </h5>
                        <div className="space-y-2">
                          {request.portfolio && (
                            <div className="text-xs flex items-center gap-2">
                              <Globe
                                size={12}
                                style={{ color: colors.textTertiary }}
                              />
                              <span style={{ color: colors.textSecondary }}>
                                {request.portfolio}
                              </span>
                            </div>
                          )}
                          {request.github && (
                            <div className="text-xs flex items-center gap-2">
                              <Github
                                size={12}
                                style={{ color: colors.textTertiary }}
                              />
                              <span style={{ color: colors.textSecondary }}>
                                {request.github}
                              </span>
                            </div>
                          )}
                          {request.linkedin && (
                            <div className="text-xs flex items-center gap-2">
                              <Linkedin
                                size={12}
                                style={{ color: colors.textTertiary }}
                              />
                              <span style={{ color: colors.textSecondary }}>
                                {request.linkedin}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex gap-4 pt-4">
                  <button
                    onClick={() => onReject(request.id)}
                    disabled={isResponding}
                    className="flex-1 px-4 py-3 rounded-xl text-sm font-medium transition-all"
                    style={{
                      backgroundColor: colors.highlight,
                      color: colors.textSecondary,
                      border: `1px solid ${colors.border}`,
                      opacity: isResponding ? 0.5 : 1,
                      cursor: isResponding ? "not-allowed" : "pointer",
                    }}
                  >
                    {isResponding ? "Processing..." : "Reject"}
                  </button>
                  <button
                    onClick={handleAcceptClick}
                    disabled={isResponding}
                    className="flex-1 px-4 py-3 rounded-xl text-sm font-medium text-white transition-all flex items-center justify-center gap-2"
                    style={{
                      background: colors.gradientPrimary,
                      opacity: isResponding ? 0.5 : 1,
                      cursor: isResponding ? "not-allowed" : "pointer",
                    }}
                  >
                    <ChevronRight size={16} />
                    Continue to Assign
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div
                  className="p-4 rounded-xl flex items-center gap-3"
                  style={{ backgroundColor: colors.background }}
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
                      style={{ color: colors.textPrimary }}
                    >
                      {request.name}
                    </p>
                    <p
                      className="text-xs"
                      style={{ color: colors.textTertiary }}
                    >
                      {request.email}
                    </p>
                  </div>
                </div>

                {/* Role Type Selector */}
                <div className="space-y-2">
                  <label
                    className="block text-xs font-semibold uppercase tracking-wider"
                    style={{ color: colors.textTertiary }}
                  >
                    Member Type
                  </label>

                  <div
                    className="flex gap-2 p-1 rounded-xl"
                    style={{ backgroundColor: colors.highlight }}
                  >
                    <button
                      onClick={() => {
                        setRoleType("TEAM");
                        setSelectedRole("");
                      }}
                      className="flex-1 px-4 py-2 rounded-lg text-sm font-medium"
                      style={{
                        background:
                          roleType === "TEAM"
                            ? colors.gradientPrimary
                            : "transparent",
                        color:
                          roleType === "TEAM"
                            ? "white"
                            : colors.textSecondary,
                      }}
                    >
                      Core Team
                    </button>

                    <button
                      onClick={() => {
                        setRoleType("MENTOR");
                        setSelectedRole("");
                      }}
                      className="flex-1 px-4 py-2 rounded-lg text-sm font-medium"
                      style={{
                        background:
                          roleType === "MENTOR"
                            ? colors.gradientPrimary
                            : "transparent",
                        color:
                          roleType === "MENTOR"
                            ? "white"
                            : colors.textSecondary,
                      }}
                    >
                      Mentor
                    </button>
                  </div>
                </div>

                {/* Role Selection */}
                <div className="space-y-2">
                  <label
                    className="block text-xs font-semibold uppercase tracking-wider"
                    style={{ color: colors.textTertiary }}
                  >
                    Select Role <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto">
                    {currentRoleOptions.map((role) => (
                      <motion.button
                        key={role.value}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setSelectedRole(role.value)}
                        className="relative p-3 rounded-xl text-left transition-all duration-200"
                        style={{
                          background:
                            selectedRole === role.value
                              ? `linear-gradient(135deg, ${colors.primary}20 0%, ${colors.secondary}20 100%)`
                              : colors.background,
                          border: `2px solid ${selectedRole === role.value ? colors.primary : colors.border}`,
                        }}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{role.icon}</span>
                          <span
                            className="text-sm font-medium"
                            style={{ color: colors.textPrimary }}
                          >
                            {role.label}
                          </span>
                        </div>
                        {selectedRole === role.value && (
                          <div
                            className="absolute top-2 right-2 w-2 h-2 rounded-full"
                            style={{ backgroundColor: colors.primary }}
                          />
                        )}
                      </motion.button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={handleBack}
                    disabled={isResponding}
                    className="flex-1 px-4 py-3 rounded-xl text-sm font-medium transition-all"
                    style={{
                      backgroundColor: colors.highlight,
                      color: colors.textSecondary,
                      border: `1px solid ${colors.border}`,
                      opacity: isResponding ? 0.5 : 1,
                    }}
                  >
                    Back
                  </button>
                  <button
                    onClick={handleConfirmAccept}
                    disabled={!selectedRole || isResponding}
                    className="flex-1 px-4 py-3 rounded-xl text-sm font-medium text-white transition-all flex items-center justify-center gap-2 shadow-lg"
                    style={{
                      background: colors.gradientPrimary,
                      opacity: !selectedRole || isResponding ? 0.5 : 1,
                      cursor: !selectedRole || isResponding ? "not-allowed" : "pointer",
                    }}
                  >
                    {isResponding ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                        Accepting...
                      </>
                    ) : (
                      <>
                        <ChevronRight size={16} />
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
    </>
  );
};