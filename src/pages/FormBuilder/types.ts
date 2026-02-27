// @/pages/FormBuilder/types.ts
import { ReactNode } from 'react';

export type QuestionType = 
  | 'text' 
  | 'paragraph' 
  | 'multipleChoice' 
  | 'checkboxes' 
  | 'dropdown' 
  | 'linearScale' 
  | 'date' 
  | 'time' 
  | 'file' 
  | 'email' 
  | 'phone' 
  | 'number';

export interface FormQuestion {
  id: string;
  type: QuestionType;
  title: string;
  description?: string;
  required: boolean;
  options?: string[];
  scale?: {
    min: number;
    max: number;
    minLabel?: string;
    maxLabel?: string;
  };
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
  };
  fileTypes?: string[];
}

export interface Project {
  id: string;
  name: string;
  color?: string;
}

export interface Form {
  id: string;
  title: string;
  description: string;
  questions: FormQuestion[];
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  createdByName?: string;
  projectIds: string[]; // Changed from single projectId to array for multiple project associations
  settings: {
    collectEmail: boolean;
    limitOneResponse: boolean;
    allowEdit: boolean;
    showProgressBar: boolean;
    confirmationMessage: string;
    requiresLogin: boolean;
  };
  status: 'draft' | 'published' | 'closed';
  shareableLink?: string;
  responseCount: number;
  sharedWith?: string[];
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

export interface QuestionTypeConfig {
  type: QuestionType;
  label: string;
  icon: ReactNode;
  description: string;
}

export const colors = {
  primary: "rgb(139, 105, 73)",
  primaryLight: "rgb(168, 135, 105)",
  primaryDark: "rgb(109, 84, 60)",
  secondary: "rgb(181, 153, 127)",
  tertiary: "rgb(198, 175, 154)",
  background: "rgb(245, 240, 233)",
  surface: "rgb(255, 253, 250)",
  cardBg: "rgb(251, 247, 242)",
  textPrimary: "rgb(79, 60, 42)",
  textSecondary: "rgb(124, 94, 66)",
  textTertiary: "rgb(156, 133, 109)",
  textLight: "rgb(198, 175, 154)",
  accentWarm: "rgb(206, 158, 106)",
  accentCool: "rgb(156, 141, 124)",
  success: "rgb(135, 157, 115)",
  warning: "rgb(204, 160, 85)",
  danger: "rgb(200, 130, 120)",
  info: "rgb(138, 158, 188)",
  border: "rgba(139, 105, 73, 0.15)",
  divider: "rgba(139, 105, 73, 0.08)",
  shadow: "rgba(0, 0, 0, 0.04)",
  shadowStrong: "rgba(0, 0, 0, 0.08)",
  gradientPrimary: "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
  gradientSecondary: "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
  gradientSubtle: "linear-gradient(135deg, rgba(139, 105, 73, 0.05), rgba(181, 153, 127, 0.05))",
};