import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { LEXIKON_BEREICHE, lexikon, lexikonAnker, lexikonBuchstabe, lexikonNachBuchstaben } from '@/lib/portal/lexikon';
import { NORMEN_THEMEN, normAnker, normen, normenNachThema, normTitel } from '@/lib/portal/normen';
import { PORTAL_BEREICHE, PORTAL_BESCHREIBUNG, PORTAL_PFAD, portalBereich } from '@/lib/portal/seiten';
import { stilBefunde } from '@/lib/portal/stil';
import { quellText, zielVorhanden } from '@/lib/portal/ziele-testhilfe';

/*
 * Informationsportal (M1-T03): Lexikon und Normen sind Daten (content/lexikon.json, content/normen.json). Die Tests
 * halten fest, dass jeder Anker eindeutig ist, jeder Querverweis ein Ziel hat, jede interne Adresse eine Seite ist
 * und die Texte die Stilregeln einhalten (keine Gedankenstriche, Ausrufe- oder Fragezeichen, keine Platzhalter).
 */

const WURZEL = path.resolve(__dirname, '../../..');
const SEITEN = path.join(WURZEL, 'src/app/(site)');

describe('Bereiche des Informationsportals', () => {
  it('Kennungen sind eindeutig, eigene Bereiche liegen unter /informationsportal und haben eine Seite mit canonical', () => {
    const ids = PORTAL_BEREICHE.map((bereich) => bereich.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const bereich of PORTAL_BEREICHE) {
      expect(zielVorhanden(bereich.href), bereich.href).toBe(true);
      if (!bereich.eigen) continue;
      expect(bereich.href).toBe(`${PORTAL_PFAD}/${bereich.id}`);
      const datei = path.join(SEITEN, 'informationsportal', bereich.id, 'page.tsx');
      expect(existsSync(datei), datei).toBe(true);
      expect(readFileSync(datei, 'utf8')).toContain(`canonical: '${bereich.href}'`);
      expect(/robots: \{ index: false, follow: true \}/.test(readFileSync(datei, 'utf8')), bereich.id).toBe(Boolean(bereich.ohneIndex));
      expect(bereich.beschreibung?.length ?? 0, bereich.id).toBeGreaterThanOrEqual(70);
      expect(bereich.beschreibung?.length ?? 999, bereich.id).toBeLessThanOrEqual(160);
    }
    expect(readFileSync(path.join(SEITEN, 'informationsportal/page.tsx'), 'utf8')).toContain(`canonical: '${PORTAL_PFAD}'`);
    expect(PORTAL_BESCHREIBUNG.length).toBeGreaterThanOrEqual(70);
    expect(PORTAL_BESCHREIBUNG.length).toBeLessThanOrEqual(160);
    expect(() => portalBereich('gibt-es-nicht')).toThrow();
  });

  it('Kacheltexte halten die Stilregeln ein', () => {
    for (const bereich of PORTAL_BEREICHE) {
      for (const text of [bereich.titel, bereich.kurz, bereich.beschreibung ?? '']) expect(stilBefunde(text), text).toEqual([]);
    }
    expect(stilBefunde(PORTAL_BESCHREIBUNG)).toEqual([]);
  });

  it('keine Strukturdaten für Fragen und Antworten (R8)', () => {
    for (const datei of ['page.tsx', 'lexikon/page.tsx', 'normen/page.tsx', 'selbst-gemacht/page.tsx', 'dokumente/page.tsx']) {
      expect(readFileSync(path.join(SEITEN, 'informationsportal', datei), 'utf8'), datei).not.toMatch(/FAQPage|DefinedTermSet|faqSchema/);
    }
  });
});

