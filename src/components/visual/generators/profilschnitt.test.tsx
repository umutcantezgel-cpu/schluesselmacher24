import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import type { VisualProps } from '../registry';
import { ausschnittAusQuelle, ausserhalb, bildschirmPx, textKaesten, ueberlappungen, type TextKasten } from '../beschriftung-test-hilfe';
import { FRAESER_ABHEBEN, MASSLINIE_Y, PROFIL_SCHRIFT, PROFILSCHNITT_AUSSCHNITT, PROFILSCHNITT_GROESSE, ProfilschnittGrafik } from './profilschnitt';

function zeichne(params: unknown, title: unknown = ''): string {
  return renderToStaticMarkup(
    <ProfilschnittGrafik params={params as VisualProps['params']} title={title as VisualProps['title']} />,
  );
}

function pruefeVertrag(html: string) {
  expect(html).toMatch(/^<svg[^>]*\brole="img"/);
  expect(html).toMatch(/^<svg[^>]*><title>[^<]+<\/title>/);
  expect(html).toContain('viewBox="0 0 480 360"');
  expect(html).toContain('preserveAspectRatio="xMidYMid meet"');
  expect(html).not.toMatch(/\bid=/);
  expect(html).not.toMatch(/#[0-9a-f]{3,6}/i);
  expect(html).not.toContain('rgb(');
  expect(html).not.toContain('oklch(');
  expect(html).not.toContain('<marker');
  expect(html).not.toMatch(/NaN|Infinity|undefined/);
}

const nummern = (html: string) => [...html.matchAll(/<text[^>]*text-anchor="middle"[^>]*>(\d)<\/text>/g)].map((t) => Number(t[1]));

describe('ProfilschnittGrafik', () => {
  it('zeichnet mit Standardwerten ein Profil mit sechs Einschnitten', () => {
    const html = zeichne({});
    pruefeVertrag(html);
    expect(html).toContain('<title>Schlüsselprofil mit 6 Einschnitten wird gefräst</title>');
    expect(nummern(html)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(html).toContain('Halm · 6 Einschnitte');
  });

  it('hat genau eine sich zeichnende Profilkante und einen Fräser mit Bahn', () => {
    const html = zeichne({});
    expect(html.match(/class="sm24-draw stroke-area-strong"/g)).toHaveLength(1);
    expect(html.match(/data-fraesprofil=""/g)).toHaveLength(1);
    const bahn = html.match(/data-fraesbahn="([^"]+)"/)?.[1] ?? '';
    const punkte = bahn.split(' ').map((p) => p.split(',').map(Number));
    expect(punkte.length).toBeGreaterThan(10);
    expect(punkte.every(([x, y]) => Number.isFinite(x) && Number.isFinite(y))).toBe(true);
  });

  it('übernimmt Einschnitte als Liste oder Text, begrenzt auf 4–8', () => {
    expect(nummern(zeichne({ einschnitte: [1, 2, 3, 4] }))).toEqual([1, 2, 3, 4]);
    expect(nummern(zeichne({ einschnitte: '35274163' }))).toHaveLength(8);
    expect(nummern(zeichne({ einschnitte: '123456789' }))).toHaveLength(8);
    expect(zeichne({ einschnitte: '12' })).toBe(zeichne({}));
  });

  it('leitet aus einem Code ein eigenes Profil ab', () => {
    const a = zeichne({ code: 'MS-01 4711' });
    const b = zeichne({ code: 'MS-01 4712' });
    pruefeVertrag(a);
    expect(a).not.toBe(b);
    expect(a).toBe(zeichne({ code: 'ms-01 4711' }));
  });

  it('lässt Beschriftung auf Wunsch weg', () => {
    const html = zeichne({ beschriftung: false });
    pruefeVertrag(html);
    expect(nummern(html)).toEqual([]);
    expect(html).not.toContain('Halm ·');
    expect(zeichne({ beschriftung: 'nein' })).toBe(html);
  });

  it('wirft bei Unsinn nicht und bleibt deterministisch', () => {
    for (const params of [null, 42, 'text', [], { einschnitte: {} }, { code: 7 }, { beschriftung: 'vielleicht' }]) {
      const html = zeichne(params, undefined);
      pruefeVertrag(html);
      expect(zeichne(params, undefined)).toBe(html);
    }
  });

  it('übernimmt einen eigenen Titel', () => {
    expect(zeichne({}, 'Fräsen in der Werkstatt')).toContain('<title>Fräsen in der Werkstatt</title>');
  });

  describe('Fräser in Ruhelage und Ausschnitt für kleine Breiten', () => {
    const html = zeichne({});
    const rad = html.match(/data-fraesrad="" transform="translate\(([\d.]+) ([\d.]+)\)"/);
    const ruhe = { x: Number(rad?.[1]) + FRAESER_ABHEBEN.x, y: Number(rad?.[2]) + FRAESER_ABHEBEN.y };
    /** Radius des Fräsers mit Zähnen (14 + 3,5). */
    const aussen = 17.5;

    it('hebt den Fräser in der Ruhelage ab und blendet ihn zum Start ein', () => {
      expect(html).toContain(`data-fraesabheben="${FRAESER_ABHEBEN.x},${FRAESER_ABHEBEN.y}"`);
      expect(html).toContain(`transform="translate(${FRAESER_ABHEBEN.x} ${FRAESER_ABHEBEN.y})"`);
      expect(html).toMatch(/class="sm24-fade" data-fraesbahn="/);
      expect(html.match(/data-fraesbahn=/g)).toHaveLength(1);
    });

    it('lässt den ruhenden Fräser frei von Spitze und Rohlingkante', () => {
      // Spitze: Strecke (426,168) → (456,198); Rohlingkante bei y = 168.
      const abstandSpitze = Math.abs(ruhe.x - ruhe.y - (426 - 168)) / Math.SQRT2;
      expect(abstandSpitze).toBeGreaterThan(aussen + 3.5);
      expect(168 - ruhe.y).toBeGreaterThan(aussen + 3.5);
    });

    it('fasst im Ausschnitt Nummern, Einschnitte, Spitze und Fräser', () => {
      const a = PROFILSCHNITT_AUSSCHNITT;
      const innen = (x: number, y: number) => x >= a.x && x <= a.x + a.breite && y >= a.y && y <= a.y + a.hoehe;
      const nummernX = [...html.matchAll(/<text[^>]*text-anchor="middle" x="([\d.]+)" y="122"/g)].map((t) => Number(t[1]));
      expect(nummernX).toHaveLength(6);
      expect(nummernX.every((x) => innen(x, 122))).toBe(true);
      // Spitze (G-07: kürzerer Halm, Spitze bei x 382)
      expect(innen(382, 198)).toBe(true);
      expect(innen(ruhe.x - aussen, ruhe.y - aussen) && innen(ruhe.x + aussen, ruhe.y + aussen)).toBe(true);
      // Bei 350 px Inhaltsbreite (390 px Telefon) bleibt die Schrift mindestens 12 px groß.
      expect(a.breite).toBeLessThanOrEqual(350);
      // Seit G-07 fasst der Ausschnitt den ganzen Schlüssel: Reide (x 72 bis 172) und Schulter (x 182).
      expect(innen(72, 190) && innen(182 - 6, 190)).toBe(true);
      expect(PROFILSCHNITT_GROESSE).toEqual({ breite: 480, hoehe: 360 });
    });

    it('hat glaubwürdige Proportionen: Halm etwa viermal so lang wie hoch (G-07)', () => {
      // Halm von der Schulter (188) bis zur Spitze (382), Höhe von Oberkante 168 bis Unterkante 214
      const laenge = 382 - 188;
      const hoehe = 214 - 168;
      expect(laenge / hoehe).toBeGreaterThan(3.8);
      expect(laenge / hoehe).toBeLessThan(4.6);
      expect(html).toContain('L382 198');
    });

    it('markiert die Bemaßung, damit der Ausschnitt sie ausblenden kann', () => {
      expect(html.match(/data-bemassung=""/g)).toHaveLength(1);
      expect(html).toMatch(/data-bemassung="">[\s\S]*Halm · 6 Einschnitte/);
    });
  });
});

describe('Schrift des Profilschnitts (FA-QA-04D)', () => {
  /** Legende steht in `translate(24 318)`: auf die Fläche umgerechnet. */
  function kaesten(html: string): TextKasten[] {
    return textKaesten(html).map((k) =>
      k.inhalt === 'Rohling' || k.inhalt === 'gefrästes Profil'
        ? { ...k, links: k.links + 24, rechts: k.rechts + 24, oben: k.oben + 318, unten: k.unten + 318 }
        : k,
    );
  }
  /*
   * Telefon-Ausschnitte der Seiten, aus ihrem Quelltext gelesen (Seiten dürfen in Next.js keine
   * Werte exportieren): Ändert eine Seite ihren Ausschnitt, prüft dieser Test den neuen Wert.
   */
  function seitenAusschnitt(datei: string, name: string) {
    const quelle = readFileSync(join(process.cwd(), 'src/app/(site)', datei), 'utf8');
    const gelesen = ausschnittAusQuelle(quelle, name);
    const basis = gelesen.uebernimmt.includes('PROFILSCHNITT_AUSSCHNITT') ? PROFILSCHNITT_AUSSCHNITT : undefined;
    const wert = (k: 'x' | 'y' | 'breite' | 'hoehe') => gelesen[k] ?? basis?.[k];
    const ausschnitt = { x: wert('x'), y: wert('y'), breite: wert('breite'), hoehe: wert('hoehe') };
    for (const zahl of Object.values(ausschnitt)) expect(typeof zahl).toBe('number');
    return ausschnitt as { x: number; y: number; breite: number; hoehe: number };
  }
  /*
   * Jede Seite, die den Profilschnitt in einem Telefon-Ausschnitt zeigt (`ausschnitt={PROFILSCHNITT_…}`), wird hier
   * gefunden und mit ihrem Ausschnitt geprüft. Seit dem Fusionslauf zeigt keine Seite mehr einen solchen Ausschnitt;
   * kommt einer hinzu, gelten für ihn dieselben Prüfungen wie früher für die Codelinie.
   */
  function seitenDateien(ordner: string): string[] {
    return readdirSync(join(process.cwd(), 'src/app/(site)', ordner), { withFileTypes: true }).flatMap((eintrag) => {
      const pfad = ordner ? `${ordner}/${eintrag.name}` : eintrag.name;
      if (eintrag.isDirectory()) return seitenDateien(pfad);
      return /\.tsx$/.test(eintrag.name) && !/\.test\.tsx$/.test(eintrag.name) ? [pfad] : [];
    });
  }
  const AUSSCHNITTE = seitenDateien('').flatMap((datei) => {
    const quelle = readFileSync(join(process.cwd(), 'src/app/(site)', datei), 'utf8');
    return [...new Set([...quelle.matchAll(/ausschnitt=\{(PROFILSCHNITT_[A-Z_]+)\}/g)].map((m) => m[1]))]
      .filter((name) => name !== 'PROFILSCHNITT_AUSSCHNITT')
      .map((name) => ({ datei, ausschnitt: seitenAusschnitt(datei, name) }));
  });

  it('die Codelinienseite zeigt den Profilschnitt nicht mehr im Kopf: Echtfotos in der Galerie, die Zeichnung zum Code steht am Codefeld (Fusionslauf, Dokument 10, Abschnitt 5.1)', () => {
    const seite = readFileSync(join(process.cwd(), 'src/app/(site)/schluessel-nach-code/[slug]/page.tsx'), 'utf8');
    expect(seite).not.toMatch(/profilschnitt|PROFILSCHNITT_HALM|KopfBildstelle/i);
    expect(seite).toMatch(/<ArtikelGalerie\b/);
    const formular = readFileSync(join(process.cwd(), 'src/app/(site)/schluessel-nach-code/[slug]/bestell-formular.tsx'), 'utf8');
    expect(formular).toMatch(/<LiveSchluessel\b/);
    // Ein Telefon-Ausschnitt einer Seite muss die Zeichnung erkennbar halten: höchstens die volle Fläche.
    for (const { datei, ausschnitt } of AUSSCHNITTE) {
      expect(ausschnitt.breite, datei).toBeLessThanOrEqual(PROFILSCHNITT_GROESSE.breite);
      expect(ausschnitt.hoehe, datei).toBeLessThanOrEqual(PROFILSCHNITT_GROESSE.hoehe);
    }
  });

  it('die Startseite zeigt den Profilschnitt nicht mehr: ihr Kopf ist der Hero mit Foto (Fusionslauf, Dokument 08, Abschnitt 4)', () => {
    const start = readFileSync(join(process.cwd(), 'src/app/(site)/page.tsx'), 'utf8');
    expect(start).not.toMatch(/profilschnitt|KOPF_AUSSCHNITT_MOBIL|KopfBildstelle|FraesbahnBewegung/i);
    expect(start).toMatch(/<StartHero\b/);
  });

  it('ist in jedem Telefon-Ausschnitt einer Seite (320 px) und in voller Fläche ab 383 px mindestens 14 px groß', () => {
    for (const { datei, ausschnitt } of AUSSCHNITTE) {
      expect(bildschirmPx(PROFIL_SCHRIFT, 320, ausschnitt.breite), datei).toBeGreaterThanOrEqual(14);
    }
    expect(bildschirmPx(PROFIL_SCHRIFT, 383, 480)).toBeGreaterThanOrEqual(14);
    for (const k of kaesten(zeichne({ einschnitte: '35274163' }))) expect(k.groesse).toBe(PROFIL_SCHRIFT);
  });

  it('hält alle Beschriftungen in der Fläche und frei voneinander, auch bei acht Einschnitten', () => {
    for (const params of [{}, { einschnitte: '35274163' }, { einschnitte: '3527' }, { code: 'AB 123' }]) {
      const alle = kaesten(zeichne(params));
      expect(alle.length).toBeGreaterThan(5);
      expect(ausserhalb(alle, 480, 360)).toEqual([]);
      expect(ueberlappungen(alle)).toEqual([]);
    }
  });

  it('zeigt Nummern und Maßzahl ganz in den Telefon-Ausschnitten der Seiten', () => {
    const alle = kaesten(zeichne({ einschnitte: '35274163' }));
    const sichtbar = alle.filter((k) => /^\d$/.test(k.inhalt) || k.inhalt.startsWith('Halm'));
    expect(sichtbar).toHaveLength(9);
    for (const a of AUSSCHNITTE.map((eintrag) => eintrag.ausschnitt)) {
      for (const k of sichtbar) {
        expect(k.links).toBeGreaterThanOrEqual(a.x);
        expect(k.rechts).toBeLessThanOrEqual(a.x + a.breite);
        expect(k.oben).toBeGreaterThanOrEqual(a.y);
        expect(k.unten).toBeLessThanOrEqual(a.y + a.hoehe);
      }
    }
  });

  it('setzt die Maßzahl unter die Maßlinie, unter die Enden der Maßhilfslinien', () => {
    const html = zeichne({});
    const mass = kaesten(html).find((k) => k.inhalt.startsWith('Halm'))!;
    expect(html).toContain(`V${MASSLINIE_Y + 6}`);
    expect(mass.oben).toBeGreaterThanOrEqual(MASSLINIE_Y + 6);
    // Unter dem Halm (Unterkante der Schulter bei y 222).
    expect(MASSLINIE_Y).toBeGreaterThan(222 + 12);
  });
});
