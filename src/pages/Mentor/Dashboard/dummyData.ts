// src/pages/Mentor/Dashboard/dummyData.ts

export interface PortfolioProject {
  id: string;
  category: string;
  status: "HEALTHY" | "AT RISK" | "CRITICAL";
  title: string;
  org: string;
  lead: string;
  maturity: string;
  milestones: (boolean | null)[]; // true = completed green, false = active blinking, null = remaining grey
  attention: string;
  attentionType: "warning" | "danger" | "success";
  members: number;
  borderLeft: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  project: string;
  time: string;
}

export interface FeedItem {
  id: string;
  project: string;
  timeLabel: string;
  user: string;
  message: string;
  isGreen: boolean;
}

export const portfolioProjects: PortfolioProject[] = [
  {
    id: "Automated Glass Scoring & Splitting System",
    category: "IDEATION & CONCEPT VALIDATION",
    status: "HEALTHY",
    title: "Automated Glass Scoring & Splitting System",
    org: "innovation labs",
    lead: "nitya dixit",
    maturity: "42%",
    milestones: [true, true, true, true, false, null, null, null, null, null],
    attention: "Charter version 2 is awaiting review decision.",
    attentionType: "warning",
    members: 2,
    borderLeft: "border-l-[6px] border-l-[#1D4332]"
  },
  {
    id: "sustain-grid-ai",
    category: "LITERATURE REVIEW",
    status: "HEALTHY",
    title: "Sustain-Grid AI",
    org: "Eco-Tech Labs",
    lead: "Aarav Sharma",
    maturity: "68%",
    milestones: [true, true, true, true, true, false, null, null, null, null],
    attention: "Literature review citation links missing for 3 references.",
    attentionType: "warning",
    members: 5,
    borderLeft: "border-l-[6px] border-[#1D4332]"
  },
  {
    id: "bio-shield-pharma",
    category: "PROBLEM STATEMENT",
    status: "AT RISK",
    title: "Bio-Shield Pharma",
    org: "Med-Core",
    lead: "Priya Patel",
    maturity: "85%",
    milestones: [true, true, true, true, true, true, false, null, null, null],
    attention: "Competitor landscape assessment is overdue by 4 days.",
    attentionType: "danger",
    members: 8,
    borderLeft: "border-l-[6px] border-[#C66B3D]"
  },
  {
    id: "apex-drone-delivery",
    category: "THEME FINALIZATION",
    status: "HEALTHY",
    title: "Apex Drone Delivery",
    org: "Aeroverse",
    lead: "Kabir Mehta",
    maturity: "25%",
    milestones: [true, true, false, null, null, null, null, null, null, null],
    attention: "All research phases approved & signed-off.",
    attentionType: "success",
    members: 4,
    borderLeft: "border-l-[6px] border-[#1D4332]"
  },
  {
    id: "system-design",
    category: "SYSTEM DESIGN",
    status: "CRITICAL",
    title: "System Design",
    org: "innovation labs",
    lead: "nitya dixit",
    maturity: "15%",
    milestones: [true, false, null, null, null, null, null, null, null, null],
    attention: "Initial PCB layout routing has 4 design rule check errors.",
    attentionType: "danger",
    members: 3,
    borderLeft: "border-l-[6px] border-[#D9534F]"
  }
];

export const calendarEventsByDate: Record<number, CalendarEvent[]> = {
  13: [
    {
      id: "ev-13-1",
      title: "Urgent API Redesign Session",
      project: "Smart Healthcare Monitoring",
      time: "09:30 AM"
    }
  ],
  14: [
    {
      id: "ev-14-1",
      title: "Charter Review & Milestone Validation",
      project: "Automated Glass Scoring & Splitting System",
      time: "11:30 AM"
    },
    {
      id: "ev-14-2",
      title: "Sustain-Grid AI Milestone Sync",
      project: "Sustain-Grid AI",
      time: "10:00 AM"
    }
  ],
  15: [
    {
      id: "ev-15-1",
      title: "Apex Drone Delivery Kickoff",
      project: "Apex Drone Delivery",
      time: "09:30 AM"
    }
  ],
  16: [
    {
      id: "ev-16-1",
      title: "Weekly Portfolio Round-table",
      project: "innovation labs",
      time: "12:00 PM"
    }
  ],
  17: [
    {
      id: "ev-17-1",
      title: "Innovation Labs Sync",
      project: "Automated Glass Scoring & Splitting System",
      time: "04:30 PM"
    }
  ],
  20: [
    {
      id: "ev-20-1",
      title: "Eco-Tech Labs Milestone Validation",
      project: "Sustain-Grid AI",
      time: "11:00 AM"
    }
  ]
};

