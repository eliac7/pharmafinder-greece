"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";

import type {
  ActionPharmacyListItem,
  ActionPublicDetail,
  TimeFilter,
} from "@/entities/pharmacy";
import { useRevealWithChallenge } from "@/features/pharmacy-detail";
import { useMapStore } from "@/shared/model/use-map-store";

/** Own the reveal/challenge/map interaction, leaving the card to render its props. */
export function usePharmacyCardAction(
  item: ActionPharmacyListItem,
  timeFilter: TimeFilter,
  onPrimaryAction?: () => void,
) {
  const flyTo = useMapStore((state) => state.flyTo);
  const setProductPopupTarget = useMapStore(
    (state) => state.setProductPopupTarget,
  );
  const { challenge, challengeError, reveal, verifyChallenge } =
    useRevealWithChallenge();
  const [isOpening, setIsOpening] = useState(false);
  const opening = useRef(false);

  function openPopup(detail: ActionPublicDetail) {
    const latitude = detail.location.latitude ?? item.latitude;
    const longitude = detail.location.longitude ?? item.longitude;
    if (latitude == null || longitude == null)
      throw new Error("Pharmacy has no map coordinates");

    setProductPopupTarget({
      detail: { ...detail, location: { latitude, longitude } },
      center: [longitude, latitude],
      timeFilter,
    });
    flyTo([longitude, latitude], 16, item.public_id ?? undefined);
  }

  async function openDetails() {
    if (opening.current) return;
    opening.current = true;
    setIsOpening(true);
    try {
      onPrimaryAction?.();
      const detail = await reveal(item.handle);
      if (detail) openPopup(detail);
    } catch {
      toast.error("Δεν ήταν δυνατή η φόρτωση των στοιχείων.");
    } finally {
      opening.current = false;
      setIsOpening(false);
    }
  }

  async function verifyAndOpen(providerToken: string) {
    const detail = await verifyChallenge(providerToken);
    if (detail) openPopup(detail);
  }

  return { isOpening, challenge, challengeError, openDetails, verifyAndOpen };
}
