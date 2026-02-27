// @/pages/FormBuilder/constants.tsx
import { 
  Type, FileText, Radio, CheckSquare, ListChecks,
  TrendingUp, Calendar, Clock, Upload, Mail, Phone
} from 'lucide-react';
import { QuestionTypeConfig, QuestionType } from '@/pages/FormBuilder/types';

export const QUESTION_TYPES: QuestionTypeConfig[] = [
  { type: 'text' as QuestionType, label: 'Short Text', icon: <Type size={18} />, description: 'Single line text' },
  { type: 'paragraph' as QuestionType, label: 'Paragraph', icon: <FileText size={18} />, description: 'Multi-line text' },
  { type: 'multipleChoice' as QuestionType, label: 'Multiple Choice', icon: <Radio size={18} />, description: 'Single selection from options' },
  { type: 'checkboxes' as QuestionType, label: 'Checkboxes', icon: <CheckSquare size={18} />, description: 'Multiple selection' },
  { type: 'dropdown' as QuestionType, label: 'Dropdown', icon: <ListChecks size={18} />, description: 'Dropdown selection' },
  { type: 'linearScale' as QuestionType, label: 'Linear Scale', icon: <TrendingUp size={18} />, description: 'Scale from 1 to N' },
  { type: 'date' as QuestionType, label: 'Date', icon: <Calendar size={18} />, description: 'Date picker' },
  { type: 'time' as QuestionType, label: 'Time', icon: <Clock size={18} />, description: 'Time picker' },
  { type: 'email' as QuestionType, label: 'Email', icon: <Mail size={18} />, description: 'Email address' },
  { type: 'phone' as QuestionType, label: 'Phone', icon: <Phone size={18} />, description: 'Phone number' },
  { type: 'number' as QuestionType, label: 'Number', icon: <Type size={18} />, description: 'Numeric input' },
  { type: 'file' as QuestionType, label: 'File Upload', icon: <Upload size={18} />, description: 'File attachment' },
];