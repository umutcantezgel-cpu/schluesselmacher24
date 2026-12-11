import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { defaults } from '@/lib/data/defaults';
import { MAGTEC_POSITION } from '@/lib/abus-magtec/kern';
import { PREISE_IN_ABSTIMMUNG } from '@/lib/zylindersystem/kern';

import { ARTIKEL_KAUFWEGE, ZylinderKaufAbschnitt, type Kaufdaten } from './zylinder-kauf-abschnitt';

/*
 * Darstellung des Kaufabschnitts (A-120): Bestellbare Karten im Raster, ABUS Magtec ohne Freigabe getrennt unter
 * „Bald bestellbar“, ohne Betrag und ohne Pflichtzusatz. Daten aus den Vorgaben, Abweichungen erfunden (G4).
 */

const basis: Kaufdaten = {
  zeigen: true,
  bks: defaults.bksPz88(),
  katalog: defaults.cylinderCatalog(),
  // Gesperrter Zustand nur im Test (seit A-121 sind die Magtec-Preise in den Daten freigegeben).
  magtec: { ...defaults.abusMagtec(), preiseBestaetigt: false },
  fotos: undefined,
};

const render = (daten: Kaufdaten, als?: 'abschnitt' | 'block') =>
  renderToStaticMarkup(<ZylinderKaufAbschnitt daten={daten} id="test" titel="Sofort bestellbar" wege={ARTIKEL_KAUFWEGE} als={als} />);

describe('ZylinderKaufAbschnitt', () => {
  it('trennt Nicht-Bestellbares unter „Bald bestellbar“ hinter die Kaufkarten, ohne Betrag und Pflichtzusatz', () => {
    for (const als of ['abschnitt', 'block'] as const) {
      const html = render(basis, als);
      expect(html, als).toContain('id="test"');
      const start = html.indexOf('data-bald-bestellbar');
      expect(start, als).toBeGreaterThan(-1);
      const kauf = html.slice(0, start);
      const bald = html.slice(start);
      expect(kauf, als).not.toContain('ABUS');
      expect(kauf, als).toContain('Alle Preise inkl.');
      expect(bald, als).toMatch(/<h3[^>]*>Bald bestellbar<\/h3>/);
      expect(bald, als).toContain(MAGTEC_POSITION.einzel.label);
      expect(bald, als).toContain(`${PREISE_IN_ABSTIMMUNG}.`);
      expect(bald, als).not.toMatch(/\d,\d{2}/);
      expect(bald, als).not.toContain('Alle Preise inkl.');
      // Kein eigenes Landmark im Abschnitt: genau ein `section`.
      expect(html.match(/<section/g), als).toHaveLength(1);
    }
  });

  it('die Knöpfe unterscheiden sich: Kaufkarten mit Hauptknopf, „Bald bestellbar“ mit Kontur', () => {
    const html = render(basis);
    const bald = html.slice(html.indexOf('data-bald-bestellbar'));
    expect(bald).toContain('border-accent');
    expect(bald).not.toContain('bg-primary');
    expect(html.slice(0, html.indexOf('data-bald-bestellbar'))).toContain('bg-primary');
  });

  it('mit Freigabe (Daten seit A-121) steht ABUS Magtec bei den Kaufkarten, ohne Abschnitt „Bald bestellbar“', () => {
    expect(defaults.abusMagtec().preiseBestaetigt).toBe(true);
    const html = render({ ...basis, magtec: defaults.abusMagtec() });
    expect(html).not.toContain('Bald bestellbar');
    expect(html).toContain(MAGTEC_POSITION.sperr.label);
    expect(html).not.toContain(PREISE_IN_ABSTIMMUNG);
  });

  it('ohne bestellbaren Weg nichts, auch wenn ABUS Magtec „bald“ käme', () => {
    expect(render({ ...basis, zeigen: false })).toBe('');
    expect(
      renderToStaticMarkup(<ZylinderKaufAbschnitt daten={basis} id="test" wege={['magtec-einzel', 'magtec-gleich']} />),
    ).toBe('');
  });

  it('ohne Strukturdaten (R8)', () => {
    expect(render(basis)).not.toContain('application/ld+json');
  });
});
