"use client";

import { toast } from "sonner";
import { isCancelledError } from "@tanstack/react-query";

import { useProductCityPharmacies, type DutyTime } from "@/entities/pharmacy";
import { useCollapseSidebar } from "./use-collapse-sidebar";

export function useCityPharmacyList(citySlug: string, time: DutyTime) {
  const query = useProductCityPharmacies(citySlug, time);
  const onSelect = useCollapseSidebar();

  async function loadMore() {
    if (!query.hasNextPage || query.isFetching) return;
    try {
      await query.fetchNextPage({ cancelRefetch: false, throwOnError: true });
    } catch (error) {
      if (isCancelledError(error)) return;
      toast.error("Δεν ήταν δυνατή η φόρτωση περισσότερων αποτελεσμάτων.");
    }
  }

  return {
    items: query.data?.items ?? [],
    coverage: query.data?.duty_coverage.status,
    isLoading: query.isLoading,
    error: query.isFetchNextPageError ? null : query.error,
    isFetching: query.isFetching,
    hasMore: query.hasNextPage,
    isLoadingMore: query.isFetchingNextPage,
    retry: () => void query.refetch(),
    loadMore,
    onSelect,
  };
}
