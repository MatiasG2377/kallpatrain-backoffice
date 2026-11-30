export type ExerciseCategory = 'strength' | 'running' | 'ramp' | 'rehab' | 'core';

export type MovementPattern =
  | 'squat'
  | 'hinge'
  | 'push'
  | 'pull'
  | 'unilateral'
  | 'locomotion'
  | 'mobility'
  | 'core'
  | 'carry';

export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';

export type ExerciseTrackingType =
  | 'reps'
  | 'time_seconds'
  | 'distance_meters'
  | 'reps_and_load';

export interface IExercise {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  category: ExerciseCategory;
  movement_pattern: MovementPattern;
  difficulty: ExperienceLevel;
  family_slug: string | null;
  variant_label: string | null;
  progression_level: number;
  regression_exercise_id: string | null;
  progression_exercise_id: string | null;
  tracking_type: ExerciseTrackingType;
  is_unilateral: boolean;
  pain_threshold_max: number;
  muscle_group: string | null;
  body_region: string | null;
  primary_muscles: string[];
  secondary_muscles: string[];
  subgroups: string[];
  emphasis_region: string | null;
  library_categories: string[];
  impact_level: string;
  rehabilitation: boolean;
  rehabilitation_phase: number | null;
  rehabilitation_goals: string[];
  injury_conditions: string[];
  requires_supervision: boolean;
  sport_tags: string[];
  ramp_phase: string | null;
  difficulty_score: number;
  home_friendly: boolean;
  requires_anchor: boolean;
  requires_bench: boolean;
  is_technical_variant: boolean;
  tags: string[];
  equipment_ids: number[];
  contraindicated_injury_ids: number[];
  cues: string | null;
  safety_notes: string | null;
  common_mistakes: string | null;
  symptom_response: string | null;
  media_path: string | null;
  video_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface IExerciseFilters {
  category?: ExerciseCategory | '';
  difficulty?: ExperienceLevel | '';
  family_slug?: string;
  library_category?: string;
  muscle_group?: string;
  search?: string;
  active_only?: boolean;
}

export interface ICreateExercisePayload {
  slug: string;
  name: string;
  description?: string | null;
  category: ExerciseCategory;
  movement_pattern: MovementPattern;
  difficulty: ExperienceLevel;
  family_slug?: string | null;
  variant_label?: string | null;
  progression_level?: number;
  regression_exercise_id?: string | null;
  progression_exercise_id?: string | null;
  tracking_type?: ExerciseTrackingType;
  is_unilateral?: boolean;
  pain_threshold_max?: number;
  primary_muscles: string[];
  equipment_ids: number[];
  contraindicated_injury_ids: number[];
  cues?: string | null;
  safety_notes?: string | null;
  media_path?: string | null;
  video_url?: string | null;
  is_active?: boolean;
}

export interface IUpdateExercisePayload {
  name?: string;
  description?: string | null;
  category?: ExerciseCategory;
  movement_pattern?: MovementPattern;
  difficulty?: ExperienceLevel;
  family_slug?: string | null;
  variant_label?: string | null;
  progression_level?: number;
  regression_exercise_id?: string | null;
  progression_exercise_id?: string | null;
  tracking_type?: ExerciseTrackingType;
  is_unilateral?: boolean;
  pain_threshold_max?: number;
  primary_muscles?: string[];
  equipment_ids?: number[];
  contraindicated_injury_ids?: number[];
  cues?: string | null;
  safety_notes?: string | null;
  media_path?: string | null;
  video_url?: string | null;
  is_active?: boolean;
}

export interface IExerciseMediaUploadResponse {
  media_path: string;
}
