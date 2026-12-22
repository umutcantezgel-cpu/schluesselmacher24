import { z } from 'zod';

import roh from '../../content/branchen.json';
import { schliessanlageAnfrageHref } from './projektanfrage/schliessanlage-daten';
import { zutrittAnfrageHref } from './projektanfrage/zutritt';

/*
 * Branchen und Einrichtungen (M4, Z-06): je Branche Pflichten mit Fundstelle, Normen aus dem Verzeichnis
 * (`content/normen.json`), typische Türen, Lösungen aus dem Bestand, Ablauf, Unterlagen, Prüfliste und Fragen.
 *
 * Pflichten stehen nur, wo eine Rechtsquelle sie belegt (R4, R10): Wiedergabe in eigenen Worten, Fundstelle und
 * Verweis auf den Herausgeber; geprüft in der Recherche (`.mission/RECHERCHE.md`). Keine Referenzen, keine Kunden,
 * keine Preise. Die Anfrage führt in den vorhandenen Konfigurator mit vorbelegter Objektart.
 */

const slug = z.string().regex(/^[a-z0-9-]+$/);
const pfad = z.string().regex(/^\/[a-z0-9\-/#]*$/);
const titelText = z.object({ titel: z.string().min(1), text: z.string().min(1) });

/** Verbindlichkeit der Quelle, sichtbar an jeder Pflicht (R10: Muster und Regeln nicht als Gesetz ausgeben). */
export const QUELLEN_ART = {
  gesetz: 'Gesetz',
  verordnung: 'Verordnung',
  'technische-regel': 'Technische Regel für Arbeitsstätten',
  muster: 'Muster der Bauministerkonferenz, gilt über das Landesrecht',
  richtlinie: 'Richtlinie der Bundesopiumstelle',
  'dguv-regel': 'Regel der Unfallversicherung',
} as const;

/** Fester Hinweis unter den Pflichten und in der Prüfliste (R10). */
export const RECHTS_HINWEIS =
  'Wir geben Vorschriften in eigenen Worten wieder, damit Sie wissen, worauf Sie achten sollten. Das ist keine '
  + 'Rechtsberatung. Bauordnungen und Richtlinien regelt jedes Land selbst; welche Fassung bei Ihnen gilt, sagen die '
  + 'Bauaufsicht, Ihr Brandschutzplaner oder Ihre Unfallkasse.';

const pflichtSchema = z.object({
  art: z.enum(Object.keys(QUELLEN_ART) as [keyof typeof QUELLEN_ART, ...(keyof typeof QUELLEN_ART)[]]),
  /** Wiedergabe in eigenen Worten, ohne Zitat. */
  text: z.string().min(1),
  /** z. B. „§ 4 Abs. 4 ArbStättV“. */
  fundstelle: z.string().min(1),
  herausgeber: z.string().min(1),
  href: z.string().url(),
});

const brancheSchema = z.object({
  slug,
  /** Kurzname, etwa in Verweisen und auf der Karte im Hub. */
  name: z.string().min(1),
  /** Überschrift der Seite. */
  titel: z.string().min(1),
  lead: z.string().min(1),
  /** Text der Karte im Hub. */
  karte: z.string().min(1),
  /** Titel und Beschreibung für Suchmaschinen (feste Daten, keine Sammlung mit seoFeld()). */
  meta: z.object({ title: z.string().min(1).max(60), description: z.string().min(50).max(160) }),
  /** Anfrageweg: Konfigurator und Objektart dort. */
  anfrage: z.discriminatedUnion('weg', [
    z.object({ weg: z.literal('zutritt'), objekt: slug }),
    z.object({ weg: z.literal('schliessanlage'), objekt: slug }),
  ]),
  tueren: z.array(titelText).min(3),
  pflichten: z.array(pflichtSchema).min(1),
  /** Kennungen aus `content/normen.json`. */
  normen: z.array(slug).min(1),
  /** Kennungen aus `content/lexikon.json`: Begriffe, die der Text der Branche selbst verwendet (M6-T09). */
  begriffe: z.array(slug).default([]),
  loesungen: z.array(titelText.extend({ href: pfad })).min(2),
  ablauf: z.array(titelText).min(3),
  unterlagen: z.array(z.string().min(1)).min(2),
  pruefliste: z.array(z.string().min(1)).min(5),
  fragen: z.array(z.object({ question: z.string().min(1), answer: z.string().min(1) })).min(2),
});

export type Branche = z.infer<typeof brancheSchema>;
export type BranchenPflicht = z.infer<typeof pflichtSchema>;

const BRANCHEN: readonly Branche[] = z.array(brancheSchema).parse(roh);

export const BRANCHEN_PFAD = '/branchen';

/** Alle Branchen in der Reihenfolge der Datei (nach Umsatzpotenzial gereiht, siehe Recherche). */
export function branchen(): readonly Branche[] {
  return BRANCHEN;
}

export function brancheVon(slugWert: string): Branche | undefined {
  return BRANCHEN.find((b) => b.slug === slugWert);
}

export function branchePfad(slugWert: string): string {
  return `${BRANCHEN_PFAD}/${slugWert}`;
}

/** Pfad der Prüfliste als PDF. */
export function prueflistePfad(slugWert: string): string {
  return `${branchePfad(slugWert)}/pruefliste.pdf`;
}

/** Anfrage in den passenden Konfigurator, Objektart vorbelegt. */
export function anfrageHref(branche: Branche): string {
  return branche.anfrage.weg === 'zutritt'
    ? zutrittAnfrageHref(branche.anfrage.objekt)
    : schliessanlageAnfrageHref(branche.anfrage.objekt);
}
