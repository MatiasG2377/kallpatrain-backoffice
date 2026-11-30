import type {
  IAiAgent,
  IAiAgentPreviewRequest,
  IAiAgentPreviewResponse,
  IAiExecutionLog,
  ICreateAiAgentPayload,
  ITrainingPlan,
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

  listLogs(params: { limit?: number; agentKey?: string } = {}): Promise<IAiExecutionLog[]> {
    const query = new URLSearchParams();
    if (params.limit) query.set('limit', String(params.limit));
    if (params.agentKey) query.set('agent_key', params.agentKey);
    const qs = query.toString();
    return apiRequest<IAiExecutionLog[]>(`/admin/ai-logs${qs ? `?${qs}` : ''}`);
  },

  generatePlanForUser(userId: string): Promise<ITrainingPlan> {
    return apiRequest<ITrainingPlan>(`/admin/users/${userId}/generate-plan`, {
      method: 'POST',
    });
  },
};
