import { describe, expect, it } from 'vitest';

import { produktJsonLd } from '@/lib/artikel';
import { artikelDerKategorie, kategorieKette, sichtbareKategorien } from '@/lib/data/shop';
import { kategorien } from '@/lib/data/defaults/kategorien';
import { FESTARTIKEL } from '@/lib/festartikel';

/*
 * Sortiment ohne Datenbank (M5, Z-07): Jede sichtbare Rubrik des Shops mit Artikeln hat Inhalt, jeder Artikel steht
 * in einer Rubrik, und ohne Preis gibt es keine Angebotsdaten (R8).
 */
const SITE = 'https://www.example.org';
const alle = kategorien();
const artikelRubriken = sichtbareKategorien(alle).filter((k) => kategorieKette(alle, k.id)[0]?.art === 'artikel');

describe('Sortiment (M5)', () => {
  it('zählt je sichtbarer Artikel-Rubrik mindestens einen Artikel', () => {
    expect(artikelRubriken.length).toBe(11);
    for (const rubrik of artikelRubriken) {
      const anzahl = artikelDerKategorie(alle, [...FESTARTIKEL], rubrik.id, false).length;
      expect(anzahl, rubrik.id).toBeGreaterThan(0);
    }
  });

  it('ordnet jeden Festartikel einer sichtbaren Artikel-Rubrik zu', () => {
    const ids = new Set(artikelRubriken.map((k) => k.id));
    for (const a of FESTARTIKEL) expect(ids.has(a.categoryId ?? ''), a.id).toBe(true);
  });

  it('gibt jeder Rubrik eine Einleitung von ein bis drei Sätzen', () => {
    for (const rubrik of artikelRubriken) {
      expect(rubrik.beschreibung.length, rubrik.id).toBeGreaterThan(20);
      expect(rubrik.beschreibung.length, rubrik.id).toBeLessThanOrEqual(400);
    }
  });

  it('erzeugt kein Angebot ohne Preis: Artikel auf Anfrage haben keine Produktdaten mit Offer', () => {
    for (const a of FESTARTIKEL) {
      const graph = produktJsonLd(a, SITE);
      if (a.availability === 'auf-anfrage') {
        expect(graph, a.id).toBeNull();
        continue;
      }
      const angebot = JSON.stringify(graph);
      expect(angebot, a.id).not.toMatch(/"(price|lowPrice)":"0\.00"/);
    }
  });
});
