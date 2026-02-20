// src/pages/User/Dashboard/index.tsx
import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Header from "@/pages/User/Dashboard/header";
import EmptyState from "@/pages/User/Dashboard/emptyState";
import LoadingState from "@/pages/User/Dashboard/loadingState";
import ProjectsSection from "@/pages/User/Dashboard/projectsSection";
import InvitationsSection from "@/pages/User/Dashboard/invitationSection";
import TaskStats from "@/pages/User/Dashboard/taskStats";
import CreateProjectModal from "@/pages/User/Dashboard/createProjectModal";
import JoinProjectModal from "@/pages/User/Dashboard/joinProjectModal";
import ProjectDetailsModal from "@/pages/User/Dashboard/projectDetailsModal";
import { getMyProjects, registerProject } from "@/services/pis.service";
import { getMypersonalTasks } from "@/services/tms.service";
import {
  DashboardProject,
  JoinRequest,
  Invitation,
  Task,
  ApiTask,
} from "@/pages/User/Dashboard/types";
import { useAuth } from "@/hooks/useAuth";

// ============ MOCK DATA ============

// Mock Join Requests - Sent by user to join projects
const MOCK_SENT_REQUESTS: JoinRequest[] = [
  {
    id: "req1",
    projectId: "proj1",
    projectTitle: "E-commerce Platform",
    projectName: "E-commerce Platform",
    Teamname: "Web Warriors",
    teamName: "Web Warriors",
    projectCategory: "Software",
    category: "Software",
    memberCount: 5,
    teamSize: 5,
    status: "pending",
    sentAt: "2024-01-10T10:30:00Z",
    createdAt: "2024-01-10T10:30:00Z",
    message: "I have 5 years of React experience and would love to contribute to your e-commerce platform.",
    userId: "user1",
    userName: "Alex Chen",
    userEmail: "alex.chen@example.com",
    requestedRole: "Frontend Developer",
  },
  {
    id: "req2",
    projectId: "proj2",
    projectTitle: "Smart Home System",
    projectName: "Smart Home System",
    Teamname: "IoT Innovators",
    teamName: "IoT Innovators",
    projectCategory: "IoT",
    category: "IoT",
    memberCount: 8,
    teamSize: 8,
    status: "accepted",
    sentAt: "2024-01-05T14:15:00Z",
    createdAt: "2024-01-05T14:15:00Z",
    message: "I specialize in embedded systems and IoT protocols.",
    userId: "user1",
    userName: "Alex Chen",
    userEmail: "alex.chen@example.com",
    requestedRole: "IoT Engineer",
  },
  {
    id: "req3",
    projectId: "proj3",
    projectTitle: "Mobile Banking App",
    projectName: "Mobile Banking App",
    Teamname: "FinTech Solutions",
    teamName: "FinTech Solutions",
    projectCategory: "Software",
    category: "Software",
    memberCount: 12,
    teamSize: 12,
    status: "rejected",
    sentAt: "2024-01-02T09:45:00Z",
    createdAt: "2024-01-02T09:45:00Z",
    message: "Experienced in React Native and secure payment integrations.",
    userId: "user1",
    userName: "Alex Chen",
    userEmail: "alex.chen@example.com",
    requestedRole: "Mobile Developer",
  },
];

// Mock Invitations - Received by user to join projects
const MOCK_RECEIVED_INVITATIONS: Invitation[] = [
  {
    id: "inv1",
    projectId: "proj4",
    projectTitle: "AI Chatbot",
    projectName: "AI Chatbot",
    Teamname: "AI Enthusiasts",
    teamName: "AI Enthusiasts",
    projectCategory: "Software+IoT",
    category: "Software+IoT",
    memberCount: 6,
    teamSize: 6,
    status: "pending",
    invitedAt: "2024-01-12T11:20:00Z",
    sentAt: "2024-01-12T11:20:00Z",
    createdAt: "2024-01-12T11:20:00Z",
    message: "We're building a cutting-edge AI assistant and need your NLP expertise!",
    invitedBy: "John Smith",
    senderName: "John Smith",
    inviterId: "user42",
    role: "NLP Engineer",
  },
  {
    id: "inv2",
    projectId: "proj5",
    projectTitle: "Robotics Project",
    projectName: "Robotics Project",
    Teamname: "Robot Masters",
    teamName: "Robot Masters",
    projectCategory: "Hardware+Software+Iot",
    category: "Hardware+Software+Iot",
    memberCount: 10,
    teamSize: 10,
    status: "pending",
    invitedAt: "2024-01-08T16:40:00Z",
    sentAt: "2024-01-08T16:40:00Z",
    createdAt: "2024-01-08T16:40:00Z",
    message: "Your robotics background would be perfect for our autonomous navigation system.",
    invitedBy: "Jane Doe",
    senderName: "Jane Doe",
    inviterId: "user43",
    role: "Robotics Engineer",
  },
  {
    id: "inv3",
    projectId: "proj6",
    projectTitle: "Cloud Migration",
    projectName: "Cloud Migration",
    Teamname: "Cloud Ninjas",
    teamName: "Cloud Ninjas",
    projectCategory: "Software",
    category: "Software",
    memberCount: 7,
    teamSize: 7,
    status: "accepted",
    invitedAt: "2024-01-03T13:15:00Z",
    sentAt: "2024-01-03T13:15:00Z",
    createdAt: "2024-01-03T13:15:00Z",
    message: "Join us in migrating enterprise applications to AWS.",
    invitedBy: "Mike Johnson",
    senderName: "Mike Johnson",
    inviterId: "user44",
    role: "DevOps Engineer",
  },
  {
    id: "inv4",
    projectId: "proj7",
    projectTitle: "Data Visualization",
    projectName: "Data Visualization",
    Teamname: "Data Wizards",
    teamName: "Data Wizards",
    projectCategory: "Software",
    category: "Software",
    memberCount: 4,
    teamSize: 4,
    status: "declined",
    invitedAt: "2023-12-28T10:00:00Z",
    sentAt: "2023-12-28T10:00:00Z",
    createdAt: "2023-12-28T10:00:00Z",
    message: "Looking for a D3.js expert to build interactive dashboards.",
    invitedBy: "Sarah Williams",
    senderName: "Sarah Williams",
    inviterId: "user45",
    role: "Frontend Developer",
  },
];

