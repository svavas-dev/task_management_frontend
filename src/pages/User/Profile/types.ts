export type GenderType = 'MALE' | 'FEMALE' | 'OTHER';

export interface ProfileData {
  id?: string;
  userId?: string; // Optional since it's usually set by backend
  Firstname: string;
  middlename?: string | null;
  lastname: string;
  username?: string | null;
  country: string;
  pincode: string;
  gender: GenderType;
  institute: string;
  course: string;
  yearofpassing: number;
  about?: string;
  skills: string[]; // JSON array in backend
  links: {
    portfolio?: string;
    linkedin?: string;
    github?: string;
    twitter?: string;
    resume?: string; // Added resume field
  };
  profilePhoto?: string;
  avatarType?: 'upload' | 'animal'; // To distinguish between uploaded photos and animal avatars
  avatarAnimal?: string; // Store the animal name if using animal avatar
}

export interface ProfileFormData {
  Firstname: string;
  middlename?: string | null;
  lastname: string;
  username?: string | null;
  country: string;
  pincode: string;
  gender: GenderType;
  institute: string;
  course: string;
  yearofpassing: number;
  about?: string;
  skills: string; // For form input as comma-separated string
  links: {
    portfolio: string;
    linkedin: string;
    github: string;
    twitter: string;
    resume: string;
  };
   profilePhoto: string;
  avatarType: 'upload' | 'animal';
  avatarAnimal: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}