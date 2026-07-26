import apiClient from "./billing.client";

/* =========================================================
   TYPES
========================================================= */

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

export interface PaymentPayload {
  invoiceId: string;
  amount: number;
  paymentMethod: string;
  transactionReference: string;
  paymentDate: string;
  paymentProof: string;
}

/* =========================================================
   ENTERPRISE REQUESTS
========================================================= */

/**
 * Create Enterprise Request
 */
export const createEnterpriseRequest = async (
  payload: EnterpriseRequestPayload
) => {
  const { data } = await apiClient.post(
    "/enterprise/requests",
    payload
  );

  return data;
};

/**
 * Get All Requests
 */
export const getAllRequests = async () => {
  const { data } = await apiClient.get(
    "/enterprise/requests"
  );

  return data;
};

/**
 * Generate Invoice
 */
export const generateInvoice = async (
  requestId: string,
  payload: any = {}
) => {
  const { data } = await apiClient.post(
    `/enterprise/requests/${requestId}/invoice`,
    payload
  );

  return data;
};

/**
 * Get Invoice By Request
 */
export const getInvoiceByRequest = async (
  requestId: string
) => {
  const { data } = await apiClient.get(
    `/enterprise/requests/${requestId}/invoice`
  );

  return data;
};

export const getInvoiceByRequestId = getInvoiceByRequest;

/**
 * Get Invoice By ID
 */
export const getInvoiceById = async (
  invoiceId: string
) => {
  const { data } = await apiClient.get(
    `/enterprise/invoices/${invoiceId}`
  );

  return data;
};

/**
 * Approve Enterprise Request
 */
export const approveEnterpriseRequest = async (
  requestId: string
) => {
  const { data } = await apiClient.post(
    `/enterprise/requests/${requestId}/approve`
  );

  return data;
};

/**
 * Reject Enterprise Request
 */
export const rejectEnterpriseRequest = async (
  requestId: string,
  remarks: string
) => {
  const { data } = await apiClient.post(
    `/enterprise/requests/${requestId}/reject`,
    { remarks }
  );

  return data;
};


/* =========================================================
   PAYMENTS
========================================================= */

/**
 * Submit Payment
 */
export const submitPayment = async (
  payload: PaymentPayload
) => {
  const { invoiceId, ...payment } = payload;

  const { data } = await apiClient.post(
    `/payment/invoices/${invoiceId}/payment`,
    payment
  );

  return data;
};

/**
 * Get Payment By Invoice
 */
export const getPaymentByInvoice = async (
  invoiceId: string
) => {
  const { data } = await apiClient.get(
    `/payment/invoices/${invoiceId}/payment`
  );

  return data;
};

export const getPaymentByInvoiceId = getPaymentByInvoice;

/**
 * Verify Payment
 */
export const verifyPayment = async (
  paymentId: string,
  payload: any = {}
) => {
  const { data } = await apiClient.post(
    `/payment/payments/${paymentId}/verify`,
    payload
  );

  return data;
};

/**
 * Reject Payment
 */
export const rejectPayment = async (
  paymentId: string,
  payload: any = {}
) => {
  const { data } = await apiClient.post(
    `/payment/payments/${paymentId}/reject`,
    payload
  );

  return data;
};