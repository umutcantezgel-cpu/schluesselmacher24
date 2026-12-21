import { readFileSync } from 'node:fs';
import path from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { ablaufIconKomponente, RubrikAblauf, RubrikAblaufAbschnitt } from '@/components/rubrik/rubrik-ablauf';
import { FraesAblaufAbschnitt } from '@/components/visual/szenen/fraes-szene';
import { RUBRIK_ICONS } from '@/lib/rubriken';

import { defaults } from '../data/defaults';

const RUBRIKEN = defaults.rubriken();
const rubrik = (id: string) => RUBRIKEN.find((r) => r.id === id)!;

/** Rubriken, deren Seite der Ablauf erst mit einem späteren Paket erreicht (mit Grund). */
const SPAETER: Record<string, string> = {};

/**
 * Icons der Ablaufzeilen, wie der Seed sie angelegt hat. In einer bestehenden Datenbank übernimmt der
 * Seed je Zeile nur Titel und Text, das Icon bleibt an seiner Stelle (src/payload/seed.ts,
 * zeilenAbgleichen). Neue Schritte deshalb nur anhängen und vorhandene Icons nicht umstellen;
 * bewusst geänderte Icons brauchen einen eigenen Weg in die Datenbank.
 */
const ICONS_GESEEDET: Record<string, string[]> = {
  'autoschluessel': ['fahrzeugmarke', 'foto-hochladen', 'pruefung', 'anzahlung', 'termin'],
  'motorradschluessel': ['fahrzeugmarke', 'foto-hochladen', 'transponder', 'beratung-telefon'],
  'autoschluessel-gehaeuse': ['foto-hochladen', 'zahlung', 'versand-paket', 'lieferung'],
  'customizing': ['foto-hochladen', 'pruefung', 'dokument'],
  'schluessel-nach-code': ['schluessel-nach-code', 'warenkorb', 'werkstatt', 'lieferung'],
  'schluessel-nach-vorlage': ['foto-hochladen', 'pruefung', 'zahlung', 'lieferung'],
  'schluessel-einschicken': ['dokument', 'versand-paket', 'werkstatt', 'lieferung'],
  'sperrschliessung': ['profilzylinder', 'zylinder-mass', 'warenkorb', 'werkstatt'],
  'schliessanlage': ['schliessanlagen', 'pruefung', 'warenkorb', 'werkstatt'],
  'elektronische-schliesssysteme': ['nachweis', 'technische-beratung', 'dokument'],
  'sicherheitstechnik': ['foto-hochladen', 'technische-beratung', 'dokument'],
  'schluesseldienst-vor-ort': ['standort', 'beratung-telefon', 'termin'],
  'beratung': ['foto-hochladen', 'beratung-telefon', 'dokument'],
  'transponder-kopie': ['fahrzeugmarke', 'versand-paket', 'lieferung'],
  'schluesselfinder': ['fahrzeugmarke', 'pruefung'],
  'tuer-und-schliesstechnik': ['foto-hochladen', 'technische-beratung', 'dokument'],
};

