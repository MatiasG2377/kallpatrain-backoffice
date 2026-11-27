export type RaceDistance = 'none' | '5k' | '10k' | '21k' | '42k' | 'hyrox' | 'other';

export interface IUpcomingRace {
  id: string;
  slug: string;
  name: string;
  city: string | null;
  country: string | null;
  altitude_meters: number | null;
  distance: RaceDistance;
  race_date: string | null;
  registration_url: string | null;
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ICreateRacePayload {
  slug: string;
  name: string;
  city?: string | null;
  country?: string | null;
  altitude_meters?: number | null;
  distance: RaceDistance;
  race_date?: string | null;
  registration_url?: string | null;
  description?: string | null;
  is_active?: boolean;
}

export interface IUpdateRacePayload {
  name?: string;
  city?: string | null;
  country?: string | null;
  altitude_meters?: number | null;
  distance?: RaceDistance;
  race_date?: string | null;
  registration_url?: string | null;
  description?: string | null;
  is_active?: boolean;
}
