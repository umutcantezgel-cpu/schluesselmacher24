'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';

/** `ViewTransition` aus dem React-Canary, das Next 16 zur Laufzeit einbindet (wie in `seitenwechsel.tsx`). */
const ViewTransition = (React as { ViewTransition?: typeof React.ViewTransition }).ViewTransition;

/**
 * Weicher Seitenwechsel (A-176): Eine leere Grenze, die bei jedem neuen Pfad neu entsteht. Damit startet React bei
 * Navigationen über `<Link>` und `router.push` einen View Transition; der Browser blendet die ganze Seite über
 * (`::view-transition-*(root)` in globals.css), Kopf, Topbar, Aktionsleiste und Schwebeknöpfe stehen fest. Die
 * Grenze selbst animiert nichts (`default="none"`). Ohne Browser-Unterstützung, bei „ruhig“ und bei Zurück und
 * Vor im Browser wechselt die Seite sofort (Next-Doku „View transitions“).
 */
export function SeitenUebergang() {
  const pfad = usePathname();
  if (!ViewTransition) return null;
  return (
    <ViewTransition key={pfad} default="none">
      <span hidden />
    </ViewTransition>
  );
}
