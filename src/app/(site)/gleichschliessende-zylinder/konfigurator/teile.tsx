import Image from 'next/image';
import Link from 'next/link';

import { OptionCard } from '@/components/forms/option-card';
import { PreisHinweis } from '@/components/recht/preis-hinweis';
import { Alert } from '@/components/ui/alert';
import { ButtonLink } from '@/components/ui/button';
import { ABUS_OHNE_KURZMASS, KURZMASS_MM } from '@/lib/cylinder-rules';
import { MAGTEC_PFAD } from '@/lib/abus-magtec/kern';
import { PZ88_POSITION } from '@/lib/bks-pz88/kern';
import { formatCents } from '@/lib/format';
import { HERSTELLER_ANGABE_SATZ, KEINE_HERSTELLER_VORGABE, type HerstellerSystem } from '@/lib/konfigurator';

/*
 * Bausteine des Konfigurators für gleichschließende Zylinder ohne eigenen Zustand (FA-SHOP-04B), damit
 * sie sich ohne Browser prüfen lassen: die Herstellerwahl ohne Herstellerpreise und der Weg in die Anfrage
 * bei unbestätigtem Preis. Kurze Sätze, keine Beträge außer dem Ab-Preis am Verweis zu BKS PZ 88.
 */

/**
 * Ein Logo nur mit Freigabe im Stamm (R12), mit Schutzraum und ohne Umfärbung; sonst nichts. Der Name steht
 * schon als Titel der Auswahl, das Logo ist daneben Schmuck (`alt=""`), damit er nur einmal vorgelesen wird.
 */
function Logo({ system }: { system: HerstellerSystem }) {
  if (!system.logo) return null;
  const svg = /\.svg(\?|$)/i.test(system.logo.url);
  return (
    <span className="block p-1">
      <span className="relative block h-10 w-32">
        <Image src={system.logo.url} alt="" fill sizes="128px" className="object-contain object-left" unoptimized={svg} />
      </span>
    </span>
  );
}

export interface HerstellerAngabeWahlProps {
  systeme: HerstellerSystem[];
  /** Kennung des gewählten Systems, `KEINE_HERSTELLER_VORGABE` oder leer. */
  wert: string;
  onWahl: (wert: string) => void;
}

/**
 * Herstellerwahl, solange der Zylinderkatalog keinen Hersteller mit Preisen führt: BKS, ABUS und weitere
 * Systeme aus der Stammliste mit dem Bereich „Gleichschließende Zylinder“. Die Wahl ist eine Angabe für die Werkstatt.
 */
export function HerstellerAngabeWahl({ systeme, wert, onWahl }: HerstellerAngabeWahlProps) {
  return (
    <div className="space-y-4">
      <fieldset>
        <legend className="mb-3 text-body font-semibold text-foreground">Von welchem Hersteller sollen Ihre Zylinder sein?</legend>
        <div className="space-y-3">
          {systeme.map((system) => (
            <OptionCard
              key={system.id}
              name="hersteller"
              value={system.id}
              checked={wert === system.id}
              onSelect={onWahl}
              title={system.name}
              bild={system.logo ? <Logo system={system} /> : undefined}
            />
          ))}
          <OptionCard
            name="hersteller"
            value={KEINE_HERSTELLER_VORGABE}
            checked={wert === KEINE_HERSTELLER_VORGABE}
            onSelect={onWahl}
            title="Keine Vorgabe"
            description="Die Werkstatt wählt das System für Ihre Zylinder."
          />
        </div>
      </fieldset>
      <p className="text-small leading-relaxed text-foreground-muted">{HERSTELLER_ANGABE_SATZ}</p>
      <p className="text-small leading-relaxed text-foreground-muted">
        Weitere Hersteller oder Sonderlösungen auf Anfrage. Schreiben Sie uns über die{' '}
        <Link href="/service-und-termin/anfrage?thema=gleichschliessende-zylinder" className="font-semibold text-accent hover:underline">
          allgemeine Anfrage
        </Link>
        .
      </p>
    </div>
  );
}

