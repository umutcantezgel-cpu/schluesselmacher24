import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SchliessplanInteraktiv, type SchliessDetail } from './schliessplan-interaktiv';

const HAUPT: SchliessDetail = {
  name: 'Hauptschlüsselanlage (HS)',
  beschreibung: 'Jede Person öffnet mit ihrem Schlüssel genau die Türen, für die sie zuständig ist.',
  haken: ['Ein Hauptschlüssel für alle Türen', 'Schließplan legt die Rechte fest'],
  geeignetFuer: 'Betrieb, Praxis, Kanzlei oder Verwaltungsgebäude.',
};

describe('SchliessplanInteraktiv: Reiterinhalt', () => {
  it('zeigt Name, Beschreibung, Merkpunkte und Eignung des gewählten Systems unter dem Plan', () => {
    const html = renderToStaticMarkup(
      <SchliessplanInteraktiv anfang="haupt" tueren={4} gruppen={2} details={{ haupt: HAUPT }} />,
    );
    expect(html).toContain('Hauptschlüsselanlage (HS)');
    expect(html).toContain('Jede Person öffnet');
    expect(html).toContain('Ein Hauptschlüssel für alle Türen');
    expect(html).toContain('Schließplan legt die Rechte fest');
    expect(html).toContain('Geeignet für');
    expect(html).toContain('Betrieb, Praxis, Kanzlei oder Verwaltungsgebäude.');
    /* Der Reiterinhalt steht im Reiterfeld, nicht außerhalb. */
    const feld = html.indexOf('role="tabpanel"');
    expect(feld).toBeGreaterThan(-1);
    expect(html.indexOf('Geeignet für')).toBeGreaterThan(feld);
  });

  it('zeigt keinen Reiterinhalt für ein System ohne Eintrag', () => {
    const html = renderToStaticMarkup(
      <SchliessplanInteraktiv anfang="zentral" tueren={4} gruppen={2} details={{ haupt: HAUPT }} />,
    );
    expect(html).not.toContain('Geeignet für');
    expect(html).not.toContain('Jede Person öffnet');
  });

  it('zeigt auf dem Reiterknopf den gepflegten Namen, ohne Eintrag den festen (FA-INHALT-06)', () => {
    const html = renderToStaticMarkup(
      <SchliessplanInteraktiv anfang="haupt" tueren={4} gruppen={2} details={{ haupt: { ...HAUPT, reiterName: 'Erfundener Anlagenname' } }} />,
    );
    const knoepfe = [...html.matchAll(/<button[^>]*role="tab"[^>]*>([^<]*)<\/button>/g)].map((m) => m[1]);
    expect(knoepfe).toContain('Erfundener Anlagenname');
    expect(knoepfe).not.toContain('Hauptschlüsselanlage');
    expect(knoepfe).toContain('Zentralschlossanlage');
  });

  it('erlaubt zwei gleiche Merkpunkte ohne doppelten Schlüssel', () => {
    const html = renderToStaticMarkup(
      <SchliessplanInteraktiv anfang="haupt" details={{ haupt: { ...HAUPT, haken: ['Gleicher Punkt', 'Gleicher Punkt'] } }} />,
    );
    expect(html.match(/Gleicher Punkt/g)).toHaveLength(2);
  });

  it('bleibt ohne details unverändert', () => {
    const html = renderToStaticMarkup(<SchliessplanInteraktiv />);
    expect(html).not.toContain('Geeignet für');
    expect(html).toContain('role="tablist"');
    expect(html).toContain('Schlüssel wählen');
    expect(html).toContain('Tür wählen');
  });
});

describe('SchliessplanInteraktiv: Raster der Wählchips', () => {
  it('zeigt die Schlüssel als inhaltsbreite Knöpfe in einer Reihe, ohne feste Spalten', () => {
    const html = renderToStaticMarkup(<SchliessplanInteraktiv anfang="haupt" tueren={4} gruppen={2} />);
    expect(html).not.toContain('grid-template-columns');
    expect(html).toContain('>HS<');
    expect(html).toContain('>ES 4<');
  });

  it('reiht alle Türen ohne Leerzelle in eine Reihe, Tür 1 ist der erste Chip', () => {
    const html = renderToStaticMarkup(<SchliessplanInteraktiv anfang="haupt" tueren={4} gruppen={2} />);
    const kopf = html.indexOf('Tür wählen');
    const tuerFeld = html.slice(kopf, html.indexOf('</fieldset>', kopf));
    expect(tuerFeld).not.toContain('aria-hidden="true"');
    expect(tuerFeld.match(/<button[^>]*>([^<]*)<\/button>/)?.[1]).toBe('Tür 1');
  });

  it('zeigt bei der Generalhauptschlüsselanlage alle 11 Chips ohne feste Spalten', () => {
    const html = renderToStaticMarkup(
      <SchliessplanInteraktiv anfang="generalhaupt" tueren={4} gruppen={2} />,
    );
    /* Sieben Schlüssel (GHS, zwei HGS, vier ES) und vier Türen: 11 Wählknöpfe mit aria-pressed. */
    expect(html).not.toContain('grid-template-columns');
    expect(html.match(/aria-pressed=/g)).toHaveLength(11);
  });

  it('setzt die Türnummern 1 bis 4 in den Plan, je einmal', () => {
    const html = renderToStaticMarkup(<SchliessplanInteraktiv anfang="haupt" tueren={4} gruppen={2} />);
    for (let nr = 1; nr <= 4; nr += 1) {
      expect(html).toContain(`>${nr}</text>`);
    }
  });
});

describe('SchliessplanInteraktiv: zwei Systeme und Klartext (REQ-41)', () => {
  const html = renderToStaticMarkup(<SchliessplanInteraktiv systeme={['haupt', 'generalhaupt']} anfang="generalhaupt" />);

  it('zeigt nur die zwei Reiter, am Telefon untereinander statt als angeschnittene Leiste', () => {
    const reiter = [...html.matchAll(/<button[^>]*role="tab"[^>]*>([^<]*)<\/button>/g)].map((m) => m[1]);
    expect(reiter).toEqual(['Hauptschlüsselanlage', 'Generalhauptschlüsselanlage']);
    expect(html).toMatch(/role="tablist"[^>]*class="gap-2 sm:grid-cols-2 grid"/);
  });

  it('erklärt die Abkürzungen unter den Schlüsseln in einem Satz', () => {
    expect(html).toContain('GHS heißt Generalhauptschlüssel, HGS heißt Hauptgruppenschlüssel, ES heißt Einzelschlüssel.');
    expect(renderToStaticMarkup(<SchliessplanInteraktiv anfang="gleichschliessung" />)).not.toContain(' heißt ');
  });
});

describe('SchliessplanInteraktiv: Fassungen des Plans', () => {
  it('zeichnet unter 640 px die schmale Fassung, darüber die breite', () => {
    const html = renderToStaticMarkup(<SchliessplanInteraktiv anfang="haupt" tueren={4} gruppen={2} />);
    const schmal = html.indexOf('<div class="sm:hidden">');
    const breit = html.indexOf('<div class="hidden sm:block">');
    expect(schmal).toBeGreaterThan(-1);
    expect(breit).toBeGreaterThan(schmal);
    expect(html.slice(schmal, breit)).toMatch(/viewBox="0 0 360 /);
    expect(html.slice(breit)).toMatch(/viewBox="0 0 480 /);
  });
});
