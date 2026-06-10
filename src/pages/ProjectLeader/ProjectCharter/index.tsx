// @/pages/ProjectLeader/ProjectCharter/index.tsx

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useParams, useNavigate } from "react-router-dom";
import { Shield, FileText, Plus, AlertCircle } from "lucide-react";
import { toast } from "react-hot-toast";
import {
  UserRole,
  ProjectCharterState,
  CharterVersion,
  CharterStatus,
  Stakeholder,
  RoleResponsibility,
  ProjectType,
  CriticalSuccessFactor,
  KRA,
  ProjectMentor,
} from "@/pages/ProjectLeader/ProjectCharter/types";
import { ProjectCharterView } from "@/pages/ProjectLeader/ProjectCharter/projectCharterView";
import { CharterEditMode } from "@/pages/ProjectLeader/ProjectCharter/charterEditMode";
import {
  getProjectById,
  createProjectCharter,
  getProjectCharterVersions,
  createNewCharterVersion,
  updatecharterVersion,
  getCharterVersionById,
  acceptCharterVersion,
  getProjectmeta,
  getallprojectmembers,
  submitCharterVersionForReview,
  submitCharterReviewDecision,
} from "@/services/pis.service";

const ProjectCharter: React.FC = () => {
  const { projectId, versionId } = useParams<{
    projectId: string;
    versionId: string;
  }>();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [userRole, setUserRole] = useState<UserRole>("MEMBER");
  const [projectName, setProjectName] = useState("Project");
  const [projectIndustry, setProjectIndustry] = useState("");
  const [editingVersion, setEditingVersion] = useState<CharterVersion | null>(
    null,
  );
  const [showActiveCharterWarning, setShowActiveCharterWarning] =
    useState(false);
  const [projectMentors, setProjectMentors] = useState<ProjectMentor[]>([]);
  const [warningModal, setWarningModal] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
  }>({
    isOpen: false,
    title: "",
    description: "",
  });

  // State for viewing specific version
  const [viewingVersion, setViewingVersion] = useState<CharterVersion | null>(
    null,
  );
  const [isViewingSpecificVersion, setIsViewingSpecificVersion] =
    useState(false);

  // Determine mode from URL
  const pathname = window.location.pathname;
  const isCreateMode = pathname.includes("/charter/create");
  const isEditMode = pathname.includes("/charter/edit/");

  const [state, setState] = useState<ProjectCharterState>({
    activeVersionId: null,
    versions: [],
    isLoading: false,
    error: null,
  });

  const convertToNewCSFFormat = (
    legacyCSFs: any[],
  ): CriticalSuccessFactor[] => {
    if (!legacyCSFs || !Array.isArray(legacyCSFs)) return [];

    return legacyCSFs.map((csf: any) => ({
      id: csf.id || `csf-${Date.now()}-${Math.random()}`,
      csf: csf.objective || csf.csf || "",
      kras: csf.kras || [],
      weight: Number(csf.weight) || 0,
      trl: Number(csf.projectedTRL) || Number(csf.trl) || 1,
      startDate: csf.startDate || "",
      deadline: csf.endDate || csf.deadline || "",
      budget: Number(csf.projectedBudget) || Number(csf.budget) || 0,
    }));
  };

  const loadCharterData = async (projectId: string) => {
    try {
      setState((prev) => ({ ...prev, isLoading: true }));

      const versionsRes = await getProjectCharterVersions(projectId);

      interface BackendVersion {
        id: string;
        versionNumber: number;
        validationStatus: CharterStatus;
        projectName?: string;
        projectType?: ProjectType;
        industry?: string;
        aim?: string;
        projectAim?: string;
        mission?: string;
        vision?: string;
        problemIdentified?: string;
        stakeholders: Stakeholder[];
        rolesAndResponsibilities?: RoleResponsibility[];
        timeline?: {
          startDate: string;
          endDate: string;
          milestones?: any[];
        };
        csfs?: Array<{
          id: string;
          objective: string;
          targetOutcome: string;
          weight: number;
          projectedTRL: number;
          startDate: string;
          endDate: string;
          projectedBudget: number;
          kras?: KRA[];
        }>;
        risksAndChallenges: string;
        approvalDate: string;
        createdBy: string;
        createdAt: string;
        updatedAt: string;
        projectstart?: string;
        projectend?: string;
      }

      const versions = (versionsRes.data.versions as BackendVersion[]).map(
        (v) => ({
          id: v.id,
          version: `v${v.versionNumber}`,
          versionNumber: v.versionNumber,
          status: v.validationStatus || "DRAFT",
          projectName: v.projectName || projectName,
          projectType: v.projectType || "PRODUCT",
          industry: v.industry || projectIndustry,
          aim: v.aim || v.projectAim || "",
          mission: v.mission || "",
          vision: v.vision || "",
          problemIdentified: v.problemIdentified || "",
          stakeholders: v.stakeholders || [],
          rolesAndResponsibilities: v.rolesAndResponsibilities || [],
          timeline: v.timeline || {
            startDate: v.projectstart || "",
            endDate: v.projectend || "",
            milestones: [],
          },
          successFactors: convertToNewCSFFormat(v.csfs || []),
          csfs: v.csfs || [],
          risksAndAssumptions: v.risksAndChallenges || "",
          risksAndChallenges: v.risksAndChallenges || "",
          approvalDate: v.approvalDate || "",
          createdBy: v.createdBy || "",
          createdAt: v.createdAt,
          updatedAt: v.updatedAt || v.createdAt,
          versionDate: new Date(v.createdAt).toLocaleDateString(),
          validationFeedback: [],
          projectstart: v.projectstart,
          projectend: v.projectend,
          projectAim: v.projectAim || v.aim || "",
        }),
      );

      setState({
        activeVersionId: versionsRes.data.activeVersionId,
        versions,
        isLoading: false,
        error: null,
      });

      // Check if there's an active accepted version
      const hasActiveAcceptedVersion = versions.some(
        (v) =>
          v.id === versionsRes.data.activeVersionId && v.status === "ACCEPTED",
      );

      if (!hasActiveAcceptedVersion && versions.length > 0) {
        setShowActiveCharterWarning(true);
      } else {
        setShowActiveCharterWarning(false);
      }
    } catch (err) {
      console.error("Failed to load charter", err);
      setState({
        activeVersionId: null,
        versions: [],
        isLoading: false,
        error: "Failed to load charter",
      });
    }
  };

  const loadVersionForEdit = async (versionId: string) => {
    try {
      const res = await getCharterVersionById(versionId);
      const v = res.data.version;

      const formatted: CharterVersion = {
        id: v.id,
        version: `v${v.versionNumber}`,
        versionNumber: v.versionNumber,
        status: v.validationStatus,
        projectName: v.projectName || projectName,
        projectType: v.projectType || "PRODUCT",
        industry: v.industry || projectIndustry,
        aim: v.aim || v.projectAim || "",
        mission: v.mission || "",
        vision: v.vision || "",
        problemIdentified: v.problemIdentified || "",
        stakeholders: v.stakeholders || [],
        rolesAndResponsibilities: v.rolesAndResponsibilities || [],
        timeline: v.timeline || {
          startDate: v.projectstart || "",
          endDate: v.projectend || "",
          milestones: [],
        },
        successFactors: convertToNewCSFFormat(v.csfs || []),
        csfs: v.csfs || [],
        risksAndAssumptions: v.risksAndChallenges || "",
        risksAndChallenges: v.risksAndChallenges || "",
        approvalDate: v.approvalDate || "",
        createdBy: v.createdBy || "",
        createdAt: v.createdAt,
        updatedAt: v.updatedAt || v.createdAt,
        versionDate: new Date(v.createdAt).toLocaleDateString(),
        validationFeedback: [],
        projectstart: v.projectstart,
        projectend: v.projectend,
        projectAim: v.projectAim || v.aim || "",
      };
      setEditingVersion(formatted);
    } catch (err) {
      console.error("Failed to load version for edit", err);
      navigate(`/projects/${projectId}/charter`);
    }
  };

  const loadVersionForView = async (versionId: string) => {
    try {
      setState((prev) => ({ ...prev, isLoading: true }));
      const res = await getCharterVersionById(versionId);
      const v = res.data.version;

      const formatted: CharterVersion = {
        id: v.id,
        version: `v${v.versionNumber}`,
        versionNumber: v.versionNumber,
        status: v.validationStatus,
        projectName: v.projectName || projectName,
        projectType: v.projectType || "PRODUCT",
        industry: v.industry || projectIndustry,
        aim: v.aim || v.projectAim || "",
        mission: v.mission || "",
        vision: v.vision || "",
        problemIdentified: v.problemIdentified || "",
        stakeholders: v.stakeholders || [],
        rolesAndResponsibilities: v.rolesAndResponsibilities || [],
        timeline: v.timeline || {
          startDate: v.projectstart || "",
          endDate: v.projectend || "",
          milestones: [],
        },
        successFactors: convertToNewCSFFormat(v.csfs || []),
        csfs: v.csfs || [],
        risksAndAssumptions: v.risksAndChallenges || "",
        risksAndChallenges: v.risksAndChallenges || "",
        approvalDate: v.approvalDate || "",
        createdBy: v.createdBy || "",
        createdAt: v.createdAt,
        updatedAt: v.updatedAt || v.createdAt,
        versionDate: new Date(v.createdAt).toLocaleDateString(),
        validationFeedback: [],
        projectstart: v.projectstart,
        projectend: v.projectend,
        projectAim: v.projectAim || v.aim || "",
      };

      setViewingVersion(formatted);
      setIsViewingSpecificVersion(true);
      setState((prev) => ({ ...prev, isLoading: false }));
    } catch (err) {
      console.error("Failed to load version for view", err);
      setState((prev) => ({ ...prev, isLoading: false }));
      toast.error("Failed to load the selected version");
    }
  };



  // Function to check if user can proceed with certain actions
  const canProceedWithActiveCharter = (): boolean => {
    const activeVersion = state.versions.find(
      (v) => v.id === state.activeVersionId,
    );
    return !!(activeVersion && activeVersion.status === "ACCEPTED");
  };

  // Helper to check if a role is a mentor/advisor role
  const isMentorRole = (role: string): boolean => {
    const r = role.toLowerCase();
    return (
      r.includes("mentor") ||
      r.includes("advisor") ||
      r === "functional mentor" ||
      r === "technical mentor" ||
      r === "industry mentor"
    );
  };

  useEffect(() => {
    if (!projectId) {
      navigate("/projects");
      return;
    }

    const fetchProjectData = async () => {
      try {
        setIsLoading(true);
        const metaData = await getProjectmeta(projectId);

        if (metaData?.data) {
          setProjectName(
            metaData.data.projectName || metaData.data.name || "Project",
          );
          setProjectIndustry(
            metaData.data.industry || metaData.data.sector || "",
          );
        } else if (metaData?.projectName) {
          setProjectName(metaData.projectName || "Project");
          setProjectIndustry(metaData.industry || "");
        }

        const res = await getProjectById(projectId);
        const { data, role } = res.data;
        const projectRole = role?.projectRole;

        if (
          !metaData?.data?.projectName &&
          !metaData?.projectName &&
          (data.projectTitle || data.Teamname)
        ) {
          setProjectName(data.projectTitle || data.Teamname || "Project");
        }

        const normalizedRole = String(projectRole || "").toLowerCase();

        if (normalizedRole === "leader") setUserRole("LEADER");
        else if (normalizedRole === "co_leader") setUserRole("CO_LEADER");
        else if (isMentorRole(normalizedRole)) setUserRole("MENTOR");
        else setUserRole("MEMBER");

        // Fetch project members and extract mentors
        try {
          const members = await getallprojectmembers(projectId);
          const mentors: ProjectMentor[] = (members || [])
            .filter((m: any) => isMentorRole(m.role || ""))
            .map((m: any) => ({
              id: m.id || m.userId,
              userId: m.userId || m.id,
              name: m.name || m.username || m.email || "Unknown",
              email: m.email || "",
              role: m.role || "Mentor",
              category: m.category || "MENTORSHIP_AND_ADVISORY",
            }));
          setProjectMentors(mentors);
        } catch (mentorErr) {
          console.error("Failed to fetch project mentors", mentorErr);
          setProjectMentors([]);
        }

        await loadCharterData(projectId);

        // If in edit mode, load the specific version
        if (isEditMode && versionId) {
          await loadVersionForEdit(versionId);
        }
      } catch (err) {
        console.error("Failed to load project", err);
        navigate("/projects");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProjectData();
  }, [projectId, navigate, isEditMode, versionId]);

  const handleBackToDashboard = () => {
    navigate(`/projects/${projectId}`);
  };

  const handleCreateNewVersion = () => {
    // Check if there's an active accepted charter before creating new version
    if (!canProceedWithActiveCharter() && state.versions.length > 0) {
      setWarningModal({
        isOpen: true,
        title: "Active Version Required",
        description: "You must have an ACCEPTED and ACTIVE charter version before creating a new version. Please accept a charter version and make it active first.",
      });
      return;
    }

    const acceptedVersion = state.versions.find((v) => v.status === "ACCEPTED");

    if (!acceptedVersion && state.versions.length > 0) {
      setWarningModal({
        isOpen: true,
        title: "Accepted Version Required",
        description: "You must accept a version before creating a new one.",
      });
      return;
    }

    navigate(`/projects/${projectId}/charter/create`);
  };

  const handleEditDraft = () => {
    const draftVersion = state.versions.find((v) => v.status === "DRAFT");
    if (draftVersion) {
      navigate(`/projects/${projectId}/charter/edit/${draftVersion.id}`);
    }
  };

  const handleViewVersion = (versionId: string) => {
    // Check if the version is already in state
    const version = state.versions.find((v) => v.id === versionId);
    if (version) {
      setViewingVersion(version);
      setIsViewingSpecificVersion(true);
    } else {
      // Fetch from API if not in state
      loadVersionForView(versionId);
    }
  };

  const handleEditVersion = (versionId: string) => {
    const version = state.versions.find((v) => v.id === versionId);
    if (version?.status === "DRAFT") {
      navigate(`/projects/${projectId}/charter/edit/${versionId}`);
    }
  };

  /**
   * Accept a charter version.
   * If no mentors exist: submit first (to set SUBMITTED status), then accept.
   * If mentors exist but status is SUBMITTED (mentor approved): just accept.
   */
  const handleAcceptVersion = async (versionId: string) => {
    try {
      setState((prev) => ({ ...prev, isLoading: true }));

      const version = state.versions.find((v) => v.id === versionId);

      // For projects WITHOUT mentors, auto-submit then accept
      if (projectMentors.length === 0 && version?.status === "DRAFT") {
        await submitCharterVersionForReview(versionId, {});
      }

      await acceptCharterVersion(versionId);
      await loadCharterData(projectId!);
      // Reset viewing mode after accept
      setIsViewingSpecificVersion(false);
      setViewingVersion(null);

      toast.success("Charter version accepted and activated successfully!");
    } catch (err) {
      console.error("Failed to accept version", err);
      toast.error("Failed to accept charter version");
    } finally {
      setState((prev) => ({ ...prev, isLoading: false }));
    }
  };

  /**
   * Send charter version to a mentor for review.
   * This submits the charter (DRAFT -> SUBMITTED) and assigns a reviewer.
   */
  const handleSendToReview = async (versionId: string, mentorId: string) => {
    try {
      setState((prev) => ({ ...prev, isLoading: true }));
      await submitCharterVersionForReview(versionId, { mentorId });
      await loadCharterData(projectId!);
      toast.success("Charter sent to mentor for review!");
    } catch (err) {
      console.error("Failed to send for review", err);
      toast.error("Failed to send charter for review");
    } finally {
      setState((prev) => ({ ...prev, isLoading: false }));
    }
  };

  /**
   * Mentor submits their review decision.
   * APPROVED: charter gets accepted + activated.
   * FEEDBACK: charter goes to NEEDS_REVISION with comments.
   */
  const handleReviewDecision = async (
    versionId: string,
    decision: "APPROVED" | "FEEDBACK",
    comments?: string,
  ) => {
    try {
      setState((prev) => ({ ...prev, isLoading: true }));

      if (decision === "APPROVED") {
        // Mentor approves: accept the charter version
        await acceptCharterVersion(versionId);
        await loadCharterData(projectId!);
        toast.success("Charter approved and activated!");
      } else {
        // Mentor requests revision
        await submitCharterReviewDecision(versionId, { decision, comments });
        await loadCharterData(projectId!);
        toast.success("Feedback submitted. Leader will revise the charter.");
      }

      setIsViewingSpecificVersion(false);
      setViewingVersion(null);
    } catch (err) {
      console.error("Failed to submit review decision", err);
      toast.error("Failed to submit review decision");
    } finally {
      setState((prev) => ({ ...prev, isLoading: false }));
    }
  };

  const handleMakeActive = (versionId: string) => {
    const version = state.versions.find((v) => v.id === versionId);
    if (version?.status === "ACCEPTED") {
      setState((prev) => ({ ...prev, activeVersionId: versionId }));
      // If viewing a version, go back to active after making active
      if (isViewingSpecificVersion) {
        setIsViewingSpecificVersion(false);
        setViewingVersion(null);
      }
      setShowActiveCharterWarning(false);
      toast.success("Active charter version updated successfully!");
    }
  };

  const handleDeleteVersion = (versionId: string) => {
    const version = state.versions.find((v) => v.id === versionId);
    if (version?.status === "DRAFT") {
      setState((prev) => ({
        ...prev,
        versions: prev.versions.filter((v) => v.id !== versionId),
      }));
      // If viewing the deleted version, go back to active
      if (isViewingSpecificVersion && viewingVersion?.id === versionId) {
        setIsViewingSpecificVersion(false);
        setViewingVersion(null);
      }
    }
  };

  const handleSubmitCharter = async (data: Partial<CharterVersion>) => {
    if (!projectId) return;

    try {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));

      const enrichedData = {
        ...data,
        projectName: data.projectName || projectName,
        industry: data.industry || projectIndustry,
      };

      if (isEditMode && editingVersion) {
        await updatecharterVersion(editingVersion.id, enrichedData);
      } else if (!state.activeVersionId) {
        await createProjectCharter(projectId, enrichedData);
      } else if (isCreateMode) {
        const acceptedVersion = state.versions.find(
          (v) => v.status === "ACCEPTED",
        );

        if (!acceptedVersion && state.versions.length > 0) {
          toast.error("You must accept a version before creating a new one.");
          navigate(`/projects/${projectId}/charter`);
          return;
        }

        if (acceptedVersion) {
          const res = await createNewCharterVersion(acceptedVersion.id);
          const newVersionId = res.data.versionId;
          await updatecharterVersion(newVersionId, enrichedData);
        } else {
          await createProjectCharter(projectId, enrichedData);
        }
      }

      await loadCharterData(projectId);
      navigate(`/projects/${projectId}/charter`);
    } catch (err) {
      console.error("Charter submission failed", err);
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: "Failed to submit charter",
      }));
    }
  };

  const handleCancelEdit = () => {
    navigate(`/projects/${projectId}/charter`);
  };

  // Determine which version to display
  const activeVersion = state.versions.find(
    (v) => v.id === state.activeVersionId,
  );

  const baseVersion = isViewingSpecificVersion ? viewingVersion : activeVersion;

  const safeDisplayVersion = baseVersion
    ? {
        ...baseVersion,
        successFactors: baseVersion.successFactors || [],
        stakeholders: baseVersion.stakeholders || [],
        rolesAndResponsibilities: baseVersion.rolesAndResponsibilities || [],
        validationFeedback: baseVersion.validationFeedback || [],
        risksAndChallenges: baseVersion.risksAndChallenges || "",
        projectAim: baseVersion.projectAim || baseVersion.aim || "",
        aim: baseVersion.aim || "",
        mission: baseVersion.mission || "",
        vision: baseVersion.vision || "",
        problemIdentified: baseVersion.problemIdentified || "",
        projectName: baseVersion.projectName || projectName,
        projectType: baseVersion.projectType || "PRODUCT",
        industry: baseVersion.industry || projectIndustry,
        timeline: baseVersion.timeline || {
          startDate: baseVersion.projectstart || "",
          endDate: baseVersion.projectend || "",
          milestones: [],
        },
        approvalDate: baseVersion.approvalDate || "",
        version: baseVersion.version || "v1",
        versionNumber: baseVersion.versionNumber || 1,
        status: baseVersion.status || "DRAFT",
        createdBy: baseVersion.createdBy || "",
        createdAt: baseVersion.createdAt || new Date().toISOString(),
        id: baseVersion.id,
        updatedAt: baseVersion.updatedAt || new Date().toISOString(),
        projectstart: baseVersion.projectstart,
        projectend: baseVersion.projectend,
        isActive: baseVersion.id === state.activeVersionId,
      }
    : null;

  // Container styles to offset header and sidebar
  const containerStyle = {
    width: "100%",
    minHeight: "100%",
    backgroundColor: "transparent",
  };

  // Show edit mode (when URL has /edit)
  if (isEditMode && editingVersion) {
    return (
      <div style={containerStyle}>
        <CharterEditMode
          initialData={editingVersion}
          userRole={userRole}
          isCreatingNewVersion={false}
          projectId={projectId}
          onSubmit={handleSubmitCharter}
          onCancel={handleCancelEdit}
        />
      </div>
    );
  }

  // Show create mode (when URL has /create)
  if (isCreateMode) {
    return (
      <div style={containerStyle}>
        <CharterEditMode
          userRole={userRole}
          isCreatingNewVersion={true}
          projectId={projectId}
          onSubmit={handleSubmitCharter}
          onCancel={handleCancelEdit}
        />
      </div>
    );
  }

  // Show loading state
  if (isLoading) {
    return (
      <div style={containerStyle}>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="relative">
              <div
                className="w-16 h-16 border-3 rounded-full animate-spin"
                style={{
                  borderColor: "rgba(139, 105, 73, 0.2)",
                  borderTopColor: "#993300",
                }}
              />
            </div>
            <p className="mt-4 text-sm" style={{ color: "#6B7280" }}>
              Loading charter...
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Show access denied for members (but allow MENTORs through)
  if (userRole === "MEMBER") {
    return (
      <div style={containerStyle}>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="max-w-md w-full">
            <div
              className="bg-white rounded-2xl border p-8 text-center"
              style={{ border: `1px solid rgba(139, 105, 73, 0.25)` }}
            >
              <div
                className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
                style={{ backgroundColor: "#FEE2E2" }}
              >
                <Shield size={32} style={{ color: "#EF4444" }} />
              </div>
              <h2
                className="text-xl font-semibold mb-2"
                style={{ color: "#111827" }}
              >
                Access Restricted
              </h2>
              <p className="text-sm mb-6" style={{ color: "#6B7280" }}>
                Only project leaders, co-leaders and mentors can view the project
                charter.
              </p>
              <button
                onClick={handleBackToDashboard}
                className="px-6 py-2 rounded-lg text-sm font-medium transition-all hover:shadow-md"
                style={{
                  background: "linear-gradient(135deg, #993300, #CC4400)",
                  color: "white",
                }}
              >
                Return to Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Show no charter found state
  if (!safeDisplayVersion && !isLoading) {
    const isLeader = userRole === "LEADER" || userRole === "CO_LEADER";
    return (
      <div style={containerStyle}>
        <div className="flex items-center justify-center min-h-[500px] py-10 px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-2xl w-full"
          >
            <div
              className="bg-white rounded-3xl p-10 text-center relative overflow-hidden"
              style={{
                border: "1px solid rgba(153, 51, 0, 0.15)",
                boxShadow: "0 20px 50px rgba(153, 51, 0, 0.05)",
              }}
            >
              {/* Background design elements */}
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-gradient-to-br from-[#993300]/5 to-[#CC4400]/5 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-gradient-to-tr from-[#993300]/5 to-[#CC4400]/5 rounded-full blur-3xl pointer-events-none" />

              {/* Icon container */}
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-md"
                style={{
                  background: "linear-gradient(135deg, rgba(153, 51, 0, 0.08), rgba(204, 68, 0, 0.08))",
                  border: "1px solid rgba(153, 51, 0, 0.15)",
                }}
              >
                <FileText size={36} style={{ color: "#993300" }} />
              </motion.div>

              {/* Typography */}
              <h2
                className="text-3xl font-extrabold mb-4 tracking-tight"
                style={{ color: "rgb(79, 60, 42)" }}
              >
                Start Your Project Journey
              </h2>
              <p
                className="text-base max-w-lg mx-auto mb-8 leading-relaxed"
                style={{ color: "rgb(124, 94, 66)" }}
              >
                Every great project begins with a clear scope. Establish your project's objectives, success metrics, and team responsibilities to launch successfully.
              </p>

              {/* Feature Cards/Steps */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left mb-10">
                {[
                  {
                    title: "Aim & Vision",
                    desc: "Define core goals and target outcomes",
                    icon: "🎯"
                  },
                  {
                    title: "Success Factors",
                    desc: "Assign weights and target TRLs",
                    icon: "📊"
                  },
                  {
                    title: "Team Structure",
                    desc: "Clarify stakeholder roles & responsibilities",
                    icon: "👥"
                  },
                  {
                    title: "Milestones",
                    desc: "Map project start, end and checkpoints",
                    icon: "🗓️"
                  }
                ].map((step, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl flex items-start gap-3 transition-colors hover:bg-amber-50/20"
                    style={{
                      backgroundColor: "rgb(251, 247, 242)",
                      border: "1px solid rgba(153, 51, 0, 0.08)",
                    }}
                  >
                    <div className="text-xl p-1.5 bg-white rounded-lg shadow-sm border border-gray-100 flex items-center justify-center">{step.icon}</div>
                    <div>
                      <h4 className="font-bold text-sm" style={{ color: "rgb(79, 60, 42)" }}>{step.title}</h4>
                      <p className="text-xs mt-0.5" style={{ color: "rgb(124, 94, 66)" }}>{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Action Button */}
              {isLeader && (
                <motion.button
                  whileHover={{ scale: 1.02, translateY: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() =>
                    navigate(`/projects/${projectId}/charter/create`)
                  }
                  className="px-8 py-4 rounded-xl text-base font-semibold flex items-center justify-center gap-3 mx-auto transition-all"
                  style={{
                    background: "linear-gradient(135deg, #993300, #CC4400)",
                    color: "white",
                    boxShadow: "0 10px 25px rgba(153, 51, 0, 0.25)",
                  }}
                >
                  <Plus size={20} />
                  Create Project Charter
                </motion.button>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  // Show view mode
  return (
    <div style={containerStyle}>
      {/* Active Charter Warning Banner */}
      {showActiveCharterWarning && !isViewingSpecificVersion && (
        <div
          className="mb-4 p-4 rounded-lg flex items-start gap-3"
          style={{
            backgroundColor: "#FEF3C7",
            border: `1px solid rgba(245, 158, 11, 0.4)`,
          }}
        >
          <AlertCircle
            size={20}
            style={{ color: "#F59E0B" }}
            className="flex-shrink-0 mt-0.5"
          />
          <div className="flex-1">
            <p className="text-sm font-semibold" style={{ color: "#92400E" }}>
              ⚠️ No Active Accepted Charter
            </p>
            <p className="text-sm mt-1" style={{ color: "#92400E" }}>
              You don't have an ACCEPTED and ACTIVE charter version. Please
              accept a charter version and make it active to proceed with
              project operations.
            </p>
          </div>
        </div>
      )}

      <ProjectCharterView
        projectId={projectId!}
        projectName={projectName}
        userRole={userRole}
        state={state}
        displayVersion={safeDisplayVersion}
        onBackToDashboard={handleBackToDashboard}
        onCreateNewVersion={handleCreateNewVersion}
        onEditDraft={handleEditDraft}
        onViewVersion={handleViewVersion}
        onEditVersion={handleEditVersion}
        onAcceptVersion={handleAcceptVersion}
        onMakeActive={handleMakeActive}
        onDeleteVersion={handleDeleteVersion}
        projectMentors={projectMentors}
        onSendToReview={handleSendToReview}
        onReviewDecision={handleReviewDecision}
      />

      {/* Warning Modal */}
      <AnimatePresence>
        {warningModal.isOpen && (
          <div className="fixed inset-0 flex items-center justify-center z-[9999] p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setWarningModal(prev => ({ ...prev, isOpen: false }))}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative bg-white rounded-2xl border border-gray-300 shadow-2xl p-6 max-w-md w-full overflow-hidden text-center z-10"
            >
              <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-4 text-amber-600">
                <span className="text-2xl font-bold">⚠️</span>
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">
                {warningModal.title}
              </h3>
              <p className="text-sm text-gray-600 mb-6 leading-relaxed">
                {warningModal.description}
              </p>
              <button
                onClick={() => setWarningModal(prev => ({ ...prev, isOpen: false }))}
                className="w-full px-4 py-2 bg-gradient-to-r from-[#993300] to-[#CC4400] text-white rounded-xl text-sm font-semibold hover:shadow-lg transition-all"
              >
                Ok, Got it
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProjectCharter;
