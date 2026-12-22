'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

import { fetchRecordStatus } from '@/lib/actions/booking';
import { formatDateTime } from '@/lib/format';
import type { VorgangFuerKunden } from '@/lib/server/kunden-ansicht';
import type { TimelineEntry } from '@/lib/types';
import { scrollVerhalten } from '@/lib/bewegung';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/forms/field';
import { TextInput } from '@/components/forms/controls';
import { VorgangHilfe, VorgangStand } from '@/components/vorgang/vorgang-stand';
import { GlyphSuche } from '@/components/visual/glyphen/suche';

type Ergebnis = VorgangFuerKunden & { timeline: TimelineEntry[] };

export function TerminStatusFormular() {
  const [nummer, setNummer] = useState('');
  const [email, setEmail] = useState('');
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState<{ text: string; grenze: boolean } | null>(null);
  const [ergebnis, setErgebnis] = useState<Ergebnis | null>(null);
  const ergebnisRef = useRef<HTMLDivElement>(null);
  const fehlerRef = useRef<HTMLDivElement>(null);

  // Am Telefon liegt das Ergebnis unter dem sichtbaren Bereich: hinspringen und den Fokus mitnehmen.
  useEffect(() => {
    if (!ergebnis) return;
    ergebnisRef.current?.focus({ preventScroll: true });
    ergebnisRef.current?.scrollIntoView({ block: 'start', behavior: scrollVerhalten() });
  }, [ergebnis]);

  // Die Meldung liest das Vorleseprogramm selbst vor (role="alert"); der Fokus bleibt am Formular, nur das Bild rollt mit.
  useEffect(() => {
    if (fehler) fehlerRef.current?.scrollIntoView({ block: 'center', behavior: scrollVerhalten() });
  }, [fehler]);

  async function suchen(event: React.FormEvent) {
    event.preventDefault();
    setLaeuft(true);
    setFehler(null);
    setErgebnis(null);

    const antwort = await fetchRecordStatus(nummer, email);
    setLaeuft(false);

    if (!antwort.ok) {
      setFehler({ text: antwort.error, grenze: 'grenze' in antwort });
      return;
    }

    // Die Zeitleiste zeigt nur, was auch für Kundinnen und Kunden bestimmt ist.
    setErgebnis(antwort.record);
  }

  return (
    <div className="max-w-3xl">
      <form onSubmit={suchen} className="rounded-karte bg-surface-muted p-5 md:p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Vorgangsnummer"
            required
            hint="Die Nummer steht auf der Bestätigungsseite und in Ihrer Bestätigungsmail."
          >
            {({ id, describedBy }) => (
              <TextInput
                id={id}
                aria-describedby={describedBy}
                value={nummer}
                onChange={(e) => setNummer(e.target.value)}
                placeholder="SM24-…"
                className="font-mono"
                required
              />
            )}
          </Field>

          <Field label="E-Mail-Adresse" required hint="Die Adresse, die Sie bei Ihrem Auftrag oder Ihrer Anfrage angegeben haben.">
            {({ id, describedBy }) => (
              <TextInput
                id={id}
                aria-describedby={describedBy}
                type="email"
                inputMode="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            )}
          </Field>
        </div>

        <Button type="submit" className="mt-5" loading={laeuft}>
          <GlyphSuche size={16} />
          Stand ansehen
        </Button>
      </form>

      {fehler && (
        <div ref={fehlerRef}>
          {/* An der Abfragegrenze wurde nicht gesucht: „Nichts gefunden“ klänge, als gäbe es den Vorgang nicht. */}
          <Alert tone="warning" title={fehler.grenze ? 'Bitte später noch einmal versuchen' : 'Nichts gefunden'} className="mt-6" role="alert">
            {fehler.text} {fehler.grenze ? 'Wenn es eilt' : 'Wenn Sie die Nummer nicht mehr haben'}, helfen wir Ihnen über die{' '}
            <Link href="/service-und-termin/kontakt" className="font-semibold underline">
              Kontaktseite
            </Link>
            {' '}weiter.
          </Alert>
        </div>
      )}

      {ergebnis && (
        <div
          ref={ergebnisRef}
          tabIndex={-1}
          role="group"
          aria-label={`Stand Ihres Auftrags ${ergebnis.reference}`}
          className="mt-8 scroll-mt-24 space-y-6 outline-none"
        >
          <VorgangStand vorgang={ergebnis} />

          {ergebnis.timeline.length > 0 && (
            <div>
              <h2 className="text-title-sm font-semibold text-foreground">Verlauf</h2>
              <ol className="mt-4 space-y-4 border-l border-border pl-5">
                {ergebnis.timeline.map((entry, index) => (
                  <li key={`${entry.at}-${index}`} className="relative">
                    <p className="relative text-caption tabular-nums text-foreground-muted">
                      <span
                        aria-hidden
                        className="absolute -left-5 top-1/2 h-px w-5 bg-border"
                      />
                      <span
                        aria-hidden
                        className="absolute -left-6 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-accent ring-4 ring-background"
                      />
                      {formatDateTime(entry.at)}
                    </p>
                    <p className="text-small text-foreground">{entry.message}</p>
                  </li>
                ))}
              </ol>
            </div>
          )}

          <VorgangHilfe />
        </div>
      )}
    </div>
  );
}