describe('Lexikon', () => {
  const eintraege = lexikon();
  const ids = new Set(eintraege.map((eintrag) => eintrag.id));

  it('hat mindestens 120 Einträge mit eindeutigen Kennungen und Begriffen', () => {
    expect(eintraege.length).toBeGreaterThanOrEqual(120);
    expect(ids.size).toBe(eintraege.length);
    const begriffe = eintraege.map((eintrag) => eintrag.begriff.toLocaleLowerCase('de'));
    expect(new Set(begriffe).size).toBe(begriffe.length);
    for (const eintrag of eintraege) expect(eintrag.id, eintrag.begriff).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  });

  it('jeder Eintrag hat einen bekannten Bereich und ein bis drei Absätze', () => {
    const bereiche = new Set<string>(LEXIKON_BEREICHE.map((bereich) => bereich.id));
    for (const eintrag of eintraege) {
      expect(bereiche.has(eintrag.bereich), eintrag.id).toBe(true);
      expect(eintrag.text.length, eintrag.id).toBeGreaterThanOrEqual(1);
      expect(eintrag.text.length, eintrag.id).toBeLessThanOrEqual(3);
      for (const absatz of eintrag.text) expect(absatz.trim().length, eintrag.id).toBeGreaterThan(40);
    }
    // Jeder Bereich ist belegt, sonst gehört er nicht in die Liste.
    for (const bereich of LEXIKON_BEREICHE) expect(eintraege.some((eintrag) => eintrag.bereich === bereich.id), bereich.id).toBe(true);
  });

  it('Querverweise zeigen auf vorhandene Einträge, nie auf sich selbst', () => {
    for (const eintrag of eintraege) {
      for (const ziel of eintrag.siehe) {
        expect(ids.has(ziel), `${eintrag.id} → ${ziel}`).toBe(true);
        expect(ziel).not.toBe(eintrag.id);
      }
      expect(new Set(eintrag.siehe).size, eintrag.id).toBe(eintrag.siehe.length);
    }
  });

  it('jeder Eintrag führt mit „Mehr dazu“ auf eine vorhandene Seite', () => {
    for (const eintrag of eintraege) {
      expect(eintrag.mehr, eintrag.id).toBeDefined();
      if (!eintrag.mehr) continue;
      expect(zielVorhanden(eintrag.mehr.href), `${eintrag.id}: ${eintrag.mehr.href}`).toBe(true);
      expect(eintrag.mehr.label.trim().length, eintrag.id).toBeGreaterThan(3);
    }
  });

  it('angegebene Belege lassen sich im Repo auflösen', () => {
    for (const eintrag of eintraege) {
      for (const quelle of eintrag.quelle ?? []) expect(() => quellText(quelle), `${eintrag.id}: ${quelle}`).not.toThrow();
    }
  });

  it('Texte halten die Stilregeln ein', () => {
    for (const eintrag of eintraege) {
      for (const text of [eintrag.begriff, ...(eintrag.auch ?? []), ...eintrag.text, eintrag.mehr?.label ?? '']) {
        expect(stilBefunde(text), `${eintrag.id}: ${text}`).toEqual([]);
      }
    }
  });

  it('gruppiert nach Anfangsbuchstaben, Umlaute beim Grundbuchstaben', () => {
    expect(lexikonBuchstabe('Überfalze')).toBe('U');
    expect(lexikonBuchstabe('Öffnung')).toBe('O');
    const gruppen = lexikonNachBuchstaben(eintraege);
    expect(gruppen.reduce((summe, gruppe) => summe + gruppe.eintraege.length, 0)).toBe(eintraege.length);
    const buchstaben = gruppen.map((gruppe) => gruppe.buchstabe);
    expect(new Set(buchstaben).size).toBe(buchstaben.length);
    expect(lexikonAnker('profilzylinder')).toBe('begriff-profilzylinder');
  });
});

describe('Normen und Regeln', () => {
  const eintraege = normen();
  const ids = new Set(eintraege.map((eintrag) => eintrag.id));

  it('hat mindestens 12 Einträge mit eindeutigen Kennungen, keiner fällt wegen eines unbekannten Themas weg', () => {
    expect(eintraege.length).toBeGreaterThanOrEqual(12);
    expect(eintraege).toHaveLength((JSON.parse(readFileSync(path.join(WURZEL, 'content/normen.json'), 'utf8')) as unknown[]).length);
    expect(ids.size).toBe(eintraege.length);
    const kennungen = eintraege.map((eintrag) => eintrag.kennung);
    expect(new Set(kennungen).size).toBe(kennungen.length);
    for (const eintrag of eintraege) expect(eintrag.id, eintrag.kennung).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  });

  it('jeder Eintrag hat ein bekanntes Thema, Inhalt, Bedeutung und eine Quelle beim Herausgeber', () => {
    const themen = new Set<string>(NORMEN_THEMEN.map((thema) => thema.id));
    for (const eintrag of eintraege) {
      expect(themen.has(eintrag.thema), eintrag.id).toBe(true);
      expect(['norm', 'regel']).toContain(eintrag.art);
      expect(eintrag.titelTeile.length, eintrag.id).toBeGreaterThan(0);
      expect(eintrag.gegenstand.trim().length, eintrag.id).toBeGreaterThan(40);
      expect(eintrag.fuerSie.trim().length, eintrag.id).toBeGreaterThan(40);
      expect(eintrag.quelle.href, eintrag.id).toMatch(/^https:\/\//);
      expect(eintrag.quelle.herausgeber.trim().length, eintrag.id).toBeGreaterThan(1);
      expect(eintrag.quelle.linkText.trim().length, eintrag.id).toBeGreaterThan(3);
    }
    for (const thema of NORMEN_THEMEN) expect(eintraege.some((eintrag) => eintrag.thema === thema.id), thema.id).toBe(true);
  });

  it('„Bei uns“ führt auf vorhandene Seiten', () => {
    for (const eintrag of eintraege) {
      for (const verweis of eintrag.beiUns) expect(zielVorhanden(verweis.href), `${eintrag.id}: ${verweis.href}`).toBe(true);
    }
  });

  it('Texte halten die Stilregeln ein, Normtexte werden nicht wiedergegeben', () => {
    for (const eintrag of eintraege) {
      for (const text of [eintrag.kurz, normTitel(eintrag), eintrag.gegenstand, eintrag.fuerSie, ...eintrag.beiUns.map((verweis) => verweis.label), eintrag.quelle.linkText]) {
        expect(stilBefunde(text), `${eintrag.id}: ${text}`).toEqual([]);
      }
      // Kurz zusammengefasst, keine Abschrift (R11): jedes Feld bleibt knapp.
      expect(eintrag.gegenstand.length + eintrag.fuerSie.length, eintrag.id).toBeLessThan(900);
    }
  });

  it('gruppiert nach Thema in fester Reihenfolge, Anker mit Präfix', () => {
    const gruppen = normenNachThema(eintraege);
    expect(gruppen.map((gruppe) => gruppe.id)).toEqual(NORMEN_THEMEN.map((thema) => thema.id).filter((id) => eintraege.some((eintrag) => eintrag.thema === id)));
    expect(normAnker('din-en-1303')).toBe('norm-din-en-1303');
  });
});
