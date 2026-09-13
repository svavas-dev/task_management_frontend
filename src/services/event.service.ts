import axios from "axios";
import { toast } from "@/utils/toast";

const GATEWAY_URL = (
  import.meta.env.VITE_API_BASE_URL || "https://api.sthitih.com"
).replace(/\/+$/, "");
const EVENT_API_BASE_URL = `${GATEWAY_URL}/events-api`;

const eventApiClient = axios.create({
  baseURL: EVENT_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

eventApiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

eventApiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 403) {
      const serverMsg =
        error.response.data?.error?.message ||
        error.response.data?.message ||
        "Action not allowed: You do not have permission to perform this action.";
      toast.error(serverMsg, { id: "event-api-forbidden" });
    }
    return Promise.reject(error);
  }
);

export class EventService {
  // Invitation Verification & Acceptance
  static async verifyInvitation(
    token: string,
    params?: { eventId?: string | null; role?: string | null },
  ) {
    const query = new URLSearchParams();
    if (params?.eventId) query.set("eventId", params.eventId);
    if (params?.role) query.set("role", params.role);
    const queryString = query.toString() ? `?${query.toString()}` : "";
    const res = await eventApiClient.get(
      `/events/internal/invitations/verify/${token}${queryString}`,
    );
    return res.data?.data || res.data;
  }

  static async acceptInvitation(
    token: string,
    iamUserId?: string,
    eventId?: string | null,
    role?: string | null,
  ) {
    const res = await eventApiClient.post(
      "/events/internal/invitations/accept",
      { token, iamUserId, eventId, role },
    );
    return res.data;
  }

  // Events
  static async getEventDetails(id: string) {
    try {
      const res = await eventApiClient.get(`/events/${id}`);
      return res.data?.data || res.data;
    } catch {
      return null;
    }
  }

  static async getEventById(id: string) {
    return this.getEventDetails(id);
  }

  static async getAllEvents() {
    try {
      const eventsRes = await eventApiClient.get("/events").catch(() => null);
      return eventsRes?.data?.data || eventsRes?.data || [];
    } catch (err: any) {
      console.error("Failed to fetch all events:", err);
      return [];
    }
  }

  private static inFlightGetEvents: Promise<any[]> | null = null;
  private static cachedEventsData: { data: any[]; expires: number } | null =
    null;

  static clearCache() {
    this.cachedEventsData = null;
    this.inFlightGetEvents = null;
  }

  static async getEvents(forceRefresh: boolean = false) {
    if (forceRefresh) {
      this.clearCache();
    }
    // 1. Check in-memory 5-second cache to prevent rapid duplicate fetches
    if (this.cachedEventsData && Date.now() < this.cachedEventsData.expires) {
      return this.cachedEventsData.data;
    }

    // 2. Return pending in-flight promise if multiple components mount simultaneously
    if (this.inFlightGetEvents) {
      return this.inFlightGetEvents;
    }

    this.inFlightGetEvents = (async () => {
      try {
        const memRes = await eventApiClient
          .get("/events/my-memberships")
          .catch(() => null);
        const memberships = memRes?.data?.memberships || memRes?.data || [];

        if (!Array.isArray(memberships) || memberships.length === 0) {
          return [];
        }

        // Check if memberships are already hydrated with full event details from backend
        const isHydrated = memberships.some(
          (m: any) => m.name && m.name !== "Institution Workspace",
        );
        if (isHydrated) {
          return memberships.map((m: any) => ({
            ...m,
            id: m.eventId || m.id,
            name: m.eventName || m.name || "Hackathon / Event",
            role: m.role || "participant",
          }));
        }

        // Fallback: fetch all events only if memberships were not hydrated
        const eventsRes = await eventApiClient.get("/events").catch(() => null);
        const allEvents: any[] = eventsRes?.data?.data || eventsRes?.data || [];

        const memberRoleMap = new Map(
          memberships.map((m: any) => [m.eventId || m.event_id, m.role]),
        );
        const matchedEvents = allEvents
          .filter((e: any) => memberRoleMap.has(e.id))
          .map((e: any) => ({
            ...e,
            role: memberRoleMap.get(e.id) || e.role || "participant",
          }));

        if (matchedEvents.length > 0) {
          return matchedEvents;
        }

        return memberships.map((m: any) => ({
          id: m.eventId || m.event_id,
          name: m.eventName || m.event_name || "Hackathon / Event",
          description: `Active role: ${m.role || "participant"}`,
          role: m.role || "participant",
          type: "Hackathon",
          event_mode: "hybrid",
          start_date: new Date().toISOString(),
        }));
      } catch (err: any) {
        console.error("Failed to fetch events from backend:", err);
        return [];
      }
    })()
      .then((res) => {
        this.cachedEventsData = { data: res, expires: Date.now() + 5000 };
        return res;
      })
      .finally(() => {
        this.inFlightGetEvents = null;
      });

    return this.inFlightGetEvents;
  }

