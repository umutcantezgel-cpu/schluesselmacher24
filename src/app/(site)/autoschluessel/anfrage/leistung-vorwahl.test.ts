import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import seiten from '../../../../../content/seo.json';
import servicesJson from '../../../../../content/car-key-services.json';
import { pages } from '@/lib/data/defaults/content';
import type { CarKeyService, KeyKind } from '@/lib/types';

import { KOMPLETTPAKET_TEXT, andererWeg, leistungAusAdresse, leistungText, leistungenFuer, vorgewaehlteLeistung } from './leistung-vorwahl';

/*
 * Leistungen im Assistenten (FA-05-09, FA-05-07, REQ-04, REQ-05): Der Schritt „Leistung“ bietet nur an, was zu
 * Schlüsselart und Schlüsselzahl passt. Leistungsseiten führen mit `?leistung=` hierher, und die Leistung ist
 * gewählt, sobald die Schlüsselart passt. Erfundene, abgeschaltete und ausgeschlossene Leistungen fallen weg.
 */

const LEISTUNGEN = servicesJson as CarKeyService[];
const ARTEN: KeyKind[] = ['mechanisch', 'funk', 'klappschluessel', 'smart-key', 'keyless'];

const auswahl = (art: KeyKind | '', anzahl: number | null) => leistungenFuer(LEISTUNGEN, art, anzahl).map((s) => s.id);

/** Wert von `?leistung=` in einer Adresse, wie die Seite ihn liest (erster Wert). */
const leistungDer = (href: string) => new URL(href, 'https://beispiel.invalid').searchParams.get('leistung') ?? '';

const seitenDatei = (route: string) => path.join(process.cwd(), 'src', 'app', '(site)', ...route.split('/').filter(Boolean), 'page.tsx');

/** Ziel des Hauptknopfs („primary“) einer Leistungsseite, gelesen aus dem Quelltext. */
function hauptknopf(route: string): string {
  const text = readFileSync(seitenDatei(route), 'utf8');
  const direkt = /primary:\s*\{\s*href:\s*'([^']+)'/.exec(text)?.[1];
  if (direkt) return direkt;
  const name = /primary:\s*\{\s*href:\s*([A-Z_]+)\b/.exec(text)?.[1];
  const wert = name ? new RegExp(`const ${name}\\s*=\\s*'([^']+)'`).exec(text)?.[1] : undefined;
  if (!wert) throw new Error(`${route}: Hauptknopf nicht gefunden`);
  return wert;
}

