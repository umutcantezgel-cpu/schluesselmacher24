import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import type { VisualProps } from '../registry';
import { ausserhalb, bildschirmPx, textKaesten, ueberlappungen } from '../beschriftung-test-hilfe';
import { SCHLIESSPLAN_SCHRIFT, SchliessplanGrafik, schliessplanAusschnitt, schliessplanSchluessel } from './schliessplan';

function zeichne(params: unknown, title: unknown = 'Schließplan'): string {
  return renderToStaticMarkup(
    <SchliessplanGrafik
      params={params as VisualProps['params']}
      title={title as VisualProps['title']}
    />,
  );
}

function pruefeVertrag(html: string, breite = 480, hoehe = 300) {
  expect(html).toMatch(/^<svg[^>]*\brole="img"/);
  expect(html).toMatch(/^<svg[^>]*><title>[^<]+<\/title>/);
  expect(html).toContain(`viewBox="0 0 ${breite} ${hoehe}"`);
  expect(html).toContain('preserveAspectRatio="xMidYMid meet"');
  expect(html).not.toMatch(/\bid=/);
  expect(html).not.toMatch(/#[0-9a-f]{3,6}/i);
  expect(html).not.toContain('rgb(');
  expect(html).not.toContain('oklch(');
  expect(html).not.toContain('<marker');
  expect(html).not.toMatch(/NaN|Infinity|undefined/);
}

/** Beschriftungen der Knoten in Reihenfolge. */
function kuerzel(html: string): string[] {
  return [...html.matchAll(/<text[^>]*>([A-Z]+)<\/text>/g)].map((t) => t[1]);
}

const anzahl = (liste: string[], wert: string) => liste.filter((k) => k === wert).length;
/** Türsymbole erkennt man an ihrer Rundung. */
const tueren = (html: string) => (html.match(/rx="2.5"/g) ?? []).length;

describe('SchliessplanGrafik', () => {
  it('zeichnet mit Standardwerten eine Hauptschlüsselanlage mit vier Türen', () => {
    const html = zeichne({});
    pruefeVertrag(html);
    const k = kuerzel(html);
    expect(anzahl(k, 'HS')).toBe(1);
    expect(anzahl(k, 'ES')).toBe(4);
    expect(tueren(html)).toBe(4);
    expect(html).toContain('sm24-draw');
    expect(html).toContain('sm24-pop');
    expect(html).toContain('pathLength="1"');
  });

  it('zeigt bei der Generalhauptschlüsselanlage GHS und HGS, bei genug Türen auch GS', () => {
    const html = zeichne({ system: 'generalhaupt' });
    pruefeVertrag(html);
    const k = kuerzel(html);
    expect(anzahl(k, 'GHS')).toBe(1);
    expect(anzahl(k, 'HGS')).toBe(2);
    expect(anzahl(k, 'GS')).toBe(0);
    expect(anzahl(k, 'ES')).toBe(4);
    expect(tueren(html)).toBe(4);
    const gross = kuerzel(zeichne({ system: 'generalhaupt', gruppen: 2, tueren: 8 }));
    expect(anzahl(gross, 'HGS')).toBe(2);
    expect(anzahl(gross, 'GS')).toBe(4);
    expect(anzahl(gross, 'ES')).toBe(8);
  });

  it('jeder Haupt- und Gruppenschlüssel öffnet mindestens zwei Türen (REQ-41)', () => {
    for (const gruppen of [1, 2, 3, 4]) {
      for (const tuerZahl of [2, 3, 4, 5, 6, 7, 8]) {
        const liste = schliessplanSchluessel({ system: 'generalhaupt', gruppen, tueren: tuerZahl });
        for (const s of liste.filter((k) => !k.kuerzel.startsWith('ES '))) {
          expect(s.tueren.length, `${gruppen} Gruppen, ${tuerZahl} Türen, ${s.kuerzel}`).toBeGreaterThanOrEqual(2);
        }
        // Keine Ebene doppelt: Kein Gruppenschlüssel öffnet dieselben Türen wie der Schlüssel darüber.
        const gs = liste.filter((k) => k.kuerzel.startsWith('GS '));
        for (const s of gs) {
          const darueber = liste.find((k) => k.kennung === s.kennung.split('.')[0]);
          expect(s.tueren.length).toBeLessThan(darueber?.tueren.length ?? 0);
        }
        expect(liste.filter((k) => k.kuerzel.startsWith('ES ')).map((k) => k.tueren)).toEqual(
          Array.from({ length: tuerZahl }, (_, i) => [`t${i + 1}`]),
        );
      }
    }
  });

  it('richtet sich nach gruppen und tueren', () => {
    const k = kuerzel(zeichne({ system: 'generalhaupt', gruppen: 3, tueren: 7 }));
    expect(anzahl(k, 'HGS')).toBe(3);
    expect(anzahl(k, 'ES')).toBe(7);
    const wenige = kuerzel(zeichne({ system: 'generalhaupt', gruppen: 4, tueren: 2 }));
    expect(anzahl(wenige, 'HGS')).toBe(1);
    expect(anzahl(wenige, 'ES')).toBe(2);
  });

  it('zeigt bei der Zentralschlossanlage Z-Türen und eigene Türen', () => {
    const html = zeichne({ system: 'zentral', tueren: 3 });
    pruefeVertrag(html);
    const k = kuerzel(html);
    expect(anzahl(k, 'Z')).toBe(2);
    expect(anzahl(k, 'ES')).toBe(3);
    expect(k).not.toContain('HS');
    expect(tueren(html)).toBe(3 + 2);
  });

  it('verbindet bei der Gleichschließung einen Schlüssel mit allen Türen', () => {
    const html = zeichne({ system: 'gleichschliessung', tueren: 5 });
    pruefeVertrag(html);
    expect(kuerzel(html)).toEqual([]);
    expect(tueren(html)).toBe(5);
    expect((html.match(/class="sm24-draw stroke-area"/g) ?? []).length).toBe(5);
  });

  it('ignoriert gruppen außerhalb der Generalhauptschlüsselanlage', () => {
    expect(zeichne({ system: 'haupt', gruppen: 4 })).toBe(zeichne({ system: 'haupt' }));
  });

  it('passt auch bei vielen Knoten in die viewBox', () => {
    for (const system of ['generalhaupt', 'zentral', 'haupt', 'gleichschliessung']) {
      const html = zeichne({ system, gruppen: 4, tueren: 8 });
      pruefeVertrag(html);
      const skala = html.match(/scale\(([\d.]+)\)/);
      const faktor = skala ? Number(skala[1]) : 1;
      expect(faktor).toBeGreaterThan(0.9);
      expect(faktor).toBeLessThanOrEqual(1);
      const xs = [...html.matchAll(/<rect[^>]*x="([\d.-]+)"[^>]*width="([\d.]+)"/g)].map((t) => [
        Number(t[1]),
        Number(t[2]),
      ]);
      const links = Math.min(...xs.map(([x]) => x));
      const rechts = Math.max(...xs.map(([x, w]) => x + w));
      const mitte = 240;
      expect(mitte - (mitte - links) * faktor).toBeGreaterThanOrEqual(0);
      expect(mitte + (rechts - mitte) * faktor).toBeLessThanOrEqual(480);
    }
  });

  it('wirft bei Unsinnswerten nicht', () => {
    const faelle: unknown[] = [
      { system: 42, gruppen: -1, tueren: 999 },
      { system: 'generalhaupt', gruppen: Number.NaN, tueren: 'viele' },
      { system: ['zentral'], tueren: {} },
      { system: 'zentral', tueren: -3 },
      null,
      undefined,
      'haupt',
    ];
    for (const params of faelle) {
      expect(() => zeichne(params)).not.toThrow();
      pruefeVertrag(zeichne(params));
    }
    expect(tueren(zeichne({ tueren: 999 }))).toBe(8);
    expect(tueren(zeichne({ tueren: -3 }))).toBe(2);
  });

  it('setzt einen Ersatztitel und bleibt deterministisch', () => {
    expect(zeichne({ system: 'zentral' }, '')).toContain(
      '<title>Schließplan Zentralschlossanlage</title>',
    );
    const params = { system: 'generalhaupt', gruppen: 3, tueren: 6 };
    expect(zeichne(params)).toBe(zeichne({ ...params }));
  });
});

/** Hervorgehobene Kanten: Pfade mit der Klasse der Markierung. */
const hervorgehobeneKanten = (html: string) =>
  (html.match(/<path class="sm24-draw stroke-area-strong /g) ?? []).length;
/** Knoten (Schlüssel und Türen) ohne Dimmung. */
const ungedimmt = (html: string) =>
  (html.match(/<g class="sm24-pop[^"]*"/g) ?? []).filter((g) => !g.includes('opacity-30')).length;
/** Türen von links nach rechts: hervorgehoben oder nicht. */
function tuerenVonLinks(html: string): boolean[] {
  return [...html.matchAll(/<rect class="([^"]*)"[^>]*?\bx="([\d.-]+)"[^>]*rx="2\.5"/g)]
    .map((t) => ({ hervor: t[1].includes('fill-area-soft'), x: Number(t[2]) }))
    .sort((a, b) => a.x - b.x)
    .map((t) => t.hervor);
}
/** Klassen der Gruppen, die ein Türsymbol umschließen. */
function tuerGruppen(html: string): string[] {
  return [...html.matchAll(/<g class="([^"]*)"[^>]*><rect class="[^"]*"[^>]*rx="2\.5"/g)].map(
    (t) => t[1],
  );
}

describe('SchliessplanGrafik – Markierung', () => {
  it('markiert e2 mit seiner Tür und dem Weg von oben', () => {
    const html = zeichne({ system: 'haupt', markiert: 'e2' });
    pruefeVertrag(html);
    expect(tueren(html)).toBe(4);
    expect((html.match(/fill-area-soft/g) ?? []).length).toBe(1);
    expect(hervorgehobeneKanten(html)).toBe(2);
    expect(tuerenVonLinks(html)).toEqual([false, true, false, false]);
  });

  it('markiert die Wurzel mit allen Türen, ohne Dimmung an Türen', () => {
    const html = zeichne({ system: 'haupt', markiert: 'wurzel' });
    pruefeVertrag(html);
    expect(tuerenVonLinks(html)).toEqual([true, true, true, true]);
    expect(tuerGruppen(html).some((c) => c.includes('opacity-30'))).toBe(false);
    expect(hervorgehobeneKanten(html)).toBe(8);
  });

  it('markiert bei der Generalhauptschlüsselanlage nur die Türen der ersten Hauptgruppe', () => {
    const html = zeichne({ system: 'generalhaupt', gruppen: 2, tueren: 4, markiert: 'g1' });
    pruefeVertrag(html);
    expect(tuerenVonLinks(html)).toEqual([true, true, false, false]);
    // GHS–HGS 1, HGS 1 zu zwei ES, je ES zur Tür
    expect(hervorgehobeneKanten(html)).toBe(5);
  });

  it('markiert bei einer Tür die Tür, ihre Schlüssel und die Kanten dazwischen', () => {
    const html = zeichne({ system: 'haupt', tuer: 't3' });
    pruefeVertrag(html);
    expect(tuerenVonLinks(html)).toEqual([false, false, true, false]);
    expect(ungedimmt(html)).toBe(3);
    expect(hervorgehobeneKanten(html)).toBe(2);
  });

  it('markiert bei der Zentralschlossanlage ES 1 samt beider Zentraltüren', () => {
    const html = zeichne({ system: 'zentral', tueren: 3, markiert: 'e1' });
    pruefeVertrag(html);
    expect(tuerenVonLinks(html).filter(Boolean)).toHaveLength(3);
    expect(ungedimmt(html)).toBe(4);
  });

  it('ignoriert unbekannte Werte wie keine Markierung', () => {
    for (const extra of [{ markiert: 'x9' }, { markiert: 'e9' }, { tuer: 42 }, { markiert: ['e1'] }]) {
      expect(zeichne({ system: 'haupt', ...extra })).toBe(zeichne({ system: 'haupt' }));
    }
  });

  it('zeichnet ohne neue Parameter weder Dimmung noch Hervorhebung', () => {
    for (const params of [{}, { system: 'generalhaupt' }, { system: 'zentral' }]) {
      const html = zeichne(params);
      expect(html).not.toContain('opacity-30');
      expect(html).not.toContain('fill-area-soft');
    }
  });

  it('setzt den Titel mit Markierung nur bei fehlendem Titel', () => {
    expect(zeichne({ system: 'haupt', markiert: 'e3' }, '')).toContain(
      '<title>Schließplan Hauptschlüsselanlage – markiert: ES 3</title>',
    );
    expect(zeichne({ system: 'haupt', tuer: 't2' }, '')).toContain(
      '<title>Schließplan Hauptschlüsselanlage – markiert: Tür 2</title>',
    );
    expect(zeichne({ system: 'haupt', markiert: 'e3' }, 'Eigener Titel')).toContain(
      '<title>Eigener Titel</title>',
    );
  });

  it('bleibt bei gleicher Eingabe mit Markierung deterministisch', () => {
    const params = { system: 'generalhaupt', gruppen: 3, tueren: 6, markiert: 'g2' };
    expect(zeichne(params, '')).toBe(zeichne({ ...params }, ''));
  });

  it('liefert die Schlüsselliste der Generalhauptschlüsselanlage von oben nach unten', () => {
    const liste = schliessplanSchluessel({ system: 'generalhaupt', gruppen: 2, tueren: 4 });
    const kuerzel = liste.map((k) => k.kuerzel);
    expect(kuerzel[0]).toBe('GHS');
    expect(kuerzel).toContain('HGS 1');
    expect(kuerzel).toContain('HGS 2');
    const esse = liste.filter((k) => k.kuerzel.startsWith('ES '));
    expect(esse).toHaveLength(4);
    expect(esse.flatMap((k) => k.tueren).sort()).toEqual(['t1', 't2', 't3', 't4']);
    expect(liste[0].tueren.sort()).toEqual(['t1', 't2', 't3', 't4']);
  });

  it('liefert bei der Gleichschließung genau einen Schlüssel mit allen Türen', () => {
    expect(schliessplanSchluessel({ system: 'gleichschliessung', tueren: 5 })).toEqual([
      { kennung: 'wurzel', kuerzel: 'Schlüssel', tueren: ['t1', 't2', 't3', 't4', 't5'] },
    ]);
  });

  it('nennt bei der Zentralschlossanlage ES mit eigener Tür und beiden Zentraltüren', () => {
    const liste = schliessplanSchluessel({ system: 'zentral', tueren: 3 });
    expect(liste.map((k) => k.kuerzel)).toEqual(['ES 1', 'ES 2', 'ES 3']);
    expect(liste[0]).toEqual({ kennung: 'e1', kuerzel: 'ES 1', tueren: ['t1', 'z1', 'z2'] });
  });

  it('liefert den Ausschnitt ohne leeren Rand, innerhalb der Zeichenfläche', () => {
    for (const params of [
      { system: 'gleichschliessung', tueren: 3 },
      { system: 'zentral', tueren: 4 },
      { system: 'haupt', tueren: 4 },
      { system: 'generalhaupt', gruppen: 2, tueren: 4 },
    ]) {
      const a = schliessplanAusschnitt(params);
      expect(a.vollBreite).toBe(480);
      expect(a.vollHoehe).toBe(300);
      expect(a.x).toBeGreaterThanOrEqual(0);
      expect(a.y).toBeGreaterThanOrEqual(0);
      expect(a.x + a.breite).toBeLessThanOrEqual(480);
      expect(a.y + a.hoehe).toBeLessThanOrEqual(300);
      // schmaler als die volle Fläche: die Kürzel werden größer dargestellt
      expect(a.breite).toBeLessThan(480);
    }
  });

  it('umschließt beim Hauptschlüsselplan alle Schlüssel und Türen', () => {
    const a = schliessplanAusschnitt({ system: 'haupt', tueren: 4 });
    // Türen bei 114 … 366 (Raster 84), ES-Schlüssel rund 50 breit, Zeilen 62 … 238
    expect(a.x).toBeLessThanOrEqual(114 - 25);
    expect(a.x + a.breite).toBeGreaterThanOrEqual(366 + 25);
    expect(a.y).toBeLessThanOrEqual(62 - 13);
    expect(a.y + a.hoehe).toBeGreaterThanOrEqual(238 + 16);
  });
});

/** Reservetüren in Reihenfolge von links nach rechts: `true` für gestrichelt (frei). */
function tuerenNachFrei(html: string): boolean[] {
  return [...html.matchAll(/<rect class="([^"]*)"[^>]*?\bx="([\d.-]+)"[^>]*rx="2\.5"/g)]
    .map((t) => ({ frei: t[1].includes('stroke-border-strong'), x: Number(t[2]) }))
    .sort((a, b) => a.x - b.x)
    .map((t) => t.frei);
}

/** Alle gestrichelten Rechtecke (Reserveschlüssel und Reservetüren). */
const gestrichelteRechtecke = (html: string) => html.match(/<rect[^>]*stroke-dasharray="4 3"[^>]*>/g) ?? [];
/** Alle gestrichelten Leitungen. */
const gestrichelteLeitungen = (html: string) => html.match(/<path[^>]*stroke-dasharray="4 3"[^>]*>/g) ?? [];

/** Schriftgrößen in der Grafik. */
const schriftgroessen = (html: string) => [...html.matchAll(/font-size="([\d.]+)"/g)].map((t) => Number(t[1]));

/** Rechtecke (Schlüssel und Türen) mit Lage und Maßen. */
function rechtecke(html: string) {
  return [...html.matchAll(/<rect[^>]*?\bx="([\d.-]+)" y="([\d.-]+)" width="([\d.]+)" height="([\d.]+)"/g)].map(
    (t) => ({ x: Number(t[1]), y: Number(t[2]), breite: Number(t[3]), hoehe: Number(t[4]) }),
  );
}

describe('SchliessplanGrafik – Reserve', () => {
  it('zeichnet Reserveplätze gestrichelt: Schlüssel, Tür und Leitung', () => {
    const html = zeichne({ system: 'haupt', tueren: 4, reserve: 2 });
    pruefeVertrag(html);
    // je Reserveplatz ein gestrichelter Schlüssel und eine gestrichelte Tür
    expect(gestrichelteRechtecke(html)).toHaveLength(4);
    // Leitung von der Wurzel und Leitung zur Tür je Reserveplatz
    expect(gestrichelteLeitungen(html)).toHaveLength(4);
    expect(tuerenNachFrei(html)).toEqual([false, false, false, false, true, true]);
    for (const rechteck of gestrichelteRechtecke(html)) {
      expect(rechteck).toContain('stroke-border-strong');
      expect(rechteck).not.toContain('fill-area');
    }
    // keine Bewegung der Reserve außer der Ebenen-Verzögerung
    expect(html).not.toMatch(/sm24-draw[^>]*stroke-dasharray/);
    expect(html.match(/>frei</g)).toHaveLength(2);
    expect(html).toContain('fill-foreground-muted font-mono');
  });

  it('zeichnet bei generalhaupt die Reserve an der letzten Gruppe', () => {
    const html = zeichne({ system: 'generalhaupt', gruppen: 2, tueren: 6, reserve: 2 });
    pruefeVertrag(html);
    expect(tuerenNachFrei(html)).toEqual([false, false, false, false, false, false, true, true]);
    expect(gestrichelteRechtecke(html)).toHaveLength(4);
    const k = kuerzel(html);
    expect(anzahl(k, 'HGS')).toBe(2);
    expect(anzahl(k, 'GS')).toBe(0);
    expect(anzahl(k, 'ES')).toBe(6);
    // Mit einer Ebene mehr hängt die Reserve am letzten Gruppenschlüssel.
    const gross = zeichne({ system: 'generalhaupt', gruppen: 2, tueren: 8, reserve: 1 });
    expect(anzahl(kuerzel(gross), 'GS')).toBe(4);
    expect(tuerenNachFrei(gross)).toEqual([...Array.from({ length: 8 }, () => false), true]);
  });

  it('zählt Reserveplätze nicht als wählbar', () => {
    const basis = zeichne({ system: 'haupt', tueren: 4, reserve: 2 });
    expect(zeichne({ system: 'haupt', tueren: 4, reserve: 2, markiert: 'r1' })).toBe(basis);
    expect(zeichne({ system: 'haupt', tueren: 4, reserve: 2, tuer: 'rt2' })).toBe(basis);
    expect(zeichne({ system: 'haupt', tueren: 4, reserve: 2, tuer: 'rt2', markiert: 'rt1' })).toBe(basis);
    // Markierung einer Hauptgruppe lässt die Reserve gedimmt und hebt nur echte Türen hervor
    const gruppe = zeichne({ system: 'generalhaupt', gruppen: 2, tueren: 6, reserve: 2, markiert: 'g2' });
    expect(tuerenVonLinks(gruppe).filter(Boolean)).toHaveLength(3);
    expect(tuerenVonLinks(gruppe)).toHaveLength(8);
    const wurzel = zeichne({ system: 'haupt', tueren: 4, reserve: 2, markiert: 'wurzel' });
    expect(tuerenVonLinks(wurzel).filter(Boolean)).toHaveLength(4);
    // Die Schlüsselliste enthält keine Reserveplätze.
    expect(schliessplanSchluessel({ system: 'haupt', tueren: 4, reserve: 2 })).toEqual(
      schliessplanSchluessel({ system: 'haupt', tueren: 4 }),
    );
    expect(schliessplanSchluessel({ system: 'generalhaupt', gruppen: 2, tueren: 6, reserve: 2 })).toEqual(
      schliessplanSchluessel({ system: 'generalhaupt', gruppen: 2, tueren: 6 }),
    );
  });

  it('ohne Reserve (0) bleibt die Grafik unverändert; ohne Wirkung bei Zentral und Gleichschließung', () => {
    for (const system of ['haupt', 'generalhaupt']) {
      expect(zeichne({ system, reserve: 0 })).toBe(zeichne({ system }));
      expect(zeichne({ system, reserve: 'viele' })).toBe(zeichne({ system }));
    }
    expect(zeichne({ system: 'zentral', tueren: 3, reserve: 2 })).toBe(zeichne({ system: 'zentral', tueren: 3 }));
    expect(zeichne({ system: 'gleichschliessung', tueren: 5, reserve: 2 })).toBe(
      zeichne({ system: 'gleichschliessung', tueren: 5 }),
    );
    // Werte außerhalb 0–2 werden begrenzt
    expect(zeichne({ system: 'haupt', reserve: 9 })).toBe(zeichne({ system: 'haupt', reserve: 2 }));
    expect(zeichne({ system: 'haupt', reserve: -1 })).toBe(zeichne({ system: 'haupt' }));
  });

  it('passt mit Reserve in die Fläche', () => {
    const html = zeichne({ system: 'generalhaupt', gruppen: 4, tueren: 8, reserve: 2 });
    pruefeVertrag(html);
    expect(html).not.toMatch(/NaN|Infinity|undefined/);
  });
});

describe('SchliessplanGrafik – schmales Format', () => {
  it('hat eine eigene Fläche mit 360 Einheiten, Höhe nach Tiefe der Anlage', () => {
    pruefeVertrag(zeichne({ system: 'haupt', format: 'schmal' }), 360, 162);
    pruefeVertrag(zeichne({ system: 'gleichschliessung', tueren: 4, format: 'schmal' }), 360, 116);
    pruefeVertrag(zeichne({ system: 'zentral', tueren: 3, format: 'schmal' }), 360, 162);
    // Zwei Reservetüren enger als „frei“ breit: die rechte Beschriftung eine Zeile tiefer (+18).
    pruefeVertrag(zeichne({ system: 'generalhaupt', gruppen: 2, tueren: 6, reserve: 2, format: 'schmal' }), 360, 226);
  });

  it('zeigt alle Beschriftungen mindestens 11,5 px groß bei 358 px Darstellungsbreite', () => {
    const faelle = [
      { system: 'generalhaupt', gruppen: 2, tueren: 6, reserve: 2 },
      { system: 'generalhaupt', gruppen: 4, tueren: 8, reserve: 2 },
      { system: 'generalhaupt', gruppen: 1, tueren: 8, reserve: 2 },
      { system: 'haupt', tueren: 8, reserve: 2 },
      { system: 'haupt', tueren: 2 },
      { system: 'zentral', tueren: 8 },
      { system: 'gleichschliessung', tueren: 8 },
    ];
    for (const params of faelle) {
      const html = zeichne({ ...params, format: 'schmal' });
      pruefeVertrag(html, 360, Number(/viewBox="0 0 360 (\d+)"/.exec(html)?.[1]));
      const kleinste = Math.min(...schriftgroessen(html));
      expect(kleinste * 358 / 360).toBeGreaterThanOrEqual(11.5);
      // ohne Verkleinerung des Plans: die Schrift bleibt wie gezeichnet
      expect(html).not.toContain('transform=');
    }
  });

  it('hält alle Knoten innerhalb der Fläche und ohne Überlappung', () => {
    const faelle = [
      { system: 'generalhaupt', gruppen: 2, tueren: 6, reserve: 2 },
      { system: 'generalhaupt', gruppen: 4, tueren: 8, reserve: 2 },
      { system: 'haupt', tueren: 8, reserve: 2 },
      { system: 'zentral', tueren: 8 },
    ];
    for (const params of faelle) {
      const html = zeichne({ ...params, format: 'schmal' });
      const hoehe = Number(/viewBox="0 0 360 (\d+)"/.exec(html)?.[1]);
      const alle = rechtecke(html);
      for (const k of alle) {
        expect(k.x).toBeGreaterThanOrEqual(0);
        expect(k.x + k.breite).toBeLessThanOrEqual(360);
        expect(k.y).toBeGreaterThanOrEqual(0);
        expect(k.y + k.hoehe).toBeLessThanOrEqual(hoehe);
      }
      for (const text of html.matchAll(/<text[^>]*?x="([\d.-]+)" y="([\d.-]+)"/g)) {
        expect(Number(text[1])).toBeGreaterThanOrEqual(0);
        expect(Number(text[1])).toBeLessThanOrEqual(360);
        expect(Number(text[2])).toBeLessThanOrEqual(hoehe);
      }
      // Knoten in einer Reihe überlappen nicht
      const reihen = new Map<number, { x: number; breite: number }[]>();
      for (const k of alle) reihen.set(k.y, [...(reihen.get(k.y) ?? []), { x: k.x, breite: k.breite }]);
      for (const reihe of reihen.values()) {
        const sortiert = [...reihe].sort((a, b) => a.x - b.x);
        for (let i = 1; i < sortiert.length; i += 1) {
          expect(sortiert[i - 1].x + sortiert[i - 1].breite).toBeLessThanOrEqual(sortiert[i].x + 0.01);
        }
      }
    }
  });

  it('setzt „frei“ unter die schmale Reservetür und markiert wie das breite Format', () => {
    const html = zeichne({ system: 'haupt', tueren: 4, reserve: 2, format: 'schmal' });
    pruefeVertrag(html, 360, 162);
    expect(html.match(/>frei</g)).toHaveLength(2);
    expect(gestrichelteRechtecke(html)).toHaveLength(4);
    const markiert = zeichne({ system: 'haupt', tueren: 4, format: 'schmal', markiert: 'e2' });
    expect(tuerenVonLinks(markiert)).toEqual([false, true, false, false]);
    expect(hervorgehobeneKanten(markiert)).toBe(2);
  });

  it('lässt den Ausschnitt auch im schmalen Format die Reserve mit einschließen', () => {
    const a = schliessplanAusschnitt({ system: 'generalhaupt', gruppen: 2, tueren: 6, reserve: 2, format: 'schmal' });
    expect(a.vollBreite).toBe(360);
    expect(a.vollHoehe).toBe(226);
    expect(a.x).toBeGreaterThanOrEqual(0);
    expect(a.x + a.breite).toBeLessThanOrEqual(360);
    expect(a.y + a.hoehe).toBeLessThanOrEqual(226);
    // unterste Tür reicht bis 12 + 30 + 3 · 46 = 180; das tiefere „frei“ hat die Grundlinie
    // 180 + 16 + 18 = 214, die Unterlänge reicht bis rund 218
    expect(a.y + a.hoehe).toBeGreaterThanOrEqual(218);
  });

  it('fällt bei unbekanntem Format auf breit zurück und ist deterministisch', () => {
    expect(zeichne({ format: 'quer' })).toBe(zeichne({}));
    expect(zeichne({ format: ' Schmal ' })).toBe(zeichne({ format: 'schmal' }));
    const params = { system: 'generalhaupt', gruppen: 3, tueren: 7, reserve: 1, format: 'schmal' };
    expect(zeichne(params)).toBe(zeichne({ ...params }));
  });
});

/** Türnummern: Text mit Position und Zahl; die Türen als Rechtecke (Breite 22) mit ihrer Mitte. */
function nummernTexte(html: string) {
  return [...html.matchAll(/<text[^>]*? x="([\d.-]+)" y="([\d.-]+)"[^>]*>(\d+)<\/text>/g)].map((m) => ({
    x: Number(m[1]),
    y: Number(m[2]),
    nummer: Number(m[3]),
  }));
}
/** Position, wie sie gezeichnet wird: die Verschiebung und Skalierung der Grafik angewendet. */
function gezeichnet(html: string, n: { x: number; y: number }) {
  const t = /<g transform="translate\(([\d.-]+) ([\d.-]+)\) scale\(([\d.-]+)\)"/.exec(html);
  if (!t) return n;
  const s = Number(t[3]);
  return { x: Number(t[1]) + s * n.x, y: Number(t[2]) + s * n.y };
}
const tuerMitten = (html: string) =>
  [...html.matchAll(/<rect[^>]*? x="([\d.-]+)" y="[\d.-]+" width="22"/g)].map((m) => Number(m[1]) + 11);

describe('SchliessplanGrafik – Türnummern (nummern)', () => {
  const systeme = [
    { system: 'gleichschliessung', tueren: 4 },
    { system: 'zentral', tueren: 3 },
    { system: 'haupt', tueren: 4, reserve: 2 },
    { system: 'generalhaupt', gruppen: 2, tueren: 6, reserve: 2 },
  ];

  it('ohne nummern, mit false, nein oder 1 bleibt die Ausgabe gleich', () => {
    for (const basis of systeme) {
      for (const format of ['breit', 'schmal']) {
        const ohne = zeichne({ ...basis, format });
        expect(zeichne({ ...basis, format, nummern: false })).toBe(ohne);
        expect(zeichne({ ...basis, format, nummern: 'nein' })).toBe(ohne);
        expect(zeichne({ ...basis, format, nummern: 1 })).toBe(ohne);
      }
    }
  });

  it('setzt bei der Hauptschlüsselanlage die Nummern 1 bis 4 je einmal, mittig unter die Tür', () => {
    for (const nummern of [true, 'ja']) {
      const html = zeichne({ system: 'haupt', tueren: 4, nummern });
      const nr = nummernTexte(html).sort((a, b) => a.nummer - b.nummer);
      expect(nr.map((n) => n.nummer)).toEqual([1, 2, 3, 4]);
      const mitten = tuerMitten(html);
      for (const n of nr) {
        expect(mitten.some((x) => Math.abs(x - n.x) < 0.05)).toBe(true);
      }
    }
  });

  it('nummeriert bei der Zentralschlossanlage nur die Wohnungstüren, nicht die Z-Türen', () => {
    const html = zeichne({ system: 'zentral', tueren: 4, nummern: true });
    expect(nummernTexte(html).map((n) => n.nummer).sort()).toEqual([1, 2, 3, 4]);
    expect(html).toContain('>Z</text>');
    expect(html.match(/>\d+<\/text>/g)).toHaveLength(4);
    /* Reserveplätze bekommen keine Nummer. */
    expect(zeichne({ system: 'haupt', tueren: 4, reserve: 2, nummern: true }).match(/>\d+<\/text>/g)).toHaveLength(4);
  });

  it('hält die Nummern in der Fläche und mobil bei mindestens 11,5 px', () => {
    const schmal = zeichne({ system: 'generalhaupt', gruppen: 2, tueren: 6, reserve: 2, format: 'schmal', nummern: true });
    const breit = zeichne({ system: 'generalhaupt', gruppen: 4, tueren: 8, reserve: 2, nummern: true });
    pruefeVertrag(schmal, 360, 226);
    pruefeVertrag(breit);
    expect(nummernTexte(schmal)).toHaveLength(6);
    expect(nummernTexte(breit)).toHaveLength(8);
    for (const n of nummernTexte(schmal)) {
      expect(n.x).toBeGreaterThanOrEqual(0);
      expect(n.x).toBeLessThanOrEqual(360);
      expect(n.y).toBeLessThanOrEqual(226);
    }
    /* Die breite Fassung wird bei zehn Blättern verkleinert: gemessen wird die gezeichnete Position. */
    expect(breit).toMatch(/<g transform="translate\(/);
    for (const n of nummernTexte(breit)) {
      const p = gezeichnet(breit, n);
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.x).toBeLessThanOrEqual(480);
      expect(p.y).toBeLessThanOrEqual(300);
    }
    expect(Math.min(...schriftgroessen(schmal)) * 358 / 360).toBeGreaterThanOrEqual(11.5);
  });

  it('schließt bei nummerierten Türen die Nummern in den Ausschnitt ein', () => {
    const ohne = schliessplanAusschnitt({ system: 'haupt', tueren: 4 });
    const mit = schliessplanAusschnitt({ system: 'haupt', tueren: 4, nummern: true });
    const unterste = Math.max(...nummernTexte(zeichne({ system: 'haupt', tueren: 4, nummern: true })).map((n) => n.y));
    expect(mit.y + mit.hoehe).toBeGreaterThan(ohne.y + ohne.hoehe);
    expect(mit.y + mit.hoehe).toBeGreaterThanOrEqual(unterste);
  });
});

describe('SchliessplanGrafik – Schrift auf dem Bildschirm (FA-QA-04D)', () => {
  const FAELLE = [
    { system: 'gleichschliessung', tueren: 3 },
    { system: 'gleichschliessung', tueren: 8 },
    { system: 'zentral', tueren: 4 },
    { system: 'zentral', tueren: 8, nummern: true },
    { system: 'haupt', tueren: 4 },
    { system: 'haupt', tueren: 4, reserve: 2, nummern: true },
    { system: 'haupt', tueren: 6, reserve: 2 },
    { system: 'generalhaupt', gruppen: 2, tueren: 4, nummern: true },
    { system: 'generalhaupt', gruppen: 2, tueren: 6 },
    { system: 'generalhaupt', gruppen: 2, tueren: 6, reserve: 2 },
  ];

  it('erreicht bei 360 px Fensterbreite mindestens 14 px', () => {
    // Schmal: Am Telefon reichen die Planflächen bis an den Bildschirmrand (A-171). In der Inhaltsbreite
    // (360 − 2 × 28 px Seitenrand − 2 px Rahmen) wären es nur 13,4 px; deshalb prüfen wir die Randläufer mit.
    const beispiele = readFileSync('src/components/schliessanlagen/anlage-beispiele.tsx', 'utf8');
    const karte = /className="(-mx-rand flex flex-col[^"]*)"/.exec(beispiele)?.[1] ?? '';
    expect(karte.split(' ')).toEqual(expect.arrayContaining(['-mx-rand', 'px-rand', 'sm:mx-0']));
    const planKasten = /className="(-mx-rand mt-4 border-y[^"]*)"/.exec(beispiele)?.[1] ?? '';
    expect(planKasten.split(' ').filter((klasse) => /^p[xlr]?-/.test(klasse))).toEqual([]);
    const interaktiv = readFileSync('src/components/visual/interaktiv/schliessplan-interaktiv.tsx', 'utf8');
    expect(interaktiv).toMatch(/className="-mx-rand overflow-hidden bg-area-soft\/40 sm:mx-0/);
    expect(bildschirmPx(SCHLIESSPLAN_SCHRIFT.schmal, 360, 360)).toBeGreaterThanOrEqual(14);
    // Projekt-Konfigurator auf dem Telefon: Der Kasten reicht bis an den Kartenrand (318 px) und hat links und
    // rechts keinen eigenen Innenabstand. Die Abnahme hat mit `px-2` 302 px und 13,4 px Schrift gemessen.
    const konfigurator = readFileSync('src/app/(site)/schliessanlagen/konfigurator/schritte/abschluss.tsx', 'utf8');
    const kasten = /className="(-mx-rand bg-surface-muted[^"]*lg:col-span-5)"/.exec(konfigurator)?.[1] ?? '';
    expect(kasten).toContain('sm:p-5');
    expect(kasten.split(' ').filter((klasse) => /^p[xlr]?-/.test(klasse))).toEqual([]);
    // Startseite: breiter Plan „haupt, 4 Türen“ als Ausschnitt im Kasten mit p-4 (286 px).
    const a = schliessplanAusschnitt({ system: 'haupt', tueren: 4 });
    expect(bildschirmPx(SCHLIESSPLAN_SCHRIFT.breit, 286, a.breite)).toBeGreaterThanOrEqual(14);
    // Konfigurator bei 1280 px: 5 von 12 Spalten mit p-5, etwa 430 px.
    expect(bildschirmPx(SCHLIESSPLAN_SCHRIFT.breit, 430, 480)).toBeGreaterThanOrEqual(14);
  });

  it('erreicht ab 1024 px Fensterbreite mindestens 14 px, auch an der schmalsten Stelle', () => {
    // Raster bei 1024 px: Inhalt 960 px, Spaltenabstand (gutter) 28 px; Konfigurator-Raster gap-8.
    const kopf5 = (5 * (960 - 11 * 28)) / 12 + 4 * 28;
    // Kopf /schliessanlagen: frei in 5 von 12 Spalten, Fläche 3:2 – Breite und Höhe begrenzen.
    const kopfMassstab = Math.min(kopf5 / 480, (kopf5 * 2) / 3 / 300);
    expect(SCHLIESSPLAN_SCHRIFT.breit * kopfMassstab).toBeGreaterThanOrEqual(14);
    // Projekt-Konfigurator: Karte (Rand 1, px-6) in 960 px, darin 5 von 12 Spalten (gap-8), Kasten mit p-5; die Rechnung zieht weiter einen Rand von 1 px ab, das ist die vorsichtige Seite (der Kasten hat jetzt keinen Rand).
    const karte = 960 - 2 - 48;
    const konfigurator = (5 * (karte - 11 * 32)) / 12 + 4 * 32 - 2 - 40;
    expect(konfigurator).toBeGreaterThan(318);
    expect(bildschirmPx(SCHLIESSPLAN_SCHRIFT.breit, konfigurator, 480)).toBeGreaterThanOrEqual(14);
  });

  it.each(['breit', 'schmal'] as const)('%s: jede Beschriftung in der Fläche, frei von anderen und von fremden Kästen', (format) => {
    for (const params of FAELLE) {
      const html = zeichne({ ...params, format });
      // Acht Blätter im breiten Format: das Sicherheitsnetz verkleinert um höchstens 2 % (Bestand).
      const verschiebung = /translate\(([-\d.]+) ([-\d.]+)\) scale\(([\d.]+)\)/.exec(html);
      const skala = Number(verschiebung?.[3] ?? 1);
      expect(skala).toBeGreaterThanOrEqual(format === 'schmal' ? 1 : 0.98);
      const breite = format === 'schmal' ? 360 : 480;
      const hoehe = Number(new RegExp(`viewBox="0 0 ${breite} (\\d+)"`).exec(html)?.[1]);
      const kaesten = textKaesten(html);
      for (const k of kaesten) expect(k.groesse).toBe(SCHLIESSPLAN_SCHRIFT[format]);
      // Verkleinerte Pläne: Lage auf der Fläche mit Verschiebung und Maßstab; Abstände untereinander
      // und Kästen bleiben im eigenen Raster vergleichbar.
      const tx = Number(verschiebung?.[1] ?? 0);
      const ty = Number(verschiebung?.[2] ?? 0);
      const aufFlaeche = kaesten.map((k) => ({
        ...k,
        links: tx + k.links * skala,
        rechts: tx + k.rechts * skala,
        oben: ty + k.oben * skala,
        unten: ty + k.unten * skala,
      }));
      expect(ausserhalb(aufFlaeche, breite, hoehe), `${format} ${JSON.stringify(params)}`).toEqual([]);
      expect(ueberlappungen(kaesten)).toEqual([]);
      // Ein Kürzel steht ganz in seinem Kasten; Z, „frei“ und Nummern berühren keinen Kasten.
      const kasten = rechtecke(html);
      for (const k of kaesten) {
        const innen = kasten.filter((q) => k.links >= q.x && k.rechts <= q.x + q.breite && k.oben >= q.y - 2 && k.unten <= q.y + q.hoehe + 2);
        const beruehrt = kasten.filter((q) => !(k.rechts <= q.x || q.x + q.breite <= k.links || k.unten <= q.y || q.y + q.hoehe <= k.oben));
        expect(innen.length > 0 || beruehrt.length === 0, `${format} ${JSON.stringify(params)}: ${k.inhalt}`).toBe(true);
      }
    }
  });
});