  static async getMyEvents() {
    return this.getEvents();
  }

  static async registerForEvent(id: string, formResponses: any) {
    const res = await eventApiClient.post(`/events/${id}/register`, {
      form_responses: formResponses,
    });
    return res.data?.data || res.data;
  }

  // Challenges / Problem Statements
  static async getChallenges(eventId: string) {
    const parsePsList = (psList: any[]) => {
      const seen = new Set<string>();
      const deduplicated = psList.filter((ps: any) => {
        const psCode = (ps.ps_id || ps.psId || ps.code || "")
          .trim()
          .toUpperCase();
        const psTitle = (ps.title || ps.name || "").trim().toLowerCase();
        const key = psCode ? `code::${psCode}` : `title::${psTitle}`;
        if (!key || seen.has(key)) return false;
        seen.add(key);
        return true;
      });

      return deduplicated.map((ps: any) => {
        const rawTitle = (ps.title || ps.name || "").trim();
        const rawTheme = (ps.theme || ps.domain || "").trim();
        const rawDesc = (ps.description || "").trim();

        let cleanTitle = rawTitle;
        let cleanTheme = rawTheme;

        if (
          rawDesc &&
          rawDesc !== "No description provided." &&
          rawDesc !== "Problem details provided in Excel."
        ) {
          if (
            !rawTitle ||
            rawTitle.toLowerCase().includes(rawTheme.toLowerCase()) ||
            rawTitle.toLowerCase().endsWith("innovation") ||
            rawDesc.length > rawTitle.length
          ) {
            cleanTitle = rawDesc;
          }
        }

        if (cleanTheme.endsWith(" Innovation"))
          cleanTheme = cleanTheme.replace(/ Innovation$/, "");

        const psCode = ps.ps_id || ps.psId || ps.code || "PS-Track";

        return {
          id: ps.id || ps.psId || ps.ps_id,
          code: psCode,
          ps_id: psCode,
          title: cleanTitle,
          domain: cleanTheme,
          category: ps.category || "Software",
          organization: ps.organization || ps.submittingDept,
          description: ps.description || cleanTitle,
          expected_solution: ps.expectedSolution || ps.expected_solution,
          allowed_submissions:
            ps.allowedSubmissions != null ? ps.allowedSubmissions : "Unlimited",
          last_submission_date: ps.lastSubmissionDate,
        };
      });
    };

    try {
      const res = await eventApiClient.get(
        `/events/${eventId}/problem-statements?status=published`,
      );
      const psList = res.data?.data;
      if (Array.isArray(psList) && psList.length > 0) {
        return parsePsList(psList);
      }
    } catch (err) {
      console.warn(
        "Failed to fetch published problem statements, trying direct problem-statements endpoint:",
        err,
      );
    }
    try {
      const res = await eventApiClient.get(
        `/events/${eventId}/problem-statements`,
      );
      const psList = res.data?.data || res.data;
      if (Array.isArray(psList) && psList.length > 0) {
        return parsePsList(psList);
      }
    } catch {}
    try {
      const res = await eventApiClient.get(`/challenges/${eventId}`);
      const cList = res.data?.data || res.data || [];
      return Array.isArray(cList) ? parsePsList(cList) : [];
    } catch (err) {
      return [];
    }
  }

