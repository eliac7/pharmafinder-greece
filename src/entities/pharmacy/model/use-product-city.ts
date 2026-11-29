"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import { queryCityAction } from "../api/product-actions.api";
import type { CityActionResponse, DutyTime } from "./product-action-types";

export function useProductCityPharmacies(citySlug: string, time: DutyTime) {
  const query = useInfiniteQuery({
    queryKey: ["product-city-pharmacies", "infinite", citySlug, time],
    initialPageParam: null as string | null,
    queryFn: ({ pageParam, signal }) =>
      queryCityAction(citySlug, time, pageParam, signal),
    getNextPageParam: (page) => page.next_cursor ?? undefined,
    enabled: Boolean(citySlug),
    staleTime: 60_000,
    retry: false,
  });

  const pages = query.data?.pages;
  const items = pages?.flatMap((page) => page.items) ?? [];
  const data: CityActionResponse | undefined = pages?.length
    ? {
        ...pages[0],
        items,
        duty_coverage:
          pages.find((page) => page.duty_coverage.status !== "fresh")
            ?.duty_coverage ?? pages[0].duty_coverage,
        returned_count: items.length,
        has_more: query.hasNextPage,
        next_cursor: pages[pages.length - 1].next_cursor,
      }
    : undefined;

  // Keep a single flattened view for the list and its map markers.
  return { ...query, data };
}
