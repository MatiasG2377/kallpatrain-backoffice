import type {
  ICreateEquipmentPayload,
  ICreateInjuryTagPayload,
  IEquipmentItem,
  IInjuryTagItem,
  IUpdateEquipmentPayload,
  IUpdateInjuryTagPayload,
} from '@/types';
import { apiRequest } from './apiClient';

export const catalogsService = {
  listEquipment(): Promise<IEquipmentItem[]> {
    return apiRequest<IEquipmentItem[]>('/admin/catalogs/equipment');
  },

  createEquipment(payload: ICreateEquipmentPayload): Promise<IEquipmentItem> {
    return apiRequest<IEquipmentItem>('/admin/catalogs/equipment', {
      method: 'POST',
      body: payload,
    });
  },

  updateEquipment(id: number, payload: IUpdateEquipmentPayload): Promise<IEquipmentItem> {
    return apiRequest<IEquipmentItem>(`/admin/catalogs/equipment/${id}`, {
      method: 'PATCH',
      body: payload,
    });
  },

  listInjuries(): Promise<IInjuryTagItem[]> {
    return apiRequest<IInjuryTagItem[]>('/admin/catalogs/injuries');
  },

  createInjury(payload: ICreateInjuryTagPayload): Promise<IInjuryTagItem> {
    return apiRequest<IInjuryTagItem>('/admin/catalogs/injuries', {
      method: 'POST',
      body: payload,
    });
  },

  updateInjury(id: number, payload: IUpdateInjuryTagPayload): Promise<IInjuryTagItem> {
    return apiRequest<IInjuryTagItem>(`/admin/catalogs/injuries/${id}`, {
      method: 'PATCH',
      body: payload,
    });
  },
};