describe('Auswahl im Schritt „Leistung“', () => {
  it('bietet Gehäuse und Fahrzeugöffnung nie an, die Datensätze bleiben (REQ-04)', () => {
    for (const art of ARTEN) {
      for (const anzahl of [0, 1, 2, null]) {
        expect(auswahl(art, anzahl), `${art}/${anzahl}`).not.toContain('gehaeuse-reparatur');
        expect(auswahl(art, anzahl), `${art}/${anzahl}`).not.toContain('fahrzeugoeffnung');
        expect(auswahl(art, anzahl).length, `${art}/${anzahl}`).toBeGreaterThan(0);
      }
    }
    for (const id of ['gehaeuse-reparatur', 'fahrzeugoeffnung']) expect(LEISTUNGEN.find((s) => s.id === id)?.active).toBe(true);
  });

  it.each(ARTEN)('ein funktionierender Schlüssel (%s): nur das Komplettpaket Zweitschlüssel (REQ-05)', (art) => {
    expect(auswahl(art, 1)).toEqual(['zweitschluessel']);
  });

  it('kein funktionierender Schlüssel: Ersatz bei Verlust, kein Zweitschlüssel', () => {
    for (const art of ARTEN) {
      expect(auswahl(art, 0), art).toContain('ersatz-bei-verlust');
      expect(auswahl(art, 0), art).not.toContain('zweitschluessel');
    }
    expect(auswahl('funk', 0)).toEqual(['ersatz-bei-verlust', 'programmierung', 'bart-fraesen']);
  });

  it('zwei und mehr: Komplettpaket und Programmieren eines vorhandenen Schlüssels, kein Verlust, kein eigenes Fräsen', () => {
    expect(auswahl('funk', 2)).toEqual(['zweitschluessel', 'programmierung']);
    expect(auswahl('keyless', 2)).toEqual(['zweitschluessel', 'programmierung']);
    // Rein mechanisch gibt es nichts zu programmieren.
    expect(auswahl('mechanisch', 2)).toEqual(['zweitschluessel']);
  });

  it('ohne Schlüsselart nichts; ohne gepflegten Zweitschlüssel endet der Weg nicht', () => {
    expect(auswahl('', 1)).toEqual([]);
    const ohneZweit = LEISTUNGEN.map((s) => (s.id === 'zweitschluessel' ? { ...s, active: false } : s));
    expect(leistungenFuer(ohneZweit, 'funk', 1).map((s) => s.id)).toEqual(['programmierung', 'bart-fraesen']);
  });

  it('beschreibt den Zweitschlüssel als Komplettpaket mit Fräsen und Programmieren, ohne Betrag', () => {
    const [paket, programmierung] = leistungenFuer(LEISTUNGEN, 'funk', 2);
    const zwei = [paket, programmierung];
    expect(leistungText(paket, [paket])).toBe(KOMPLETTPAKET_TEXT);
    expect(KOMPLETTPAKET_TEXT).toMatch(/Komplettpaket.*fräsen.*programmieren/);
    expect(leistungText(programmierung, zwei)).toContain('Nur wenn Sie den Schlüssel schon haben');
    // Ohne Komplettpaket daneben gilt die Beschreibung aus den Daten.
    const beiVerlust = leistungenFuer(LEISTUNGEN, 'funk', 0);
    for (const s of beiVerlust) expect(leistungText(s, beiVerlust)).toBe(s.description);
    for (const s of [...zwei, ...beiVerlust]) expect(leistungText(s, zwei)).not.toMatch(/€|EUR|Preis/);
  });
});

describe('Leistung aus der Adresse (FA-05-09)', () => {
  it('nimmt nur aktive gepflegte Leistungen an, die der Assistent anbietet', () => {
    expect(leistungAusAdresse(' ersatz-bei-verlust ', LEISTUNGEN)).toBe('ersatz-bei-verlust');
    expect(leistungAusAdresse('programmierung', LEISTUNGEN)).toBe('programmierung');
    expect(leistungAusAdresse('', LEISTUNGEN)).toBe('');
    expect(leistungAusAdresse('gratis-schluessel', LEISTUNGEN)).toBe('');
    expect(leistungAusAdresse('fahrzeugoeffnung', LEISTUNGEN)).toBe('');
    expect(leistungAusAdresse('gehaeuse-reparatur', LEISTUNGEN)).toBe('');
    const abgeschaltet = LEISTUNGEN.map((s) => (s.id === 'programmierung' ? { ...s, active: false } : s));
    expect(leistungAusAdresse('programmierung', abgeschaltet)).toBe('');
  });

  it('wählt die Leistung, sobald die Schlüsselart dazu passt, sonst keine', () => {
    for (const art of ARTEN) expect(vorgewaehlteLeistung('ersatz-bei-verlust', LEISTUNGEN, art, null), art).toBe('ersatz-bei-verlust');
    expect(vorgewaehlteLeistung('ersatz-bei-verlust', LEISTUNGEN, '', null)).toBe('');
    // Programmierung gibt es für rein mechanische Schlüssel nicht.
    expect(vorgewaehlteLeistung('programmierung', LEISTUNGEN, 'mechanisch', 0)).toBe('');
    expect(vorgewaehlteLeistung('', LEISTUNGEN, 'funk', 0)).toBe('');
    expect(vorgewaehlteLeistung('', LEISTUNGEN, 'funk', 2)).toBe('');
  });

  it('bleibt nur eine Leistung übrig, ist sie schon gewählt (REQ-05)', () => {
    for (const art of ARTEN) expect(vorgewaehlteLeistung('', LEISTUNGEN, art, 1), art).toBe('zweitschluessel');
    expect(vorgewaehlteLeistung('programmierung', LEISTUNGEN, 'funk', 1)).toBe('zweitschluessel');
    expect(vorgewaehlteLeistung('ersatz-bei-verlust', LEISTUNGEN, 'funk', 1)).toBe('zweitschluessel');
  });

  it('ein Zweitschlüssel ohne funktionierenden Schlüssel entfällt', () => {
    expect(vorgewaehlteLeistung('zweitschluessel', LEISTUNGEN, 'funk', 0)).toBe('');
    expect(vorgewaehlteLeistung('zweitschluessel', LEISTUNGEN, 'funk', 1)).toBe('zweitschluessel');
    expect(vorgewaehlteLeistung('zweitschluessel', LEISTUNGEN, 'funk', null)).toBe('zweitschluessel');
  });

  it('Ersatz bei Verlust fällt bei einem oder mehr funktionierenden Schlüsseln weg, bleibt bei keinem oder unbekannter Zahl', () => {
    expect(vorgewaehlteLeistung('ersatz-bei-verlust', LEISTUNGEN, 'funk', 2)).toBe('');
    expect(vorgewaehlteLeistung('ersatz-bei-verlust', LEISTUNGEN, 'funk', 0)).toBe('ersatz-bei-verlust');
    expect(vorgewaehlteLeistung('ersatz-bei-verlust', LEISTUNGEN, 'funk', null)).toBe('ersatz-bei-verlust');
  });
});

