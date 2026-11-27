export type EquipmentCategory = 'strength' | 'cardio' | 'rehab' | 'wearable';

export interface IEquipmentItem {
  id: number;
  slug: string;
  name: string;
  category: EquipmentCategory;
  is_active: boolean;
}

export interface ICreateEquipmentPayload {
  slug: string;
  name: string;
  category: EquipmentCategory;
  is_active?: boolean;
}

export interface IUpdateEquipmentPayload {
  name?: string;
  category?: EquipmentCategory;
  is_active?: boolean;
}

export interface IInjuryTagItem {
  id: number;
  slug: string;
  name: string;
  body_region: string;
  is_active: boolean;
}

export interface ICreateInjuryTagPayload {
  slug: string;
  name: string;
  body_region: string;
  is_active?: boolean;
}

export interface IUpdateInjuryTagPayload {
  name?: string;
  body_region?: string;
  is_active?: boolean;
}
