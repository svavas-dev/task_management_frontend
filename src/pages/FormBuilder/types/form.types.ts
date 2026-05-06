// @/pages/FormBuilder/types/form.types.ts

export interface FormFieldOption {
  id: string;
  label: string;
  value: string;
}

export type FieldType =
  | 'short_text'
  | 'long_text'
  | 'single_select'
  | 'multi_select'
  | 'dropdown'
  | 'date'
  | 'time'
  | 'number'
  | 'rating'
  | 'file_upload'
  | 'page_break';

export interface FieldValidation {
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  minDate?: string;
  maxDate?: string;
  minSelect?: number;
  maxSelect?: number;
  pattern?: string;
}

export interface FormField {
  id: string;
  type: FieldType;
  label: string;
  description?: string;
  required: boolean;
  placeholder?: string;
  options?: FormFieldOption[];
  validation?: FieldValidation;
  maxRating?: number;
  logic?: FieldLogic[];
}

export interface FieldLogic {
  id: string;
  condition: 'equals' | 'not_equals' | 'contains' | 'not_contains' | 'greater_than' | 'less_than';
  value: any;
  action: 'show' | 'hide';
  targetFieldId: string;
}

export interface FormSection {
  id: string;
  title: string;
  description?: string;
  fieldIds: string[];
}

export interface FormSchema {
  fields: FormField[];
  sections?: FormSection[];
}

export interface ConfirmationMedia {
  id: string;
  type: 'image' | 'video';
  url: string; // Base64 or Blob URL
}

export interface ConfirmationLink {
  id: string;
  text: string;
  url: string;
}

export interface FormSettings {
  acceptResponses: boolean;
  showProgressBar: boolean;
  shuffleQuestions: boolean;
  confirmationMessage: string;
  confirmationMedia: ConfirmationMedia[];
  confirmationLinks: ConfirmationLink[];
  limitResponses: boolean;
  maxResponses?: number;
  expiresAt?: string | null;
  webhookUrl?: string | null;
  tags?: string[];
}

export type FormStatus = 'draft' | 'published' | 'closed';

export interface FormData {
  id: string;
  title: string;
  description: string | null;
  schema: FormSchema;
  status: FormStatus;
  settings: FormSettings | null;
  version: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SubmissionAnswers {
  [fieldId: string]: string | string[] | number | null;
}

export interface FormResponseData {
  id: string;
  form_id: string;
  answers: SubmissionAnswers;
  metadata: {
    userAgent?: string;
    ipAddress?: string;
    submittedAt: string;
  } | null;
  submitted_at: string;
}

/* ── Analytics ── */

export interface FieldAnalytics {
  fieldId: string;
  label: string;
  type: FieldType;
  totalAnswered: number;
  distribution?: { label: string; count: number }[];
  average?: number;
  min?: number;
  max?: number;
  responses?: string[];
}

export interface FormAnalytics {
  formId: string;
  totalResponses: number;
  fieldAnalytics: FieldAnalytics[];
  responsesOverTime: { date: string; count: number }[];
}

/* ── Field type metadata for the builder palette ── */

export interface FieldTypeInfo {
  type: FieldType;
  label: string;
  icon: string;
  description: string;
  hasOptions: boolean;
}

export const FIELD_TYPES: FieldTypeInfo[] = [
  { type: 'short_text', label: 'Short Text', icon: 'Type', description: 'Single line text input', hasOptions: false },
  { type: 'long_text', label: 'Long Text', icon: 'AlignLeft', description: 'Multi-line text area', hasOptions: false },
  { type: 'single_select', label: 'Single Choice', icon: 'CircleDot', description: 'Radio button selection', hasOptions: true },
  { type: 'multi_select', label: 'Multiple Choice', icon: 'CheckSquare', description: 'Checkbox selection', hasOptions: true },
  { type: 'dropdown', label: 'Dropdown', icon: 'ChevronDown', description: 'Dropdown select menu', hasOptions: true },
  { type: 'date', label: 'Date', icon: 'Calendar', description: 'Date picker', hasOptions: false },
  { type: 'time', label: 'Time', icon: 'Clock', description: 'Time picker', hasOptions: false },
  { type: 'number', label: 'Number', icon: 'Hash', description: 'Numeric input', hasOptions: false },
  { type: 'rating', label: 'Rating', icon: 'Star', description: 'Star rating scale', hasOptions: false },
  { type: 'file_upload', label: 'File Upload', icon: 'Upload', description: 'Upload a file or document', hasOptions: false },
  { type: 'page_break', label: 'Page Break', icon: 'SplitSquareHorizontal', description: 'Split form into multiple pages', hasOptions: false },
];
