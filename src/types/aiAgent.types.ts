export type AgentTriggerAction =
  | 'on_onboarding_complete'
  | 'on_generate_weekly_plan'
  | 'on_pain_report'
  | 'on_workout_complete'
  | 'on_chat_coach'
  | 'manual';

export interface IAiAgent {
  id: string;
  key: string;
  name: string;
  role_description: string;
  trigger_action: AgentTriggerAction;
  model_name: string;
  temperature: string | number;
  max_tokens: number;
  system_prompt: string;
  prompt_template: string;
  allowed_tools: string[];
  version: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ICreateAiAgentPayload {
  key: string;
  name: string;
  role_description: string;
  trigger_action: AgentTriggerAction;
  model_name: string;
  temperature: number;
  max_tokens: number;
  system_prompt: string;
  prompt_template: string;
  allowed_tools: string[];
  is_active?: boolean;
}

export interface IUpdateAiAgentPayload {
  name?: string;
  role_description?: string;
  trigger_action?: AgentTriggerAction;
  model_name?: string;
  temperature?: number;
  max_tokens?: number;
  system_prompt?: string;
  prompt_template?: string;
  allowed_tools?: string[];
  is_active?: boolean;
}

export interface IAiAgentPreviewRequest {
  user_id?: string | null;
}

export interface IAiAgentPreviewResponse {
  agent_key: string;
  version: number;
  rendered_system_prompt: string;
  rendered_user_prompt: string;
  context_variables: Record<string, string>;
}
