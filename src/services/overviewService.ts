import type { IAdminOverviewStats } from '@/types';
import { apiRequest } from './apiClient';

export const overviewService = {
  getOverview(): Promise<IAdminOverviewStats> {
    return apiRequest<IAdminOverviewStats>('/admin/overview');
  },
};
