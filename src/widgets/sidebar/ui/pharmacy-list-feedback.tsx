import { Loader2, MapPin, RefreshCw } from "lucide-react";

import { Button } from "@/shared/ui/button";

export function PharmacyListLoading() {
  return (
    <div
      className="flex items-center justify-center p-8"
      role="status"
      aria-label="Φόρτωση φαρμακείων"
    >
      <Loader2 className="size-5 animate-spin" />
    </div>
  );
}

interface PharmacyListErrorProps {
  message: string;
  onRetry: () => void;
  isRetrying?: boolean;
}

export function PharmacyListError({
  message,
  onRetry,
  isRetrying,
}: PharmacyListErrorProps) {
  return (
    <div
      className="flex flex-col items-center gap-3 p-6 text-center"
      role="alert"
    >
      <p className="text-sm text-destructive">{message}</p>
      <Button
        variant="outline"
        size="sm"
        onClick={onRetry}
        disabled={isRetrying}
      >
        <RefreshCw className="mr-2 size-4" /> Δοκιμάστε ξανά
      </Button>
    </div>
  );
}

export function PharmacyListEmpty({ message }: { message: string }) {
  return (
    <p role="status" className="p-6 text-center text-sm text-muted-foreground">
      {message}
    </p>
  );
}

interface PharmacyLocationPromptProps {
  onLocate: () => void;
  isLocating: boolean;
}

export function PharmacyLocationPrompt({
  onLocate,
  isLocating,
}: PharmacyLocationPromptProps) {
  return (
    <div className="flex flex-col items-center gap-3 p-6 text-center">
      <MapPin className="size-8 text-muted-foreground" />
      <p className="text-sm text-muted-foreground">
        Εντοπίστε την τοποθεσία σας για να βρείτε φαρμακεία κοντά σας.
      </p>
      <Button
        variant="outline"
        size="sm"
        onClick={onLocate}
        disabled={isLocating}
      >
        {isLocating ? (
          <RefreshCw className="mr-2 size-4 animate-spin" />
        ) : (
          <MapPin className="mr-2 size-4" />
        )}
        Εντοπισμός τοποθεσίας
      </Button>
    </div>
  );
}