describe('Ablauf je Rubrik aus den Daten (G-10, G-11, E6-OPUS-01)', () => {
  it('stellt die Icons vorhandener Ablaufzeilen nicht um (Seed-Abgleich)', () => {
    for (const r of RUBRIKEN) {
      const vorher = ICONS_GESEEDET[r.id] ?? [];
      expect(r.ablauf.slice(0, vorher.length).map((s) => s.icon), r.id).toEqual(vorher);
    }
  });

  it('hat für jeden zugelassenen Icon-Namen ein Bild, auch für Glyphen wie „dokument“', () => {
    for (const name of RUBRIK_ICONS) expect(ablaufIconKomponente(name), name).toBeDefined();
    for (const r of RUBRIKEN) for (const s of r.ablauf) expect(ablaufIconKomponente(s.icon), `${r.id}: ${s.titel}`).toBeDefined();
    // Die Stückliste zeigt das Bild je Schritt; die Schrittpillen (Standard) tragen nur Zahl und Titel.
    const html = renderToStaticMarkup(<RubrikAblauf rubrik={rubrik('sicherheitstechnik')} variante="liste" />);
    expect(html.match(/<svg/g)?.length ?? 0).toBeGreaterThanOrEqual(rubrik('sicherheitstechnik').ablauf.length);
  });

  it('zeigt auf jeder Live-Rubrikseite den Ablauf aus den Rubrikdaten', () => {
    for (const r of RUBRIKEN.filter((x) => x.status === 'live')) {
      if (SPAETER[r.id]) continue;
      const datei = path.join(process.cwd(), 'src/app/(site)', r.ziel, 'page.tsx');
      const quelltext = readFileSync(datei, 'utf8');
      // Darstellung aus den Rubrikdaten: Schrittliste (`RubrikAblauf`) oder Fräs-Szene (A-194, B-37), die dieselben Daten trägt.
      expect(quelltext, `${r.id}: ${r.ziel}`).toMatch(/<(RubrikAblauf(Abschnitt)?|FraesAblaufAbschnitt)\b/);
      expect(quelltext, `${r.id}: ${r.ziel}`).toContain(`getRubrik('${r.id}')`);
    }
  });

  it('zeigt in der Fräs-Szene jeden Schritt der Rubrikdaten in Reihenfolge, mit Kennung der Rubrik (A-194)', () => {
    const code = rubrik('schluessel-nach-code');
    const html = renderToStaticMarkup(<FraesAblaufAbschnitt rubrik={code} titel="Vom Code zum fertigen Schlüssel" />);
    expect(html).toContain(`data-ablauf="${code.id}"`);
    let lage = -1;
    for (const s of code.ablauf) {
      const neu = html.indexOf(`>${s.titel}<`);
      expect(neu, s.titel).toBeGreaterThan(lage);
      lage = neu;
    }
    expect(renderToStaticMarkup(<FraesAblaufAbschnitt rubrik={null} titel="x" />)).toBe('');
  });

  it('kennt keine handgeschriebenen Schrittlisten mehr auf Seiten mit Ablauf aus den Daten', () => {
    for (const ziel of ['/schluessel-nach-vorlage', '/elektronische-zutrittsloesungen']) {
      const quelltext = readFileSync(path.join(process.cwd(), 'src/app/(site)', ziel, 'page.tsx'), 'utf8');
      expect(quelltext, ziel).not.toMatch(/^const (STEPS|ABLAUF)\b/m);
    }
  });

  it('setzt den Ablauf mit Erklärung als Schrittliste mit Zahlkreis, ohne Mono-Ziffern und Fach-Icons (Dokument 09, Abschnitt 2.5; A-177)', () => {
    const auto = rubrik('autoschluessel');
    const html = renderToStaticMarkup(<RubrikAblauf rubrik={auto} werte={{ anzahlung: '50,00\u00a0€', vorlauf: '3\u00a0Tage' }} />);
    expect(html).toContain(`data-ablauf="${auto.id}"`);
    expect(html).not.toMatch(/font-mono|>0[1-9]<|<svg/);
    expect(html).not.toMatch(/\{(anzahlung|vorlauf)\}/);
    for (const [index, s] of auto.ablauf.entries()) {
      expect(html).toContain(`<span class="sr-only">Schritt ${index + 1}: </span>${s.titel}`);
    }
    // Keine Pillen mehr über der Erklärung: Sie doppelten die Titel und brachen 3 + 1 um (A-177).
    expect(html).not.toMatch(/<ol class="flex flex-wrap gap-2/);
    const nurPillen = renderToStaticMarkup(<RubrikAblauf rubrik={auto} mitText={false} />);
    expect(nurPillen).toMatch(/<ol class="flex flex-wrap gap-2[^"]*">/);
    expect(nurPillen).not.toContain('<ul');
  });

  it('setzt die Liste mit Nummer, Icon und Zwischenüberschrift je Schritt', () => {
    const foto = rubrik('schluessel-nach-vorlage');
    const html = renderToStaticMarkup(<RubrikAblauf rubrik={foto} variante="liste" />);
    expect(html.match(/<li /g)).toHaveLength(foto.ablauf.length);
    expect(html).toContain('<span class="sr-only">Schritt 1: </span>');
    expect(html).toContain('>01<');
    for (const s of foto.ablauf) expect(html).toContain(s.titel);
    expect(html.match(/<h3 /g)).toHaveLength(foto.ablauf.length);
  });

  it('setzt den Ablauf-Abschnitt mit eigener Überschrift und lässt ihn ohne Schritte weg', () => {
    const code = rubrik('schluessel-nach-code');
    const html = renderToStaticMarkup(<RubrikAblaufAbschnitt rubrik={code} nummer="03" titel="Vom Code zum fertigen Schlüssel" />);
    // Sektionskopf ohne Kicker und ohne Nummer (Dokument 07, Abschnitt 17): Die H2 benennt den Abschnitt.
    expect(html).toMatch(new RegExp(`<h2[^>]*\\bid="ablauf-${code.id}-titel"[^>]*>Vom Code zum fertigen Schlüssel</h2>`));
    expect(html).not.toContain('>03<');
    expect(html).toContain(`aria-labelledby="ablauf-${code.id}-titel"`);
    expect(html).toContain(`data-ablauf="${code.id}"`);
    expect(renderToStaticMarkup(<RubrikAblaufAbschnitt rubrik={null} titel="x" />)).toBe('');
    expect(renderToStaticMarkup(<RubrikAblaufAbschnitt rubrik={{ ...code, ablauf: [] }} titel="x" />)).toBe('');
  });

  it('nennt im Ablauf der Schlüsselwege den Nachweis, wo die Rubrik ihn verlangt (R13)', () => {
    for (const id of ['schluessel-nach-code', 'schluessel-nach-vorlage']) {
      expect(rubrik(id).ablauf.map((s) => s.text).join(' '), id).toContain('Sicherungskarte');
    }
  });
});
