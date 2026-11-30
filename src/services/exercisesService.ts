import type {
  ICreateExercisePayload,
  IExercise,
  IExerciseFilters,
  IExerciseMediaUploadResponse,
  IUpdateExercisePayload,
} from '@/types';
import { apiRequest, apiUploadFile } from './apiClient';

export const exercisesService = {
  list(filters: IExerciseFilters = {}): Promise<IExercise[]> {
    return apiRequest<IExercise[]>('/admin/exercises', {
      query: {
        category: filters.category,
        difficulty: filters.difficulty,
        family_slug: filters.family_slug?.trim(),
        library_category: filters.library_category?.trim(),
        muscle_group: filters.muscle_group?.trim(),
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

  uploadMedia(file: File, slugHint?: string): Promise<IExerciseMediaUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    if (slugHint?.trim()) {
      formData.append('slug_hint', slugHint.trim());
    }
    return apiUploadFile<IExerciseMediaUploadResponse>('/admin/exercises/media', formData);
  },
};
