import type { ILoginCredentials, ITokenResponse, IUser } from '@/types';
import { apiRequest, setStoredToken } from './apiClient';

export const authService = {
  async login(credentials: ILoginCredentials): Promise<ITokenResponse> {
    const tokenRes = await apiRequest<ITokenResponse>('/auth/login', {
      method: 'POST',
      body: credentials,
      token: null,
    });
    setStoredToken(tokenRes.access_token);
    return tokenRes;
  },

  async fetchMe(token?: string | null): Promise<IUser> {
    return apiRequest<IUser>('/users/me', { token });
  },

  logout(): void {
    setStoredToken(null);
  },
};
