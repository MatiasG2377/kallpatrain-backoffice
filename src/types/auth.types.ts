export type UserRole = 'admin' | 'user';

export interface ILoginCredentials {
  email: string;
  password: string;
}

export interface ITokenResponse {
  access_token: string;
  token_type: string;
}

export interface IUser {
  id: string;
  email: string;
  full_name: string | null;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}
