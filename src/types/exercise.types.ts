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

export interface IExercise {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  category: ExerciseCategory;
  movement_pattern: MovementPattern;
  difficulty: ExperienceLevel;
  primary_muscles: string[];
  equipment_ids: number[];
  contraindicated_injury_ids: number[];
  cues: string | null;
  video_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface IExerciseFilters {
  category?: ExerciseCategory | '';
  difficulty?: ExperienceLevel | '';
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
  primary_muscles: string[];
  equipment_ids: number[];
  contraindicated_injury_ids: number[];
  cues?: string | null;
  video_url?: string | null;
  is_active?: boolean;
}

export interface IUpdateExercisePayload {
  name?: string;
  description?: string | null;
  category?: ExerciseCategory;
  movement_pattern?: MovementPattern;
  difficulty?: ExperienceLevel;
  primary_muscles?: string[];
  equipment_ids?: number[];
  contraindicated_injury_ids?: number[];
  cues?: string | null;
  video_url?: string | null;
  is_active?: boolean;
}