  // Teams
  static async createTeam(eventId: string, name: string) {
    const res = await eventApiClient.post(`/teams/${eventId}/create`, { name });
    return res.data?.data || res.data;
  }

  static async joinTeam(inviteCode: string) {
    const res = await eventApiClient.post("/teams/join", {
      invite_code: inviteCode,
    });
    return res.data?.data || res.data;
  }

  static async getMyTeam(eventId: string, teamId?: string) {
    try {
      const res = await eventApiClient.get(`/teams/event/${eventId}/my`, {
        params: teamId ? { teamId } : {}
      });
      const payload = res.data?.data;
      if (payload && (payload.id || payload.name)) {
        return payload;
      }
      return null;
    } catch (err) {
      return null;
    }
  }

  static async getMyTeams(eventId: string) {
    try {
      const res = await eventApiClient.get(`/teams/event/${eventId}/my-teams`);
      return res.data?.data || [];
    } catch (err) {
      return [];
    }
  }

  static async leaveTeam(teamId: string, payload: { reason: string; replacementLeaderId?: string }) {
    const res = await eventApiClient.post(`/teams/${teamId}/leave`, payload);
    return res.data?.data || res.data;
  }

  static async selectChallenge(
    id: string,
    challengeId: string,
    psTitle?: string,
  ) {
    const res = await eventApiClient.patch(`/teams/${id}/challenge`, {
      challenge_id: challengeId,
      ps_title: psTitle,
    });
    return res.data?.data || res.data;
  }

  static async getTeamDetails(id: string) {
    const res = await eventApiClient.get(`/teams/${id}`);
    return res.data?.data || res.data;
  }

  static async submitProject(
    id: string,
    data: {
      submission_url: string;
      submission_pitch?: string;
      submission_repo?: string;
    },
  ) {
    const res = await eventApiClient.post(`/teams/${id}/submit`, data);
    return res.data?.data || res.data;
  }

  static async getMatchmakerList(eventId: string) {
    try {
      const res = await eventApiClient.get(`/teams/${eventId}/matchmaker`);
      return res.data?.data || res.data || [];
    } catch (err) {
      return [];
    }
  }

  // QA Threads
  static async getThreads(eventId: string) {
    try {
      const res = await eventApiClient.get(`/qa/${eventId}/threads`);
      return res.data?.data || res.data || [];
    } catch (err) {
      return [];
    }
  }

  static async createThread(
    eventId: string,
    title: string,
    content: string,
    category?: string,
  ) {
    const res = await eventApiClient.post(`/qa/${eventId}/threads`, {
      title,
      content,
      category,
    });
    return res.data?.data || res.data;
  }

  static async createReply(id: string, content: string) {
    const res = await eventApiClient.post(`/qa/threads/${id}/reply`, {
      content,
    });
    return res.data?.data || res.data;
  }

  static async resolveThread(id: string) {
    const res = await eventApiClient.patch(`/qa/threads/${id}/resolve`);
    return res.data?.data || res.data;
  }

  // Leaderboard
  static async getLeaderboard(eventId: string) {
    try {
      const res = await eventApiClient.get(`/events/${eventId}/leaderboard`);
      return res.data?.data || res.data || [];
    } catch (err) {
      return [];
    }
  }

  // Extended Team Profile Features
  static async updateTeamProfile(
    teamId: string,
    data: {
      name?: string;
      bio?: string;
      skills?: string[];
      logo_url?: string;
      availability?: any;
      meta_data?: any;
    },
  ) {
    const res = await eventApiClient.patch(`/teams/${teamId}/profile`, data);
    return res.data?.data || res.data;
  }

