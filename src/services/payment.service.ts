import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_PAYMENT_URL || "http://localhost:9000/api/payment";

const paymentApiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export interface PaymentPayload {
  invoiceId: string;
  amount: number;
  paymentMethod: string;
  transactionReference: string;
  paymentDate: string;
  paymentProof: string;
}

export const submitPayment = async (payload: PaymentPayload) => {
  const { invoiceId, ...rest } = payload;
  const response = await paymentApiClient.post(`/invoices/${invoiceId}/payment`, rest);
  return response.data;
};

export const getInvoiceById = async (invoiceId: string) => {
  const ENTERPRISE_URL = import.meta.env.VITE_API_URL || "http://localhost:9000/api/enterprise";
  const response = await axios.get(`${ENTERPRISE_URL}/invoices/${invoiceId}`);
  return response.data;
};

export const getPaymentByInvoice = async (invoiceId: string) => {
  const response = await paymentApiClient.get(`/invoices/${invoiceId}/payment`);
  return response.data;
};

export const getPaymentByInvoiceId = getPaymentByInvoice;

export const verifyPayment = async (paymentId: string, payload: any = {}) => {
  const response = await paymentApiClient.post(`/payments/${paymentId}/verify`, payload);
  return response.data;
};

export const rejectPayment = async (paymentId: string, payload: any = {}) => {
  const response = await paymentApiClient.post(`/payments/${paymentId}/reject`, payload);
  return response.data;
};
