import {
  masseText,
  offenText,
  postenText,
  schluesselText,
  summeText,
  type SystemAufstellung,
  type SystemPosten,
} from '@/lib/zylindersystem/kern';
import type { ZylinderSystemDaten } from '@/lib/zylindersystem/typen';
import { formatCents } from '@/lib/format';
import type { SummarySection } from '@/lib/types';
import { SummaryList } from '@/components/layout/summary-list';
import { PreisHinweis } from '@/components/recht/preis-hinweis';
import { Alert } from '@/components/ui/alert';

import { MassZeichnung } from './mass-zeichnung';

/*
 * Übersicht der Zylindersysteme vor dem Warenkorb oder der Anfrage (Pakete B28-PZ88-01, B28-MAGTEC-01): die vollständige
 * Aufstellung, die Maßzeichnungen und die Hinweise des Systems.
 */

/** Hinweis in beiden Wegen: Sicherungskarte und Nachbestellung nur nach Prüfung der Berechtigung (R13). */
export function SystemHinweis({ daten, className }: { daten: ZylinderSystemDaten; className?: string }) {
  return (
    <Alert tone="nachweis" title={daten.profil.hinweisTitel} className={className}>
      {daten.profil.nachbestellung}
    </Alert>
  );
}

/** Preis eines Postens samt Zubehör oder „Preis auf Anfrage“. */
export function postenBetrag(p: SystemPosten): string {
  return p.preisAufAnfrage ? 'Preis auf Anfrage' : formatCents(p.summeCents + (p.zubehoerCents ?? 0));
}

/**
 * Vollständige Aufstellung als Schriftfeld: je Zylinder Ausführung, Herstellertyp, Maße, Menge, Preis und Zubehör;
 * Schlüssel; Summe. Mit `preisHinweis` (Preise noch nicht freigegeben) steht der Satz unter dem Preis.
 */
export function SystemUebersicht({ aufstellung, preisHinweis }: { aufstellung: SystemAufstellung; preisHinweis?: string }) {
  const einzel = aufstellung.weg === 'einzel';
  const offen = offenText(aufstellung);
  // Hat noch nichts einen Preis, steht „Gesamt: Preis auf Anfrage“ und nie eine Zwischensumme von 0,00 €.
  const summe = offen && aufstellung.summeCents > 0 ? 'Zwischensumme' : 'Gesamt';
  const bloecke: SummarySection[] = aufstellung.bloecke.map((b) => ({
    title: b.titel,
    rows: [
      ...b.posten.flatMap((p) => [
        {
          label: einzel ? 'Zylinder' : p.name,
          // Ohne Preis steht „Preis auf Anfrage“ schon in der Zeile selbst.
          value: p.preisAufAnfrage ? postenText(p, aufstellung.typBezeichnung) : `${postenText(p, aufstellung.typBezeichnung)} · ${formatCents(p.summeCents)}`,
        },
        ...(p.zubehoer ?? []).map((z) => ({ label: einzel ? z.label : `${p.name} · ${z.label}`, value: z.value })),
      ]),
      ...(b.schloesser ?? []).map((s) => ({ label: s.name, value: s.text })),
      { label: 'Schlüssel', value: [schluesselText(aufstellung.weg, b.schluessel), ...(b.schluessel.zusaetzlichCents ? [formatCents(b.schluessel.zusaetzlichCents)] : [])].join(' · ') },
      ...(einzel ? [{ label: 'Summe dieses Zylinders', value: summeText(b) }] : []),
    ],
  }));
  const abschnitte: SummarySection[] = [{ title: 'System', rows: [{ label: 'Marke und Modell', value: aufstellung.system }] }, ...bloecke];
  abschnitte.push({
    title: 'Preis',
    rows: [
      { label: `Zylinder (${aufstellung.zylinderAnzahl} Stück)`, value: summeText({ summeCents: aufstellung.zylinderCents, preisOffen: aufstellung.preisOffen }) },
      {
        label: 'Schlüssel gesamt',
        value: `${aufstellung.schluesselGesamt} Stück, davon ${aufstellung.schluesselEnthalten} enthalten und ${aufstellung.schluesselZusaetzlich} zusätzlich`,
      },
      { label: 'Zusätzliche Schlüssel', value: aufstellung.schluesselCents ? formatCents(aufstellung.schluesselCents) : 'keine' },
      ...(offen ? [{ label: 'Preis auf Anfrage', value: offen }] : []),
      { label: summe, value: summe === 'Zwischensumme' ? formatCents(aufstellung.summeCents) : summeText(aufstellung) },
    ],
  });
  return (
    <div>
      <SummaryList sections={abschnitte} variante="schriftfeld" hervorheben={summe} />
      <p className="mt-2 text-small text-foreground-muted">Bruttopreis inkl. 19 % USt., zzgl. Versand.</p>
      {preisHinweis && <p className="mt-1 text-small font-semibold text-foreground">{preisHinweis}</p>}
      <PreisHinweis className="mt-1" />
    </div>
  );
}

/** Maßzeichnung je Zylinder in der Übersicht: Die Maße werden vor dem Bestellen sichtbar geprüft. */
export function SystemZeichnungen({ aufstellung }: { aufstellung: SystemAufstellung }) {
  return (
    <div>
      <p className="text-caption font-semibold text-foreground-muted">Ihre Zylinder</p>
      <ul className="mt-2 grid gap-x-gutter border-t border-border sm:grid-cols-2 xl:grid-cols-3">
        {aufstellung.bloecke.flatMap((b) => b.posten).map((p) =>
          p.ausfuehrung ? (
            <li key={p.uid} className="border-b border-border py-4">
              <p className="text-caption font-semibold text-foreground-muted">
                {p.name} · {masseText(p.ausfuehrung, p.aussenMm, p.innenMm)}
              </p>
              <MassZeichnung ausfuehrung={p.ausfuehrung} aussenMm={p.aussenMm} innenMm={p.innenMm} schmal className="mt-2" />
            </li>
          ) : null,
        )}
      </ul>
    </div>
  );
}
