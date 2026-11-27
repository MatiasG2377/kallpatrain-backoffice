import type { IUser, UserRole } from './auth.types';
import type { ExperienceLevel } from './exercise.types';
import type { RaceDistance } from './race.types';

export interface IAdminUserListItem extends IUser {
  onboarding_completed: boolean;
  onboarding_step: number;
  medical_clearance_required: boolean;
  primary_goal: string | null;
}

export interface IUserProfileSummary {
  id: string;
  user_id: string;
  birth_date: string | null;
  biological_sex: string | null;
  height_cm: string | number | null;
  weight_kg: string | number | null;
  primary_goal: string | null;
  training_why: string | null;
  coaching_tone: string | null;
  target_race_distance: RaceDistance | null;
  target_race_date: string | null;
  years_training: number | null;
  strength_experience: ExperienceLevel | null;
  running_experience: ExperienceLevel | null;
  strength_days_per_week: number | null;
  running_days_per_week: number | null;
  strength_weekdays: string[] | null;
  running_weekdays: string[] | null;
  session_duration_minutes: number | null;
  preferred_training_window: string | null;
  timezone: string | null;
  training_location: string | null;
  avg_sleep_hours: string | number | null;
  sleep_quality: number | null;
  occupation_activity_level: string | null;
  nutrition_focus: string | null;
  dietary_restrictions: string | null;
  city_altitude_meters: number | null;
  preferred_units: string;
  notes_for_ai: string | null;
  medical_clearance_required: boolean;
  parq_completed_at: string | null;
  terms_accepted_at: string | null;
  ai_data_consent_at: string | null;
  menstrual_tracking_enabled: boolean;
  menstrual_cycle_length_days: number | null;
  onboarding_step: number;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface IAdminUserDetail {
  user: IUser;
  profile: IUserProfileSummary | null;
  equipment_names: string[];
  active_limitations_count: number;
  metrics_count: number;
}

export interface IUpdateUserStatusPayload {
  userId: string;
  isActive: boolean;
}

export interface IUpdateUserRolePayload {
  userId: string;
  role: UserRole;
}