  // Open Vacancies Feed
  static async getOpenVacancies(eventId?: string) {
    try {
      const query = eventId ? `?event_id=${eventId}&post_type=event` : "";
      const res = await eventApiClient.get(`/events/job-posts/all${query}`);
      return res.data?.data || res.data || [];
    } catch (err) {
      console.warn("Failed to fetch job posts:", err);
      return [];
    }
  }

  // Team Invite Code Lookup
  static async lookupTeamByCode(code: string, eventId?: string) {
    try {
      const path = eventId
        ? `/events/${eventId}/teams/lookup?code=${encodeURIComponent(code)}`
        : `/events/workspace/teams/lookup?code=${encodeURIComponent(code)}`;
      const res = await eventApiClient.get(path);
      return res.data?.data || res.data;
    } catch (err) {
      return null;
    }
  }

  // Team Public Profile
  static async getTeamPublicProfile(eventId: string, teamId: string) {
    try {
      const res = await eventApiClient.get(
        `/events/${eventId}/teams/${teamId}/public-profile`,
      );
      return res.data?.data || res.data;
    } catch (err) {
      console.error("Failed to load team public profile:", err);
      return null;
    }
  }

  // Candidate Application Submission
  static async submitTeamApplication(
    eventId: string,
    teamId: string,
    data: {
      applicant_name: string;
      applicant_email: string;
      skills: string[];
      message: string;
      role_title?: string;
      job_post_id?: string;
    },
  ) {
    const res = await eventApiClient.post(
      `/events/${eventId}/teams/${teamId}/apply`,
      data,
    );
    return res.data?.data || res.data;
  }

  static async respondToTeamApplication(
    eventId: string,
    teamId: string,
    applicationId: string,
    action: "accept" | "reject",
    assignedRole?: string,
  ) {
    const res = await eventApiClient.post(
      `/events/${eventId}/teams/${teamId}/applications/${applicationId}/respond`,
      {
        action,
        assignedRole: assignedRole?.trim() || undefined,
        role: assignedRole?.trim() || undefined,
      },
    );
    return res.data?.data || res.data;
  }

  // Deliverables & Submissions Management (RESTful with Version Control & Feedback)
  static async getTeamSubmissions(eventId: string, teamId: string) {
    const res = await eventApiClient.get(
      `/events/${eventId}/teams/${teamId}/submissions`,
    );
    return res.data?.data || res.data || [];
  }

  static async uploadTeamSubmission(
    eventId: string,
    teamId: string,
    formData: FormData,
  ) {
    const res = await eventApiClient.post(
      `/events/${eventId}/teams/${teamId}/submissions`,
      formData,
      {
        headers: { "Content-Type": undefined },
      },
    );
    return res.data?.data || res.data;
  }

  static async submitSubmissionFeedback(
    eventId: string,
    teamId: string,
    submissionId: string,
    data: {
      action: "recommend_revision" | "accept" | "comment";
      feedback_text: string;
    },
  ) {
    const res = await eventApiClient.post(
      `/events/${eventId}/teams/${teamId}/submissions/${submissionId}/feedback`,
      data,
    );
    return res.data?.data || res.data;
  }

  static async addFeedbackQnAComment(
    eventId: string,
    teamId: string,
    submissionId: string,
    feedbackId: string,
    message: string,
  ) {
    const res = await eventApiClient.post(
      `/events/${eventId}/teams/${teamId}/submissions/${submissionId}/feedback/${feedbackId}/comments`,
      { message },
    );
    return res.data?.data || res.data;
  }

  static async getEvaluatorSubmissionsQueue(eventId: string) {
    const res = await eventApiClient.get(
      `/events/${eventId}/submissions/evaluation-queue`,
    );
    return res.data?.data || res.data || [];
  }

  static async deleteTeamSubmission(
    eventId: string,
    teamId: string,
    submissionId: string,
  ) {
    const res = await eventApiClient.delete(
      `/events/${eventId}/teams/${teamId}/submissions/${submissionId}`,
    );
    return res.data?.data || res.data;
  }

