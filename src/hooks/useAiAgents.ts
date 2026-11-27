import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { aiAgentsService } from '@/services';
import type { IAiAgentPreviewRequest, ICreateAiAgentPayload, IUpdateAiAgentPayload } from '@/types';
import { OVERVIEW_QUERY_KEY } from './useOverview';

export const AI_AGENTS_QUERY_KEY = ['admin', 'ai-agents'] as const;

export function useAiAgents() {
  return useQuery({
    queryKey: AI_AGENTS_QUERY_KEY,
    queryFn: () => aiAgentsService.list(),
  });
}

export function useCreateAiAgent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ICreateAiAgentPayload) => aiAgentsService.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: AI_AGENTS_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: OVERVIEW_QUERY_KEY });
    },
  });
}

export function useUpdateAiAgent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: IUpdateAiAgentPayload }) =>
      aiAgentsService.update(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: AI_AGENTS_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: OVERVIEW_QUERY_KEY });
    },
  });
}

export function useDeleteAiAgent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => aiAgentsService.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: AI_AGENTS_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: OVERVIEW_QUERY_KEY });
    },
  });
}

export function usePreviewAiAgent() {
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload?: IAiAgentPreviewRequest }) =>
      aiAgentsService.preview(id, payload),
  });
}
