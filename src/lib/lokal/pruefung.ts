/*
 * Qualitätsprüfung der Großstadt-Hubs (Auftrag „Lokal“, R2, R3, R4, R9, R11, AUFTRAG Abschnitt 14). Ein Hub besteht nur,
 * wenn jede Aussage belegt ist, kein Sperrwort vorkommt (Notdienst, Anfahrts- und Reaktionszeiten, Floskeln,
 * Gedankenstriche), die Informationsgewinn-Probe dokumentiert ist und sein Text keinem anderen Hub gleicht.
 *
 * Die Prüfung macht nichts indexierbar: Das entscheidet allein `stadtIndexierbar`. Sie läuft als Test über alle Hubs
 * (pruefung.test.ts), damit kein schwacher Hub ins Repository kommt. Reine Funktionen, nur relative Importe.
 */

import type { HubAbschnitt, StadtHub } from './typen';

/** Höchste Ähnlichkeit (Jaccard der Wort-Trigramme) zwischen den Texten zweier Hubs. */
export const TEXTGLEICHHEIT_GRENZE = 0.12;

/** Mindestzahl der Punkte der Informationsgewinn-Probe. */
export const INFORMATIONSGEWINN_MINDESTENS = 3;

/** Abschnitte, ohne die ein Hub nicht ehrlich ist: was es gibt, und wie es zur Stadt kommt. */
export const PFLICHT_ABSCHNITTE: readonly HubAbschnitt[] = ['leistungen', 'versand'];

/**
 * Sperrmuster für Hub-Texte. Verboten sind Versprechen, die eine Werkstatt in Wetzlar für eine andere Stadt nicht halten
 * kann (Notdienst, Anfahrt, Reaktionszeit, Einsatz vor Ort), Telefonnummern (Ortsvorwahlen), Floskeln nach Abschnitt 14
 * und Satzzeichen, die der Stil verbietet.
 */
export const SPERRMUSTER: ReadonlyArray<{ muster: RegExp; grund: string }> = [
  { muster: /notdienst/i, grund: 'Notdienst wird für die Stadt nicht angeboten.' },
  { muster: /notöffnung|türöffnung|aussperr/i, grund: 'Türöffnungen vor Ort werden für die Stadt nicht angeboten.' },
  { muster: /reaktionszeit|anfahrtszeit|in \d+ minuten|minuten vor ort|sofort vor ort/i, grund: 'Anfahrts- oder Reaktionszeit.' },
  { muster: /schlüsseldienst\s+[\p{Lu}][\p{L}-]*\s+vor\s+ort/iu, grund: '„Schlüsseldienst … vor Ort“.' },
  { muster: /rund um die uhr|24\s*\/\s*7|24 stunden/i, grund: 'Zeitangabe rund um die Uhr gehört nur in die Komponente Erreichbarkeit.' },
  { muster: /\b0\d{2,4}[\s/-]?\d{3,}/, grund: 'Telefonnummer oder Ortsvorwahl.' },
  { muster: /[–—]/, grund: 'Gedankenstrich.' },
  { muster: /!/, grund: 'Ausrufezeichen.' },
  {
    muster:
      /willkommen|entdecken sie|erleben sie|lassen sie sich|maßgeschneidert|ganzheitlich|innovativ|nahtlos|mehrwert|herzstück|ihr partner für|ihr experte für|ihr zuverlässiger|professionell und kompetent|mit leidenschaft|qualität, die überzeugt|auf höchstem niveau|im herzen von/i,
    grund: 'Floskel (AUFTRAG Abschnitt 14).',
  },
  { muster: /kunde[n]? (von uns|unser)|zu unseren kunden|unsere kunden in/i, grund: 'Andeutung einer Kundenbeziehung.' },
];