  // Marketing & Registration Dataset Verification
  static async verifyParticipantEmail(eventId: string, email: string) {
    try {
      const res = await eventApiClient.post(
        `/events/${eventId}/participants/verify-email`,
        { email },
      );
      return res.data?.data || res.data;
    } catch (err: any) {
      return {
        exists: false,
        message:
          err?.response?.data?.message ||
          "Email not found in event participant dataset.",
      };
    }
  }

  static async verifyMentorEmail(eventId: string, email: string) {
    try {
      const res = await eventApiClient.post(
        `/events/${eventId}/mentors/verify-email`,
        { email },
      );
      return res.data?.data || res.data;
    } catch (err: any) {
      return {
        exists: false,
        message:
          err?.response?.data?.message ||
          "Email not found in event mentor/faculty dataset.",
      };
    }
  }

  static async updateTeamProblemStatement(
    _eventId: string,
    teamId: string,
    challengeId: string,
    psTitle?: string,
  ) {
    try {
      const res = await eventApiClient.patch(`/teams/${teamId}/challenge`, {
        challenge_id: challengeId,
        ps_title: psTitle,
      });
      return res.data?.data || res.data;
    } catch {
      return null;
    }
  }

  static async addTeamMember(
    teamId: string,
    payload: {
      userId?: string;
      email?: string;
      role: string;
      is_leader?: boolean;
    },
  ) {
    const res = await eventApiClient.post(`/teams/${teamId}/members`, payload);
    return res.data?.data || res.data;
  }

  static async removeTeamMember(
    teamId: string,
    memberId: string,
    extra?: { email?: string; invitationId?: string; teamMemberId?: string },
  ) {
    const params = new URLSearchParams();
    if (extra?.email) params.set("email", extra.email);
    if (extra?.invitationId) params.set("invitationId", extra.invitationId);
    if (extra?.teamMemberId) params.set("teamMemberId", extra.teamMemberId);
    const queryString = params.toString() ? `?${params.toString()}` : "";
    const res = await eventApiClient.delete(
      `/teams/${teamId}/members/${memberId}${queryString}`,
      {
        data: extra,
      },
    );
    return res.data?.data || res.data;
  }

  static async removeMentor(teamId: string) {
    const res = await eventApiClient.delete(`/teams/${teamId}/mentor`);
    return res.data?.data || res.data;
  }

  static async sendCandidateInvite(
    _eventId: string,
    payload: {
      teamId: string;
      candidateEmail: string;
      candidateName?: string;
      roleTitle: string;
      message?: string;
    },
  ) {
    const res = await eventApiClient.post(
      `/teams/${payload.teamId}/invite-candidate`,
      payload,
    );
    return res.data?.data || res.data;
  }

  static async getDirectInviteStatus(teamId: string) {
    try {
      const res = await eventApiClient.get(
        `/teams/${teamId}/direct-invite-status`,
      );
      return res.data?.data || res.data;
    } catch {
      return null;
    }
  }

  static async getTeamInvitationsForEvent(eventId: string) {
    try {
      const res = await eventApiClient.get(
        `/teams/events/${eventId}/invitations`,
      );
      return res.data?.data || [];
    } catch {
      return [];
    }
  }

  static async respondToTeamInvitation(
    invitationId: string,
    action: "accept" | "decline",
  ) {
    const res = await eventApiClient.post(
      `/teams/invitations/${invitationId}/respond`,
      { action },
    );
    return res.data?.data || res.data;
  }

  static async getMyTeamForEvent(eventId: string) {
    try {
      const res = await eventApiClient.get(`/teams/event/${eventId}/my`);
      return res.data?.data || res.data;
    } catch {
      return null;
    }
  }

  static async sendMentorInvite(
    _eventId: string,
    payload: {
      teamId: string;
      mentorEmail: string;
      mentorName?: string;
      message?: string;
    },
  ) {
    const res = await eventApiClient.post(
      `/teams/${payload.teamId}/invite-mentor`,
      payload,
    );
    return res.data?.data || res.data;
  }

