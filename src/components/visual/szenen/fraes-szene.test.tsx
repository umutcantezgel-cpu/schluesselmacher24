import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { defaults } from '@/lib/data/defaults';
import { nachweisInWorten } from '@/lib/kundenservice/nachweise';
import { anfrageAblauf } from '@/app/(site)/schluessel-nach-code/ablauf';

import { FRAES_FENSTER, KAMERAS } from './fraes-geometrie';
import { MOTIVE, motivFenster, zeichnungsArt } from './fraes-motive';
import { FraesSzene } from './fraes-szene';

/*
 * Fräs-Szene auf /schluessel-nach-code: dieselben Schritte und Texte wie der Ablauf aus den Rubrikdaten, eine
 * Fassung für Mensch und Bot. Geprüft wird das Markup vom Server, also die ruhige Fassung ohne JavaScript:
 * Jede Zeichnung in der Liste steht vollständig; die Bühne ist nur Beiwerk, ohne Orange, startet ungezeichnet
 * und erscheint nur bei Bewegung „an“ ab 1024 px.
 */

const rubrik = defaults.rubriken().find((r) => r.id === 'schluessel-nach-code')!;
const NACHWEIS = nachweisInWorten(rubrik);
const KAUF = rubrik.ablauf;
const ANFRAGE = anfrageAblauf(rubrik);

function html(schritte = ANFRAGE, nachweis: string | null = NACHWEIS): string {
  return renderToStaticMarkup(<FraesSzene schritte={schritte} nachweis={nachweis ?? undefined} />);
}

/** Text ohne Markup, Leerraum zusammengefasst. */
function text(markup: string): string {
  return markup.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
}

/** Die Zeichnungen in der Liste (ohne die Bühne). */
function schrittZeichnungen(markup: string): string[] {
  return markup.split('data-fraes-schritt=""').slice(1);
}

function vorkommen(markup: string, teil: string): number {
  return markup.split(teil).length - 1;
}

/** Die Bühne (vor der Liste). */
function buehnenTeil(markup: string): string {
  return markup.slice(0, markup.indexOf('<ol '));
}

describe('Fräs-Szene: Inhalt aus dem Ablauf', () => {
  it.each([
    ['Anfrage', ANFRAGE],
    ['Direktkauf', KAUF],
  ])('%s: jeder Schritt genau einmal, in Reihenfolge, als geordnete Liste', (_, schritte) => {
    const markup = html(schritte);
    const lesbar = text(markup);
    expect(vorkommen(markup, '<li ')).toBe(schritte.length);
    expect(markup).toContain('<ol ');
    let zuletzt = -1;
    for (const schritt of schritte) {
      expect(vorkommen(lesbar, schritt.titel), schritt.titel).toBeGreaterThanOrEqual(1);
      expect(vorkommen(lesbar, schritt.text), schritt.text).toBe(1);
      const stelle = lesbar.indexOf(schritt.text);
      expect(stelle).toBeGreaterThan(zuletzt);
      zuletzt = stelle;
    }
  });

  it('der Anfrageweg verspricht weder Fertigung noch Versand (R4) und zeigt keinen Fräser', () => {
    expect(ANFRAGE.map(zeichnungsArt)).toEqual(['code', 'auftrag', 'pruefung']);
    const markup = html(ANFRAGE);
    expect(markup).not.toContain('data-fraeser');
    expect(markup).not.toContain('--primary');
  });

  it('der Kaufweg zeichnet Code, Auftrag, Fräsen und Versand', () => {
    expect(KAUF.map(zeichnungsArt)).toEqual(['code', 'auftrag', 'fraesen', 'versand']);
  });

  it('nennt den Berechtigungsnachweis einmal, beim Auftrag, in der Form von nachweisInWorten (R13)', () => {
    for (const schritte of [ANFRAGE, KAUF]) {
      const markup = html(schritte);
      expect(vorkommen(markup, 'Nachweis der Berechtigung:')).toBe(1);
      const teile = schrittZeichnungen(markup);
      expect(teile[1]).toContain(NACHWEIS);
    }
    expect(html(ANFRAGE, null)).not.toContain('Nachweis der Berechtigung');
  });

  it('ohne Schritte entfällt die Szene', () => {
    expect(html([])).toBe('');
  });
});

