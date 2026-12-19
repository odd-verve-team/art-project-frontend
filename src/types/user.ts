export type UserRole = 'user' | 'artist' | 'admin';
export type ApplicationStatus = 'pending' | 'approved' | 'rejected';

// Returned by POST /users/authenticate/ and GET /users/me/
export interface UserDetail {
  id: number;
  email: string;
  role: UserRole;
  application_status: ApplicationStatus | null;
  artworks_limit?: number;
}

export interface Address {
  country: string;
  city: string;
  postal_code: string;
}

// Returned by GET /users/profile/
export interface UserProfile {
  first_name: string | null;
  last_name: string | null;
  email: string;
  phone_number: string | null;
  avatar_url: string | null;
  artworks_limit?: number;
  address?: Address;
}
