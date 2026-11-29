"use client";

import { Loader2 } from "lucide-react";

import type { DutyTime } from "@/entities/pharmacy";
import { Button } from "@/shared/ui/button";
import { getEmptyPharmacyListMessage } from "../lib/pharmacy-list-presentation";
import { useCityPharmacyList } from "../model/use-city-pharmacy-list";
import { ActionPharmacyList } from "./action-pharmacy-list";
import {
  PharmacyListEmpty,
  PharmacyListError,
  PharmacyListLoading,
} from "./pharmacy-list-feedback";

interface ProductCityListProps {
  citySlug: string;
  time: DutyTime;
}

export function ProductCityList({ citySlug, time }: ProductCityListProps) {
  const list = useCityPharmacyList(citySlug, time);

  if (list.isLoading) return <PharmacyListLoading />;
  if (list.error) {
    return (
      <PharmacyListError
        message="Η ασφαλής λίστα εφημεριών δεν είναι προσωρινά διαθέσιμη."
        onRetry={list.retry}
        isRetrying={list.isFetching}
      />
    );
  }
  if (list.items.length === 0) {
    return (
      <PharmacyListEmpty message={getEmptyPharmacyListMessage(list.coverage)} />
    );
  }

  return (
    <ActionPharmacyList
      items={list.items}
      time={time}
      heading={
        <>
          ΦΑΡΜΑΚΕΙΑ ({list.items.length}
          {list.hasMore ? "+" : ""})
        </>
      }
      description={
        list.coverage === "partial" ? "Μερική κάλυψη εφημεριών" : undefined
      }
      isRefreshing={list.isFetching && !list.isLoadingMore}
      onSelect={list.onSelect}
      footer={
        list.hasMore && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => void list.loadMore()}
            disabled={list.isFetching}
          >
            {list.isLoadingMore ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              "Φόρτωση περισσότερων"
            )}
          </Button>
        )
      }
    />
  );
}
