import type { DutyCoverage } from "@/entities/pharmacy";

export function getEmptyPharmacyListMessage(
  coverage: DutyCoverage["status"] | undefined,
  radiusKm?: number,
) {
  if (coverage === "fresh") {
    return radiusKm === undefined
      ? "Δεν βρέθηκαν φαρμακεία για αυτή την επιλογή."
      : `Δεν υπάρχουν εφημερεύοντα φαρμακεία σε ακτίνα ${radiusKm}km.`;
  }

  const scope =
    radiusKm === undefined ? "για αυτή την επιλογή" : `σε ακτίνα ${radiusKm}km`;
  return `Η κάλυψη εφημεριών δεν έχει επιβεβαιωθεί πλήρως. Δεν βρέθηκαν επιβεβαιωμένα αποτελέσματα ${scope}.`;
}
