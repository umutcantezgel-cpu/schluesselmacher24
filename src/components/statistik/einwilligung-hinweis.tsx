'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { einwilligungLesen, einwilligungSpeichern, useEinwilligungRoh } from '@/lib/einwilligung';
import { useHydrated } from '@/lib/client-state';
import { Button } from '@/components/ui/button';

/**
 * Frage nach der Einwilligung in die Statistik — nur eingebunden, wenn eine Mess-ID gesetzt ist,
 * und nur solange keine Auswahl gespeichert ist. Beide Wege sind gleich gewichtet; ändern lässt
 * sich die Auswahl jederzeit auf der Seite Cookie-Einstellungen. Gestaltung (A-172): helle Karte mit Rand und
 * Schatten über jedem Hintergrund, Auftritt über `.sm24-reveal` (nur bei `data-bewegung="an"`), bei wenig Höhe
 * scrollt die Karte selbst, damit beide Knöpfe immer erreichbar bleiben. Der Halbsatz zu Formularschritten und
 * Abbrüchen (REQ-57) ist ein Entwurf, vor dem Livegang anwaltlich prüfen (R10); dasselbe sagen die Cookie-Einstellungen
 * und `src/lib/rechtliches/verarbeitungen.ts`.
 */
export function EinwilligungHinweis() {
  const hydriert = useHydrated();
  const pathname = usePathname();
  const roh = useEinwilligungRoh();
  const [fehler, setFehler] = useState(false);

  // Auf der Einstellungsseite selbst und im Backend nicht doppelt fragen.
  if (!hydriert || einwilligungLesen(roh) || pathname.startsWith('/rechtliches/cookie-einstellungen')) return null;

  function entscheiden(statistik: boolean) {
    // Ohne Speicher (privates Fenster, blockierte Daten) bleibt die Statistik aus; der Hinweis bleibt sichtbar.
    setFehler(!einwilligungSpeichern({ statistik, komfort: false }));
  }

  return (
    <section
      aria-labelledby="einwilligung-titel"
      className="sm24-reveal fixed inset-x-3 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-overlay max-h-[calc(100dvh-7rem)] overflow-y-auto overscroll-contain rounded-karte border border-border bg-surface p-5 shadow-overlay sm:p-6 md:inset-x-auto md:bottom-6 md:right-6 md:max-w-md"
    >
      <h2 id="einwilligung-titel" className="text-body font-semibold text-foreground">
        Statistik erlauben?
      </h2>
      <p className="mt-1.5 text-small leading-relaxed text-foreground-muted">
        Mit Ihrer Einwilligung messen wir mit Google Analytics, wie Sie die Seite nutzen, welche Formularschritte Sie
        sehen und wo Sie abbrechen. Dabei können Daten in die USA übertragen werden. Ohne Einwilligung bleibt die
        Statistik aus. Mehr in der <Link href="/rechtliches/datenschutz" className="font-semibold text-accent hover:underline">Datenschutzerklärung</Link>{' '}
        und unter{' '}
        <Link href="/rechtliches/cookie-einstellungen" className="font-semibold text-accent hover:underline">
          Cookie-Einstellungen
        </Link>
        .
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Button variant="outline" onClick={() => entscheiden(false)}>
          Ablehnen
        </Button>
        <Button variant="outline" onClick={() => entscheiden(true)}>
          Erlauben
        </Button>
      </div>
      {fehler && (
        <p role="status" className="mt-3 text-caption text-foreground-muted">
          Ihre Auswahl konnte nicht gespeichert werden — Ihr Browser blockiert die Speicherung.
        </p>
      )}
    </section>
  );
}
