import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usersService } from '@/services';
import type { IUpdateUserRolePayload, IUpdateUserStatusPayload } from '@/types';
import { OVERVIEW_QUERY_KEY } from './useOverview';

export const USERS_QUERY_KEY = ['admin', 'users'] as const;

export function useUsers(search = '') {
  return useQuery({
    queryKey: [...USERS_QUERY_KEY, search],
    queryFn: () => usersService.list(search),
  });
}

export function useUserDetail(userId: string | null) {
  return useQuery({
    queryKey: ['admin', 'user', userId],
    queryFn: () => usersService.getDetail(userId!),
    enabled: Boolean(userId),
  });
}

export function useToggleUserStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, isActive }: IUpdateUserStatusPayload) =>
      usersService.updateStatus(userId, isActive),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ['admin', 'user', variables.userId] });
      void queryClient.invalidateQueries({ queryKey: OVERVIEW_QUERY_KEY });
    },
  });
}

export function useUpdateUserRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, role }: IUpdateUserRolePayload) =>
      usersService.updateRole(userId, role),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ['admin', 'user', variables.userId] });
    },
  });
}
