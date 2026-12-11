export interface Event {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
  location: string;
  created_at: string;
}

export interface Race {
  id: string;
  event_id: string;
  name: string;
  distance_km: number;
  type: string;
  route_geometry?: [number, number][];
  created_at: string;
}

export interface Checkpoint {
  id: string;
  name: string;
  type: string;
  km: number;
  latitude: number;
  longitude: number;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  created_at: string;
}

export interface CreateCheckpointExtra {
  latitude: number;
  longitude: number;
  notes?: string | null;
}
