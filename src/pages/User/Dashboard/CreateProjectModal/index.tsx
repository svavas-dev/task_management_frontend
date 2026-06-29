// @/pages/User/Dashboard/CreateProjectModal/index.tsx

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  X, Loader2, Users, Target, Briefcase, Map, ArrowRight,
  Compass, Rocket, Layers, BarChart, Lightbulb
} from "lucide-react";
import ReactDOM from "react-dom";
import { registerProject } from "@/services/pis.service";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "react-hot-toast";
import { CreateProjectModalProps } from "@/pages/User/Dashboard/types";
import SuccessNotification from "@/pages/User/Dashboard/successNotification";
import { PhaseCard } from "@/pages/User/Dashboard/CreateProjectModal/projectPhaseCard";
import { IndustrySelector } from "@/pages/User/Dashboard/CreateProjectModal/industrySelector";

// Enhanced color theme
const colors = {
  primary: {
    DEFAULT: "rgb(139, 105, 73)",
    light: "rgb(168, 135, 105)",
    dark: "rgb(109, 84, 60)",
    soft: "rgba(139, 105, 73, 0.1)",
    medium: "rgba(139, 105, 73, 0.2)",
    strong: "rgba(139, 105, 73, 0.3)",
  },
  secondary: {
    warm: "rgb(206, 158, 106)",
    cool: "rgb(156, 141, 124)",
    accent: "rgb(204, 160, 85)",
  },
  surface: {
    light: "rgb(255, 253, 250)",
    DEFAULT: "rgb(251, 247, 242)",
    dark: "rgb(245, 240, 233)",
  },
  text: {
    primary: "rgb(79, 60, 42)",
    secondary: "rgb(124, 94, 66)",
    tertiary: "rgb(156, 133, 109)",
    light: "rgb(198, 175, 154)",
  },
  status: {
    success: "rgb(135, 157, 115)",
    warning: "rgb(204, 160, 85)",
    danger: "rgb(200, 130, 120)",
    info: "rgb(156, 141, 124)",
  },
  gradients: {
    primary: "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
    secondary: "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
    success: "linear-gradient(135deg, rgb(135, 157, 115), rgb(156, 141, 124))",
    warm: "linear-gradient(135deg, rgb(206, 158, 106), rgb(204, 160, 85))",
    cool: "linear-gradient(135deg, rgb(156, 141, 124), rgb(135, 157, 115))",
    glass: "linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05))",
  },
  border: "rgba(139, 105, 73, 0.15)",
  shadow: "rgba(0, 0, 0, 0.05)",
};

// Project Phases with descriptions
interface ProjectPhase {
  id: string;
  name: string;
  icon: React.ElementType;
  description: string;
  color: string;
  details: string;
  gradient: string;
}

const projectPhases: ProjectPhase[] = [
  {
    id: "ideation",
    name: "Ideation",
    icon: Lightbulb,
    description: "Brainstorming and conceptualizing ideas",
    color: colors.primary.DEFAULT,
    details: "Exploring new concepts, brainstorming features, and defining the initial vision of the project.",
    gradient: "linear-gradient(135deg, rgb(220, 180, 120), rgb(206, 158, 106))",
  },
  {
    id: "initiation",
    name: "Initiation",
    icon: Target,
    description: "Ideation, feasibility, and project charter",
    color: colors.secondary.warm,
    details: "You're exploring ideas, assessing feasibility, and defining what success looks like. This is where great projects begin.",
    gradient: "linear-gradient(135deg, rgb(206, 158, 106), rgb(204, 160, 85))",
  },
  {
    id: "planning",
    name: "Planning",
    icon: Compass,
    description: "Scope definition, scheduling, and resource planning",
    color: colors.status.info,
    details: "Creating your roadmap - defining scope, timelines, budgets, and assembling your team. Everything's ready to go.",
    gradient: "linear-gradient(135deg, rgb(156, 141, 124), rgb(135, 157, 115))",
  },
  {
    id: "execution_phase1",
    name: "Early Execution",
    icon: Rocket,
    description: "MVP development and core features",
    color: colors.status.success,
    details: "Building the foundation, implementing core functionality, and delivering your first version.",
    gradient: "linear-gradient(135deg, rgb(135, 157, 115), rgb(156, 141, 124))",
  },
  {
    id: "execution_phase2",
    name: "Active Development",
    icon: Layers,
    description: "Advanced features and optimization",
    color: colors.status.success,
    details: "Enhancing functionality, scaling infrastructure, and optimizing performance based on initial feedback.",
    gradient: "linear-gradient(135deg, rgb(115, 137, 95), rgb(135, 157, 115))",
  },
  {
    id: "control_monitoring",
    name: "Monitoring & Control",
    icon: BarChart,
    description: "Performance tracking and quality control",
    color: colors.secondary.cool,
    details: "Tracking progress, managing changes, and ensuring quality standards are met throughout the project.",
    gradient: "linear-gradient(135deg, rgb(156, 141, 124), rgb(124, 94, 66))",
  },
];

