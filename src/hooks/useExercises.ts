import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { exercisesService } from '@/services';
import type { ICreateExercisePayload, IExerciseFilters, IUpdateExercisePayload } from '@/types';
import { OVERVIEW_QUERY_KEY } from './useOverview';

export const EXERCISES_QUERY_KEY = ['admin', 'exercises'] as const;

export function useExercises(filters: IExerciseFilters = {}) {
  return useQuery({
    queryKey: [...EXERCISES_QUERY_KEY, filters],
    queryFn: () => exercisesService.list(filters),
  });
}

export function useCreateExercise() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ICreateExercisePayload) => exercisesService.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: EXERCISES_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: OVERVIEW_QUERY_KEY });
    },
  });
}

export function useUpdateExercise() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: IUpdateExercisePayload }) =>
      exercisesService.update(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: EXERCISES_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: OVERVIEW_QUERY_KEY });
    },
  });
}

export function useDeleteExercise() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => exercisesService.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: EXERCISES_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: OVERVIEW_QUERY_KEY });
    },
  });
}

export function useUploadExerciseMedia() {
  return useMutation({
    mutationFn: ({ file, slugHint }: { file: File; slugHint?: string }) =>
      exercisesService.uploadMedia(file, slugHint),
  });
}