  // Mentor Portfolio, Project Discovery & Invitations
  static async getMyMentoredTeams() {
    try {
      const res = await eventApiClient.get("/teams/mentor/my-mentorships");
      return res.data?.data || [];
    } catch (err) {
      console.warn("Failed to load mentored teams:", err);
      return [];
    }
  }

  static async getDiscoverableProjects() {
    try {
      const res = await eventApiClient.get("/teams/discover/projects");
      return res.data?.data || [];
    } catch (err) {
      console.warn("Failed to load discoverable projects:", err);
      return [];
    }
  }

  static async requestToMentorTeam(teamId: string) {
    const res = await eventApiClient.post(`/teams/${teamId}/request-mentor`);
    return res.data;
  }

  static async getTeamMentorRequests(teamId: string) {
    try {
      const res = await eventApiClient.get(`/teams/${teamId}/mentor-requests`);
      return res.data?.data || [];
    } catch (err) {
      console.warn("Failed to load team mentor requests:", err);
      return [];
    }
  }

  static async respondToTeamMentorRequest(
    teamId: string,
    requestId: string,
    action: "accept" | "decline",
  ) {
    const res = await eventApiClient.post(
      `/teams/${teamId}/mentor-requests/${requestId}/respond`,
      { action },
    );
    return res.data;
  }

  static async getMentorInvitations(token?: string) {
    try {
      const url = token
        ? `/teams/mentor/invitations?token=${encodeURIComponent(token)}`
        : "/teams/mentor/invitations";
      const res = await eventApiClient.get(url);
      return res.data?.data || [];
    } catch (err) {
      console.warn("Failed to load mentor invitations:", err);
      return [];
    }
  }

  static async respondToMentorshipInvitation(
    invitationId: string,
    action: "accept" | "decline",
  ) {
    const res = await eventApiClient.post(
      `/teams/mentor/invitations/${invitationId}/respond`,
      { action },
    );
    return res.data;
  }

  static async joinTeamWithCodeAsMentor(inviteCode: string) {
    const res = await eventApiClient.post("/teams/mentor/join-code", {
      invite_code: inviteCode,
    });
    return res.data?.data || res.data;
  }

  static async getTeamByInviteCode(inviteCode: string) {
    const res = await eventApiClient.get(
      `/teams/code/${inviteCode.trim().toUpperCase()}`,
    );
    return res.data?.data || res.data;
  }

  // Event Mentorship & Project Profile Governance
  static async getMentoredProjectsForEvent(eventId: string) {
    try {
      const res = await eventApiClient.get(
        `/teams/events/${eventId}/mentored-projects`,
      );
      return res.data?.data || [];
    } catch (err) {
      console.warn("Failed to load mentored projects for event:", err);
      return [];
    }
  }

  static async getActiveProjectsForEvent(eventId: string) {
    try {
      const res = await eventApiClient.get(
        `/teams/events/${eventId}/active-projects`,
      );
      return res.data?.data || [];
    } catch (err) {
      console.warn("Failed to load active projects for event:", err);
      return [];
    }
  }

  static async getMentorInvitationsForEvent(eventId: string, token?: string) {
    try {
      const url = token
        ? `/teams/events/${eventId}/mentor-invitations?token=${encodeURIComponent(token)}`
        : `/teams/events/${eventId}/mentor-invitations`;
      const res = await eventApiClient.get(url);
      return res.data?.data || [];
    } catch (err) {
      console.warn("Failed to load mentor invitations for event:", err);
      return [];
    }
  }

  static async getProjectProfile(teamId: string) {
    const res = await eventApiClient.get(`/teams/${teamId}/project-profile`);
    return res.data?.data || res.data;
  }

  static async updateProjectProfile(teamId: string, payload: any) {
    const res = await eventApiClient.put(
      `/teams/${teamId}/project-profile`,
      payload,
    );
    return res.data?.data || res.data;
  }

  static async activateProjectProfile(teamId: string) {
    const res = await eventApiClient.post(
      `/teams/${teamId}/project-profile/activate`,
    );
    return res.data?.data || res.data;
  }

