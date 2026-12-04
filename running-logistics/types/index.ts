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

export interface Item {
  id: string;
  name: string;
  category_id: string;
  unit_price: number;
  unit: string;
  image_url: string;
  created_at: string;
}

export type ItemSummary = Pick<Item, "name" | "unit_price" | "unit">;

export interface CheckpointItemRelation {
  quantity: number;
  item_id: string;
  items: ItemSummary | ItemSummary[] | null;
}

export interface CheckpointWithItems {
  id: string;
  name: string;
  km: number;
  checkpoint_items: CheckpointItemRelation[];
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
