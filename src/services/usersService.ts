import type { IAdminUserDetail, IAdminUserListItem, IUser, UserRole } from '@/types';
import { apiRequest } from './apiClient';

export const usersService = {
  list(search?: string): Promise<IAdminUserListItem[]> {
    return apiRequest<IAdminUserListItem[]>('/admin/users', {
      query: { search: search?.trim() },
    });
  },

  getDetail(userId: string): Promise<IAdminUserDetail> {
    return apiRequest<IAdminUserDetail>(`/admin/users/${userId}`);
  },

  updateStatus(userId: string, isActive: boolean): Promise<IUser> {
    return apiRequest<IUser>(`/users/${userId}/status`, {
      method: 'PATCH',
      body: { is_active: isActive },
    });
  },

  updateRole(userId: string, role: UserRole): Promise<IUser> {
    return apiRequest<IUser>(`/admin/users/${userId}/role`, {
      method: 'PATCH',
      body: { role },
    });
  },
};
