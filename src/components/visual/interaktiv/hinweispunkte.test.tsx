import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { HinweisListe, Hinweispunkte } from './hinweispunkte';
import { kartenLage, kartenSeite, kartenStil, linienEnde, umschalten, type Hinweispunkt } from './hinweispunkte-geometrie';

const PUNKTE: Hinweispunkt[] = [
  { id: 'a', x: 20, y: 30, titel: 'Erster', text: 'Ein Satz zum Ersten.' },
  { id: 'b', x: 70, y: 80, titel: 'Zweiter', text: 'Ein Satz zum Zweiten.' },
];

describe('kartenSeite und kartenLage', () => {
  it('legt die Karte auf die Seite ohne den Punkt', () => {
    expect(kartenSeite(20)).toBe('rechts');
    expect(kartenSeite(70)).toBe('links');
  });

  it('legt die Karte nach unten, wenn der Punkt oben liegt', () => {
    expect(kartenLage(20)).toBe('unten');
    expect(kartenLage(80)).toBe('oben');
  });
});

describe('kartenStil und linienEnde', () => {
  it('setzt die Karte an den Rand der Gegenseite', () => {
    expect(kartenStil('rechts', 'unten')).toEqual({ left: '56%', width: '40%', bottom: '6%' });
    expect(kartenStil('links', 'oben')).toEqual({ left: '4%', width: '40%', top: '6%' });
  });

  it('führt die Linie an die Kartenkante', () => {
    expect(linienEnde('rechts', 'oben')).toEqual({ x: 56, y: 16 });
    expect(linienEnde('links', 'unten')).toEqual({ x: 44, y: 84 });
  });
});

describe('umschalten', () => {
  it('öffnet einen geschlossenen Punkt und schließt den offenen bei erneutem Klick', () => {
    expect(umschalten(null, 'a')).toBe('a');
    expect(umschalten('a', 'a')).toBeNull();
  });

  it('wechselt von einem offenen Punkt zum anderen, ohne dass beide offen sind', () => {
    expect(umschalten('a', 'b')).toBe('b');
  });
});

describe('Hinweispunkte', () => {
  const html = renderToStaticMarkup(
    <Hinweispunkte titel="Testbild" punkte={PUNKTE} kennung="test">
      <svg />
    </Hinweispunkte>,
  );

  it('zeigt jeden Punkt als 44-px-Knopf ab 640 px, geschlossen und ohne aria-expanded', () => {
    expect(html.match(/<button/g)).toHaveLength(2);
    expect(html).toContain('aria-label="Erster"');
    expect(html).not.toContain('aria-expanded');
    expect(html).toContain('min-h-touch');
    expect(html).toContain('min-w-touch');
    expect(html).toMatch(/class="[^"]*\bhidden\b[^"]*\bsm:flex\b/);
  });

  it('verweist jeden Knopf per aria-describedby auf seinen Eintrag in der Liste', () => {
    expect(html).toContain('aria-describedby="test-a"');
    expect(html).toContain('aria-describedby="test-b"');
  });

  it('zeigt ohne offenen Punkt keine Beschriftung', () => {
    expect(html).not.toContain('aria-hidden="true" style="left:56%');
    expect(html).not.toContain('Ein Satz zum Ersten.</p>');
  });

  it('nutzt unter 640 px keinen Rahmen mit festem Seitenverhältnis', () => {
    expect(html).toContain('sm:aspect-video');
    expect(html).not.toMatch(/class="(?:[^"]*\s)?aspect-video[\s"]/);
  });

  it('nutzt den sichtbaren Fokusrahmen ohne Umriss-Entfernung (Kontrastmodus)', () => {
    expect(html).toContain('focus-visible:outline-hidden');
    expect(html).not.toContain('focus-visible:outline-none');
  });

  it('verwendet die Bewegung nur bei „an“ (ruhig: sofort)', () => {
    expect(html).toContain('bewegt:transition-[stroke-dashoffset]');
    expect(html).toContain('stroke-dashoffset="100"');
  });

  it('macht die Gruppe für Vorleser benennbar', () => {
    expect(html).toContain('role="group" aria-label="Testbild"');
  });
});

describe('HinweisListe', () => {
  const html = renderToStaticMarkup(<HinweisListe punkte={PUNKTE} kennung="test" />);

  it('hat die Information als Liste, jede Erklärung mit der Kennung des Verweises', () => {
    expect(html).toContain('<dt class="font-semibold text-foreground">Erster</dt>');
    expect(html).toContain('<dd id="test-a" class="text-foreground-muted">Ein Satz zum Ersten.</dd>');
    expect(html).toContain('<dd id="test-b" class="text-foreground-muted">Ein Satz zum Zweiten.</dd>');
  });
});
