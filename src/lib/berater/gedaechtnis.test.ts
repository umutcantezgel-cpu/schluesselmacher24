import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import settingsJson from '../../../content/settings.json';
import { getCollection, getGuides, getRubriken, getServicePages, getTutorials, getVehicleMakes } from '@/lib/data';
import { FESTARTIKEL } from '@/lib/festartikel';
import { erreichbarkeit } from '@/lib/erreichbarkeit';
import { onlineZahlarten } from '@/lib/rechtliches/zahlarten';
import type { Settings } from '@/lib/types';

import { anfrageKarten, gedaechtnis, kontaktKarten, markdownKarten, pz88Karten, versandKarten } from './gedaechtnis';
import { istInterneAdresse } from './karten';
import { pruefen } from './pruefung';
import { seiteneinleitungen, seitenfragen } from './seitenfragen';
import { indexBauen, suchen } from './suche';

const SETTINGS = settingsJson as unknown as Settings;
const ORDNER = path.join(process.cwd(), 'content', 'berater');
// Dasselbe Gedächtnis wie die Route /ki-berater/wissen (A-141): alle Quellen aus der Datenschicht ohne Datenbank.
const [artikel, rubriken, leistungen, ratgeber, anleitungen, marken, fragen, seiten] = await Promise.all([
  getCollection('standardArticles'),
  getRubriken(),
  getServicePages(),
  getGuides(),
  getTutorials(),
  getVehicleMakes(),
  seitenfragen(),
  seiteneinleitungen(),
]);
const KARTEN = gedaechtnis({
  settings: SETTINGS,
  artikel,
  rubriken,
  leistungen,
  ratgeber,
  anleitungen,
  marken,
  zahlarten: onlineZahlarten(),
  seitenfragen: fragen,
  seiten,
});

