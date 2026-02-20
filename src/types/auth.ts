export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface SignupStep1Data {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  password: string;
  confirmPassword: string;
}

export interface SignupStep2Data {
  role: 'student' | 'professional' | 'entrepreneur' | 'manager' | 'other';
  experienceLevel: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  industry?: string;
  company?: string;
  jobTitle?: string;
}

export interface SignupStep3Data {
  interests: string[];
  preferredWorkStyle: 'individual' | 'collaborative' | 'balanced';
  timezone: string;
  availability: {
    hoursPerWeek: number;
    preferredDays: string[];
  };
}

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  role: string;
  experienceLevel: string;
  industry?: string;
  avatar?: string;
  isVerified: boolean;
  createdAt: Date;
}

