import type {
  AgentTriggerAction,
  EquipmentCategory,
  ExerciseCategory,
  ExerciseTrackingType,
  ExperienceLevel,
  MovementPattern,
  RaceDistance,
} from '@/types';

export const EXERCISE_CATEGORY_LABELS: Record<ExerciseCategory, string> = {
  strength: 'Fuerza',
  running: 'Running / Técnica',
  ramp: 'RAMP / Calentamiento',
  rehab: 'Rehabilitación',
  core: 'Core / Estabilidad',
};

export const MOVEMENT_PATTERN_LABELS: Record<MovementPattern, string> = {
  squat: 'Sentadilla',
  hinge: 'Bisagra de cadera',
  push: 'Empuje',
  pull: 'Tracción',
  unilateral: 'Unilateral',
  locomotion: 'Locomoción',
  mobility: 'Movilidad',
  core: 'Antirrotación / Core',
  carry: 'Acarreo / Carga',
};

export const EXPERIENCE_LEVEL_LABELS: Record<ExperienceLevel, string> = {
  beginner: 'Principiante',
  intermediate: 'Intermedio',
  advanced: 'Avanzado',
};

export const EXERCISE_TRACKING_TYPE_LABELS: Record<ExerciseTrackingType, string> = {
  reps: 'Repeticiones',
  time_seconds: 'Tiempo (segundos)',
  distance_meters: 'Distancia (metros)',
  reps_and_load: 'Repeticiones + Carga (kg)',
};

export const RACE_DISTANCE_LABELS: Record<RaceDistance, string> = {
  none: 'Sin distancia',
  '5k': '5K',
  '10k': '10K',
  '21k': '21K (Media)',
  '42k': '42K (Maratón)',
  hyrox: 'HYROX',
  other: 'Otra / Trail',
};

export const TRIGGER_ACTION_LABELS: Record<AgentTriggerAction, string> = {
  on_onboarding_complete: 'Al completar onboarding',
  on_generate_weekly_plan: 'Al generar plan semanal',
  on_pain_report: 'Al reportar dolor / molestia',
  on_workout_complete: 'Al finalizar entrenamiento',
  on_chat_coach: 'Chat interactivo con coach',
  manual: 'Ejecución manual / bajo demanda',
};

export const EQUIPMENT_CATEGORY_LABELS: Record<EquipmentCategory, string> = {
  strength: 'Fuerza',
  cardio: 'Cardio',
  rehab: 'Rehabilitación',
  wearable: 'Wearable / Sensor',
};

export interface IAgentVariableDef {
  token: string;
  description: string;
}

export const AGENT_CONTEXT_VARIABLES: IAgentVariableDef[] = [
  { token: '{athlete_name}', description: 'Nombre completo o correo del atleta' },
  { token: '{primary_goal}', description: 'Objetivo principal declarado en onboarding' },
  { token: '{coaching_tone}', description: 'Tono preferido (direct, motivational, analytical)' },
  { token: '{intensity_preference}', description: 'Exigencia solicitada (conservative, balanced, challenging)' },
  { token: '{training_why}', description: 'Motivación personal del atleta' },
  { token: '{strength_weekdays}', description: 'Días asignados a fuerza' },
  { token: '{running_weekdays}', description: 'Días asignados a running' },
  { token: '{weekday_focus_map}', description: 'Foco personalizado por día (piernas, brazos, core, tirada larga)' },
  { token: '{weekly_custom_config}', description: 'Reglas libres diarias + splits combinados (brazos+pecho, CACO, intervalos)' },
  { token: '{session_duration_policy}', description: 'Política de duración: límite opcional o incremental por IA' },
  { token: '{medical_clearance}', description: 'Estado de alertas PAR-Q / clearance médico' },
  { token: '{active_limitations}', description: 'Lesiones activas, severidad y dolor /10' },
  { token: '{available_equipment}', description: 'Equipo disponible del atleta' },
  { token: '{exercises_catalog_count}', description: 'Total de ejercicios activos en catálogo' },
  { token: '{exercises_sample}', description: 'Muestra de ejercicios del catálogo activo' },
  { token: '{notes_for_ai}', description: 'Notas libres escritas por el usuario para la IA' },
];

export const AVAILABLE_AGENT_TOOLS: string[] = [
  'read_user_profile',
  'read_limitations',
  'read_equipment_catalog',
  'read_exercises_catalog',
  'read_upcoming_races',
  'read_evolution_metrics',
  'flag_medical_clearance',
  'propose_weekly_microcycle',
  'adjust_rpe_load',
];

export const AI_AGENT_PRESETS: Array<{
  label: string;
  key: string;
  name: string;
  role_description: string;
  trigger_action: AgentTriggerAction;
  model_name: string;
  temperature: number;
  max_tokens: number;
  allowed_tools: string[];
  system_prompt: string;
  prompt_template: string;
}> = [
  {
    label: 'Arquitecto Microciclo Híbrido',
    key: 'hybrid_microcycle_architect',
    name: 'Arquitecto de Microciclo Híbrido',
    role_description: 'Construye la semana fuerza + running respetando días reales y equipo.',
    trigger_action: 'on_generate_weekly_plan',
    model_name: 'gemini-2.5-pro',
    temperature: 0.25,
    max_tokens: 2400,
    allowed_tools: [
      'read_user_profile',
      'read_limitations',
      'read_exercises_catalog',
      'read_upcoming_races',
      'propose_weekly_microcycle',
    ],
    system_prompt:
      'Eres el entrenador jefe de KallpaTrain. Habla con tono {coaching_tone}. Seguridad articular primero ({medical_clearance}).',
    prompt_template:
      'Atleta: {athlete_name}\nObjetivo: {primary_goal}\nFuerza: {strength_weekdays} | Running: {running_weekdays}\nEquipo: {available_equipment}\nLimitaciones: {active_limitations}\nEjercicios activos ({exercises_catalog_count}): {exercises_sample}\nNotas: {notes_for_ai}',
  },
  {
    label: 'Triaje de Dolor / RAMP',
    key: 'pain_triage_specialist',
    name: 'Especialista en Triaje de Dolor',
    role_description: 'Reemplaza movimientos contraindicados ante reporte de molestia o lesión.',
    trigger_action: 'on_pain_report',
    model_name: 'gemini-2.5-flash',
    temperature: 0.15,
    max_tokens: 1400,
    allowed_tools: [
      'read_user_profile',
      'read_limitations',
      'read_exercises_catalog',
      'flag_medical_clearance',
    ],
    system_prompt:
      'Eres especialista en readaptación deportiva KallpaTrain con tono {coaching_tone}. No diagnosticas médicamente; priorizas RAMP y carga segura.',
    prompt_template:
      'Evalúa al atleta {athlete_name} ({medical_clearance}). Limitaciones activas: {active_limitations}. Equipo: {available_equipment}. Propón sustituciones desde el catálogo ({exercises_sample}).',
  },
];

export function slugify(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const API_BASE_FOR_MEDIA = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'
).replace(/\/+$/, '');

export function resolveBackendMediaUrl(mediaPath: string | null | undefined): string | null {
  if (!mediaPath) return null;
  if (mediaPath.startsWith('http://') || mediaPath.startsWith('https://')) {
    return mediaPath;
  }
  return `${API_BASE_FOR_MEDIA}${mediaPath.startsWith('/') ? '' : '/'}${mediaPath}`;
}
