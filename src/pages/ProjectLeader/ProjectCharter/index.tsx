import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  FileText, 
  Edit, 
  Plus, 
  History,
  Lock,
  Shield,
  BarChart
} from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import CharterHeader from '@/pages/ProjectLeader/ProjectCharter/charterHeader';
import CharterContent from '@/pages/ProjectLeader/ProjectCharter/charterContent';
import VersionList from '@/pages/ProjectLeader/ProjectCharter/versionList';
import CharterEditor from '@/pages/ProjectLeader/ProjectCharter/charterEditor';
import ValidationPanel from '@/pages/ProjectLeader/ProjectCharter/validationPanel';
import { 
  CharterVersion, 
  ProjectCharterState 
} from '@/pages/ProjectLeader/ProjectCharter/types';
import {
  getProjectById,
  createProjectCharter,
  getProjectCharterVersions,
  createNewCharterVersion,
  updatecharterVersion,
getCharterVersionById
} from "@/services/pis.service";

const ProjectCharterPage: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [userRole, setUserRole] = useState<'LEADER' | 'CO_LEADER' | 'MEMBER'>('MEMBER');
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

      // Normalize backend data with safe defaults

      // Also normalize any other versions if they exist
  const versions = versionsRes.data.versions.map((v: any) => ({
  id: v.id,
  version: `v${v.versionNumber}`,
  versionNumber: v.versionNumber,
  status: v.validationStatus || "DRAFT",
  projectAim: v.projectAim || "",
  stakeholders: v.stakeholders || [],
  successFactors: (v.csfs || []).map((csf: any) => ({
  id: csf.id,
  objective: csf.objective || "",
  keyDeliverables: csf.targetOutcome || "",

  weight: Number(csf.weight) || 0,
  trl: Number(csf.projectedTRL) || 1,

  startDate: csf.projectedTimeline?.start || "",
  deadline: csf.projectedTimeline?.end || "",

  budget: Number(csf.projectedBudget) || 0,
})),

  risksAndChallenges: v.risksAndChallenges || "",
  sponsor: v.sponsor || "",
  approvalDate: v.approvalDate || "",
  createdBy: v.createdBy || "",
  createdAt: v.createdAt,
  versionDate: new Date(v.createdAt).toLocaleDateString(),
  validationFeedback: [],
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

        setProjectName(data.projectTitle || data.Teamname || "Project");

        const normalizedRole = role.toLowerCase();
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

    // 🔥 Fetch full version from backend
    const res = await getCharterVersionById(versionId);
    const v = res.data.version;

    // 🧠 Convert backend → frontend shape EXACTLY matching CharterVersion type
    const formatted: CharterVersion = {
      id: v.id,
      version: `v${v.versionNumber}`,
      versionNumber: v.versionNumber,
      status: v.validationStatus,
      projectAim: v.projectAim || "",
      stakeholders: v.stakeholders || [],
    successFactors: (v.csfs || []).map((csf: any) => ({
  id: csf.id,
  objective: csf.objective || "",
  keyDeliverables: csf.targetOutcome || "",

  weight: Number(csf.weight) || 0,
  trl: Number(csf.projectedTRL) || 1,

  startDate: csf.projectedTimeline?.start || "",
  deadline: csf.projectedTimeline?.end || "",

  budget: Number(csf.projectedBudget) || 0,
})),

      risksAndChallenges: v.risksAndChallenges || "",
      sponsor: v.sponsor || "",
      approvalDate: v.approvalDate || "",
      createdBy: v.createdBy || "",
      createdAt: v.createdAt,
      updatedAt: v.updatedAt || v.createdAt, // ⭐ REQUIRED BY TYPE
      versionDate: new Date(v.createdAt).toLocaleDateString(),
      validationFeedback: [], // system-generated later
    };

    // 🧩 Replace version inside state
    setState((prev): ProjectCharterState => ({
      ...prev,
      versions: prev.versions.map(ver =>
        ver.id === versionId ? formatted : ver
      ),
      isLoading: false,
    }));

    // 👁️ Switch to viewing mode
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

      // CASE 1: Editing an existing DRAFT
      if (editingVersionId && !isCreatingNewVersion) {
        // Use update API for existing draft
        await updatecharterVersion(editingVersionId, data);
      }
      // CASE 2: First EVER charter (no versions exist)
      else if (!state.activeVersionId) {
        await createProjectCharter(projectId, data);
      }
      // CASE 3: Creating NEW version from ACCEPTED version
      else if (isCreatingNewVersion) {
        const acceptedVersion = state.versions.find(v => v.status === "ACCEPTED");

        if (!acceptedVersion) {
          throw new Error("Cannot create new version: No ACCEPTED version exists.");
        }

        // Step 1: Clone accepted version
        const res = await createNewCharterVersion(acceptedVersion.id);
        const newVersionId = res.data.versionId;

        // Step 2: Save user's edits into that new draft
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
  const isLeader = userRole === 'LEADER' || userRole === 'CO_LEADER';

  // Create a safe version object with guaranteed arrays
  const displayVersion = viewingVersion || activeVersion;
  const safeDisplayVersion = displayVersion ? {
    ...displayVersion,
    successFactors: displayVersion.successFactors || [],
    stakeholders: displayVersion.stakeholders || [],
    validationFeedback: displayVersion.validationFeedback || [],
    risksAndChallenges: displayVersion.risksAndChallenges || '',
    projectAim: displayVersion.projectAim || '',
    sponsor: displayVersion.sponsor || '',
    approvalDate: displayVersion.approvalDate || '',
    version: displayVersion.version || 'v1',
    versionNumber: displayVersion.versionNumber || 1,
    status: displayVersion.status || 'DRAFT',
    createdBy: displayVersion.createdBy || '',
    createdAt: displayVersion.createdAt || new Date().toISOString(),
    id: displayVersion.id
  } : null;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading project charter...</p>
        </div>
      </div>
    );
  }

  // Check if user has permission to access charter
  if (userRole === 'MEMBER') {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
        <div className="max-w-7xl mx-auto">
          <button
            onClick={handleBackToDashboard}
            className="flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300 mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </button>
          
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">Access Denied</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Only project leaders and co-leaders can access the project charter.
            </p>
            <button
              onClick={handleBackToDashboard}
              className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-medium rounded-lg hover:shadow-lg transition-shadow"
            >
              Return to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 1. FIRST check if we're in editor mode
  if (showEditor) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
        <div className="max-w-7xl mx-auto">
          <button
            onClick={handleCancelEdit}
            className="flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300 mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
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

  // 2. THEN check if no charter exists (empty state)
  if (!safeDisplayVersion) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
        <div className="max-w-7xl mx-auto">
          <button
            onClick={handleBackToDashboard}
            className="flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300 mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </button>
          
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">No Project Charter Found</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              This project doesn't have a charter yet. Create one to get started.
            </p>
            {isLeader && (
              <button
                onClick={handleCreateNewVersion}
                className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-medium rounded-lg hover:shadow-lg transition-shadow"
              >
                <Plus className="w-5 h-5 mr-2 inline" />
                Create Project Charter
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 3. Finally, render the normal charter view
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <button
              onClick={handleBackToDashboard}
              className="flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300 mb-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </button>
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-lg">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Project Charter</h1>
                <p className="text-gray-600 dark:text-gray-400">
                  {projectName} • {viewingVersion ? `Viewing: ${safeDisplayVersion.version}` : 'Active Charter'}
                </p>
              </div>
            </div>
          </div>

          {isLeader && !viewingVersion && (
            <div className="flex flex-wrap gap-3">
              {safeDisplayVersion?.status === 'DRAFT' && (
                <button
                  onClick={handleEditDraft}
                  className="px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white text-sm font-medium rounded-lg hover:shadow-lg transition-shadow flex items-center"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Draft
                </button>
              )}
              <button
                onClick={handleCreateNewVersion}
                className="px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-sm font-medium rounded-lg hover:shadow-lg transition-shadow flex items-center"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create New Version
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Charter Content */}
          <div className="lg:col-span-2 space-y-6">
            <>
              {/* Charter Header */}
              <CharterHeader
                charter={safeDisplayVersion}
                userRole={userRole}
                onCreateNewVersion={handleCreateNewVersion}
                onEditDraft={handleEditDraft}
              />

              {/* Charter Content */}
              <CharterContent 
                charter={safeDisplayVersion} 
                readOnly={!isLeader || safeDisplayVersion.status !== 'DRAFT'} 
              />

              {/* Validation Feedback */}
              {safeDisplayVersion.validationFeedback && safeDisplayVersion.validationFeedback.length > 0 && (
                <ValidationPanel 
                  validation={{
                    id: '1',
                    charterVersionId: safeDisplayVersion.id,
                    issues: safeDisplayVersion.validationFeedback,
                    smartScore: 65,
                    recommendations: ['Increase specificity in objectives', 'Balance CSF weights more evenly'],
                    validatedAt: new Date().toISOString(),
                    validatedBy: 'System Validator'
                  }} 
                />
              )}
            </>
          </div>

          {/* Right Column - Version History */}
          <div className="space-y-6">
            {/* Quick Stats */}
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                <BarChart className="w-5 h-5 mr-2 text-indigo-500" />
                Charter Stats
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Total Versions</span>
                  <span className="font-semibold text-gray-900 dark:text-white">{state.versions.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Active Version</span>
                  <span className="font-semibold text-indigo-600 dark:text-indigo-400">{safeDisplayVersion.version}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Status</span>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    safeDisplayVersion.status === 'ACCEPTED' ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300' :
                    safeDisplayVersion.status === 'DRAFT' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300' :
                    safeDisplayVersion.status === 'NEEDS_REVISION' ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300' :
                    'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300'
                  }`}>
                    {safeDisplayVersion.status.replace('_', ' ')}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Total CSFs</span>
                  <span className="font-semibold text-gray-900 dark:text-white">{safeDisplayVersion.successFactors.length}</span>
                </div>
              </div>
            </div>

            {/* Version History */}
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
                  <History className="w-5 h-5 mr-2 text-purple-500" />
                  Version History
                </h3>
                <span className="text-sm text-gray-500 dark:text-gray-500">
                  {state.versions.length} versions
                </span>
              </div>
              
              <VersionList
                versions={state.versions.map(v => ({
                  ...v,
                  successFactors: v.successFactors || [],
                  stakeholders: v.stakeholders || [],
                  validationFeedback: v.validationFeedback || []
                }))}
                activeVersionId={state.activeVersionId}
                userRole={userRole}
                onViewVersion={handleViewVersion}
                onEditVersion={handleEditVersion}
                onMakeActive={handleMakeActive}
                onDeleteVersion={handleDeleteVersion}
              />
            </div>

            {/* Help Card */}
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-xl border border-blue-100 dark:border-blue-800/30 p-6">
              <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center">
                <Shield className="w-5 h-5 mr-2 text-blue-500" />
                Charter Guidelines
              </h4>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li className="flex items-start">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5 mr-2"></div>
                  Only ACCEPTED versions can be made active
                </li>
                <li className="flex items-start">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5 mr-2"></div>
                  DRAFT versions can be edited or deleted
                </li>
                <li className="flex items-start">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5 mr-2"></div>
                  CSF weights must total 100%
                </li>
                {!isLeader && (
                  <li className="flex items-start text-yellow-600 dark:text-yellow-400">
                    <Lock className="w-4 h-4 mr-2 mt-0.5" />
                    View-only mode for members
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectCharterPage;