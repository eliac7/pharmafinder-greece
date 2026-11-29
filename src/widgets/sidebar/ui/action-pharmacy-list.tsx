import type { ReactNode } from "react";
import { RefreshCw } from "lucide-react";

import type { ActionPharmacyListItem, DutyTime } from "@/entities/pharmacy";
import { ScrollArea } from "@/shared/ui/scroll-area";
import { ActionPharmacyCard } from "./action-pharmacy-card";

interface ActionPharmacyListProps {
  items: ActionPharmacyListItem[];
  time: DutyTime;
  heading: ReactNode;
  description?: ReactNode;
  isRefreshing?: boolean;
  onSelect: () => void;
  footer?: ReactNode;
}

/** Presentation shared by city and nearby lanes; fetching belongs to their models. */
export function ActionPharmacyList({
  items,
  time,
  heading,
  description,
  isRefreshing,
  onSelect,
  footer,
}: ActionPharmacyListProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between px-1 py-3 pr-3">
        <div>
          <span className="text-sm font-semibold">{heading}</span>
          {description && (
            <span className="block text-xs text-muted-foreground">
              {description}
            </span>
          )}
        </div>
        {isRefreshing && (
          <RefreshCw
            className="size-4 animate-spin text-muted-foreground"
            aria-label="Ανανέωση"
          />
        )}
      </div>
      <ScrollArea className="min-h-0 flex-1">
        <div className="flex flex-col gap-3 pr-3 pb-2">
          {items.map((item) => (
            <ActionPharmacyCard
              key={item.handle}
              item={item}
              timeFilter={time}
              onPrimaryAction={onSelect}
            />
          ))}
          {footer}
        </div>
      </ScrollArea>
    </div>
  );
}