describe('Gedächtnis des Beraters (A-125)', () => {
  it('hat drei Stufen: Kern, Themen, Daten', () => {
    const stufen = new Set(KARTEN.map((k) => k.stufe));
    expect([...stufen].sort()).toEqual([1, 2, 3]);
    expect(KARTEN.filter((k) => k.stufe === 1).map((k) => k.id)).toEqual(['kern#0', 'daten/kontakt']);
    expect(markdownKarten().filter((k) => k.stufe === 2).length).toBeGreaterThanOrEqual(20);
  });

  it('jede Karte hat eine eindeutige Kennung und eine interne Adresse', () => {
    const ids = KARTEN.map((k) => k.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const k of KARTEN) expect(istInterneAdresse(k.link), k.id).toBe(true);
  });

  it('Markdown nennt keine Beträge, keine Öffnungszeiten, keinen Partner-Anschein und keine fremden Adressen', () => {
    const dateien = ['kern.md', ...readdirSync(path.join(ORDNER, 'themen')).map((d) => `themen/${d}`)];
    for (const datei of dateien) {
      const text = readFileSync(path.join(ORDNER, datei), 'utf8');
      expect(text, datei).not.toMatch(/\d+,\d{2}\s?€|€\s?\d|\beuro\b/i);
      expect(text, datei).not.toMatch(/öffnungszeit|ladenlokal|\bpartner|vertragshändler|24\s?\/\s?7/i);
      expect(text, datei).not.toMatch(/https?:\/\/|www\.|@/);
    }
  });

  it('Kontakt und Erreichbarkeit stehen im Wortlaut der Einstellungen (FA-23)', () => {
    const [kontakt] = kontaktKarten(SETTINGS);
    expect(kontakt.text).toContain(SETTINGS.company.phone);
    expect(kontakt.text).toContain(SETTINGS.company.email);
    const r = erreichbarkeit(SETTINGS);
    for (const zeile of [r.kernaussage, ...r.zeilen]) expect(kontakt.text).toContain(zeile);
  });

  it('Versand und PZ88-Preise kommen aus den Daten', () => {
    expect(versandKarten(SETTINGS)[0].text.split('\n').length).toBe(SETTINGS.shipping.length + 1);
    const pz = pz88Karten(FESTARTIKEL);
    // Übersicht, Schlüssel und Lieferzeit (A-129) und 29 Größen
    expect(pz).toHaveLength(31);
    expect(pz.find((k) => k.id === 'daten/pz88-31-40')?.link).toBe('/bks-pz-88?groesse=31-40');
    expect(pz.find((k) => k.id === 'daten/pz88-31-40')?.text).toContain('Verschiedenschließend, Mit beidseitiger Gefahrenfunktion: 27,90');
    // Seit der Vorgabe vom 30.12.2026 auch ohne Gefahrenfunktion, mit 27 mm nur so.
    expect(pz.find((k) => k.id === 'daten/pz88-31-40')?.text).toContain('Verschiedenschließend, Ohne Gefahrenfunktion: 25,90');
    const klein = pz.find((k) => k.id === 'daten/pz88-27-31')!;
    expect(klein.text).toContain('Verschiedenschließend, Ohne Gefahrenfunktion: 18,90');
    expect(klein.text).not.toContain('Mit beidseitiger');
    const schluessel = pz.find((k) => k.id === 'daten/pz88-schluessel')!;
    expect(schluessel.text).toContain('3 passende Schlüssel je Zylinder');
    expect(schluessel.text).toContain('7,90');
    expect(schluessel.text).toContain('Lieferzeit: 2 bis 5 Werktage.');
    expect(anfrageKarten(FESTARTIKEL).length).toBeGreaterThanOrEqual(15);
  });

  it('die Suche findet zur Frage die richtige Größe, die Prüfung hält den echten Preis und streicht einen falschen', () => {
    const index = indexBauen(KARTEN);
    const [treffer] = suchen(index, 'Was kostet der BKS PZ88 in 31/40?');
    expect(treffer.karte.id).toBe('daten/pz88-31-40');
    const preis = /: (\d+,\d{2}) €/.exec(treffer.karte.text)?.[1];
    expect(preis).toBeTruthy();
    const belege = [KARTEN.filter((k) => k.stufe === 1).map((k) => k.text).join('\n'), treffer.karte.text];
    expect(pruefen(`Der PZ88 in 31/40 kostet ${preis} € [1].`, belege).entfernt).toEqual([]);
    expect(pruefen('Der PZ88 in 31/40 kostet 99,99 € [1].', belege).text).toBe('');
  });

  it('Fragen nach Zusatzschlüsseln und Lieferzeit des PZ88 finden die Karte der Preisliste (A-129)', () => {
    const index = indexBauen(KARTEN);
    const erstes = (frage: string) => suchen(index, frage)[0]?.karte.id ?? '';
    expect(erstes('Kann ich zum PZ88 Zusatzschlüssel bestellen?')).toBe('daten/pz88-schluessel');
    expect(erstes('Wie lange ist die Lieferzeit beim PZ88?')).toBe('daten/pz88-schluessel');
  });

  it('typische Fragen landen beim passenden Thema', () => {
    const index = indexBauen(KARTEN);
    const erstes = (frage: string) => suchen(index, frage)[0]?.karte.id ?? '';
    const dreiIds = (frage: string) => suchen(index, frage).map((t) => t.karte.id);
    expect(erstes('Wie messe ich meinen Zylinder richtig?')).toMatch(/zylinder-messen|bks-pz88/);
    expect(erstes('Was ist eine Gefahrenfunktion?')).toMatch(/schliessart-und-gefahrenfunktion|bks-pz88/);
    // A-141: Mit allen Seiten im Gedächtnis steht die Seite zum Thema unter den drei Karten (Ratgeber, Lexikon).
    expect(dreiIds('Wie messe ich meinen Zylinder richtig?')).toContain('daten/ratgeber-zylinder-richtig-ausmessen');
    expect(dreiIds('Was bedeutet Sicherungskarte?')).toContain('daten/lexikon-sicherungskarte');
    // Der Berater zeigt drei Karten; die Seite zum Code oder zum Nachweis ist darunter.
    const drei = suchen(index, 'Schlüssel nach Code bestellen, welchen Nachweis brauche ich?').map((t) => t.karte.id);
    expect(drei.some((id) => /schluessel-nach-code|berechtigungsnachweis/.test(id)), drei.join(', ')).toBe(true);
    expect(erstes('Was kostet der Versand?')).toMatch(/versand/);
  });

  it('Fragewörter überstimmen den Fachbegriff nicht (Livegang 30: „bedeutet“ und „beim“ zogen fremde Karten nach oben)', () => {
    const index = indexBauen(KARTEN);
    const erstes = (frage: string) => suchen(index, frage)[0]?.karte.id ?? '';
    expect(erstes('Was bedeutet Gefahrenfunktion beim Zylinder?')).toMatch(/schliessart-und-gefahrenfunktion/);
    expect(erstes('Was heißt gleichschließend?')).toMatch(/gleichschliessende-zylinder|schliessart-und-gefahrenfunktion/);
    expect(erstes('Was bedeutet eigentlich „auf Anfrage“?')).toMatch(/herstellerartikel-auf-anfrage/);
    expect(erstes('Was bedeutet 31/40?')).toMatch(/pz88-31-40|zylinder-messen/);
    expect(erstes('Können Sie mir erklären, was eine Schließanlage ist?')).toMatch(/schliessanlagen/);
  });
});