// ============ DASHBOARD COMPONENT ============

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { refreshUserProjectsCount } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [userHasProjects, setUserHasProjects] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [teamName, setTeamName] = useState("");
  const [projectTitle, setProjectTitle] = useState("");
  const [projectCategory, setProjectCategory] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [projects, setProjects] = useState<DashboardProject[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  
  // Updated state types
  const [sentRequests, setSentRequests] = useState<JoinRequest[]>([]);
  const [receivedInvitations, setReceivedInvitations] = useState<Invitation[]>([]);
  const [selectedProject, setSelectedProject] = useState<DashboardProject | JoinRequest | Invitation | null>(null);
  const [selectedProjectType, setSelectedProjectType] = useState<"myProject" | "joinRequest" | "invitation">("myProject");
  const [showProjectDetails, setShowProjectDetails] = useState(false);

  const handleProjectClick = useCallback((project: DashboardProject) => {
    navigate(`/projects/${project.id}`);
  }, [navigate]);

  const handleJoinRequestClick = useCallback((request: JoinRequest) => {
    setSelectedProject(request);
    setSelectedProjectType("joinRequest");
    setShowProjectDetails(true);
  }, []);

  const handleInvitationClick = useCallback((invitation: Invitation) => {
    setSelectedProject(invitation);
    setSelectedProjectType("invitation");
    setShowProjectDetails(true);
  }, []);

  const handleAcceptInvitation = useCallback(async (invitationId: string) => {
    try {
      // API call to accept invitation
      console.log("Accepting invitation:", invitationId);
      
      // Update local state
      setReceivedInvitations(prev => 
        prev.map(inv => 
          inv.id === invitationId 
            ? { ...inv, status: "accepted" as const } 
            : inv
        )
      );
      
      // Refresh projects after accepting
      const projectsRes = await getMyProjects();
      const projectData: DashboardProject[] = projectsRes.data.data || [];
      const normalizedData = projectData.map((project) => ({
        ...project,
        memberCount: typeof project.memberCount === "number" ? project.memberCount : 1,
        progress: Math.floor(Math.random() * 100) + 1,
      }));
      setProjects(normalizedData);
      setUserHasProjects(normalizedData.length > 0);
      
      // Refresh the projects count in auth context
      await refreshUserProjectsCount();
      
    } catch (err) {
      console.error("Failed to accept invitation", err);
    }
  }, [refreshUserProjectsCount]);

  const handleRejectInvitation = useCallback(async (invitationId: string) => {
    try {
      // API call to reject/decline invitation
      console.log("Rejecting invitation:", invitationId);
      
      // Update local state
      setReceivedInvitations(prev => 
        prev.map(inv => 
          inv.id === invitationId 
            ? { ...inv, status: "declined" as const } 
            : inv
        )
      );
    } catch (err) {
      console.error("Failed to reject invitation", err);
    }
  }, []);

  const handleCancelRequest = useCallback(async (requestId: string) => {
    try {
      // API call to cancel join request
      console.log("Canceling request:", requestId);
      
      // Update local state
      setSentRequests(prev => 
        prev.map(req => 
          req.id === requestId 
            ? { ...req, status: "rejected" as const } 
            : req
        )
      );
    } catch (err) {
      console.error("Failed to cancel request", err);
    }
  }, []);

  const handleCreateProjectSubmit = useCallback(async () => {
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

      setShowCreateModal(false);
      setTeamName("");
      setProjectTitle("");
      setProjectCategory("");

      alert(`Project "${projectTitle}" created successfully!`);

      setUserHasProjects(true);
      
      // Refresh projects list
      const projectsRes = await getMyProjects();
      const projectData: DashboardProject[] = projectsRes.data.data || [];
      const normalizedData = projectData.map((project) => ({
        ...project,
        memberCount: typeof project.memberCount === "number" ? project.memberCount : 1,
        progress: Math.floor(Math.random() * 100) + 1,
      }));
      setProjects(normalizedData);
      
      // Refresh the projects count in auth context
      await refreshUserProjectsCount();
    } catch (err) {
      console.error(err);
      alert("Failed to create project");
    } finally {
      setIsCreating(false);
    }
  }, [teamName, projectTitle, projectCategory, refreshUserProjectsCount]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);

        const [projectsRes, tasksRes] = await Promise.all([
          getMyProjects(),
          getMypersonalTasks(),
        ]);

        // ============ PROJECTS ============
        const projectData: DashboardProject[] = projectsRes.data.data || [];
        const normalizedProjects = projectData.map((project) => ({
          ...project,
          memberCount: typeof project.memberCount === "number" ? project.memberCount : 1,
          progress: Math.floor(Math.random() * 100) + 1,
        }));

        setProjects(normalizedProjects);
        setUserHasProjects(normalizedProjects.length > 0);

        // ============ TASKS ============
        const apiTasks: ApiTask[] = tasksRes.data.data || [];
        const formattedTasks: Task[] = apiTasks.map((task) => ({
          id: task.id,
          title: task.title,
          description: task.description || "",
          expectedOutcome: Array.isArray(task.expectedOutcome) ? task.expectedOutcome : [],
          status: (task.status?.toLowerCase() as Task["status"]) || "assigned",
          priority: (task.priority?.toLowerCase() as Task["priority"]) || "medium",
          assignee: "You",
          assigneeIds: [task.assigneeIds],
          startDate: task.startDate,
          deadline: task.deadline,
          duration: task.duration || 0,
          csfId: task.csfId || "",
          createdAt: task.createdAt,
          tags: task.tags || [],
        }));

        setTasks(formattedTasks);

        // ============ INVITATIONS & REQUESTS ============
        // In a real app, you'd fetch these from your API
        // For now, using mock data with proper normalization
        setSentRequests(MOCK_SENT_REQUESTS);
        setReceivedInvitations(MOCK_RECEIVED_INVITATIONS);

      } catch (err) {
        console.error("Failed to fetch dashboard data", err);
        setTasks([]);
        setProjects([]);
        setUserHasProjects(false);
        setSentRequests([]);
        setReceivedInvitations([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (isLoading) {
    return <LoadingState />;
  }

  const renderContent = () => {
    if (!userHasProjects) {
      return (
        <EmptyState
          setShowJoinModal={setShowJoinModal}
          setShowCreateModal={setShowCreateModal}
        />
      );
    }

    return (
      <div className="min-h-screen bg-gradient-to-br from-[#FAF0E6] via-white to-[#F5DEB3] p-4 md:p-6">
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 -right-20 w-96 h-96 bg-gradient-to-r from-[#8B4513]/5 to-[#D2691E]/5 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 -left-20 w-96 h-96 bg-gradient-to-r from-[#228B22]/5 to-[#32CD32]/5 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto relative">
          <Header
            setShowJoinModal={setShowJoinModal}
            setShowCreateModal={setShowCreateModal}
          />

          {/* Your Projects Section */}
          <ProjectsSection
            projects={projects}
            navigate={navigate}
            setShowCreateModal={setShowCreateModal}
            onProjectClick={handleProjectClick}
          />

          {/* Task Management Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-8"
          >
            <TaskStats tasks={tasks} />
          </motion.div>

          {/* Invitations Section - Now with proper JoinRequest and Invitation types */}
          <InvitationsSection
            sentInvitations={sentRequests}
            receivedInvitations={receivedInvitations}
            onProjectClick={(item) => {
              if ('invitedBy' in item) {
                handleInvitationClick(item as Invitation);
              } else {
                handleJoinRequestClick(item as JoinRequest);
              }
            }}
            onAcceptInvitation={handleAcceptInvitation}
            onRejectInvitation={handleRejectInvitation}
            onCancelRequest={handleCancelRequest}
          />
        </div>
      </div>
    );
  };

  return (
    <>
      {renderContent()}

      {/* Project Details Modal - Now supports all three types */}
      <ProjectDetailsModal
        project={selectedProject}
        isOpen={showProjectDetails}
        onClose={() => setShowProjectDetails(false)}
        type={selectedProjectType}
      />

      {/* Create Project Modal */}
      <CreateProjectModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        teamName={teamName}
        setTeamName={setTeamName}
        projectTitle={projectTitle}
        setProjectTitle={setProjectTitle}
        projectCategory={projectCategory}
        setProjectCategory={setProjectCategory}
        isCreating={isCreating}
        setIsCreating={setIsCreating}
        handleCreateProjectSubmit={handleCreateProjectSubmit}
      />

      {/* Join Project Modal */}
      <JoinProjectModal
        isOpen={showJoinModal}
        onClose={() => setShowJoinModal(false)}
        isJoining={isJoining}
        setIsJoining={setIsJoining}
        setUserHasProjects={setUserHasProjects}
      />
    </>
  );
};

export default Dashboard;