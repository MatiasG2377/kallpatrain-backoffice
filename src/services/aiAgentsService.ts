import type {
  IAiAgent,
  IAiAgentPreviewRequest,
  IAiAgentPreviewResponse,
  ICreateAiAgentPayload,
  IUpdateAiAgentPayload,
} from '@/types';
import { apiRequest } from './apiClient';

export const aiAgentsService = {
  list(): Promise<IAiAgent[]> {
    return apiRequest<IAiAgent[]>('/admin/ai-agents');
  },

  create(payload: ICreateAiAgentPayload): Promise<IAiAgent> {
    return apiRequest<IAiAgent>('/admin/ai-agents', {
      method: 'POST',
      body: payload,
    });
  },

  update(id: string, payload: IUpdateAiAgentPayload): Promise<IAiAgent> {
    return apiRequest<IAiAgent>(`/admin/ai-agents/${id}`, {
      method: 'PATCH',
      body: payload,
    });
  },

  remove(id: string): Promise<void> {
    return apiRequest<void>(`/admin/ai-agents/${id}`, {
      method: 'DELETE',
    });
  },

  preview(id: string, payload: IAiAgentPreviewRequest = {}): Promise<IAiAgentPreviewResponse> {
    return apiRequest<IAiAgentPreviewResponse>(`/admin/ai-agents/${id}/preview`, {
      method: 'POST',
      body: payload,
    });
  },
};