/** ABUS ohne 27 mm (REQ-24): derselbe Satz wie in Warenkorb und Kasse, dazu der Weg zur Anfrage kürzerer Maße. */
export function AbusKurzmass() {
  return (
    <>
      {ABUS_OHNE_KURZMASS}{' '}
      <Link href={MAGTEC_PFAD} className="-my-3 inline-block py-3 font-semibold text-accent hover:underline">
        Zu ABUS Magtec
      </Link>
    </>
  );
}

/** Herstellerschritt nach dem Wechsel zu ABUS: Positionen mit 27 mm bleiben, wie sie sind; der Kunde wählt das Maß neu. */
export function AbusKurzmassHinweis({ positionen }: { positionen: number[] }) {
  if (positionen.length === 0) return null;
  return (
    <Alert tone="warning" title={`${KURZMASS_MM} mm gibt es bei ABUS nicht`}>
      <p>
        {positionen.length === 1 ? `Position ${positionen[0]} hat` : `Die Positionen ${positionen.join(', ')} haben`} noch{' '}
        {KURZMASS_MM} mm. Im nächsten Schritt wählen Sie das Maß neu.
      </p>
      <p className="mt-2">
        <AbusKurzmass />
      </p>
    </Alert>
  );
}

/**
 * Verweis nach der Wahl von BKS (E-03): BKS PZ 88 hat einen eigenen Konfigurator mit eigenen Preisen. Die Wahl hier
 * bleibt möglich. `abCents` ist der Ab-Preis aus der gepflegten Preisliste, ohne Freigabe `null` (dann kein Betrag).
 */
export function BksPz88Verweis({ marke, abCents = null }: { marke: string | undefined; abCents?: number | null }) {
  if (!/^bks\b/i.test(marke?.trim() ?? '')) return null;
  return (
    <Alert tone="info" title="BKS PZ 88 hat einen eigenen Konfigurator">
      <p>
        Dort gelten eigene Preise für BKS PZ 88.
        {abCents !== null && (
          <>
            {' '}
            Ein Zylinder kostet ab <span className="font-bold tabular-nums">{formatCents(abCents)}</span>.
          </>
        )}{' '}
        Sie können auch hier mit BKS weitermachen. Dann gilt die Summe auf dieser Seite.
      </p>
      {abCents !== null && <PreisHinweis className="mt-1" />}
      <ButtonLink href={PZ88_POSITION.sperr.konfigurator} variant="outline" size="lg" pfeil className="mt-4 max-w-full">
        Zum Konfigurator für BKS PZ 88
      </ButtonLink>
    </Alert>
  );
}

export interface AnfrageWegProps {
  /** Satz der Preissperre, etwa „Der Preis für „Halbzylinder“ ist noch nicht bestätigt.“ */
  sperrText: string | null;
  href: string;
  /** Name des gewählten Herstellers, falls einer gewählt ist. */
  hersteller?: string;
  /** Zusatzkomponenten des Herstellers gewählt? Dann nennt der Kunde auch sie. */
  komponenten?: boolean;
}

/** Weg in die Anfrage bei unbestätigtem Preis: kein Betrag, kein Bestellknopf, ein ruhiger Satz (FA-SHOP-04B, Punkt 6). */
export function AnfrageWeg({ sperrText, href, hersteller, komponenten = false }: AnfrageWegProps) {
  return (
    <Alert tone="info" title="Diese Zusammenstellung bekommen Sie als Angebot">
      <p>
        {sperrText ? `${sperrText} ` : ''}Schicken Sie uns die Zusammenstellung als Anfrage. Sie bekommen ein Angebot mit Preis.{' '}
        Bitte nennen Sie uns in der Anfrage Bauform, Maße und Anzahl je Tür, die Zahl der Schlüssel
        {hersteller ? `, Ihre Optionen und den Hersteller ${hersteller}` : ' und Ihre Optionen'}.
        {komponenten ? ' Zusatzkomponenten nennen Sie uns dort bitte auch.' : ''}
      </p>
      <p className="mt-3">
        <Link href={href} prefetch={false} className="font-semibold text-accent underline">
          Zusammenstellung als Anfrage schicken
        </Link>
      </p>
    </Alert>
  );
}
