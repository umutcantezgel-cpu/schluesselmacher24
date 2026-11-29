import { zutrittAnfrageHref } from '@/lib/projektanfrage/zutritt';
import { Section, SectionHeading } from '@/components/layout/section';
import { Alert } from '@/components/ui/alert';
import { ButtonLink } from '@/components/ui/button';
import { ImagePlaceholder } from '@/components/ui/image-placeholder';
import { mitFoto, type Bildstellenfotos } from '@/components/ui/bildstelle';

import { AussagenListe, Herkunft } from './aussagen';
import { BerechtigungsTabelle, type BerechtigungsSchema } from './berechtigungen';
import { TOR_HINWEIS, WANDLESER_AUSSAGEN, aussageVon } from './systeme';

/*
 * Beispiel aus dem Briefing der Inhaberin (S. 11, Paket B28-OBJEKT-02): Büro mit Haustür, Garage mit zwei Toren und
 * mehreren Räumen; Mitarbeitende mit unterschiedlichen Berechtigungen; bei Transponderverlust wird gesperrt bzw.
 * geändert, je nach System. Als Abfolge aus Türliste, Berechtigungsschema und Ablaufzeichnung (Schema statt Foto).
 * Die Herstellerangaben kommen mit Quelle aus `systeme.ts`; beim Tor gilt der Pflichtsatz `TOR_HINWEIS`.
 */

const TUEREN = [
  { tuer: 'Haustür', bauteil: 'Elektronischer Zylinder oder Beschlag mit Leser' },
  { tuer: 'Garage, Tor 1', bauteil: 'Eigener Wandleser neben dem Tor' },
  { tuer: 'Garage, Tor 2', bauteil: 'Zweiter, getrennter Wandleser' },
  { tuer: 'Büro 1, Büro 2, Besprechung', bauteil: 'Elektronische Zylinder' },
  { tuer: 'Technikraum', bauteil: 'Elektronischer Zylinder' },
];

const ALLE = ['Haustür', 'Tor 1', 'Tor 2', 'Büro 1', 'Büro 2', 'Besprechung', 'Technik'];

export const BUERO_SCHEMA: BerechtigungsSchema = {
  tueren: ALLE,
  gruppen: [
    { name: 'Geschäftsführung', tueren: ALLE },
    { name: 'Büro-Team', tueren: ['Haustür', 'Büro 1', 'Büro 2', 'Besprechung'] },
    { name: 'Außendienst', tueren: ['Haustür', 'Tor 1', 'Besprechung'] },
    { name: 'Hausmeister', tueren: ['Haustür', 'Tor 2', 'Technik'] },
    { name: 'Reinigung', tueren: ['Haustür', 'Büro 1', 'Büro 2', 'Besprechung'], zusatz: 'auf Wunsch befristet, je nach System' },
  ],
};

/** Ablauf bei Verlust; die Kurzformen (höchstens 14 Zeichen) zeichnet der Generator `ablauf`. */
const VERLUST = [
  {
    kurz: 'Verlust melden',
    titel: 'Verlust melden',
    text: 'Der Außendienst meldet den verlorenen Transponder. Er öffnete Haustür, Tor 1 und den Besprechungsraum.',
  },
  {
    kurz: 'Sperren',
    titel: 'Transponder sperren',
    text: 'In der Verwaltung wird genau dieser Transponder gesperrt oder gelöscht. Alle anderen Medien bleiben, wie sie sind.',
  },
  {
    kurz: 'Neu ausgeben',
    titel: 'Neuen Transponder ausgeben',
    text: 'Der neue Transponder bekommt dieselben Rechte: Haustür, Tor 1 und Besprechung. Die Ausgabe wird in der Verwaltung festgehalten.',
  },
  {
    kurz: 'Übertragen',
    titel: 'Änderung an die Türen bringen',
    text:
      'Je nach System: Läuft die Anlage offline, wird die Änderung mit dem Programmiergerät an die betroffenen Türen '
      + 'übertragen. Ist sie online angebunden, wirkt sie ohne Gang zur Tür.',
  },
];

const TOR_AUSSAGEN = WANDLESER_AUSSAGEN.filter((a) => a.id !== 'programmierung');
const VERLUST_AUSSAGEN = [
  aussageVon('ixalo-se', 'verlust'),
  aussageVon('ixalo-rfid', 'zeit'),
  aussageVon('bks-keymanager', 'quittung'),
  // Zum Schritt „Übertragen“: wie der Wandleser programmiert wird.
  ...WANDLESER_AUSSAGEN.filter((a) => a.id === 'programmierung'),
];

