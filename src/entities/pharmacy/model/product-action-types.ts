export type DutyTime = "now" | "today" | "tomorrow";

export interface DutyCoverage {
  status: "fresh" | "partial" | "stale" | "unknown";
  complete: boolean;
  observed_at: string | null;
}

export interface ActionMarker {
  handle: string;
  name: string;
  public_id?: string | null;
  latitude: number;
  longitude: number;
  city: string;
  duty_summary?: ActionDutySummary;
}

export interface ActionCluster {
  handle: string;
  center: { latitude: number; longitude: number };
  count: number;
}

export interface MapActionResponse {
  mode: "clusters" | "markers";
  clusters: ActionCluster[];
  markers: ActionMarker[];
  returned_count: number;
  matched_count: number;
  zoom_required: boolean;
  duty_coverage: DutyCoverage;
}

export interface ActionDutySummary {
  data_status: DutyCoverage["status"];
  observed_at: string | null;
  is_on_duty: boolean | null;
  closes_at: string | null;
  periods: Array<{ opens_at: string; closes_at: string; date?: string | null }>;
}

export interface ActionPharmacyListItem {
  handle: string;
  name: string;
  address_short: string;
  city: string;
  public_id: string | null;
  phone: string | null;
  distance_km: number | null;
  latitude: number | null;
  longitude: number | null;
  is_frequent_duty: boolean;
  duty_summary: ActionDutySummary;
}

export type NearbyActionItem = ActionPharmacyListItem;

export interface CityActionItem extends ActionPharmacyListItem {
  latitude: number | null;
  longitude: number | null;
}

export interface NearbyActionResponse {
  items: NearbyActionItem[];
  returned_count: number;
  has_more: boolean;
  duty_coverage: DutyCoverage;
}

export interface ActionPublicDetail {
  public_id: string;
  canonical_path: string;
  name: string;
  address: string;
  city: string;
  prefecture: string;
  phone: string | null;
  location: { latitude: number | null; longitude: number | null };
  is_frequent_duty: boolean;
  duty: ActionDutySummary;
}

export interface CityActionResponse {
  items: CityActionItem[];
  returned_count: number;
  has_more: boolean;
  next_cursor: string | null;
  duty_coverage: DutyCoverage;
}

export interface SearchActionItem {
  handle: string;
  name: string;
  city: string | null;
  text: string | null;
  slug: string | null;
}

export interface SearchActionResponse {
  pharmacies: SearchActionItem[];
  addresses: SearchActionItem[];
  cities: SearchActionItem[];
  has_more: Record<string, boolean>;
}
