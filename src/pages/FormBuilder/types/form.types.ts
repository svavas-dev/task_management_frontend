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
  | 'page_break'
  | 'image_block'
  | 'video_block';

export const FIELD_TYPES: { type: FieldType; label: string; icon: string }[] = [
  { type: 'short_text', label: 'Short Text', icon: 'Type' },
  { type: 'long_text', label: 'Paragraph', icon: 'AlignLeft' },
  { type: 'single_select', label: 'Multiple Choice', icon: 'CircleDot' },
  { type: 'multi_select', label: 'Checkboxes', icon: 'CheckSquare' },
  { type: 'dropdown', label: 'Dropdown', icon: 'ChevronDown' },
  { type: 'date', label: 'Date', icon: 'Calendar' },
  { type: 'time', label: 'Time', icon: 'Clock' },
  { type: 'number', label: 'Number', icon: 'Hash' },
  { type: 'rating', label: 'Rating', icon: 'Star' },
  { type: 'file_upload', label: 'File Upload', icon: 'Upload' },
  { type: 'page_break', label: 'Page Break', icon: 'SplitSquareHorizontal' },
  { type: 'image_block', label: 'Image', icon: 'Image' },
  { type: 'video_block', label: 'Video', icon: 'Video' },
];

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
  points?: number;
  correctAnswer?: any;
  mediaUrl?: string;
  mediaAlignment?: 'left' | 'center' | 'right';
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
  acceptResponses?: boolean;
  showProgressBar?: boolean;
  shuffleQuestions?: boolean;
  confirmationMessage?: string;
  confirmationMedia?: ConfirmationMedia[];
  confirmationLinks?: ConfirmationLink[];
  limitResponses?: boolean;
  maxResponses?: number;
  expiresAt?: string | null;
  webhookUrl?: string | null;
  tags?: string[];

  // Extended Google Forms settings
  isQuiz?: boolean;
  quizPoints?: number;
  releaseMarks?: 'immediately' | 'manual';
  missedQuestions?: boolean;
  correctAnswers?: boolean;
  pointValues?: boolean;
  collectEmail?: 'do_not_collect' | 'verified' | 'responder_input';
  sendCopyOfResponse?: 'off' | 'when_requested' | 'always';
  allowResponseEditing?: boolean;
  limitToOneResponse?: boolean;
  fileUploadSizeLimit?: string;
  showLinkToSubmitAnother?: boolean;
  viewResultsSummary?: boolean;
  disableAutoSave?: boolean;
  defaultCollectEmail?: string | boolean;
  defaultQuestionsRequired?: boolean;
}

export type FormStatus = 'draft' | 'published' | 'closed';

export interface FormData {
  id: string;
  title: string;
  description: string | null;
  schema: FormSchema;
  status: FormStatus;
  settings: FormSettings | null;
  folder?: string | null;
  version?: number;
  published_at?: string | null;
  created_at: string;
  updated_at: string;
  responseCount?: number;
  updatedLabel?: string;
  owner?: string;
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
    startedAt?: string;
    completedAt?: string;
    responderEmail?: string;
  };
  submitted_at: string;
}

export interface FieldAnalytics {
  fieldId: string;
  label: string;
  type: FieldType;
  totalAnswers: number;
  totalAnswered?: number;
  distribution?: { label: string; count: number }[];
  responses?: string[];
  optionCounts?: { [key: string]: number };
  average?: number;
  min?: number;
  max?: number;
}

export interface FormAnalytics {
  formId: string;
  totalResponses: number;
  completionRate: number;
  averageTimeSeconds: number;
  responsesOverTime: { date: string; count: number }[];
  fieldAnalytics: FieldAnalytics[];
}
