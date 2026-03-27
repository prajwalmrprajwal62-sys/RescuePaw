export type UserRole = 'user' | 'ngo';

export interface UserProfile {
  uid: string;
  email: string;
  role: UserRole;
  name: string;
  city: string;
  state: string;
  ngoProfile?: {
    logo?: string;
    description?: string;
    website?: string;
    phone?: string;
  };
}

export type ReportStatus = 'pending' | 'claimed' | 'rescued' | 'adopted';

export interface AnimalReport {
  id: string;
  reporterId: string;
  animalType: string;
  breed?: string;
  description: string;
  imageUrl: string;
  city: string;
  state: string;
  address: string;
  location?: { lat: number; lng: number } | null;
  status: ReportStatus;
  ngoId?: string;
  createdAt: string;
  supportCount?: number;
  interests?: string[];
}

export interface Clinic {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  phone: string;
  lat: number;
  lng: number;
}

export interface Notification {
  id: string;
  userId: string;
  message: string;
  type: string;
  createdAt: string;
  read: boolean;
  reportId?: string;
}
