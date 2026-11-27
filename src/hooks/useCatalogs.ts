import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { catalogsService } from '@/services';
import type {
  ICreateEquipmentPayload,
  ICreateInjuryTagPayload,
  IUpdateEquipmentPayload,
  IUpdateInjuryTagPayload,
} from '@/types';

export const EQUIPMENT_QUERY_KEY = ['admin', 'catalogs', 'equipment'] as const;
export const INJURIES_QUERY_KEY = ['admin', 'catalogs', 'injuries'] as const;

export function useEquipmentCatalog() {
  return useQuery({
    queryKey: EQUIPMENT_QUERY_KEY,
    queryFn: () => catalogsService.listEquipment(),
  });
}

export function useCreateEquipment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ICreateEquipmentPayload) => catalogsService.createEquipment(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: EQUIPMENT_QUERY_KEY });
    },
  });
}

export function useUpdateEquipment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: IUpdateEquipmentPayload }) =>
      catalogsService.updateEquipment(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: EQUIPMENT_QUERY_KEY });
    },
  });
}

export function useInjuriesCatalog() {
  return useQuery({
    queryKey: INJURIES_QUERY_KEY,
    queryFn: () => catalogsService.listInjuries(),
  });
}

export function useCreateInjury() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ICreateInjuryTagPayload) => catalogsService.createInjury(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: INJURIES_QUERY_KEY });
    },
  });
}

export function useUpdateInjury() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: IUpdateInjuryTagPayload }) =>
      catalogsService.updateInjury(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: INJURIES_QUERY_KEY });
    },
  });
}
