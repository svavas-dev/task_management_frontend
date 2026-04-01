import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronRight, Shield } from 'lucide-react';
import { colors, UserRole, ProjectCharterState, CharterVersion, CharterStatus, Stakeholder } from './types';
import { ProjectCharterView } from '@/pages/ProjectLeader/ProjectCharter/projectCharterView';
import { CharterEditor } from '@/pages/ProjectLeader/ProjectCharter/charterEditor';
import {
  getProjectById,
  createProjectCharter,
  getProjectCharterVersions,
  createNewCharterVersion,
  updatecharterVersion,
  getCharterVersionById,
  acceptCharterVersion
} from "@/services/pis.service";

const ProjectCharter: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [userRole, setUserRole] = useState<UserRole>('MEMBER');
  const [projectName, setProjectName] = useState('Project');

  const [state, setState] = useState<ProjectCharterState>({
    activeVersionId: null,
    versions: [],
    isLoading: false,
    error: null
  });

  const [showEditor, setShowEditor] = useState(false);
  const [editingVersionId, setEditingVersionId] = useState<string | null>(null);
  const [viewingVersionId, setViewingVersionId] = useState<string | null>(null);
  const [isCreatingNewVersion, setIsCreatingNewVersion] = useState(false);

  const loadCharterData = async (projectId: string) => {
    try {
      setState(prev => ({ ...prev, isLoading: true }));

      const versionsRes = await getProjectCharterVersions(projectId);

      interface BackendVersion {
        id: string;
        versionNumber: number;
        validationStatus: CharterStatus;
        projectAim: string;
        stakeholders: Stakeholder[];
        csfs?: Array<{
          id: string;
          objective: string;
          targetOutcome: string;
          weight: number;
          projectedTRL: number;
          startDate: string;
          endDate: string;
          projectedBudget: number;
        }>;
        risksAndChallenges: string;
        approvalDate: string;
        createdBy: string;
        createdAt: string;
        updatedAt: string;
        projectstart?: string;
        projectend?: string;
      }

      const versions = (versionsRes.data.versions as BackendVersion[]).map((v) => ({
        id: v.id,
        version: `v${v.versionNumber}`,
        versionNumber: v.versionNumber,
        status: v.validationStatus || "DRAFT",
        projectAim: v.projectAim || "",
        stakeholders: v.stakeholders || [],
        successFactors: (v.csfs || []).map((csf) => ({
          id: csf.id,
          objective: csf.objective || "",
          keyDeliverables: csf.targetOutcome || "",
          weight: Number(csf.weight) || 0,
          trl: Number(csf.projectedTRL) || 1,
          startDate: csf.startDate || "",
          deadline: csf.endDate || "",
          budget: Number(csf.projectedBudget) || 0,
        })),
        risksAndChallenges: v.risksAndChallenges || "",
        approvalDate: v.approvalDate || "",
        createdBy: v.createdBy || "",
        createdAt: v.createdAt,
        updatedAt: v.updatedAt || v.createdAt,
        versionDate: new Date(v.createdAt).toLocaleDateString(),
        validationFeedback: [],
        projectstart: v.projectstart,
        projectend: v.projectend,
      }));

      setState({
        activeVersionId: versionsRes.data.activeVersionId,
        versions,
        isLoading: false,
        error: null
      });

    } catch (err) {
      console.error("Failed to load charter", err);
      setState({
        activeVersionId: null,
        versions: [],
        isLoading: false,
        error: "Failed to load charter"
      });
    }
  };

  useEffect(() => {
    if (!projectId) {
      navigate('/projects');
      return;
    }

    const fetchProjectData = async () => {
      try {
        setIsLoading(true);


        const res = await getProjectById(projectId);

        const { data, role } = res.data;

        const projectRole = role?.projectRole;

        setProjectName(data.projectTitle || data.Teamname || "Project");

        const normalizedRole = String(projectRole || "").toLowerCase();

        if (normalizedRole === "leader") setUserRole("LEADER");
        else if (normalizedRole === "co_leader") setUserRole("CO_LEADER");
        else setUserRole("MEMBER");

        await loadCharterData(projectId);

      } catch (err) {
        console.error("Failed to load project", err);
        navigate("/projects");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProjectData();
  }, [projectId, navigate]);

  const handleBackToDashboard = () => {
    navigate(`/projects/${projectId}`);
  };

  const handleCreateNewVersion = () => {
    const acceptedVersion = state.versions.find(v => v.status === "ACCEPTED");

    if (!acceptedVersion && state.versions.length > 0) {
      alert("You must accept a version before creating a new one.");
      return;
    }

    setEditingVersionId(null);
    setIsCreatingNewVersion(true);
    setShowEditor(true);
    setViewingVersionId(null);
  };

  const handleEditDraft = () => {
    const draftVersion = state.versions.find(v => v.status === 'DRAFT');
    if (draftVersion) {
      setEditingVersionId(draftVersion.id);
      setIsCreatingNewVersion(false);
      setShowEditor(true);
    }
  };

  const handleViewVersion = async (versionId: string) => {
    try {
      setState(prev => ({ ...prev, isLoading: true }));

      const res = await getCharterVersionById(versionId);
      const v = res.data.version;

      interface BackendVersion {
        id: string;
        versionNumber: number;
        validationStatus: CharterStatus;
        projectAim: string;
        stakeholders: Stakeholder[];
        csfs?: Array<{
          id: string;
          objective: string;
          targetOutcome: string;
          weight: number;
          projectedTRL: number;
          startDate: string;
          endDate: string;
          projectedBudget: number;
        }>;
        risksAndChallenges: string;
        approvalDate: string;
        createdBy: string;
        createdAt: string;
        updatedAt: string;
        projectstart?: string;
        projectend?: string;
      }

      const backendVersion = v as BackendVersion;

      const formatted: CharterVersion = {
        id: backendVersion.id,
        version: `v${backendVersion.versionNumber}`,
        versionNumber: backendVersion.versionNumber,
        status: backendVersion.validationStatus,
        projectAim: backendVersion.projectAim || "",
        stakeholders: backendVersion.stakeholders || [],
        successFactors: (backendVersion.csfs || []).map((csf) => ({
          id: csf.id,
          objective: csf.objective || "",
          keyDeliverables: csf.targetOutcome || "",
          weight: Number(csf.weight) || 0,
          trl: Number(csf.projectedTRL) || 1,
          startDate: csf.startDate || "",
          deadline: csf.endDate || "",
          budget: Number(csf.projectedBudget) || 0,
        })),
        risksAndChallenges: backendVersion.risksAndChallenges || "",
        approvalDate: backendVersion.approvalDate || "",
        createdBy: backendVersion.createdBy || "",
        createdAt: backendVersion.createdAt,
        updatedAt: backendVersion.updatedAt || backendVersion.createdAt,
        versionDate: new Date(backendVersion.createdAt).toLocaleDateString(),
        validationFeedback: [],
        projectstart: backendVersion.projectstart,
        projectend: backendVersion.projectend,
      };

      setState((prev): ProjectCharterState => ({
        ...prev,
        versions: prev.versions.map(ver =>
          ver.id === versionId ? formatted : ver
        ),
        isLoading: false,
      }));

      setViewingVersionId(versionId);
      setShowEditor(false);

    } catch (err) {
      console.error("Failed to fetch version", err);
      setState(prev => ({ ...prev, isLoading: false }));
    }
  };

  const handleEditVersion = (versionId: string) => {
    const version = state.versions.find(v => v.id === versionId);
    if (version?.status === 'DRAFT') {
      setEditingVersionId(versionId);
      setIsCreatingNewVersion(false);
      setShowEditor(true);
    }
  };

  const handleAcceptVersion = async (versionId: string) => {
    try {
      setState(prev => ({ ...prev, isLoading: true }));

      await acceptCharterVersion(versionId);

      // Refresh data after accepting
      await loadCharterData(projectId!);
      setViewingVersionId(null);

    } catch (err) {
      console.error("Failed to accept version", err);
      alert("Failed to accept charter version");
    } finally {
      setState(prev => ({ ...prev, isLoading: false }));
    }
  };

  const handleMakeActive = (versionId: string) => {
    const version = state.versions.find(v => v.id === versionId);
    if (version?.status === 'ACCEPTED') {
      setState(prev => ({ ...prev, activeVersionId: versionId }));
      setViewingVersionId(null);
    }
  };

  const handleDeleteVersion = (versionId: string) => {
    const version = state.versions.find(v => v.id === versionId);
    if (version?.status === 'DRAFT') {
      setState(prev => ({
        ...prev,
        versions: prev.versions.filter(v => v.id !== versionId)
      }));
    }
  };

  const handleSubmitCharter = async (data: Partial<CharterVersion>) => {
    if (!projectId) return;

    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));

      if (editingVersionId && !isCreatingNewVersion) {
        await updatecharterVersion(editingVersionId, data);
      }
      else if (!state.activeVersionId) {
        await createProjectCharter(projectId, data);
      }
      else if (isCreatingNewVersion) {
        const acceptedVersion = state.versions.find(v => v.status === "ACCEPTED");

        if (!acceptedVersion) {
          throw new Error("Cannot create new version: No ACCEPTED version exists.");
        }

        const res = await createNewCharterVersion(acceptedVersion.id);
        const newVersionId = res.data.versionId;

        await updatecharterVersion(newVersionId, data);
      }

      await loadCharterData(projectId);
      setShowEditor(false);
      setEditingVersionId(null);
      setIsCreatingNewVersion(false);

    } catch (err) {
      console.error("Charter submission failed", err);
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: "Failed to submit charter"
      }));
    }
  };

  const handleCancelEdit = () => {
    setShowEditor(false);
    setEditingVersionId(null);
    setIsCreatingNewVersion(false);
  };

  const activeVersion = state.versions.find(v => v.id === state.activeVersionId);
  const viewingVersion = viewingVersionId ? state.versions.find(v => v.id === viewingVersionId) : null;

  const displayVersion = viewingVersion || activeVersion;
  const safeDisplayVersion = displayVersion ? {
    ...displayVersion,
    successFactors: displayVersion.successFactors || [],
    stakeholders: displayVersion.stakeholders || [],
    validationFeedback: displayVersion.validationFeedback || [],
    risksAndChallenges: displayVersion.risksAndChallenges || '',
    projectAim: displayVersion.projectAim || '',
    approvalDate: displayVersion.approvalDate || '',
    version: displayVersion.version || 'v1',
    versionNumber: displayVersion.versionNumber || 1,
    status: displayVersion.status || 'DRAFT',
    createdBy: displayVersion.createdBy || '',
    createdAt: displayVersion.createdAt || new Date().toISOString(),
    id: displayVersion.id,
    updatedAt: displayVersion.updatedAt || new Date().toISOString(),
    projectstart: displayVersion.projectstart,
    projectend: displayVersion.projectend,
    isActive: displayVersion.id === state.activeVersionId,
  } : null;

  if (isLoading) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: colors.background }}>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="relative">
              <div className="w-16 h-16 border-3 rounded-full animate-spin"
                style={{
                  borderColor: `${colors.primary.DEFAULT}20`,
                  borderTopColor: colors.primary.DEFAULT
                }}
              />
            </div>
            <p className="mt-4 text-sm" style={{ color: colors.neutral[500] }}>Loading charter...</p>
          </div>
        </div>
      </div>
    );
  }

  if (userRole === 'MEMBER') {
    return (
      <div className="min-h-screen p-8" style={{ backgroundColor: colors.background }}>
        <div className="max-w-md mx-auto mt-16">
          <div className="bg-white rounded-2xl border p-8 text-center" style={{ borderColor: colors.divider }}>
            <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
              style={{ backgroundColor: colors.danger.soft }}
            >
              <Shield size={32} style={{ color: colors.danger.DEFAULT }} />
            </div>
            <h2 className="text-xl font-light mb-2" style={{ color: colors.neutral[800] }}>Access Restricted</h2>
            <p className="text-sm mb-6" style={{ color: colors.neutral[500] }}>
              Only project leaders and co-leaders can view the project charter.
            </p>
            <button
              onClick={handleBackToDashboard}
              className="px-6 py-2 rounded-lg text-sm font-medium transition-all hover:shadow-md"
              style={{
                backgroundColor: colors.primary.DEFAULT,
                color: 'white'
              }}
            >
              Return to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (showEditor) {
    return (
      <div className="min-h-screen p-8" style={{ backgroundColor: colors.background }}>
        <div className="max-w-4xl mx-auto">
          <button
            onClick={handleCancelEdit}
            className="flex items-center text-sm mb-6 transition-colors hover:opacity-80"
            style={{ color: colors.neutral[500] }}
          >
            <ArrowLeft size={16} className="mr-2" />
            Back to Charter
          </button>
          <CharterEditor
            initialData={editingVersionId ? state.versions.find(v => v.id === editingVersionId) : undefined}
            userRole={userRole}
            isCreatingNewVersion={isCreatingNewVersion}
            onSubmit={handleSubmitCharter}
            onCancel={handleCancelEdit}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background }}>
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 mb-6 text-sm">
          <button
            onClick={handleBackToDashboard}
            className="transition-colors hover:opacity-80"
            style={{ color: colors.neutral[500] }}
          >
            Projects
          </button>
          <ChevronRight size={14} style={{ color: colors.neutral[400] }} />
          <span style={{ color: colors.neutral[700] }}>{projectName}</span>
          <ChevronRight size={14} style={{ color: colors.neutral[400] }} />
          <span style={{ color: colors.neutral[900] }}>Charter</span>
        </div>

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
        />
      </div>
    </div>
  );
};

export default ProjectCharter;