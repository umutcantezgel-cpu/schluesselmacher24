import Link from 'next/link';

import { SchliessplanGrafik } from '@/components/visual/generators/schliessplan';

/*
 * Drei Beispiele für mechanische Schließanlagen (Paket B28-OBJEKT-01, Briefing der Inhaberin S. 7): Mehrfamilienhaus,
 * Büro oder Betrieb und größere Liegenschaft, je als Schema aus dem vorhandenen Schließplan-Generator, nicht als Foto.
 * Unter 640 px die schmale Fassung des Plans (FA-26-01, wie im Projektkonfigurator), darüber die breite.
 * Keine Preise: Eine ganze Anlage ist immer eine Projektanfrage.
 */

interface Beispiel {
  titel: string;
  lead: string;
  system: string;
  /** Zusatz zur Bildzeile, wenn das Schema nicht alle genannten Türen zeigt. */
  zusatz?: string;
  params: Record<string, string | number>;
  grafikTitel: string;
  punkte: string[];
}

const BEISPIELE: Beispiel[] = [
  {
    titel: 'Mehrfamilienhaus',
    lead: 'Haustür, Keller und die Wohnungstüren.',
    system: 'Hauptschlüsselanlage (HS)',
    zusatz: 'gezeichnet sind nur die vier Wohnungstüren',
    params: { system: 'haupt', tueren: 4 },
    grafikTitel: 'Schema Mehrfamilienhaus: vier Wohnungsschlüssel unter einem Hauptschlüssel, ohne Haustür und Keller',
    // Der Hauptschlüssel ist im Konfigurator vorbelegt und abwählbar (REQ-43h).
    punkte: [
      'Jede Wohnung hat ihren eigenen Schlüssel.',
      'Haustür und Keller öffnet jeder Wohnungsschlüssel zusätzlich.',
      'Der Hauptschlüssel öffnet alle Türen. Wer ihn nicht möchte, wählt ihn im Konfigurator ab.',
    ],
  },
  {
    titel: 'Büro oder Betrieb',
    lead: 'Abteilungen, Räume und ein zentraler Führungsschlüssel.',
    system: 'Hauptschlüsselanlage (HS)',
    params: { system: 'haupt', tueren: 5, reserve: 1 },
    grafikTitel: 'Schema Büro oder Betrieb: Raumschlüssel unter einem Hauptschlüssel, ein freier Platz als Reserve',
    punkte: [
      'Jeder Raum und jede Abteilung bekommt die Schlüssel, die dort gebraucht werden.',
      'Ein zentraler Führungsschlüssel öffnet alle Türen.',
      'Freie Plätze im Schließplan halten Reserve für spätere Räume.',
    ],
  },
  {
    titel: 'Größere Liegenschaft',
    lead: 'Mehrere Gebäude mit getrennten Zutrittsrechten.',
    system: 'Generalhauptschlüsselanlage (GHS)',
    params: { system: 'generalhaupt', gruppen: 3, tueren: 6 },
    grafikTitel: 'Schema größere Liegenschaft: je Gebäude ein eigener Hauptgruppenschlüssel unter dem Generalhauptschlüssel',
    punkte: [
      'Jedes Gebäude hat seine eigene Ebene mit eigenen Zutrittsrechten.',
      'Der Generalhauptschlüssel öffnet alle Türen.',
      'Für die Planung haben Sie einen persönlichen Ansprechpartner.',
    ],
  },
];

export function AnlageBeispiele({ className }: { className?: string }) {
  return (
    <div className={className}>
      <h3 className="text-title font-bold text-foreground">Drei Beispiele</h3>
      <p className="mt-2 max-w-2xl text-body leading-relaxed text-foreground-muted">
        So sehen typische Anlagen aus. Ihre Anlage planen wir nach Ihren Türen und Ihren Zuständigkeiten.
      </p>

      <ol className="mt-8 grid gap-6 lg:grid-cols-3">
        {BEISPIELE.map((beispiel, index) => (
          <li
            key={beispiel.titel}
            className="-mx-rand flex flex-col border-y border-border bg-surface px-rand py-5 sm:mx-0 sm:rounded-karte sm:border sm:p-5"
          >
            <p className="text-caption font-semibold text-foreground-muted">
              Beispiel {String(index + 1).padStart(2, '0')}
            </p>
            <h4 className="mt-2 text-title-sm font-semibold text-foreground">{beispiel.titel}</h4>
            <p className="mt-1 text-small text-foreground-muted">{beispiel.lead}</p>

            <div className="-mx-rand mt-4 border-y border-border bg-surface-muted py-3 sm:mx-0 sm:rounded-karte sm:border sm:p-3">
              <div className="sm:hidden">
                <SchliessplanGrafik params={{ ...beispiel.params, format: 'schmal' }} title={beispiel.grafikTitel} />
              </div>
              <div className="mx-auto hidden max-w-lg sm:block lg:max-w-none">
                <SchliessplanGrafik params={beispiel.params} title={beispiel.grafikTitel} />
              </div>
            </div>
            <p className="mt-2 text-caption font-semibold text-foreground-muted">
              Schema: {beispiel.system}
              {beispiel.zusatz && `, ${beispiel.zusatz}`}
            </p>

            <ul className="mt-4 space-y-2">
              {beispiel.punkte.map((punkt) => (
                <li key={punkt} className="flex gap-2 text-small leading-relaxed text-foreground-muted">
                  <span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
                  {punkt}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>

      <p className="mt-6 max-w-2xl text-small leading-relaxed text-foreground-muted">
        Für keine dieser Anlagen gibt es einen Pauschalpreis. Sie beschreiben Ihr Objekt in einer kostenlosen{' '}
        <Link href="/schliessanlagen/konfigurator" className="font-semibold text-accent hover:underline">
          Projektanfrage
        </Link>
        , wir melden uns mit einem Vorschlag für den Schließplan und einem Angebot.
      </p>
    </div>
  );
}
