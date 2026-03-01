// @/pages/User/Dashboard/createProjectModal.tsx
import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2 } from "lucide-react";
import ReactDOM from "react-dom";
import { registerProject } from "@/services/pis.service";
import { useAuth } from "@/hooks/useAuth";
import { CreateProjectModalProps } from "@/pages/User/Dashboard/types";
import SuccessNotification from "@/pages/User/Dashboard/successNotification";

// Color theme from sidebar (keep as is)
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
  successLight: "rgb(155, 177, 135)",
  successDark: "rgb(115, 137, 95)",
  warning: "rgb(204, 160, 85)",
  danger: "rgb(200, 130, 120)",
  border: "rgba(139, 105, 73, 0.15)",
  divider: "rgba(139, 105, 73, 0.08)",
  shadow: "rgba(0, 0, 0, 0.05)",
  highlight: "rgba(139, 105, 73, 0.08)",
  activeHighlight: "rgba(139, 105, 73, 0.15)",
  glow: "rgba(206, 158, 106, 0.3)",
  gradientPrimary: "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
  gradientSecondary: "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
  gradientSuccess: "linear-gradient(135deg, rgb(135, 157, 115), rgb(156, 141, 124))",
};

const CreateProjectModal: React.FC<CreateProjectModalProps> = ({
  isOpen,
  onClose,
  setUserHasProjects,
  refreshProjects,
}) => {
  const { refreshUserProjectsCount } = useAuth();
  const [teamName, setTeamName] = useState("");
  const [projectTitle, setProjectTitle] = useState("");
  const [projectCategory, setProjectCategory] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [showModal, setShowModal] = useState(isOpen);
  
  // Add ref for modal content
  const modalContentRef = useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setShowModal(isOpen);
  }, [isOpen]);

  const handleCreateProjectSubmit = async () => {
    if (!teamName.trim() || !projectTitle.trim() || !projectCategory.trim())
      return;

    setIsCreating(true);

    try {
      const payload = {
        Teamname: teamName,
        projectTitle,
        projectCategory,
      };

      const response = await registerProject(payload);
      console.log("Project created:", response);

      if (setUserHasProjects) {
        setUserHasProjects(true);
      }
      
      if (refreshProjects) {
        await refreshProjects();
      }
      
      await refreshUserProjectsCount();
      
      setShowModal(false);
      setSuccessMessage(`"${projectTitle}" created successfully!`);
      setShowSuccess(true);
      
    } catch (err) {
      console.error(err);
      alert("Failed to create project");
      setIsCreating(false);
    } finally {
      setIsCreating(false);
    }
  };

  const handleClose = () => {
    setShowModal(false);
    setTeamName("");
    setProjectTitle("");
    setProjectCategory("");
    setShowSuccess(false);
    onClose();
  };

  const handleSuccessClose = () => {
    setShowSuccess(false);
  };

  // Handle click on overlay (outside modal)
  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Only close if clicking the overlay itself, not if clicking inside the modal content
    if (modalContentRef.current && !modalContentRef.current.contains(e.target as Node)) {
      handleClose();
    }
  };

  return ReactDOM.createPortal(
    <>
      <SuccessNotification
        message={successMessage}
        isVisible={showSuccess}
        onClose={handleSuccessClose}
        duration={3000}
      />

      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleOverlayClick} // Add click handler to overlay
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1rem',
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              backdropFilter: 'blur(4px)'
            }}
          >
            <motion.div
              ref={modalContentRef} // Add ref to modal content
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              style={{
                backgroundColor: colors.surface,
                backgroundImage: `linear-gradient(to bottom right, ${colors.surface}, ${colors.background})`,
                borderRadius: '1rem',
                padding: '1.5rem',
                width: '100%',
                maxWidth: '28rem',
                border: `1px solid ${colors.border}`,
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                position: 'relative',
                zIndex: 10000
              }}
              // Stop propagation to prevent clicks on modal content from closing
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold" style={{ color: colors.textPrimary }}>
                  Create New Project
                </h3>
                <button
                  onClick={handleClose}
                  className="p-2 rounded-lg transition-colors"
                  style={{ 
                    color: colors.textSecondary,
                    backgroundColor: 'transparent'
                  }}
                  disabled={isCreating}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.highlight}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: colors.textSecondary }}>
                    Team Name
                  </label>
                  <input
                    type="text"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl focus:ring-2 transition-all"
                    style={{
                      backgroundColor: colors.background,
                      border: `1px solid ${colors.border}`,
                      color: colors.textPrimary
                    }}
                    placeholder="Enter your team name"
                    disabled={isCreating}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: colors.textSecondary }}>
                    Project Title
                  </label>
                  <input
                    type="text"
                    value={projectTitle}
                    onChange={(e) => setProjectTitle(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl focus:ring-2 transition-all"
                    style={{
                      backgroundColor: colors.background,
                      border: `1px solid ${colors.border}`,
                      color: colors.textPrimary
                    }}
                    placeholder="What are you building?"
                    disabled={isCreating}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: colors.textSecondary }}>
                    Project Category
                  </label>
                  <select
                    value={projectCategory}
                    onChange={(e) => setProjectCategory(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl focus:ring-2 transition-all"
                    style={{
                      backgroundColor: colors.background,
                      border: `1px solid ${colors.border}`,
                      color: colors.textPrimary,
                      position: 'relative',
                      zIndex: 10001
                    }}
                    disabled={isCreating}
                  >
                    <option value="" style={{ color: colors.textTertiary }}>Select category</option>
                    <option value="Software" style={{ color: colors.textPrimary }}>Software</option>
                    <option value="Hardware" style={{ color: colors.textPrimary }}>Hardware</option>
                    <option value="IoT" style={{ color: colors.textPrimary }}>IoT</option>
                    <option value="Hardware+Iot" style={{ color: colors.textPrimary }}>Hardware + IoT</option>
                    <option value="Software+IoT" style={{ color: colors.textPrimary }}>Software + IoT</option>
                    <option value="Hardware+Software+Iot" style={{ color: colors.textPrimary }}>
                      Hardware + Software + IoT
                    </option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 mt-8">
                <button
                  onClick={handleClose}
                  disabled={isCreating}
                  className="flex-1 px-4 py-3 font-medium rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{
                    backgroundColor: colors.highlight,
                    color: colors.textPrimary
                  }}
                  onMouseEnter={(e) => !isCreating && (e.currentTarget.style.backgroundColor = colors.activeHighlight)}
                  onMouseLeave={(e) => !isCreating && (e.currentTarget.style.backgroundColor = colors.highlight)}
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateProjectSubmit}
                  disabled={
                    !teamName.trim() ||
                    !projectTitle.trim() ||
                    !projectCategory ||
                    isCreating
                  }
                  className="flex-1 px-4 py-3 text-white font-medium rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center"
                  style={{
                    background: colors.gradientPrimary,
                  }}
                >
                  {isCreating ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    "Create Project"
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>,
    document.body
  );
};

export default CreateProjectModal;