describe('Links mit einer ausgeschlossenen Leistung (REQ-04)', () => {
  it.each([
    ['gehaeuse-reparatur', '/autoschluessel/gehaeuse'],
    [' fahrzeugoeffnung ', '/autoschluessel/fahrzeugoeffnung'],
  ])('„%s“ zeigt den Weg zu %s, die Seite besteht', (kennung, ziel) => {
    expect(andererWeg(kennung)?.href).toBe(ziel);
    expect(existsSync(seitenDatei(ziel))).toBe(true);
  });

  it('alles andere zeigt keinen Hinweis', () => {
    for (const wert of ['', 'zweitschluessel', 'gratis-schluessel', 'constructor', '__proto__']) expect(andererWeg(wert), wert).toBeNull();
  });
});

describe('Die Leistungsseiten führen auf den passenden Weg (FA-05-07, FA-05-09, REQ-04)', () => {
  it('Schlüsselverlust: Hauptknopf in den Assistenten mit „ersatz-bei-verlust“', () => {
    const href = hauptknopf('autoschluessel/schluesselverlust');
    expect(href.split('?')[0]).toBe('/autoschluessel/anfrage');
    const gewaehlt = leistungAusAdresse(leistungDer(href), LEISTUNGEN);
    expect(gewaehlt).toBe('ersatz-bei-verlust');
    for (const art of ARTEN) expect(vorgewaehlteLeistung(gewaehlt, LEISTUNGEN, art, null), art).toBe('ersatz-bei-verlust');
  });

  it('Fahrzeugöffnung: über den Kontakt statt in den Assistenten, Daten und Rückfall gleich', () => {
    expect(hauptknopf('autoschluessel/fahrzeugoeffnung')).toBe('/service-und-termin/kontakt');
    const daten = (seiten as Array<{ route: string; seo: { internalLinks: Array<{ href: string; label: string }> } }>)
      .find((s) => s.route === 'autoschluessel/fahrzeugoeffnung')!;
    const rueckfall = pages().find((s) => s.route === 'autoschluessel/fahrzeugoeffnung')!;
    for (const link of rueckfall.seo.internalLinks) expect(andererWeg(leistungDer(link.href)), link.href).toBeNull();
    expect(rueckfall.seo.internalLinks).toContainEqual({ href: '/service-und-termin/kontakt', label: 'Fahrzeugöffnung anfragen' });
    expect(rueckfall.seo.internalLinks).toEqual(daten.seo.internalLinks);
  });
});
