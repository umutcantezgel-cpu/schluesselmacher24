// @vitest-environment happy-dom
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import type { AreaKey } from '@/lib/types';

import {
  BLENDEN_ZEITEN,
  TITEL_JE_RUBRIK,
  UEBERGAENGE,
  UEBERGANG_JE_RUBRIK,
  blendeFuer,
  uebergangFuer,
  zielAusKlick,
} from './uebergang';

/*
 * Seitenwechsel je Rubrik (A-187): Jede Rubrik hat ihre eigene Blende, jede Blende ihre Regeln in uebergaenge.css;
 * bewegt wird nur per transform, opacity und stroke-dashoffset, „ruhig“ zeigt keine Blende.
 */

const SITE = join(__dirname, '..', 'app', '(site)');
const css = readFileSync(join(SITE, 'uebergaenge.css'), 'utf8');
const globals = readFileSync(join(SITE, 'globals.css'), 'utf8');

const BEREICHE: AreaKey[] = [
  'autoschluessel',
  'schluessel-nach-vorlage',
  'schluessel-nach-code',
  'gleichschliessende-zylinder',
  'schliessanlagen',
  'elektronische-zutrittsloesungen',
  'tuer-und-schliesstechnik',
  'sicherheitstechnik',
  'service-und-termin',
];

const ORT = { href: 'https://schluesselmacher24.de/shop', origin: 'https://schluesselmacher24.de', pathname: '/shop' };

function klickAuf(href: string, extra: Partial<MouseEvent> = {}, attribute: Record<string, string> = {}) {
  const a = document.createElement('a');
  a.setAttribute('href', href);
  for (const [k, v] of Object.entries(attribute)) a.setAttribute(k, v);
  const innen = document.createElement('span');
  a.appendChild(innen);
  return zielAusKlick({ button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, target: innen, ...extra }, ORT);
}

describe('Übergang je Rubrik', () => {
  it('jede der neun Rubriken hat einen eigenen Übergang', () => {
    const typen = BEREICHE.map((b) => uebergangFuer(`/${b}`));
    expect(typen.every(Boolean)).toBe(true);
    // Code und Vorlage teilen das Fräsen (dasselbe Handwerk), sonst ist jede Rubrik verschieden
    expect(new Set(typen).size).toBe(BEREICHE.length - 1);
  });

  it('Startseite, Unterseiten, Abfrage und Anker', () => {
    expect(uebergangFuer('/')).toBe('start');
    expect(uebergangFuer('/autoschluessel/marken/vw')).toBe('fahrt');
    expect(uebergangFuer('/shop?kategorie=zylinder#liste')).toBe('kasse');
    expect(uebergangFuer('/rechtliches/impressum')).toBe('blaettern');
    expect(uebergangFuer('/bestellung/beispiel')).toBe('kasse');
    // Ohne eigenen Typ: die Blende zeigt die Marke
    expect(uebergangFuer('/standorte/beispiel')).toBeNull();
    expect(blendeFuer('/standorte/beispiel')).toEqual({ typ: 'start', titel: null });
    expect(blendeFuer('/')).toEqual({ typ: 'start', titel: null });
    expect(blendeFuer('/autoschluessel/marken/vw#modelle')).toEqual({ typ: 'fahrt', titel: 'Autoschlüssel' });
  });

  it('jede Rubrik mit eigenem Typ trägt ihren Namen auf der Blende, und nur sie', () => {
    expect(Object.keys(TITEL_JE_RUBRIK).sort()).toEqual(Object.keys(UEBERGANG_JE_RUBRIK).sort());
  });

  it('die Blende öffnet frühestens, wenn sie geschlossen ist', () => {
    for (const typ of UEBERGAENGE) {
      const { zu, halten, auf } = BLENDEN_ZEITEN[typ];
      expect(zu, typ).toBeGreaterThan(0);
      expect(auf, typ).toBeGreaterThan(0);
      expect(halten, typ).toBeGreaterThan(zu);
    }
  });

  it('jede Zuordnung zeigt auf eine vorhandene Route', () => {
    for (const segment of Object.keys(UEBERGANG_JE_RUBRIK)) expect(existsSync(join(SITE, segment)), segment).toBe(true);
  });

  it('nur einfache Linksklicks auf eigene Links zu einem anderen Pfad', () => {
    expect(klickAuf('/autoschluessel')).toBe('/autoschluessel');
    expect(klickAuf('https://schluesselmacher24.de/sicherheitstechnik?x=1#oben')).toBe('/sicherheitstechnik?x=1#oben');
    // Schnittstellen und Dateien wechseln keine Seite
    expect(klickAuf('/api/dokumente/merkblatt')).toBeNull();
    expect(klickAuf('/dokumente/merkblatt.pdf')).toBeNull();
    expect(klickAuf('/')).toBe('/');
    expect(klickAuf('/shop#oben')).toBeNull();
    expect(klickAuf('https://example.org/autoschluessel')).toBeNull();
    expect(klickAuf('/autoschluessel', { metaKey: true })).toBeNull();
    expect(klickAuf('/autoschluessel', { button: 1 })).toBeNull();
    expect(klickAuf('/autoschluessel', {}, { target: '_blank' })).toBeNull();
    expect(klickAuf('/dokument.pdf', {}, { download: '' })).toBeNull();
    // Wege aus einem Formular mit Dateien: Seite neu laden, damit die Rückfrage vor dem Verlassen kommt (REQ-54)
    expect(klickAuf('/beratung#rueckruf', {}, { 'data-volle-navigation': '' })).toBeNull();
    expect(klickAuf('/beratung#rueckruf')).toBe('/beratung#rueckruf');
    expect(zielAusKlick({ button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, target: document.body }, ORT)).toBeNull();
  });
});

describe('uebergaenge.css', () => {
  it('ist eingebunden und hat für jeden Typ eigene Regeln', () => {
    expect(globals).toContain("@import './uebergaenge.css';");
    for (const typ of UEBERGAENGE) expect(css, typ).toContain(`[data-typ='${typ}']`);
  });

  it('bewegt nur transform, opacity und stroke-dashoffset (Compositor zuerst, Zeichnung als Signaturmoment)', () => {
    const bloecke = [...css.matchAll(/@keyframes ([\w-]+) \{([\s\S]*?)\n {2}\}/g)];
    expect(bloecke.length).toBeGreaterThan(4);
    for (const [, name, inhalt] of bloecke) {
      const eigenschaften = [...inhalt.matchAll(/([\w-]+):/g)].map((m) => m[1]);
      for (const e of eigenschaften) expect(['transform', 'opacity', 'stroke-dashoffset'], `${name}: ${e}`).toContain(e);
    }
  });

  it('jede verwendete Animation ist definiert (hier oder in globals.css)', () => {
    const verwendet = new Set([...css.matchAll(/animation: (sm24-[\w-]+)/g)].map((m) => m[1]));
    expect(verwendet.size).toBeGreaterThan(5);
    for (const name of verwendet) expect(css.includes(`@keyframes ${name} {`) || globals.includes(`@keyframes ${name} {`), name).toBe(true);
  });

  it('„ruhig“ zeigt keine Blende, und unter der Blende läuft kein View Transition', () => {
    expect(css).toMatch(/:root:not\(\[data-bewegung='an'\]\) \.sm24-blende \{\n {4}display: none;/);
    expect(css).toMatch(/\n:root\[data-blende\]::view-transition-new\(\*\) \{\n {2}animation: none;/);
  });
});
