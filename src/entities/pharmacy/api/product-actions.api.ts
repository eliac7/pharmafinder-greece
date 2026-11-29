import { fetchProductAction } from "@/shared/api/product-client";
import type {
  DutyTime,
  MapActionResponse,
  NearbyActionResponse,
  CityActionResponse,
  SearchActionResponse,
  ActionPublicDetail,
} from "../model/product-action-types";

export function queryMapAction(
  bbox: { west: number; south: number; east: number; north: number },
  zoom: number,
  dutyTime: DutyTime,
) {
  return fetchProductAction<MapActionResponse>("/v1/map/query", {
    method: "POST",
    body: JSON.stringify({ bbox, zoom, duty_time: dutyTime }),
  });
}

export function drillMapAction(handle: string, targetZoom: number) {
  return fetchProductAction<MapActionResponse>(
    `/v1/map/clusters/${encodeURIComponent(handle)}/drill`,
    { method: "POST", body: JSON.stringify({ target_zoom: targetZoom }) },
  );
}

export function queryNearbyAction(
  latitude: number,
  longitude: number,
  radiusKm: 2 | 5 | 10 | 20,
  dutyTime: DutyTime,
) {
  return fetchProductAction<NearbyActionResponse>("/v1/pharmacies/nearby", {
    method: "POST",
    body: JSON.stringify({
      latitude,
      longitude,
      radius_km: radiusKm,
      duty_time: dutyTime,
    }),
  });
}

export function queryCityAction(
  citySlug: string,
  dutyTime: DutyTime,
  cursor?: string | null,
  signal?: AbortSignal,
) {
  const params = new URLSearchParams({ time: dutyTime });
  if (cursor) params.set("cursor", cursor);
  return fetchProductAction<CityActionResponse>(
    `/v1/duty/cities/${encodeURIComponent(citySlug)}?${params.toString()}`,
    { signal },
  );
}

export function querySearchAction(
  query: string,
  coordinates?: { latitude: number; longitude: number },
) {
  const params = new URLSearchParams({ q: query });
  if (coordinates) {
    params.set("latitude", String(coordinates.latitude));
    params.set("longitude", String(coordinates.longitude));
  }
  return fetchProductAction<SearchActionResponse>(
    `/v1/search/suggestions?${params.toString()}`,
  );
}

export function revealProductHandle(handle: string) {
  return fetchProductAction<ActionPublicDetail>("/v1/pharmacies/reveal", {
    method: "POST",
    body: JSON.stringify({ handle }),
  });
}

export function getProductDetail(publicId: string) {
  return fetchProductAction<ActionPublicDetail>(
    `/v1/pharmacies/${encodeURIComponent(publicId)}`,
  );
}

export function completeProductChallenge(
  requestToken: string,
  turnstileToken: string,
) {
  return fetchProductAction<{ success: boolean }>("/v1/challenges/turnstile", {
    method: "POST",
    body: JSON.stringify({
      request_token: requestToken,
      turnstile_token: turnstileToken,
    }),
  });
}

export function reportProduct(
  publicId: string,
  data: {
    report_type: "closed" | "wrong_coords" | "wrong_info" | "other";
    description?: string;
    turnstile_token: string;
  },
) {
  return fetchProductAction<{ success: boolean }>(
    `/v1/pharmacies/${encodeURIComponent(publicId)}/reports`,
    { method: "POST", body: JSON.stringify(data) },
  );
}
