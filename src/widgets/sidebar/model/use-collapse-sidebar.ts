"use client";

import { useCallback, useEffect, useRef } from "react";

import { useVisualViewportSnapPoints } from "@/shared/lib/hooks/use-visual-viewport-snap-points";
import { useSidebar } from "@/shared/ui/sidebar";

/** Reset the drawer before selecting a pharmacy, then restore its default snap. */
export function useCollapseSidebar() {
  const { isMobile, setSnapPoint } = useSidebar();
  const { defaultSnap } = useVisualViewportSnapPoints();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  return useCallback(() => {
    if (!isMobile) return;
    clearTimeout(timer.current);
    setSnapPoint(null);
    timer.current = setTimeout(() => setSnapPoint(defaultSnap), 50);
  }, [isMobile, defaultSnap, setSnapPoint]);
}
