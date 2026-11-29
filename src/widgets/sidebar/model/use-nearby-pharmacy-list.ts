"use client";

import { useProductNearbyPharmacies } from "@/features/find-pharmacies";
import { useLocateMe } from "@/features/locate-user";
import { useCollapseSidebar } from "./use-collapse-sidebar";

export function useNearbyPharmacyList() {
  const query = useProductNearbyPharmacies();
  const { locate, isLoading: isLocating } = useLocateMe();
  const onSelect = useCollapseSidebar();

  return {
    items: query.data?.items ?? [],
    coverage: query.data?.duty_coverage.status,
    returnedCount: query.data?.returned_count ?? 0,
    hasMore: query.data?.has_more ?? false,
    isLoading: query.isLoading,
    error: query.error,
    isFetching: query.isFetching,
    radius: query.radius,
    time: query.time,
    hasLocation: query.hasLocation,
    isLocating,
    locate: () => locate(),
    retry: () => void query.refetch(),
    onSelect,
  };
}
