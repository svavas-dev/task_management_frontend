export type GenderType = 'MALE' | 'FEMALE' | 'OTHER';

export interface ProfileData {
  id?: string;
  userId: string;
  Firstname: string;
  middlename?: string | null;
  lastname: string;
  username?: string | null;
  addressline1?: string | null;
  addressline2?: string | null;
  district: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
  gender: GenderType;
  collegeid: string;
  institute: string;
  school: string;
  course: string;
  branch: string;
  yearofpassing: number;
  tagSkills: string[];
  about?: string;
  links: {
    portfolio?: string;
    linkedin?: string;
    github?: string;
    twitter?: string;
  };
}

export interface ProfileFormData extends Omit<ProfileData, 'tagSkills' | 'links' | 'userId'> {
  tagSkills: string; // For form input as comma-separated string
  portfolio?: string;
  linkedin?: string;
  github?: string;
  twitter?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}