// Main Component
const CreateProjectModal: React.FC<CreateProjectModalProps> = ({
  isOpen,
  onClose,
  setUserHasProjects,
  refreshProjects,
}) => {
  const { refreshUserProjectsCount } = useAuth();
  const [teamName, setTeamName] = useState("");
  const [projectTitle, setProjectTitle] = useState("");
  const [industryCode, setIndustryCode] = useState("");
  const [projectPhase, setProjectPhase] = useState("ideation");
  const [isCreating, setIsCreating] = useState(false);
  
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [showModal, setShowModal] = useState(isOpen);
  
  const modalContentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setShowModal(isOpen);
  }, [isOpen]);

  const mapPhaseToBackend = (phase: string): string => {
    switch (phase.toLowerCase()) {
      case "ideation":
        return "IDEATION";
      case "initiation":
        return "INITIATION";
      case "planning":
        return "PLANNING";
      case "execution1":
      case "execution_phase1":
      case "early_execution":
        return "EARLY_EXECUTION";
      case "execution2":
      case "execution_phase2":
      case "active_development":
        return "ACTIVE_DEVELOPMENT";
      case "monitoring":
      case "control_monitoring":
      case "monitoring_control":
        return "MONITORING_CONTROL";
      default:
        return phase.toUpperCase();
    }
  };

  const handleCreateProjectSubmit = async () => {
    if (!teamName.trim() || !projectTitle.trim() || !industryCode || !projectPhase)
      return;

    setIsCreating(true);

    try {
      const payload = {
        Teamname: teamName,
        projectTitle,
        projectCategory: industryCode,
        projectPhase: mapPhaseToBackend(projectPhase),
      };

      const response = await registerProject(payload);
      console.log("Project created successfully:", response);

      // IMPORTANT: Call refreshProjects first to update the projects list
      if (refreshProjects) {
        await refreshProjects();
      }
      
      if (setUserHasProjects) {
        setUserHasProjects(true);
      }
      
      await refreshUserProjectsCount();
      
      // Close modal and show success notification
      setShowModal(false);
      setSuccessMessage(`"${projectTitle}" created successfully!`);
      setShowSuccess(true);
      
      // REMOVED: window.location.reload() - NO MORE PAGE REFRESH
      
    } catch (err) {
      console.error("Failed to create project:", err);
      toast.error("Failed to create project");
    } finally {
      setIsCreating(false);
    }
  };

  const handleClose = () => {
    setShowModal(false);
    setTeamName("");
    setProjectTitle("");
    setIndustryCode("");
    setProjectPhase("ideation");
    setShowSuccess(false);
    onClose();
  };

  const handleSuccessClose = () => {
    setShowSuccess(false);
    window.location.reload();
  };

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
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
            onClick={handleOverlayClick}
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
              ref={modalContentRef}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              style={{
                backgroundColor: colors.surface.light,
                backgroundImage: `linear-gradient(to bottom right, ${colors.surface.light}, ${colors.surface.DEFAULT})`,
                borderRadius: '1.5rem',
                padding: '2rem',
                width: '100%',
                maxWidth: '48rem',
                maxHeight: '90vh',
                overflowY: 'auto',
                border: `1px solid ${colors.border}`,
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                position: 'relative',
                zIndex: 10000
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-2xl font-bold" style={{ color: colors.text.primary }}>
                    Launch a New Project
                  </h3>
                  <p className="text-sm mt-1" style={{ color: colors.text.tertiary }}>
                    Tell us about your project - we'll help you track its journey
                  </p>
                </div>
                <button
                  onClick={handleClose}
                  className="p-2 rounded-lg transition-colors"
                  style={{ color: colors.text.secondary }}
                  disabled={isCreating}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.primary.soft}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form */}
              <div className="space-y-6">
                {/* Team & Project Names */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: colors.text.secondary }}>
                      <Users className="w-4 h-4 inline mr-2" />
                      Team Name
                    </label>
                    <input
                      type="text"
                      value={teamName}
                      onChange={(e) => setTeamName(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl transition-all"
                      style={{
                        backgroundColor: colors.surface.dark,
                        border: `1px solid ${colors.border}`,
                        color: colors.text.primary,
                      }}
                      placeholder="e.g., Innovation Labs"
                      disabled={isCreating}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: colors.text.secondary }}>
                      <Target className="w-4 h-4 inline mr-2" />
                      Project Title
                    </label>
                    <input
                      type="text"
                      value={projectTitle}
                      onChange={(e) => setProjectTitle(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl transition-all"
                      style={{
                        backgroundColor: colors.surface.dark,
                        border: `1px solid ${colors.border}`,
                        color: colors.text.primary,
                      }}
                      placeholder="What are you building?"
                      disabled={isCreating}
                    />
                  </div>
                </div>

                {/* Industry Category */}
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: colors.text.secondary }}>
                    <Briefcase className="w-4 h-4 inline mr-2" />
                    Industry Category
                  </label>
                  <IndustrySelector value={industryCode} onChange={setIndustryCode} colors={colors} />
                  <p className="text-xs mt-2" style={{ color: colors.text.tertiary }}>
                    Help us understand your project's focus area
                  </p>
                </div>

                {/* Project Phase */}
                <div>
                  <label className="block text-sm font-medium mb-3" style={{ color: colors.text.secondary }}>
                    <Map className="w-4 h-4 inline mr-2" />
                    Current Project Phase
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {projectPhases.map((phase) => (
                      <PhaseCard
                        key={phase.id}
                        phase={phase}
                        isSelected={projectPhase === phase.id}
                        onClick={() => setProjectPhase(phase.id)}
                        colors={colors}
                      />
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={handleClose}
                    disabled={isCreating}
                    className="flex-1 px-4 py-3 font-medium rounded-xl transition-all disabled:opacity-50"
                    style={{
                      backgroundColor: colors.primary.soft,
                      color: colors.text.primary,
                      border: `1px solid ${colors.border}`,
                    }}
                    onMouseEnter={(e) => !isCreating && (e.currentTarget.style.backgroundColor = colors.primary.medium)}
                    onMouseLeave={(e) => !isCreating && (e.currentTarget.style.backgroundColor = colors.primary.soft)}
                  >
                    Cancel
                  </button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleCreateProjectSubmit}
                    disabled={
                      !teamName.trim() ||
                      !projectTitle.trim() ||
                      !industryCode ||
                      !projectPhase ||
                      isCreating
                    }
                    className="flex-1 px-4 py-3 text-white font-medium rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                    style={{
                      backgroundColor: colors.primary.DEFAULT,
                    }}
                    onMouseEnter={(e) => {
                      if (!isCreating && teamName.trim() && projectTitle.trim() && industryCode && projectPhase) {
                        e.currentTarget.style.backgroundColor = colors.primary.dark;
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = colors.primary.DEFAULT;
                    }}
                  >
                    {isCreating ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      <>
                        Launch Project
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </motion.button>
                </div>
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