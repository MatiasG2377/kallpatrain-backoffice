import type {
  ICreateExercisePayload,
  IExercise,
  IExerciseFilters,
  IUpdateExercisePayload,
} from '@/types';
import { apiRequest } from './apiClient';

export const exercisesService = {
  list(filters: IExerciseFilters = {}): Promise<IExercise[]> {
    return apiRequest<IExercise[]>('/admin/exercises', {
      query: {
        category: filters.category,
        difficulty: filters.difficulty,
        search: filters.search?.trim(),
        active_only: filters.active_only ?? false,
      },
    });
  },

  create(payload: ICreateExercisePayload): Promise<IExercise> {
    return apiRequest<IExercise>('/admin/exercises', {
      method: 'POST',
      body: payload,
    });
  },

  update(id: string, payload: IUpdateExercisePayload): Promise<IExercise> {
    return apiRequest<IExercise>(`/admin/exercises/${id}`, {
      method: 'PATCH',
      body: payload,
    });
  },

  remove(id: string): Promise<void> {
    return apiRequest<void>(`/admin/exercises/${id}`, {
      method: 'DELETE',
    });
  },
};