describe('Fräs-Szene: ruhige Fassung ohne JavaScript', () => {
  it('jeder Schritt hat seine Zeichnung, vollständig gezeichnet (kein Strichversatz, kein verborgener Fräser)', () => {
    for (const schritte of [ANFRAGE, KAUF]) {
      const teile = schrittZeichnungen(html(schritte));
      expect(teile).toHaveLength(schritte.length);
      for (const teil of teile) {
        expect(teil).toMatch(/<svg[^>]*aria-hidden="true"/);
        expect(teil).toContain('class="sm24-draw');
        expect(teil).not.toMatch(/stroke-dashoffset/i);
        expect(teil).not.toMatch(/opacity:0/);
      }
    }
  });

  it('die Bühne startet ungezeichnet (Stand 0) und ist ohne Skript, bei „ruhig“ und unter 1024 px verborgen', () => {
    const markup = html(KAUF);
    const buehne = buehnenTeil(markup);
    const striche = [...buehne.matchAll(/<path[^>]*data-strich=""[^>]*>/g)].map((t) => t[0]);
    expect(striche.length).toBeGreaterThan(0);
    for (const strich of striche) expect(strich).toContain('stroke-dashoffset="1"');
    expect(vorkommen(markup, 'stroke-dashoffset')).toBe(striche.length);
    expect(buehne).toMatch(/<g data-fraeser=""[^>]*style="opacity:0"/);
    // Sichtbar nur über `bewegt:lg:block` (html[data-bewegung="an"] setzt allein das Startskript), sonst `hidden`.
    const klassen = buehne.match(/data-motion="B-\d+" class="([^"]*)"/)![1].split(' ');
    expect(klassen).toContain('hidden');
    expect(klassen.filter((k) => /(^|:)(block|flex|grid|contents)$/.test(k))).toEqual(['bewegt:lg:block']);
  });

  it('ruhig stehen die Schritte untereinander, Zeichnung neben dem Text; die Bühne erscheint nur bei Bewegung „an“', () => {
    const markup = html(KAUF);
    expect(markup).toContain('ruhig:lg:grid');
    expect(markup).toMatch(/data-motion="B-\d+" class="[^"]*\bhidden bewegt:lg:col-span-5 bewegt:lg:block\b/);
    expect(vorkommen(markup, 'bewegt:lg:hidden')).toBe(KAUF.length);
  });

  it('die Bühne ist dekorativ, zeigt zuerst das erste Motiv und trägt die Registerkennung B-37', () => {
    const buehne = buehnenTeil(html(KAUF));
    expect(buehne).toMatch(/aria-hidden="true" data-motion="B-37"/);
    expect(vorkommen(buehne, 'data-aktiv="true"')).toBe(1);
    expect(vorkommen(buehne, 'data-aktiv="false"')).toBe(KAUF.length - 1);
    expect(buehne.indexOf('data-aktiv="true"')).toBeLessThan(buehne.indexOf('data-aktiv="false"'));
  });

  it('Orange steht nur am Schnitt des Fräsers auf der Bühne, verborgen, bis er schneidet', () => {
    const markup = html(KAUF);
    expect(vorkommen(markup, 'oklch(var(--primary))')).toBe(1);
    expect(markup).toMatch(/data-kontakt=""[^>]*style="stroke:oklch\(var\(--primary\)\);opacity:0"/);
    for (const teil of schrittZeichnungen(markup)) expect(teil).not.toContain('--primary');
  });

  it('keine Schrift und keine Kennungen in den Zeichnungen; gleiche Eingabe, gleiche Ausgabe', () => {
    const markup = html(KAUF);
    expect(markup).not.toContain('<text');
    expect(markup).not.toMatch(/\sid="/);
    expect(html(KAUF)).toBe(markup);
  });

  it('jede Zeichnung in der Liste steht nach höchstens 1,6 s (K-007)', () => {
    for (const teil of schrittZeichnungen(html(KAUF))) {
      const ende = [...teil.matchAll(/--sm24-delay:([\d.]+)s;--sm24-duration:([\d.]+)s/g)].map((t) => Number(t[1]) + Number(t[2]));
      expect(ende.length).toBeGreaterThan(0);
      expect(Math.max(...ende)).toBeLessThanOrEqual(1.6);
    }
  });
});

describe('Bühnenfassung: kurz und scanbar (DESIGN.md, Referenzen)', () => {
  /** Höhe der Bühne: 4:3 in fünf von zwölf Spalten (Abstand 40 px) der Seitenbreite (höchstens 1280 px, Rand 28 px). */
  function buehnenHoehe(breite: number): number {
    const inhalt = Math.min(breite, 1280) - 2 * 28;
    const spalte = (inhalt - 11 * 40) / 12;
    return ((5 * spalte + 4 * 40) * 3) / 4;
  }

  it('ein Schritt ist höchstens 40vh hoch und doch hoch genug: drei und vier Schritte überragen die Bühne', () => {
    const markup = html(KAUF);
    const treffer = markup.match(/bewegt:lg:min-h-\[(\d+)vh\]/);
    expect(treffer).not.toBeNull();
    expect(vorkommen(markup, treffer![0])).toBe(KAUF.length);
    const anteil = Number(treffer![1]) / 100;
    expect(anteil).toBeLessThanOrEqual(0.4);
    expect(buehnenHoehe(1440)).toBeCloseTo(365, 0);
    for (const breite of [1024, 1280, 1440, 1920]) {
      for (const fenster of [600, 768, 900, 1080]) {
        const schritt = anteil * fenster;
        for (const anzahl of [3, 4]) {
          // Die Bühne ragt nicht über die Szene hinaus und klebt mindestens einen Schritt lang.
          expect(anzahl * schritt, `${breite}×${fenster} px, ${anzahl} Schritte`).toBeGreaterThanOrEqual(buehnenHoehe(breite) + schritt);
        }
      }
    }
  });
});

describe('Motive', () => {
  it('jedes Motiv hat eine Kamera, und alle Zeitfenster liegen im Zeichenweg', () => {
    for (const [art, motiv] of Object.entries(MOTIVE)) {
      expect(KAMERAS).toHaveProperty(art);
      for (const [von, bis] of motivFenster(motiv)) {
        expect(von).toBeGreaterThanOrEqual(0);
        expect(bis).toBeLessThanOrEqual(1);
        expect(bis).toBeGreaterThan(von);
      }
    }
  });

  it('beim Fräsen steht der Rohling, bevor die Zahnkante im Takt des Fräsers entsteht', () => {
    const fenster = motivFenster(MOTIVE.fraesen);
    const kante = MOTIVE.fraesen.striche.findIndex((s) => s.fenster);
    expect(fenster[kante]).toEqual(FRAES_FENSTER);
    fenster.filter((_, i) => i !== kante).forEach(([, bis]) => expect(bis).toBeLessThanOrEqual(FRAES_FENSTER[0]));
  });

  it('unbekannte Icons zeigen den Rohling', () => {
    expect(zeichnungsArt({ icon: 'gibt-es-nicht' })).toBe('rohling');
    expect(zeichnungsArt({ icon: 'constructor' })).toBe('rohling');
  });
});