export function BueroBeispiel({ nummer, fotos }: { nummer: string; fotos?: Bildstellenfotos }) {
  return (
    <Section id="beispiel-buero" tone="muted" labelledBy="beispiel-buero-titel">
      <SectionHeading
        id="beispiel-buero-titel"
        nummer={nummer}
        eyebrow="Beispiel"
        title="Büro mit Haustür, Garage und mehreren Räumen"
        lead="So wird aus einer Türliste ein Berechtigungsschema. Und so gehen Sie vor, wenn ein Transponder verloren geht."
      />

      <ol className="mt-10 space-y-12">
        {/* Schritt 1: Türen und Bauteile */}
        <li className="grid gap-8 lg:grid-cols-12 lg:gap-gutter">
          <div className="lg:col-span-5">
            <p className="font-mono text-caption uppercase tracking-label text-area-strong">Schritt 1</p>
            <h3 className="mt-2 text-title-sm font-semibold text-foreground">Türen festlegen</h3>
            <p className="mt-2 text-small leading-relaxed text-foreground-muted">
              Zum Beispiel mit ixalo | SE oder ixalo | RFID: Zylinder an den Innentüren, an der Haustür ein Zylinder
              oder Beschlag und für jedes der beiden Garagentore ein eigener Wandleser. So lässt sich für jedes Tor
              getrennt festlegen, wer es öffnet.
            </p>
            <dl className="mt-5 border-t border-border text-small">
              {TUEREN.map((zeile) => (
                <div key={zeile.tuer} className="grid gap-1 border-b border-border py-2.5 sm:grid-cols-5 sm:gap-4">
                  <dt className="font-semibold text-foreground sm:col-span-2">{zeile.tuer}</dt>
                  <dd className="text-foreground-muted sm:col-span-3">{zeile.bauteil}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="lg:col-span-7">
            <Alert tone="info" title="Garagentor mit Wandleser">
              <AussagenListe aussagen={TOR_AUSSAGEN} herkunft={false} />
              <p className="mt-3 font-semibold text-foreground">{TOR_HINWEIS}</p>
              <Herkunft aussagen={TOR_AUSSAGEN} className="mt-2" />
            </Alert>
          </div>
        </li>

        {/* Schritt 2: Berechtigungsschema */}
        <li>
          <p className="font-mono text-caption uppercase tracking-label text-area-strong">Schritt 2</p>
          <h3 className="mt-2 text-title-sm font-semibold text-foreground">Berechtigungen vergeben</h3>
          <p className="mt-2 max-w-measure text-small leading-relaxed text-foreground-muted">
            Jede Gruppe bekommt nur die Türen, die sie braucht. Neue Mitarbeitende übernehmen die Rechte ihrer Gruppe.
          </p>
          <BerechtigungsTabelle
            schema={BUERO_SCHEMA}
            beschriftung="Beispiel Büro: welche Gruppe welche Tür öffnet"
            className="mt-6"
          />
        </li>

        {/* Schritt 3: Transponderverlust als Abfolge */}
        <li className="grid gap-8 lg:grid-cols-12 lg:gap-gutter">
          <div className="lg:col-span-6">
            <p className="font-mono text-caption uppercase tracking-label text-area-strong">Schritt 3</p>
            <h3 className="mt-2 text-title-sm font-semibold text-foreground">Ein Transponder geht verloren</h3>
            <ol className="mt-5 border-t border-border">
              {VERLUST.map((schritt, index) => (
                <li key={schritt.titel} className="flex items-baseline gap-4 border-b border-border py-4">
                  <span aria-hidden className="w-8 shrink-0 font-mono text-small font-semibold tabular-nums text-area-strong">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <p className="text-body font-semibold text-foreground">{schritt.titel}</p>
                    <p className="mt-1 text-small text-foreground-muted">{schritt.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-5 text-small font-semibold text-foreground">
              Getauscht wird kein Zylinder. Wechselt jemand nur die Aufgabe, passen Sie seine Rechte in der Verwaltung an.
            </p>
          </div>
          <div className="lg:col-span-6">
            <ImagePlaceholder
              slot={mitFoto(
                {
                  stelle: 'zutritt-transponderverlust',
                  motif: 'Schemazeichnung: Ablauf bei Transponderverlust vom Melden bis zur geänderten Berechtigung',
                  ratio: '16/9',
                  note: 'Technische Zeichnung, kein Foto.',
                  visual: { generator: 'ablauf', params: { schritte: VERLUST.map((s) => s.kurz).join('|') } },
                },
                fotos,
              )}
            />
            <p className="mt-6 font-mono text-caption uppercase tracking-label text-foreground-muted">Was der Hersteller dazu nennt</p>
            <AussagenListe aussagen={VERLUST_AUSSAGEN} className="mt-3" />
          </div>
        </li>
      </ol>

      <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
        <ButtonLink href={zutrittAnfrageHref('buero')} pfeil prefetch={false}>
          Kostenlos anfragen
        </ButtonLink>
        <p className="text-small text-foreground-muted">Ihr Objekt ist ähnlich? Die Objektart Büro ist dann schon ausgewählt.</p>
      </div>
    </Section>
  );
}