/** Alle sichtbaren Redaktionstexte eines Hubs (ohne Belegliste und ohne Texte aus dem Rubriken-Modell). */
export function hubTexte(hub: StadtHub): string[] {
  return [
    hub.titel,
    hub.kurzantwort,
    hub.brandschutz.titel,
    ...hub.brandschutz.einleitung.map((a) => a.text),
    ...hub.brandschutz.zustaendigkeiten.flatMap((z) => [z.thema, z.stelle, z.hinweis]),
    hub.brandschutz.schliessplan,
    hub.rettungswege.titel,
    hub.rettungswege.einleitung,
    hub.rettungswege.folge,
    ...hub.rettungswege.regeln.flatMap((r) => [r.fundstelle, r.geltung, r.text]),
    ...hub.rettungswege.denkmal.map((a) => a.text),
    hub.bestaende.titel,
    hub.bestaende.einleitung,
    ...hub.bestaende.eintraege.flatMap((b) => [b.zahl, b.einheit, b.text, b.folge]),
    hub.bestaende.hinweis,
    hub.umland.titel,
    hub.umland.einleitung,
    ...hub.umland.aussagen.map((a) => a.text),
    hub.versand.titel,
    ...hub.versand.aussagen.map((a) => a.text),
  ];
}

/** Belegkennungen, auf die der Hub verweist, in der Reihenfolge des Vorkommens. */
export function verwendeteBelege(hub: StadtHub): string[] {
  const ids = [
    ...hub.brandschutz.einleitung.flatMap((a) => a.belege),
    ...hub.brandschutz.zustaendigkeiten.flatMap((z) => z.belege),
    ...hub.rettungswege.regeln.flatMap((r) => r.belege),
    ...hub.rettungswege.denkmal.flatMap((a) => a.belege),
    ...hub.bestaende.eintraege.flatMap((b) => b.belege),
    ...hub.umland.aussagen.flatMap((a) => a.belege),
    ...hub.versand.aussagen.flatMap((a) => a.belege),
  ];
  return [...new Set(ids)];
}

/** Belegpflichtige Einträge ohne Beleg, als lesbare Fundstellen. */
function unbelegt(hub: StadtHub): string[] {
  const ohne: string[] = [];
  const pruefe = (stelle: string, belege: readonly string[]) => {
    if (belege.length === 0) ohne.push(stelle);
  };
  hub.brandschutz.einleitung.forEach((a, i) => pruefe(`Brandschutz, Einleitung ${i + 1}`, a.belege));
  hub.brandschutz.zustaendigkeiten.forEach((z) => pruefe(`Zuständigkeit „${z.thema}“`, z.belege));
  hub.rettungswege.regeln.forEach((r) => pruefe(`Regel „${r.fundstelle}“`, r.belege));
  hub.rettungswege.denkmal.forEach((a, i) => pruefe(`Denkmal ${i + 1}`, a.belege));
  hub.bestaende.eintraege.forEach((b) => pruefe(`Bestand „${b.einheit}“`, b.belege));
  hub.umland.aussagen.forEach((a, i) => pruefe(`Umland ${i + 1}`, a.belege));
  hub.versand.aussagen.forEach((a, i) => pruefe(`Versand ${i + 1}`, a.belege));
  return ohne;
}

/** Wort-Trigramme eines Textes, klein, Ortsnamen durch einen Platzhalter ersetzt. */
export function hubTrigramme(texte: readonly string[], ortsnamen: readonly string[]): Set<string> {
  let text = texte.join(' ').normalize('NFKC').toLowerCase();
  for (const name of [...ortsnamen].map((n) => n.toLowerCase()).sort((a, b) => b.length - a.length)) {
    text = text.split(name).join(' ortsname ');
  }
  const woerter = text.match(/[\p{L}\p{N}]+/gu) ?? [];
  const menge = new Set<string>();
  for (let i = 0; i + 2 < woerter.length; i += 1) menge.add(`${woerter[i]} ${woerter[i + 1]} ${woerter[i + 2]}`);
  return menge;
}

