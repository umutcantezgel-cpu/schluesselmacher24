// @vitest-environment happy-dom
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { ANLIEGEN } from '@/app/(site)/service-und-termin/vor-ort/kern';
import { zielAusKlick } from '@/lib/uebergang';

import { AUFMASS_HINWEIS, AufmassHinweis, VOR_ORT_HREF } from './aufmass-hinweis';

/* Aufmaß-Hinweis (REQ-54, E-13): Wortlaut des Inhabers mit „sofort einen Termin“, eingebettet, mit Weg zum Termin vor Ort. */

const STELLEN = ['anfang', 'mitte', 'ende'] as const;
const html = (position: (typeof STELLEN)[number]) => renderToStaticMarkup(<AufmassHinweis position={position} />);
const text = (position: (typeof STELLEN)[number]) => html(position).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

describe('Aufmaß-Hinweis (REQ-54)', () => {
  it('nennt am Anfang den ganzen Satz des Fachberaters', () => {
    expect(text('anfang')).toBe(
      'Keine Lust, selbst auszumessen? Ist es Ihnen zu kompliziert? Vereinbaren Sie sofort einen Termin: Wir kommen vorbei, nehmen das Aufmaß und beraten Sie. Vor-Ort-Termin vereinbaren',
    );
  });

  it.each(STELLEN)('%s: Angebot, Stelle und Verweis auf die Seite „Vor Ort“ mit 44 px Höhe', (position) => {
    expect(html(position)).toContain(`data-block="${AUFMASS_HINWEIS}"`);
    expect(html(position)).toContain(`data-position="${position}"`);
    expect(text(position)).toContain('Vereinbaren Sie sofort einen Termin: Wir kommen vorbei, nehmen das Aufmaß und beraten Sie.');
    expect(html(position)).toMatch(new RegExp(`<a href="${VOR_ORT_HREF}" class="[^"]*\\bmin-h-touch\\b[^"]*">Vor-Ort-Termin vereinbaren</a>`));
  });

  it('beginnt am Anfang und in der Mitte verschieden: Beide stehen in einem Schritt untereinander', () => {
    const titel = (position: (typeof STELLEN)[number]) => /<p class="text-body[^"]*">([^<]+)<\/p>/.exec(html(position))?.[1];
    expect(titel('anfang')).toBe('Keine Lust, selbst auszumessen?');
    expect(titel('mitte')).toBe('Ist es Ihnen zu kompliziert?');
    expect(titel('ende')).toBe('Keine Lust, selbst auszumessen?');
  });

  it.each(STELLEN)('%s: kein Versprechen zu Zeit, Kosten oder Gebiet', (position) => {
    // „sofort“ steht nur beim Vereinbaren des Termins, nicht als Zusage zur Anfahrt (E-13).
    expect(text(position)).not.toMatch(/sofort(?! einen Termin)|24|rund um die Uhr|heute|kostenlos|€|Pauschale|km\b/i);
    expect(text(position)).not.toMatch(/[–—]/);
  });

  it('liegt im Lauf der Seite: nichts schwebt, nichts bewegt sich, kein Orange, keine Überschriftenebene', () => {
    for (const position of STELLEN) {
      expect(html(position)).not.toMatch(/\b(?:fixed|sticky|z-\w+|animate-|sm24-reveal|bg-primary|text-primary)/);
      expect(html(position)).not.toMatch(/<h[1-6]|data-motion/);
    }
  });

  it('führt zum Formular auf einer Seite, die es gibt, und dort steht das Aufmaß zur Wahl', () => {
    const [pfad, anker] = VOR_ORT_HREF.split('#');
    const seite = path.resolve(__dirname, '../../app/(site)', `.${pfad}`, 'page.tsx');
    expect(existsSync(seite)).toBe(true);
    expect(readFileSync(seite, 'utf8')).toContain(`<Section id="${anker}"`);
    expect(ANLIEGEN).toContain('Aufmaß und Beratung');
  });

  it('geht durch die Übergangsblende, die mit gewählten Dateien vor dem Verlassen fragt (seiten-uebergang.test.tsx)', () => {
    const link = document.createElement('div');
    link.innerHTML = html('ende');
    const ort = { href: 'https://schluesselmacher24.de/schliessanlagen/konfigurator', origin: 'https://schluesselmacher24.de', pathname: '/schliessanlagen/konfigurator' };
    const klick = { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, target: link.querySelector('a') };
    expect(zielAusKlick(klick, ort)).toBe(VOR_ORT_HREF);
  });
});
