import { chatClient } from './chatclient';

export type GrievanceCategory =
  | 'ILLEGAL_CONTENT'
  | 'HARASSMENT_ABUSE'
  | 'CHILD_SAFETY_CSAM'
  | 'IMPERSONATION_FRAUD'
  | 'PRIVACY_DATA_BREACH'
  | 'ACCOUNT_ACCESS'
  | 'OTHER';

export interface GrievanceTicket {
  id: string;
  ticket_number: string;
  category: GrievanceCategory;
  subject: string;
  description: string;
  evidence_url: string | null;
  status: 'SUBMITTED' | 'ACKNOWLEDGED' | 'UNDER_INVESTIGATION' | 'ACTION_TAKEN' | 'DISMISSED' | 'APPEALED';
  acknowledged_at: string | null;
  resolved_at: string | null;
  resolution_notes: string | null;
  sla_deadline: string;
  created_at: string;
}

export interface FileGrievancePayload {
  name: string;
  email: string;
  category: GrievanceCategory;
  subject: string;
  description: string;
  evidenceUrl?: string;
}

export interface ModerationAppeal {
  id: string;
  appeal_number: string;
  original_action_id: string;
  action_type: string;
  reason_for_appeal: string;
  status: 'PENDING' | 'UPHELD' | 'OVERTURNED' | 'DISMISSED';
  review_notes: string | null;
  created_at: string;
}

export const submitGrievance = async (payload: FileGrievancePayload): Promise<GrievanceTicket> => {
  const res = await chatClient.post<{ success: boolean; data: { ticket: GrievanceTicket } }>(
    '/grievance/tickets',
    payload
  );
  return res.data.data.ticket;
};

export const getMyGrievanceTickets = async (): Promise<GrievanceTicket[]> => {
  const res = await chatClient.get<{ success: boolean; data: { tickets: GrievanceTicket[] } }>(
    '/grievance/my-tickets'
  );
  return res.data.data.tickets;
};

export const getGrievanceByNumber = async (ticketNumber: string): Promise<GrievanceTicket> => {
  const res = await chatClient.get<{ success: boolean; data: { ticket: GrievanceTicket } }>(
    `/grievance/tickets/${ticketNumber}`
  );
  return res.data.data.ticket;
};

export const submitModerationAppeal = async (payload: {
  originalActionId: string;
  actionType: string;
  reasonForAppeal: string;
}): Promise<ModerationAppeal> => {
  const res = await chatClient.post<{ success: boolean; data: { appeal: ModerationAppeal } }>(
    '/grievance/appeals',
    payload
  );
  return res.data.data.appeal;
};

export const getMyModerationAppeals = async (): Promise<ModerationAppeal[]> => {
  const res = await chatClient.get<{ success: boolean; data: { appeals: ModerationAppeal[] } }>(
    '/grievance/my-appeals'
  );
  return res.data.data.appeals;
};