/** Jaccard-Ähnlichkeit zweier Mengen (0 bis 1). */
export function jaccard(a: ReadonlySet<string>, b: ReadonlySet<string>): number {
  if (a.size === 0 && b.size === 0) return 0;
  let gemeinsam = 0;
  for (const t of a) if (b.has(t)) gemeinsam += 1;
  return gemeinsam / (a.size + b.size - gemeinsam);
}

/** Anzahl der Sätze eines kurzen Textes (Punkt, Fragezeichen oder Doppelpunkt am Satzende nicht mitgezählt). */
function saetze(text: string): number {
  return text.split(/(?<=[.?])\s+/).filter((s) => s.trim().length > 0).length;
}

/**
 * Gründe, warum ein Hub die Qualitätsprüfung nicht besteht; leer heißt bestanden. `alle` sind alle Hubs (für die
 * Textgleichheit), `ortsnamen` liefert je Hub die Namen, die beim Vergleich als Platzhalter gelten.
 */
export function hubGruende(hub: StadtHub, alle: readonly StadtHub[], ortsnamen: (hub: StadtHub) => string[] = () => []): string[] {
  const gruende: string[] = [];

  const reihenfolge = new Set(hub.gewichtung);
  if (reihenfolge.size !== hub.gewichtung.length) gruende.push('Ein Abschnitt steht doppelt in der Gewichtung.');
  for (const pflicht of PFLICHT_ABSCHNITTE) {
    if (!reihenfolge.has(pflicht)) gruende.push(`Pflichtabschnitt „${pflicht}“ fehlt in der Gewichtung.`);
  }

  if (hub.informationsgewinn.length < INFORMATIONSGEWINN_MINDESTENS) {
    gruende.push(`Informationsgewinn-Probe: ${hub.informationsgewinn.length} von mindestens ${INFORMATIONSGEWINN_MINDESTENS} Punkten.`);
  }
  // Drei Sätze unter der H1 (AUFTRAG Abschnitt 13); den dritten setzt die Seite aus den Vor-Ort-Wegen.
  if (saetze(hub.kurzantwort) > 2) gruende.push('Kurzantwort länger als zwei Sätze (der dritte kommt aus den Vor-Ort-Wegen).');

  for (const stelle of unbelegt(hub)) gruende.push(`Ohne Beleg: ${stelle}.`);
  const bekannt = new Set(hub.belege.map((b) => b.id));
  const verwendet = verwendeteBelege(hub);
  for (const id of verwendet) if (!bekannt.has(id)) gruende.push(`Beleg „${id}“ fehlt in der Belegliste.`);
  for (const beleg of hub.belege) {
    if (!verwendet.includes(beleg.id)) gruende.push(`Beleg „${beleg.id}“ wird nirgends verwendet.`);
    if (!/^https:\/\/[^\s]+$/.test(beleg.url)) gruende.push(`Beleg „${beleg.id}“: Adresse ist keine https-Adresse.`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(beleg.abgerufen) || beleg.abgerufen > hub.stand) {
      gruende.push(`Beleg „${beleg.id}“: Abrufdatum fehlt oder liegt nach dem Redaktionsstand.`);
    }
  }

  const texte = hubTexte(hub);
  for (const { muster, grund } of SPERRMUSTER) {
    const treffer = texte.find((t) => muster.test(t));
    if (treffer) gruende.push(`Sperrwort: ${grund} („${treffer.slice(0, 60)}“)`);
  }

  const eigene = hubTrigramme(texte, ortsnamen(hub));
  for (const andere of alle) {
    if (andere.slug === hub.slug) continue;
    const aehnlich = jaccard(eigene, hubTrigramme(hubTexte(andere), ortsnamen(andere)));
    if (aehnlich > TEXTGLEICHHEIT_GRENZE) {
      gruende.push(`Text gleicht dem Hub „${andere.slug}“ zu ${Math.round(aehnlich * 100)} % (Grenze ${Math.round(TEXTGLEICHHEIT_GRENZE * 100)} %).`);
    }
  }
  return gruende;
}
