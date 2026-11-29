"use client";

import { getEmptyPharmacyListMessage } from "../lib/pharmacy-list-presentation";
import { useNearbyPharmacyList } from "../model/use-nearby-pharmacy-list";
import { ActionPharmacyList } from "./action-pharmacy-list";
import {
  PharmacyListEmpty,
  PharmacyListError,
  PharmacyLocationPrompt,
} from "./pharmacy-list-feedback";
import { SidebarListSkeleton } from "./sidebar-skeletons";

export function ProductNearbyList() {
  const list = useNearbyPharmacyList();

  if (list.isLoading) return <SidebarListSkeleton />;
  if (list.error) {
    return (
      <PharmacyListError
        message="Η ασφαλής αναζήτηση δεν είναι προσωρινά διαθέσιμη."
        onRetry={list.retry}
        isRetrying={list.isFetching}
      />
    );
  }
  if (!list.hasLocation) {
    return (
      <PharmacyLocationPrompt
        onLocate={list.locate}
        isLocating={list.isLocating}
      />
    );
  }
  if (list.items.length === 0) {
    return (
      <PharmacyListEmpty
        message={getEmptyPharmacyListMessage(list.coverage, list.radius)}
      />
    );
  }

  return (
    <ActionPharmacyList
      items={list.items}
      time={list.time}
      heading={`${list.returnedCount} φαρμακεία`}
      description={
        <>
          Σε ακτίνα {list.radius}km
          {list.coverage === "partial" ? " · Μερική κάλυψη εφημεριών" : ""}
        </>
      }
      isRefreshing={list.isFetching}
      onSelect={list.onSelect}
      footer={
        list.hasMore && (
          <p className="py-2 text-center text-xs text-muted-foreground">
            Εμφανίζονται τα πρώτα 20 αποτελέσματα.
          </p>
        )
      }
    />
  );
}
