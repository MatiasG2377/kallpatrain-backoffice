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

export interface IAiExecutionLog {
  id: string;
  user_id: string;
  user_email: string | null;
  agent_id: string | null;
  agent_key: string;
  agent_version: number;
  trigger_action: string;
  model_name: string;
  provider: string;
  status: string;
  latency_ms: number;
  input_tokens: number | null;
  output_tokens: number | null;
  prompt_snapshot: Record<string, unknown>;
  output_snapshot: Record<string, unknown> | null;
  error_message: string | null;
  created_at: string;
}

export interface IMacroPhase {
  phase_number: number;
  name: string;
  weeks: string;
  focus: string;
}

export interface IPlanExerciseRef {
  id: string;
  slug: string;
  name: string;
  family_slug: string | null;
  variant_label: string | null;
  progression_level: number;
  tracking_type: string;
  is_unilateral: boolean;
  media_path: string | null;
  cues: string | null;
  safety_notes: string | null;
}

export interface ITrainingSessionItem {
  id: string;
  exercise_id: string | null;
  order_index: number;
  block_type: string;
  sets: number;
  prescription: string;
  rest_seconds: number;
  coach_note: string | null;
  safety_guardrail: string | null;
  exercise: IPlanExerciseRef | null;
}

export interface ITrainingSession {
  id: string;
  plan_id: string;
  week_number: number;
  weekday: string;
  day_order: number;
  session_type: string;
  title: string;
  objective: string;
  estimated_minutes: number;
  target_rpe: number;
  status: string;
  completed_at: string | null;
  athlete_rpe: number | null;
  athlete_pain_level: number | null;
  athlete_notes: string | null;
  items: ITrainingSessionItem[];
}

export interface ITrainingPlan {
  id: string;
  user_id: string;
  version: number;
  status: string;
  title: string;
  coach_summary: string;
  safety_banner: string | null;
  macro_phases: IMacroPhase[];
  weekly_focus: string;
  source_agent_key: string;
  source_agent_version: number;
  generation_mode: string;
  is_current: boolean;
  created_at: string;
  sessions: ITrainingSession[];
}
