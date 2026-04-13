// @/pages/ProjectLeader/Dashboard/TeamTab/joinRequestModal.tsx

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
  onAccept: (id: string, role: string, category: string) => Promise<void>;
  onReject: (id: string) => Promise<void>;
  isResponding: boolean;
}

const roleOptions = [
  { value: "FRONTEND_DEV", label: "Frontend Developer", icon: "💻" },
  { value: "BACKEND_DEV", label: "Backend Developer", icon: "⚙️" },
  { value: "FULLSTACK_DEV", label: "Fullstack Developer", icon: "🔄" },
  { value: "UX_DESIGNER", label: "UX Designer", icon: "🎨" },
  { value: "QA_ENGINEER", label: "QA Engineer", icon: "🔍" },
  { value: "DEVOPS_ENGINEER", label: "DevOps Engineer", icon: "🚀" },
  { value: "AI_ENGINEER", label: "AI Engineer", icon: "🤖" },
  { value: "SENIOR_DEV", label: "Senior Developer", icon: "👨‍💻" },
  { value: "PRODUCT_MANAGER", label: "Product Manager", icon: "📋" },
  { value: "TEAM_LEAD", label: "Team Lead", icon: "👥" },
  { value: "TEAM_MEMBER", label: "Team Member", icon: "🤝" },
];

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
    value: "MENTOR",
    label: "Mentor",
    icon: "🎓",
    description: "Guides and mentors",
    color: "#10b981",
  },
  {
    value: "ADVISOR",
    label: "Advisor",
    icon: "💡",
    description: "Strategic advisors",
    color: "#f59e0b",
  },
  {
    value: "STAKEHOLDER",
    label: "Stakeholder",
    icon: "🤝",
    description: "External stakeholders",
    color: "#06b6d4",
  },
  {
    value: "CONTRACTOR",
    label: "Contractor",
    icon: "📝",
    description: "Contract-based members",
    color: "#ef4444",
  },
];

export const JoinRequestModal: React.FC<JoinRequestModalProps> = ({
  request,
  onClose,
  onAccept,
  onReject,
  isResponding,
}) => {
  const [selectedRole, setSelectedRole] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [showAssignment, setShowAssignment] = useState(false);

  const handleAcceptClick = () => {
    setShowAssignment(true);
  };

  const handleConfirmAccept = () => {
    if (selectedRole && selectedCategory) {
      onAccept(request.id, selectedRole, selectedCategory);
    }
  };

  const handleBack = () => {
    setShowAssignment(false);
    setSelectedRole("");
    setSelectedCategory("");
  };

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
                    : "Assign Role & Category"}
                </h3>
                <p
                  className="text-sm mt-1"
                  style={{ color: colors.textTertiary }}
                >
                  {!showAssignment
                    ? "Review applicant profile"
                    : "Select role and category for this member"}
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

                <div className="space-y-2">
                  <label
                    className="block text-xs font-semibold uppercase tracking-wider"
                    style={{ color: colors.textTertiary }}
                  >
                    Select Role <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto">
                    {roleOptions.map((role) => (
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

                <div className="space-y-2">
                  <label
                    className="block text-xs font-semibold uppercase tracking-wider"
                    style={{ color: colors.textTertiary }}
                  >
                    Select Category <span className="text-red-500">*</span>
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
                              ? `linear-gradient(135deg, ${category.color}20 0%, ${category.color}10 100%)`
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
                    disabled={
                      !selectedRole || !selectedCategory || isResponding
                    }
                    className="flex-1 px-4 py-3 rounded-xl text-sm font-medium text-white transition-all flex items-center justify-center gap-2 shadow-lg"
                    style={{
                      background: colors.gradientPrimary,
                      opacity:
                        !selectedRole || !selectedCategory || isResponding
                          ? 0.5
                          : 1,
                      cursor:
                        !selectedRole || !selectedCategory || isResponding
                          ? "not-allowed"
                          : "pointer",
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
