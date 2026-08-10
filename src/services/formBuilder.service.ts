// @/services/formBuilder.service.ts

import { formBuilderClient } from "./formBuilder.client";
import type {
  FormData,
  FormSchema,
  FormSettings,
  FormAnalytics,
  FormResponseData,
  SubmissionAnswers,
} from "@/pages/FormBuilder/types/form.types";

/* ──────────────────────────────────────────────
 *  API Service — all backend communication
 * ────────────────────────────────────────────── */

/* ── Response wrapper ── */
interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
  message?: string;
}

/* ── Form APIs ── */

export const formApi = {
  /** Get all forms + dashboard stats (optionally filtered by ?folder=Name) */
  getAll: async (folder?: string): Promise<{
    forms: FormData[];
    stats: {
      total: number;
      published: number;
      draft: number;
      closed: number;
    };
  }> => {
    const url = folder ? `/forms?folder=${encodeURIComponent(folder)}` : "/forms";
    const { data } = await formBuilderClient.get<
      ApiResponse<{ forms: FormData[]; stats: any }>
    >(url);

    return data.data;
  },

  /** Get a single form */
  getById: async (id: string): Promise<FormData> => {
    const { data } = await formBuilderClient.get<ApiResponse<FormData>>(
      `/forms/${id}`
    );
    return data.data;
  },

  /** Create a new form */
  create: async (
    body: { title?: string; description?: string; schema?: FormSchema; settings?: FormSettings; folder?: string } = {}
  ): Promise<FormData> => {
    const { data } = await formBuilderClient.post<
      ApiResponse<FormData>
    >("/forms", body);
    return data.data;
  },

  /** Update form (title, description, schema, settings, folder) */
  update: async (
    id: string,
    body: {
      title?: string;
      description?: string;
      schema?: FormSchema;
      settings?: FormSettings;
      folder?: string | null;
    }
  ): Promise<FormData> => {
    const { data } = await formBuilderClient.put<
      ApiResponse<FormData>
    >(`/forms/${id}`, body);

    return data.data;
  },

  /** Update form settings */
  updateSettings: async (id: string, settings: FormSettings): Promise<FormData> => {
    const { data } = await formBuilderClient.put<
      ApiResponse<FormData>
    >(`/forms/${id}`, { settings });
    return data.data;
  },

  /** Delete a form */
  delete: async (id: string): Promise<void> => {
    await formBuilderClient.delete(`/forms/${id}`);
  },

  /** Publish form */
  publish: async (id: string): Promise<FormData> => {
    const { data } = await formBuilderClient.post<
      ApiResponse<FormData>
    >(`/forms/${id}/publish`);
    return data.data;
  },

  /** Close form */
  close: async (id: string): Promise<FormData> => {
    const { data } = await formBuilderClient.post<
      ApiResponse<FormData>
    >(`/forms/${id}/close`);
    return data.data;
  },

  /** Reopen form */
  reopen: async (id: string): Promise<FormData> => {
    const { data } = await formBuilderClient.post<
      ApiResponse<FormData>
    >(`/forms/${id}/reopen`);
    return data.data;
  },

  /** Duplicate form */
  duplicate: async (id: string): Promise<FormData> => {
    const { data } = await formBuilderClient.post<
      ApiResponse<FormData>
    >(`/forms/${id}/duplicate`);
    return data.data;
  },

  /** Get public form (for respondents) */
  getPublic: async (id: string): Promise<FormData> => {
    const { data } = await formBuilderClient.get<
      ApiResponse<FormData>
    >(`/forms/${id}/public`);
    return data.data;
  },

  /** Get analytics */
  getAnalytics: async (id: string): Promise<FormAnalytics> => {
    const { data } = await formBuilderClient.get<
      ApiResponse<FormAnalytics>
    >(`/forms/${id}/analytics`);

    return data.data;
  },
};

/* ── Response APIs ── */

export const responseApi = {
  /** Submit a response */
  submit: async (
    formId: string,
    answers: SubmissionAnswers
  ): Promise<void> => {
    await formBuilderClient.post(
      `/forms/${formId}/responses`,
      { answers }
    );
  },

  /** Get all responses for a form */
  getAll: async (
    formId: string,
    page = 1,
    limit = 50
  ): Promise<{
    responses: FormResponseData[];
    total: number;
    pages: number;
  }> => {
    const { data } = await formBuilderClient.get<
      ApiResponse<{
        responses: FormResponseData[];
        total: number;
        pages: number;
      }>
    >(`/forms/${formId}/responses`, {
      params: { page, limit },
    });

    return data.data;
  },

  /** Delete a single response */
  delete: async (
    formId: string,
    responseId: string
  ): Promise<void> => {
    await formBuilderClient.delete(
      `/forms/${formId}/responses/${responseId}`
    );
  },

  /** Delete all responses */
  deleteAll: async (formId: string): Promise<void> => {
    await formBuilderClient.delete(
      `/forms/${formId}/responses`
    );
  },
};