import axios from "axios";

// Fallback to localhost if no environment variable is provided
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:9000/api/enterprise";

const enterpriseApiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export interface EnterpriseRequestAccount {
  programName: string;
  programSlots: number;
  coordinatorName: string;
  coordinatorEmail: string;
  coordinatorPhone?: string;
  remarks?: string;
}

export interface EnterpriseRequestPayload {
  organizationName: string;
  organizationType: string;
  registrationNumber?: string;
  gstNumber?: string;
  billingAddress: string;
  country: string;
  state: string;
  city: string;
  timezone: string;
  moderatorName: string;
  moderatorEmail: string;
  moderatorPhone: string;
  contractDuration?: number;
  billingCycle: string;
  estimatedSeatCount: number;
  accounts: EnterpriseRequestAccount[];
}

export const createEnterpriseRequest = async (payload: EnterpriseRequestPayload) => {
  const response = await enterpriseApiClient.post("/requests", payload);
  return response.data;
};

export const getAllRequests = async () => {
  const response = await enterpriseApiClient.get("/requests");
  return response.data;
};

export const generateInvoice = async (requestId: string, payload: any = {}) => {
  const response = await enterpriseApiClient.post(`/requests/${requestId}/invoice`, payload);
  return response.data;
};

export const getInvoiceByRequest = async (requestId: string) => {
  const response = await enterpriseApiClient.get(`/requests/${requestId}/invoice`);
  return response.data;
};

export const getInvoiceByRequestId = getInvoiceByRequest;

export const approveEnterpriseRequest = async (requestId: string) => {
  const response = await enterpriseApiClient.post(`/requests/${requestId}/approve`);
  return response.data;
};

export const rejectEnterpriseRequest = async (requestId: string, remarks: string) => {
  const response = await enterpriseApiClient.post(`/requests/${requestId}/reject`, { remarks });
  return response.data;
};
