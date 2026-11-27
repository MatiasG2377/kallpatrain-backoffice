import type { ICreateRacePayload, IUpcomingRace, IUpdateRacePayload } from '@/types';
import { apiRequest } from './apiClient';

export const racesService = {
  list(activeOnly = false): Promise<IUpcomingRace[]> {
    return apiRequest<IUpcomingRace[]>('/admin/races', {
      query: { active_only: activeOnly },
    });
  },

  create(payload: ICreateRacePayload): Promise<IUpcomingRace> {
    return apiRequest<IUpcomingRace>('/admin/races', {
      method: 'POST',
      body: payload,
    });
  },

  update(id: string, payload: IUpdateRacePayload): Promise<IUpcomingRace> {
    return apiRequest<IUpcomingRace>(`/admin/races/${id}`, {
      method: 'PATCH',
      body: payload,
    });
  },

  remove(id: string): Promise<void> {
    return apiRequest<void>(`/admin/races/${id}`, {
      method: 'DELETE',
    });
  },
};