  static async assignProjectProfileToLeader(teamId: string) {
    const res = await eventApiClient.post(
      `/teams/${teamId}/project-profile/assign-leader`,
    );
    return res.data?.data || res.data;
  }

  // Event Notices (Corkboard & Sticky Announcements)
  static async getEventNotices(eventId: string) {
    try {
      const res = await eventApiClient.get(`/events/${eventId}/notices`);
      return res.data?.data || res.data || [];
    } catch (err) {
      console.warn("Failed to load notices for event:", err);
      return [];
    }
  }

  // Confidential Encrypted Team Discussions
  static async getTeamDiscussions(teamId: string) {
    const res = await eventApiClient.get(`/teams/${teamId}/discussions`);
    return res.data?.data || [];
  }

  static async sendTeamDiscussionMessage(teamId: string, text: string) {
    const res = await eventApiClient.post(`/teams/${teamId}/discussions`, {
      text,
    });
    return res.data?.data || res.data;
  }

  // Mentor Composition Recommendations
  static async getTeamCompositionRecommendations(teamId: string) {
    try {
      const res = await eventApiClient.get(
        `/teams/${teamId}/composition-recommendations`,
      );
      return res.data?.data || [];
    } catch (err) {
      console.warn("Failed to load composition recommendations:", err);
      return [];
    }
  }

  static async addTeamCompositionRecommendation(
    teamId: string,
    payload: {
      recommended_roles?: string[];
      recommended_batch_changes?: string;
      dept_recommendations?: string;
      feedback_notes: string;
    },
  ) {
    const res = await eventApiClient.post(
      `/teams/${teamId}/composition-recommendations`,
      payload,
    );
    return res.data?.data || res.data;
  }

  // Realtime Collaborative Problem Inquiry Canvas
  static async getTeamCanvas(teamId: string) {
    try {
      const res = await eventApiClient.get(`/teams/${teamId}/canvas`);
      return res.data?.data || null;
    } catch (err) {
      console.warn("Failed to load team canvas:", err);
      return null;
    }
  }

  static async updateTeamCanvas(teamId: string, data: any) {
    const res = await eventApiClient.put(`/teams/${teamId}/canvas`, data);
    return res.data?.data || res.data;
  }

  static async notifyCanvasActivity(
    teamId: string,
    payload: { section?: string; status?: string },
  ) {
    try {
      const res = await eventApiClient.post(
        `/teams/${teamId}/canvas/activity`,
        payload,
      );
      return res.data;
    } catch {
      return null;
    }
  }

  // Sthitih Mentor Multi-Institution Ecosystem
  static async getSthitihMentorInstitutes() {
    try {
      const res = await eventApiClient.get("/teams/sthitih-mentor/institutes");
      return res.data?.data || [];
    } catch (err) {
      console.warn("Failed to load Sthitih Mentor institutes:", err);
      return [];
    }
  }

  static async getSthitihMentorInstituteTeams(clientId: string) {
    try {
      const res = await eventApiClient.get(
        `/teams/sthitih-mentor/institutes/${clientId}/teams`,
      );
      return res.data?.data || null;
    } catch (err) {
      console.warn("Failed to load Sthitih Mentor institute teams:", err);
      return null;
    }
  }

  // Mentor Evaluation & Allocated Teams
  static async getMentorAllocatedTeams(eventId: string) {
    try {
      const res = await eventApiClient.get(`/events/${eventId}/mentor/allocated-teams`);
      return res.data?.data || null;
    } catch (err) {
      console.warn("Failed to load mentor allocated teams:", err);
      return null;
    }
  }

  static async submitEvaluation(eventId: string, payload: { team_id: string; scores: any; comments?: string | null; strengths?: string; areas_for_improvement?: string; stage?: string }) {
    const res = await eventApiClient.post(`/events/${eventId}/evaluations`, payload);
    return res.data?.data || res.data;
  }
}
