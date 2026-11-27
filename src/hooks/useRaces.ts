import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { racesService } from '@/services';
import type { ICreateRacePayload, IUpdateRacePayload } from '@/types';
import { OVERVIEW_QUERY_KEY } from './useOverview';

export const RACES_QUERY_KEY = ['admin', 'races'] as const;

export function useRaces(activeOnly = false) {
  return useQuery({
    queryKey: [...RACES_QUERY_KEY, activeOnly],
    queryFn: () => racesService.list(activeOnly),
  });
}

export function useCreateRace() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ICreateRacePayload) => racesService.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: RACES_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: OVERVIEW_QUERY_KEY });
    },
  });
}

export function useUpdateRace() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: IUpdateRacePayload }) =>
      racesService.update(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: RACES_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: OVERVIEW_QUERY_KEY });
    },
  });
}

export function useDeleteRace() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => racesService.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: RACES_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: OVERVIEW_QUERY_KEY });
    },
  });
}
