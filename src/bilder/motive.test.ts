import { existsSync, readFileSync } from 'node:fs';

import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

import { SCHLIESSSYSTEM_KENNUNGEN, ZUTRITTSBAUSTEIN_KENNUNGEN } from '@/lib/data/systemerklaerungen';
import { lexikon } from '@/lib/portal/lexikon';
import { normen } from '@/lib/portal/normen';

import { MOTIVE, alleMotiveDerSeite, motiveDerSeite, motivZuAnker } from './motive';

/*
 * Motivbilder (A-186): Jedes Motiv ist ein mit KI erstelltes Symbolbild, steht sichtbar auf genau einer Seite und
 * trägt Texte, die nur beschreiben (Alt) oder das Gezeigte mit dem Thema verbinden (Unterschrift). Die Kennzeichnung
 * „Symbolbild“ setzt die Komponente, die IPTC-Kennzeichnung steckt im Master (R7).
 */

/** Einträge, an die ein Motiv gebunden werden darf, je Seite. */
const ANKER: Record<string, readonly string[]> = {
  '/informationsportal/lexikon': lexikon().map((eintrag) => eintrag.id),
  '/informationsportal/normen': normen().map((eintrag) => eintrag.id),
  '/schliessanlagen': SCHLIESSSYSTEM_KENNUNGEN,
  '/elektronische-zutrittsloesungen': ZUTRITTSBAUSTEIN_KENNUNGEN,
  '/bks-pz-88': ['gleichschliessend'],
};

/** Bereiche einer anderen Sitzung (AGENTS.md): dort keine Motive. */
const SPERRZONE = /^\/(standorte|schluesseldienst-|einsatzgebiete)/;

describe('Motivbilder', () => {
  it('gibt es, jedes mit eigener ID, eigener Herkunft und beschreibendem Dateinamen', () => {
    expect(MOTIVE.length).toBeGreaterThan(90);
    const ids = MOTIVE.map((motiv) => motiv.id);
    expect(new Set(ids).size).toBe(ids.length);
    const herkunft = MOTIVE.map((motiv) => motiv.herkunft);
    expect(new Set(herkunft).size).toBe(herkunft.length);
    for (const motiv of MOTIVE) {
      expect(motiv.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+){1,7}$/);
      expect(motiv.herkunft).toMatch(/^SW-\d{6}-[123]$/);
      expect(motiv.pfad).toBe(`src/bilder/motive/${motiv.id}.webp`);
    }
  });

  it('Master: vorhanden, 4:3, höchstens 1600 px breit, mit IPTC-Kennzeichnung der KI-Herkunft und Alt-Text', async () => {
    for (const motiv of MOTIVE) {
      expect(existsSync(motiv.pfad), motiv.pfad).toBe(true);
      const { width, height, format } = await sharp(motiv.pfad).metadata();
      expect(format).toBe('webp');
      expect([width, height]).toEqual([motiv.breite, motiv.hoehe]);
      expect(motiv.breite).toBeLessThanOrEqual(1600);
      expect(Math.abs((motiv.breite * 3) / 4 - motiv.hoehe), motiv.id).toBeLessThanOrEqual(1);
      const bytes = readFileSync(motiv.pfad).toString('latin1');
      expect(bytes, motiv.id).toContain('digitalsourcetype/trainedAlgorithmicMedia');
      expect(bytes, motiv.id).toContain('AltTextAccessibility');
    }
  });

  it('Alt-Text und Unterschrift: Länge, kein „KI“ und kein „Symbolbild“ im Text, keine Wir-Form in der Unterschrift', () => {
    for (const motiv of MOTIVE) {
      for (const text of [motiv.alt, motiv.unterschrift]) {
        expect(text.length, motiv.id).toBeGreaterThanOrEqual(20);
        expect(text.length, motiv.id).toBeLessThanOrEqual(160);
        expect(text, motiv.id).not.toMatch(/\bKI\b|Symbolbild/);
      }
      expect(motiv.unterschrift, motiv.id).not.toMatch(/\b(wir|uns|unser\w*)\b/i);
      expect(motiv.alt, motiv.id).not.toBe(motiv.unterschrift);
    }
  });

  it('Seite: ein Pfad außerhalb der Sperrzone, ein Anker nur an einem bekannten Eintrag', () => {
    for (const motiv of MOTIVE) {
      expect(motiv.seite).toMatch(/^\/[a-z0-9/-]+$/);
      expect(motiv.seite).not.toMatch(SPERRZONE);
      if (motiv.anker) expect(ANKER[motiv.seite] ?? [], `${motiv.id} → ${motiv.seite}#${motiv.anker}`).toContain(motiv.anker);
    }
  });

  it('ein Eintrag hat höchstens ein Motiv; Text- und Eintragsmotive trennen sich', () => {
    const anker = MOTIVE.filter((motiv) => motiv.anker).map((motiv) => `${motiv.seite}#${motiv.anker}`);
    expect(new Set(anker).size).toBe(anker.length);
    for (const seite of new Set(MOTIVE.map((motiv) => motiv.seite))) {
      const alle = alleMotiveDerSeite(seite);
      const imText = motiveDerSeite(seite);
      expect(imText.every((motiv) => !motiv.anker)).toBe(true);
      expect(alle.filter((motiv) => motiv.anker).every((motiv) => motivZuAnker(seite, motiv.anker!) === motiv)).toBe(true);
      expect(alle.length).toBe(imText.length + alle.filter((motiv) => motiv.anker).length);
      // DESIGN.md, Bildsprache: je Seite höchstens zwei Motive ohne Anker.
      expect(imText.length, seite).toBeLessThanOrEqual(2);
    }
  });
});
