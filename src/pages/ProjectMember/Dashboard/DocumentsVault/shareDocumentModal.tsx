// @/pages/ProjectMember/Dashboard/DocumentsTab/shareDocumentModal.tsx
import React, { useState, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  UserCheck,
  Share2,
  X,
  Loader2,
  Search,
  Mail,
  User,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { ShareDocumentModalProps } from "@/pages/ProjectMember/Dashboard/DocumentsVault/types";

// Elegant brown color palette
const colors = {
  primary: "rgb(139, 105, 73)",
  primaryLight: "rgb(168, 135, 105)",
  primaryDark: "rgb(109, 84, 60)",
  secondary: "rgb(181, 153, 127)",
  tertiary: "rgb(198, 175, 154)",
  background: "rgb(245, 240, 233)",
  surface: "rgb(255, 253, 250)",
  cardBg: "rgb(251, 247, 242)",
  textPrimary: "rgb(79, 60, 42)",
  textSecondary: "rgb(124, 94, 66)",
  textTertiary: "rgb(156, 133, 109)",
  textLight: "rgb(198, 175, 154)",
  accentWarm: "rgb(206, 158, 106)",
  accentCool: "rgb(156, 141, 124)",
  success: "rgb(135, 157, 115)",
  warning: "rgb(204, 160, 85)",
  danger: "rgb(200, 130, 120)",
  info: "rgb(138, 158, 188)",
  border: "rgba(139, 105, 73, 0.15)",
  divider: "rgba(139, 105, 73, 0.08)",
  shadow: "rgba(0, 0, 0, 0.04)",
  shadowStrong: "rgba(0, 0, 0, 0.08)",
  gradientPrimary:
    "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
  gradientSecondary:
    "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
  gradientSubtle:
    "linear-gradient(135deg, rgba(139, 105, 73, 0.05), rgba(181, 153, 127, 0.05))",
};

const ShareDocumentModal: React.FC<ShareDocumentModalProps> = ({
  document,
  teamMembers,
  onClose,
  onShareUpdate,
}) => {
  const [selectedMembers, setSelectedMembers] = useState<string[]>(
    document.sharedWith || [],
  );
  const [isSaving, setIsSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Filter members based on search query - declare this BEFORE it's used
  const filteredMembers = useMemo(() => {
    return teamMembers.filter(
      (member) =>
        member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.role.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }, [teamMembers, searchQuery]);

  const handleToggleMember = useCallback((memberId: string) => {
    setSelectedMembers((prev) => {
      if (prev.includes(memberId)) {
        return prev.filter((id) => id !== memberId);
      } else {
        return [...prev, memberId];
      }
    });
  }, []);

  const handleSelectAll = useCallback(() => {
    if (selectedMembers.length === filteredMembers.length) {
      setSelectedMembers([]);
    } else {
      setSelectedMembers(filteredMembers.map((member) => member.id));
    }
  }, [selectedMembers.length, filteredMembers]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      onShareUpdate(document.id, selectedMembers);
      toast.success("Document sharing updated successfully!");
      onClose();
    } catch (error) {
      console.error("Failed to update sharing:", error);
      toast.error("Failed to update sharing");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 flex items-center justify-center z-50 p-4"
        style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
          className="rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden"
          style={{
            backgroundColor: colors.surface,
            border: `1px solid ${colors.border}`,
            boxShadow: `0 25px 60px ${colors.shadowStrong}`,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div
            className="flex justify-between items-center p-6 border-b"
            style={{ borderColor: colors.divider }}
          >
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{
                  background: colors.gradientSubtle,
                  border: `1px solid ${colors.border}`,
                }}
              >
                <Share2 size={20} color={colors.primary} />
              </div>
              <div>
                <h3
                  className="text-lg font-semibold tracking-tight"
                  style={{ color: colors.textPrimary }}
                >
                  Share Document
                </h3>
                <p
                  className="text-xs mt-1 max-w-md truncate"
                  style={{ color: colors.textSecondary }}
                >
                  {document.name}
                </p>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.05, backgroundColor: colors.background }}
              whileTap={{ scale: 0.95 }}
              onClick={onClose}
              className="p-2 rounded-lg transition-all"
              style={{
                border: `1px solid ${colors.border}`,
                color: colors.textSecondary,
              }}
            >
              <X size={18} color={colors.textSecondary} />
            </motion.button>
          </div>

          {/* Content */}
          <div className="p-6">
            {/* Search and Select All */}
            <div className="mb-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="relative flex-1">
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 transform -translate-y-1/2"
                    color={colors.textTertiary}
                  />
                  <input
                    type="text"
                    placeholder="Search team members..."
                    className="w-full pl-9 pr-4 py-2.5 text-sm rounded-lg outline-none transition-all"
                    style={{
                      backgroundColor: colors.background,
                      border: `1px solid ${colors.border}`,
                      color: colors.textPrimary,
                    }}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSelectAll}
                  className="px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap"
                  style={{
                    backgroundColor:
                      selectedMembers.length === filteredMembers.length &&
                      filteredMembers.length > 0
                        ? colors.background
                        : colors.primary,
                    border: `1px solid ${colors.border}`,
                    color:
                      selectedMembers.length === filteredMembers.length &&
                      filteredMembers.length > 0
                        ? colors.textSecondary
                        : "white",
                  }}
                >
                  {selectedMembers.length === filteredMembers.length &&
                  filteredMembers.length > 0
                    ? "Deselect All"
                    : "Select All"}
                </motion.button>
              </div>

              {/* Selection Stats */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users size={14} color={colors.textTertiary} />
                  <span
                    className="text-sm"
                    style={{ color: colors.textSecondary }}
                  >
                    {selectedMembers.length} of {filteredMembers.length} members
                    selected
                  </span>
                </div>
                {selectedMembers.length > 0 && (
                  <span
                    className="text-xs px-2 py-1 rounded-full"
                    style={{
                      backgroundColor: `${colors.success}15`,
                      color: colors.success,
                    }}
                  >
                    {selectedMembers.length} with access
                  </span>
                )}
              </div>
            </div>

            {/* Members List */}
            <div className="space-y-2 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
              {filteredMembers.length === 0 ? (
                <div className="py-12 text-center">
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-3"
                    style={{
                      background: colors.gradientSubtle,
                      border: `1px solid ${colors.border}`,
                    }}
                  >
                    <Users size={24} color={colors.textTertiary} />
                  </div>
                  <p
                    className="text-sm font-medium mb-1"
                    style={{ color: colors.textPrimary }}
                  >
                    No members found
                  </p>
                  <p
                    className="text-xs"
                    style={{ color: colors.textSecondary }}
                  >
                    {searchQuery
                      ? "Try a different search term"
                      : "No team members available"}
                  </p>
                </div>
              ) : (
                filteredMembers.map((member) => {
                  const isSelected = selectedMembers.includes(member.id);
                  return (
                    <motion.div
                      key={member.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      whileHover={{
                        backgroundColor: isSelected
                          ? colors.primary + "10"
                          : colors.background,
                      }}
                      className="flex items-center justify-between p-4 rounded-xl cursor-pointer transition-all"
                      style={{
                        backgroundColor: isSelected
                          ? `${colors.primary}08`
                          : "transparent",
                        border: `1px solid ${isSelected ? colors.primary + "20" : colors.border}`,
                      }}
                      onClick={() => handleToggleMember(member.id)}
                    >
                      <div className="flex items-center gap-3 flex-1">
                        {/* Avatar */}
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center overflow-hidden"
                          style={{
                            background: colors.gradientSubtle,
                            border: `1px solid ${colors.border}`,
                          }}
                        >
                          {member.avatar ? (
                            <img
                              src={member.avatar}
                              alt={member.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <User size={18} color={colors.primary} />
                          )}
                        </div>

                        {/* Member Info */}
                        <div className="flex-1 min-w-0">
                          <p
                            className="text-sm font-medium truncate"
                            style={{ color: colors.textPrimary }}
                          >
                            {member.name}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span
                              className="text-xs"
                              style={{ color: colors.textTertiary }}
                            >
                              {member.role}
                            </span>
                            <span
                              className="w-1 h-1 rounded-full"
                              style={{ backgroundColor: colors.divider }}
                            />
                            <div className="flex items-center gap-1">
                              <Mail size={10} color={colors.textTertiary} />
                              <span
                                className="text-xs truncate"
                                style={{ color: colors.textTertiary }}
                              >
                                {member.email}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Access Status */}
                      <div className="flex items-center gap-3">
                        <span
                          className="px-2.5 py-1 rounded-md text-xs font-medium"
                          style={{
                            backgroundColor: isSelected
                              ? `${colors.success}15`
                              : colors.background,
                            color: isSelected
                              ? colors.success
                              : colors.textTertiary,
                            border: `1px solid ${isSelected ? colors.success + "20" : colors.border}`,
                          }}
                        >
                          {isSelected ? "Has Access" : "No Access"}
                        </span>

                        {/* Custom Checkbox */}
                        <div
                          className="w-5 h-5 rounded-md flex items-center justify-center cursor-pointer transition-all"
                          style={{
                            backgroundColor: isSelected
                              ? colors.primary
                              : "transparent",
                            border: `2px solid ${isSelected ? colors.primary : colors.border}`,
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleMember(member.id);
                          }}
                        >
                          {isSelected && <UserCheck size={12} color="white" />}
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>

            {/* Footer Actions */}
            <div
              className="flex gap-3 pt-6 mt-6"
              style={{ borderTop: `1px solid ${colors.divider}` }}
            >
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSave}
                disabled={isSaving}
                className="flex-1 px-6 py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                style={{
                  background: colors.gradientPrimary,
                  color: "white",
                  boxShadow: `0 4px 12px ${colors.primary}30`,
                }}
              >
                {isSaving ? (
                  <>
                    <Loader2 size={16} className="animate-spin" color="white" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Share2 size={16} color="white" />
                    <span>Save Changes</span>
                  </>
                )}
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onClose}
                disabled={isSaving}
                className="flex-1 px-6 py-3 rounded-xl text-sm font-medium transition-all disabled:opacity-50"
                style={{
                  backgroundColor: colors.background,
                  border: `1px solid ${colors.border}`,
                  color: colors.textSecondary,
                }}
              >
                Cancel
              </motion.button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ShareDocumentModal;
