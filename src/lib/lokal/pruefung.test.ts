import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import type { CityPage } from '../types';

import { hubGruende, hubTexte, SPERRMUSTER } from './pruefung';
import { einsetzen, STADT_HUBS } from './staedte';
import type { StadtHub, Teil } from './typen';

/*
 * Qualitätsprüfung der Großstadt-Hubs (Auftrag „Lokal“, R2, R3, R4, R9, R11): Jeder Hub besteht sie, und die Prüfung
 * selbst schlägt bei Verstößen an. Die Prüfung macht nichts indexierbar; das entscheidet weiter `stadtIndexierbar`.
 */

const CITIES = JSON.parse(readFileSync(path.resolve(__dirname, '../../../content/cities.json'), 'utf8')) as CityPage[];
const ortsnamen = (hub: StadtHub) => CITIES.filter((city) => city.slug === hub.slug).map((city) => city.city);

describe('Großstadt-Hubs bestehen die Prüfung', () => {
  it.each(STADT_HUBS.map((hub) => [hub.slug, hub] as const))('%s', (_slug, hub) => {
    expect(hubGruende(hub, STADT_HUBS, ortsnamen)).toEqual([]);
  });

  it('jede Adresse kommt nur einmal vor', () => {
    const slugs = STADT_HUBS.map((hub) => hub.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});

describe('die Prüfung schlägt an', () => {
  const basis = STADT_HUBS[0];
  const kopie = (aenderung: (hub: StadtHub) => void): StadtHub => {
    const hub = structuredClone(basis) as StadtHub;
    aenderung(hub);
    return hub;
  };
  /** Der erste Teil einer Art im Hub, für gezielte Verstöße. */
  const teil = <A extends Teil['art']>(hub: StadtHub, art: A) =>
    hub.abschnitte.flatMap((abschnitt) => abschnitt.teile).find((t): t is Extract<Teil, { art: A }> => t.art === art) as Extract<Teil, { art: A }>;

  it('bei einer Aussage ohne Beleg', () => {
    const hub = kopie((h) => {
      teil(h, 'absaetze').aussagen[0].belege = [];
    });
    expect(hubGruende(hub, [hub]).some((grund) => grund.startsWith('Ohne Beleg'))).toBe(true);
  });

  it('bei einem unbekannten und einem ungenutzten Beleg', () => {
    const hub = kopie((h) => {
      teil(h, 'regeln').regeln[0].belege = ['gibt-es-nicht'];
      h.belege.push({ ...h.belege[0], id: 'ungenutzt' });
    });
    const gruende = hubGruende(hub, [hub]);
    expect(gruende).toContain('Beleg „gibt-es-nicht“ fehlt in der Belegliste.');
    expect(gruende).toContain('Beleg „ungenutzt“ wird nirgends verwendet.');
  });

  it('bei einem Abruf nach dem Redaktionsstand', () => {
    const hub = kopie((h) => {
      h.belege[0].abgerufen = '2099-01-01';
    });
    expect(hubGruende(hub, [hub]).some((grund) => grund.includes('Abrufdatum'))).toBe(true);
  });

  it.each([
    ['Notdienst', 'Notdienst in der ganzen Stadt.'],
    ['Reaktionszeit', 'Wir sind in 20 Minuten vor Ort.'],
    ['Ortsvorwahl', 'Rufen Sie 0221 1234567 an.'],
    ['Gedankenstrich', 'Schlüssel – schnell geliefert.'],
    ['Floskel', 'Willkommen bei uns.'],
    ['rund um die Uhr', 'Wir sind rund um die Uhr da.'],
    ['Kundenbeziehung', 'Zu unseren Kunden gehören Hochschulen.'],
  ])('bei Sperrwort %s', (_name, satz) => {
    const hub = kopie((h) => {
      teil(h, 'regeln').hinweis = satz;
    });
    expect(hubGruende(hub, [hub]).some((grund) => grund.startsWith('Sperrwort'))).toBe(true);
  });

  it('bei einem Hub, der nur den Ortsnamen tauscht (Textgleichheit)', () => {
    const tausch = JSON.parse(JSON.stringify(basis).split(ortsnamen(basis)[0]).join('Musterstadt')) as StadtHub;
    tausch.slug = 'musterstadt';
    const gruende = hubGruende(basis, [basis, tausch], (hub) => (hub.slug === 'musterstadt' ? ['Musterstadt'] : ortsnamen(hub)));
    expect(gruende.some((grund) => grund.startsWith('Text gleicht dem Hub „musterstadt“'))).toBe(true);
  });

  it('bei fehlendem Pflichtteil und zu kurzer Informationsgewinn-Probe', () => {
    const hub = kopie((h) => {
      for (const abschnitt of h.abschnitte) abschnitt.teile = abschnitt.teile.filter((t) => t.art !== 'werkstatt');
      h.informationsgewinn = h.informationsgewinn.slice(0, 2);
    });
    const gruende = hubGruende(hub, [hub]);
    expect(gruende).toContain('Pflichtteil „werkstatt“ fehlt.');
    expect(gruende.some((grund) => grund.startsWith('Informationsgewinn-Probe'))).toBe(true);
  });

  it('bei einem doppelten Faktenteil, einem leeren Abschnitt und einem belegten Anker', () => {
    const hub = kopie((h) => {
      h.abschnitte[0].teile.push({ art: 'wege' });
      h.abschnitte.push({ id: 'quellen', titel: 'Leer', teile: [] });
    });
    const gruende = hubGruende(hub, [hub]);
    expect(gruende).toContain('Teil „wege“ steht mehr als einmal auf der Seite.');
    expect(gruende).toContain('Abschnitt „Leer“ ist leer.');
    expect(gruende).toContain('Abschnittsanker „quellen“ ist ungültig oder von der Seite belegt.');
  });

  it('bei einer Tabellenzeile mit falscher Spaltenzahl', () => {
    const hub = kopie((h) => {
      h.abschnitte[0].teile.push({ art: 'tabelle', titel: 'Probe', spalten: ['A', 'B'], zeilen: [{ zellen: ['nur eine'], belege: [h.belege[0].id] }] });
    });
    expect(hubGruende(hub, [hub])).toContain('Tabelle „Probe“: Zeile mit falscher Spaltenzahl.');
  });

  it('bei zwei Regeln mit gleicher Fundstelle und Geltung (doppelter Listenschlüssel)', () => {
    const hub = kopie((h) => {
      const regel = { fundstelle: 'Ziffer 1', geltung: 'Probe', text: 'Probe.', belege: [h.belege[0].id] };
      h.abschnitte[0].teile.push({ art: 'regeln', regeln: [regel, { ...regel }], hinweis: 'Probe.' });
    });
    expect(hubGruende(hub, [hub])).toContain(`Abschnitt „${hub.abschnitte[0].titel}“: zwei Regeln mit gleicher Fundstelle und Geltung.`);
  });

  it('bei einem Verweis auf eine Seite mit Arbeiten vor Ort ohne Hinweis, dass es sie hier nicht gibt', () => {
    const ohne = kopie((h) => {
      h.abschnitte[0].teile.push({ art: 'verweis', href: '/tuer-und-schliesstechnik/tuerschliesser', text: 'Probe' });
    });
    expect(hubGruende(ohne, [ohne])).toContain('Verweis „Probe“ führt auf eine Seite mit Arbeiten vor Ort, ohne zu sagen, dass es sie hier nicht gibt (R9).');
    const mit = kopie((h) => {
      h.abschnitte[0].teile.push({ art: 'verweis', href: '/tuer-und-schliesstechnik/tuerschliesser', text: 'Probe', erklaerung: 'Arbeiten vor Ort bieten wir hier nicht an.' });
    });
    expect(hubGruende(mit, [mit]).some((grund) => grund.startsWith('Verweis „Probe“'))).toBe(false);
    const zutritt = kopie((h) => {
      h.abschnitte[0].teile.push({ art: 'verweis', href: '/elektronische-zutrittsloesungen', text: 'Zutritt', erklaerung: 'Für Karten statt Schlüssel.' });
    });
    expect(hubGruende(zutritt, [zutritt])).toContain('Verweis „Zutritt“ führt auf eine Seite mit Arbeiten vor Ort, ohne zu sagen, dass es sie hier nicht gibt (R9).');
  });

  it('bei einer Rechtsquelle ohne Geltungsgebiet', () => {
    const hub = kopie((h) => {
      const gesetz = h.belege.find((beleg) => beleg.art === 'gesetz');
      if (gesetz) delete gesetz.gebiet;
    });
    expect(hubGruende(hub, [hub]).some((grund) => grund.endsWith('Rechtsquelle ohne Geltungsgebiet.'))).toBe(true);
  });

  it('bei gleicher Gliederung und gleicher Überschrift wie ein anderer Hub, auch mit eigenem Text', () => {
    const fremd = kopie((h) => {
      h.slug = 'musterstadt';
      // Eigener Text: jede Aussage ersetzt, damit nur die Struktur gleich ist.
      for (const abschnitt of h.abschnitte) {
        for (const t of abschnitt.teile) if (t.art === 'absaetze') t.aussagen = t.aussagen.map((a, i) => ({ ...a, text: `Musterstadt Absatz ${i}.` }));
      }
    });
    const gruende = hubGruende(basis, [basis, fremd], (hub) => (hub.slug === 'musterstadt' ? ['Musterstadt'] : ortsnamen(hub)));
    expect(gruende).toContain('Gliederung gleicht dem Hub „musterstadt“.');
    expect(gruende.some((grund) => grund.startsWith('Überschrift „') && grund.endsWith('im Hub „musterstadt“.'))).toBe(true);
  });

  it('bei einer Kurzantwort mit mehr als zwei Sätzen', () => {
    const hub = kopie((h) => {
      h.kurzantwort = 'Eins. Zwei. Drei.';
    });
    expect(hubGruende(hub, [hub]).some((grund) => grund.startsWith('Kurzantwort'))).toBe(true);
  });

  it('bei einem Wort, das am Telefon nicht umbricht', () => {
    const hub = kopie((h) => {
      teil(h, 'absaetze').aussagen[0].text = 'Es gelten Zuschläge nach der Landeserschwerniszulagenverordnung.';
    });
    expect(hubGruende(hub, [hub]).some((grund) => grund.startsWith('Wort mit mehr als'))).toBe(true);
  });
});

describe('Sperrmuster', () => {
  it('lassen die Texte der Hubs durch, die die Seite zeigt', () => {
    for (const hub of STADT_HUBS) {
      for (const text of hubTexte(hub)) {
        expect(SPERRMUSTER.filter(({ muster }) => muster.test(text)).map(({ grund }) => grund), text).toEqual([]);
      }
    }
  });
});

describe('Werkstatt-Platzhalter ohne bekannten Ort', () => {
  it('ergibt in jedem Hub lesbare Sätze ohne doppelte Werkstatt', () => {
    for (const hub of STADT_HUBS) {
      for (const text of hubTexte(hub)) {
        const ohneOrt = einsetzen(text, null);
        expect(ohneOrt, text).not.toContain('{werkstatt}');
        expect(ohneOrt, text).not.toMatch(/Werkstatt in unserer Werkstatt/);
      }
    }
  });
});
