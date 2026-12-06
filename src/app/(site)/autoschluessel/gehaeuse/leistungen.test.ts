import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { STANDARD_VARIANTEN, empfehlungFuer } from '@/lib/versand/varianten';
import type { EinsendeEinstellungen } from '@/lib/types';

import { ANFRAGE_PFAD, anfrageAdresse } from './anfrage/leistung';
import { GEHAEUSE_LEISTUNGEN, LEISTUNGEN_ABLAUF_VERWEIS, versandFuerElektronik } from './leistungen';

/* Dienstleistungen mit Einsendung (FA-SHOP-02B, Punkt 2; FA-14-04). */

const einstellungen = (varianten: EinsendeEinstellungen['varianten']) => ({ varianten }) as EinsendeEinstellungen;

describe('Gehäuse-Leistungen', () => {
  it('nennt die drei Leistungen in der Benennung der Vorgabe', () => {
    expect(GEHAEUSE_LEISTUNGEN.map((l) => l.titel)).toEqual([
      'Gehäusetausch im Einsendeservice',
      'Reparatur (Tasten, Mechanik)',
      'Umbau auf anderes Gehäuse (Customizing)',
    ]);
  });

  it('jede Leistung nennt ihre Bedingung; keine Zusage von Preis, Zahlungslink oder Frist (G9, A-036, R9)', () => {
    const texte = [...GEHAEUSE_LEISTUNGEN.flatMap((l) => [l.titel, l.satz, l.bedingung, l.verweis]), LEISTUNGEN_ABLAUF_VERWEIS];
    for (const l of GEHAEUSE_LEISTUNGEN) expect(l.bedingung.trim().length, l.titel).toBeGreaterThan(0);
    for (const text of texte) {
      expect(text).not.toMatch(/€|\d+\s?(tage|werktage|stunden)|zahlungslink|kostenlos|versichert|garantiert|immer/i);
      expect(text).not.toMatch(/[–—]| - /);
    }
  });

  it('ein Ablauf auf der Seite: die Leistungen verweisen auf seinen Titel und schicken erst nach der Rückmeldung (R13)', () => {
    // Abschnitte tragen keine Nummern mehr (Fusionslauf): der Verweis nennt den Titel, den die Seite wirklich zeigt.
    const titel = LEISTUNGEN_ABLAUF_VERWEIS.match(/oben unter „([^“]+)“/)?.[1];
    expect(titel).toBe('Vom Fahrzeug bis zum Preis');
    expect(LEISTUNGEN_ABLAUF_VERWEIS).toMatch(/erst nach unserer Rückmeldung/);
    const seite = readFileSync(path.join(__dirname, 'page.tsx'), 'utf8');
    expect(seite).toMatch(new RegExp(`<RubrikAblaufAbschnitt[\\s\\S]*?titel="${titel}"`));
    expect(seite).not.toContain('GEHAEUSE_ABLAUF');
    // Der Vorspann nennt den Preis nach den Fotos, nicht erst nach dem Einschicken.
    expect(seite).toContain('wenn wir die Fotos Ihres Schlüssels gesehen haben');
  });

  it('jede Leistung hat einen eigenen Verweis in die Anfrage mit ihrer Kennung; der Behelfssatz ist entfallen (FA-SHOP-02C)', () => {
    expect(GEHAEUSE_LEISTUNGEN.map((l) => [l.kennung, l.verweis, anfrageAdresse(l.kennung)])).toEqual([
      ['gehaeusetausch', 'Gehäusetausch anfragen', '/autoschluessel/gehaeuse/anfrage?leistung=gehaeusetausch'],
      ['reparatur', 'Reparatur anfragen', '/autoschluessel/gehaeuse/anfrage?leistung=reparatur'],
      ['umbau', 'Umbau anfragen', '/autoschluessel/gehaeuse/anfrage?leistung=umbau'],
    ]);
    const seite = readFileSync(path.join(__dirname, 'page.tsx'), 'utf8');
    // Innerhalb der Liste der Leistungen: Verweis mit der Kennung der jeweiligen Leistung.
    const liste = seite.slice(seite.indexOf('GEHAEUSE_LEISTUNGEN.map'), seite.indexOf('LEISTUNGEN_ABLAUF_VERWEIS}'));
    expect(liste).toContain('href={anfrageAdresse(leistung.kennung)}');
    expect(liste).toContain('{leistung.verweis}');
    // Der allgemeine Knopf „Anfrage stellen“ bleibt ohne Parameter.
    // Die ausgeschriebene Adresse der Seite ist dieselbe wie an der einen Stelle `ANFRAGE_PFAD`.
    expect(seite.match(/const ANFRAGE = '([^']+)';/)?.[1]).toBe(ANFRAGE_PFAD);
    expect(anfrageAdresse()).toBe(ANFRAGE_PFAD);
    // Hauptknopf im Kopf und Textlink am Ablauf: beide ohne Parameter (Knopf oder Pfeil-Link nach Dokument 07).
    expect(seite.match(/<ButtonLink href=\{ANFRAGE\}[^>]*>\s*Anfrage stellen/g)?.length).toBeGreaterThanOrEqual(1);
    expect(seite.match(/<(?:ButtonLink|PfeilLink) href=\{ANFRAGE\}[^>]*>\s*Anfrage stellen/g)?.length).toBeGreaterThanOrEqual(2);
    expect(LEISTUNGEN_ABLAUF_VERWEIS).not.toMatch(/Schreiben Sie in der Anfrage/);
  });
});

describe('Versand für Schlüssel mit Elektronik (FA-SHOP-03, Empfehlung DHL Paket)', () => {
  it('mit den Startwerten: DHL Paket', () => {
    expect(versandFuerElektronik(einstellungen([...STANDARD_VARIANTEN]))?.kennung).toBe('dhl-paket');
    expect(versandFuerElektronik(undefined)?.kennung).toBe('dhl-paket');
  });

  it('folgt der Regel empfehlungFuer, statt den Fall fest zu nennen', () => {
    const fall = empfehlungFuer({ schluesselart: 'elektronik' })!;
    const nurFall = STANDARD_VARIANTEN.map((v) => (v.kennung === 'dhl-paket' ? v : { ...v, empfohlenFuer: [] }));
    expect(versandFuerElektronik(einstellungen(nurFall))?.empfohlenFuer).toContain(fall);
  });

  it('nie eine abgeschaltete Variante und nie ein Sonderfall', () => {
    const aus = STANDARD_VARIANTEN.map((v) => (v.kennung === 'dhl-paket' ? { ...v, aktiv: false } : v));
    expect(versandFuerElektronik(einstellungen(aus))).toBeNull();
    const sonder = STANDARD_VARIANTEN.map((v) =>
      v.kennung === 'einschreiben-wert' ? { ...v, empfohlenFuer: ['originalschluessel' as const] } : { ...v, aktiv: v.kennung !== 'dhl-paket' },
    );
    expect(versandFuerElektronik(einstellungen(sonder))).toBeNull();
  });

  it('die Seite baut keinen zweiten Einsendeweg und verlinkt nicht das Einsendeformular', () => {
    const seite = readFileSync(path.join(__dirname, 'page.tsx'), 'utf8');
    expect(seite).not.toContain('/schluessel-einschicken/anmelden');
    expect(seite).toContain('VERPACKUNG_HINWEIS');
  });
});
