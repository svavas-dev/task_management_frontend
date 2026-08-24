import { chatClient } from './chatclient';

export interface UserConsentItem {
  purpose_id: string;
  purpose_name: string;
  consent_version: string;
  status: 'GRANTED' | 'WITHDRAWN';
  granted_at: string;
  withdrawn_at: string | null;
}

export interface ConsentUpdatePayload {
  purposeId: string;
  purposeName: string;
  status: 'GRANTED' | 'WITHDRAWN';
}

export const getConsents = async (): Promise<UserConsentItem[]> => {
  const res = await chatClient.get<{ success: boolean; data: { consents: UserConsentItem[] } }>('/privacy/consent');
  return res.data.data.consents;
};

export const updateConsents = async (consents: ConsentUpdatePayload[]): Promise<UserConsentItem[]> => {
  const res = await chatClient.post<{ success: boolean; data: { consents: UserConsentItem[] } }>(
    '/privacy/consent',
    { consents }
  );
  return res.data.data.consents;
};

export const downloadDSARReport = async (): Promise<void> => {
  const res = await chatClient.get('/privacy/dsar-export');
  const blob = new Blob([JSON.stringify(res.data.data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sthitih-privacy-dsar-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const eraseMyAccount = async (reason?: string): Promise<{ message: string }> => {
  const res = await chatClient.delete<{ success: boolean; message: string }>('/privacy/erase-account', {
    data: { reason },
  });
  return res.data;
};