export const feedItems: FeedItem[] = [
  {
    id: "feed-1",
    project: "Automated Glass Scoring & Splitting System",
    timeLabel: "1 HOUR AGO",
    user: "Nitya Dixit",
    message: "Nitya Dixit submitted Charter version 2 for review.",
    isGreen: true
  },
  {
    id: "feed-3",
    project: "SUSTAIN-GRID AI",
    timeLabel: "3 HOURS AGO",
    user: "Aarav Sharma",
    message: "Aarav Sharma requested review on literature citation survey links draft.",
    isGreen: true
  },
  {
    id: "feed-4",
    project: "BIO-SHIELD PHARMA",
    timeLabel: "1 DAY AGO",
    user: "Priya Patel",
    message: "Priya Patel updated SWOT matrix threats section for FDA validation routes.",
    isGreen: false
  },
  {
    id: "feed-2",
    project: "Automated Glass Scoring & Splitting System",
    timeLabel: "2 DAYS AGO",
    user: "Team",
    message: "Team uploaded initial market opportunity exploration report.",
    isGreen: false
  },
  {
    id: "feed-5",
    project: "APEX DRONE DELIVERY",
    timeLabel: "3 DAYS AGO",
    user: "Kabir Mehta",
    message: "Kabir Mehta uploaded the preliminary CAD simulation layout and BOM parts cost sheet.",
    isGreen: true
  }
];

export interface DeliverableSubmission {
  id: string;
  title: string;
  category: string;
  status: "Approved" | "Under Review" | "Finalized / Approved";
  date: string;
  author: string;
  borderLeft: string;
  type: "charter" | "swot" | "lit" | "persona" | "bom";
}

export const deliverableSubmissions: DeliverableSubmission[] = [
  {
    id: "sub-1",
    title: "Project Focus Charter & Research Theme",
    category: "PROJECT SCOPING",
    status: "Finalized / Approved",
    date: "12-07-2026",
    author: "nitya dixit",
    borderLeft: "border-l-[6px] border-l-[#1D4332]",
    type: "charter"
  },
  {
    id: "sub-2",
    title: "SWOT Analysis & Market Sizing Matrix",
    category: "MARKET RESEARCH",
    status: "Under Review",
    date: "13-07-2026",
    author: "nitya dixit",
    borderLeft: "border-l-[6px] border-l-[#C66B3D]",
    type: "swot"
  },
  {
    id: "sub-3",
    title: "Literature Survey & Citation Synthesis",
    category: "LITERATURE SURVEY",
    status: "Under Review",
    date: "11-07-2026",
    author: "nitya dixit",
    borderLeft: "border-l-[6px] border-l-[#C66B3D]",
    type: "lit"
  },
  {
    id: "sub-4",
    title: "User Persona & Target Stakeholder Map",
    category: "USER VALIDATION",
    status: "Approved",
    date: "10-07-2026",
    author: "nitya dixit",
    borderLeft: "border-l-[6px] border-l-[#1D4332]",
    type: "persona"
  },
  {
    id: "sub-5",
    title: "BOM & Technical Blueprint Specifications",
    category: "TECHNICAL SPECS",
    status: "Under Review",
    date: "13-07-2026",
    author: "nitya dixit",
    borderLeft: "border-l-[6px] border-l-[#C66B3D]",
    type: "bom"
  }
];

export interface ChatMessage {
  id: string;
  sender: string;
  role: "Lead" | "Mentor" | "Advisor";
  message: string;
  time: string;
  avatarColor: string;
}

export const initialChatMessages: ChatMessage[] = [
  {
    id: "msg-1",
    sender: "nitya dixit",
    role: "Lead",
    message: "Welcome to our secure research channel. I've uploaded the MCU hardware blueprint specs for your review.",
    time: "10:15 AM",
    avatarColor: "bg-amber-100 text-amber-800"
  },
  {
    id: "msg-2",
    sender: "Sarah Chen",
    role: "Mentor",
    message: "Thank you, Nitya. The transceiver noise thresholds look solid. I'm checking the memory footprint on the MCU next.",
    time: "10:30 AM",
    avatarColor: "bg-[#1B4332]/10 text-[#1B4332]"
  },
  {
    id: "msg-3",
    sender: "Dr. Aris Thorne",
    role: "Advisor",
    message: "Ensure the RF packet security boundaries are fully defined in the Focus Charter before clinical deployment.",
    time: "11:00 AM",
    avatarColor: "bg-[#C66B3D]/10 text-[#C66B3D]"
  }
];
