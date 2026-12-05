import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/* ==========================================================================
   Farbrollen (Dokument 06, Abschnitte 2.1, 13 und 14; Fusionslauf A-092): Marke ≠ Handlung.
   `--accent` (Markenblau) trägt Links, Navigation, Auswahl, Haken und Balken. `--primary` ist die
   Handlungsfarbe (Variante A: Orange) und steht nur auf Hauptknopf, Kachelpfeil, Zahlkreis,
   Sprunglink und Kaufleiste. Diese Prüfung hält fest, wo `primary`-Klassen vorkommen dürfen.
   ========================================================================== */

const WURZEL = path.resolve(__dirname, '../../..');

function dateien(ordner: string): string[] {
  const voll = path.join(WURZEL, ordner);
  return readdirSync(voll, { recursive: true, encoding: 'utf8' })
    .map((name) => path.join(voll, name))
    .filter((datei) => /\.(tsx?|css)$/.test(datei) && !/\.test\.tsx?$/.test(datei) && statSync(datei).isFile());
}

/** Quelltext der Website ohne Tests und ohne Admin (Payload hat eigene Farben). */
const QUELLEN = dateien('src').filter((d) => !d.includes(`${path.sep}payload${path.sep}`) && !d.includes(`${path.sep}(payload)${path.sep}`));

/** Farbklasse mit primary, mit beliebigen Varianten davor (`hover:`, `group-hover:`, `focus:`). */
const PRIMARY_KLASSE = /(?<![\w-])(?:[a-z-]+:)*(text|bg|border|ring|decoration|fill|stroke|outline|accent|from|via|to|shadow|caret|divide|placeholder)-primary(?:-(hover|soft|foreground))?(?:\/\d+)?(?![\w-])/g;

/**
 * Erlaubnisliste: Datei → Grund. Sie wird nur kürzer; eine neue Handlungsfläche nutzt `Button`.
 * Kachelpfeil und Kaufleiste kommen mit ihren Bausteinen hinzu (F3).
 */
const ERLAUBT: Record<string, string> = {
  'src/components/ui/button.tsx': 'Hauptknopf (Variante primary)',
  'src/components/flow/flow-shell.tsx': 'Zahlkreis des aktuellen Schritts',
  'src/components/forms/photo-upload.tsx': 'Hauptknopf „Foto aufnehmen“',
  'src/app/(site)/layout.tsx': 'Sprunglink „Zum Inhalt“',
  'src/components/ui/zahlkreis.tsx': 'Zahlkreis der Schrittpillen und nummerierten Listen (F3, B1; F4)',
  'src/components/start/aufgaben-kacheln.tsx': 'Kachelpfeil der Aufgaben-Kacheln (F3, B2; D-FARBE)',
};

/** Die einzige Stelle, an der Schrift in Handlungsfarbe stehen darf: der Pfeil der Aufgaben-Kachel. */
const KACHELPFEIL = 'src/components/start/aufgaben-kacheln.tsx';

function funde(): Map<string, string[]> {
  const jeDatei = new Map<string, string[]>();
  for (const datei of QUELLEN) {
    const text = readFileSync(datei, 'utf8');
    const klassen = [...text.matchAll(PRIMARY_KLASSE)].map((m) => m[0]);
    if (klassen.length) jeDatei.set(path.relative(WURZEL, datei).split(path.sep).join('/'), klassen);
  }
  return jeDatei;
}

describe('Farbrollen: Marke ≠ Handlung (Dokument 06, 13 Schritt 2)', () => {
  const alle = funde();

  it('liest den Quelltext der Website', () => {
    expect(QUELLEN.length).toBeGreaterThan(300);
    expect(alle.size).toBeGreaterThan(0);
  });

  it('primary-Klassen stehen nur in der Erlaubnisliste', () => {
    const fremd = [...alle.keys()].filter((datei) => !(datei in ERLAUBT));
    expect(fremd).toEqual([]);
  });

  it('jede Datei der Erlaubnisliste nutzt primary noch (sonst Eintrag streichen)', () => {
    for (const datei of Object.keys(ERLAUBT)) expect(alle.has(datei), datei).toBe(true);
  });

  it('Text, Rahmen und getönte Flächen in Handlungsfarbe gibt es nicht: Links und Auswahl tragen accent', () => {
    const verboten: string[] = [];
    for (const [datei, klassen] of alle) {
      for (const k of klassen) {
        const ohneVariante = k.replace(/^(?:[a-z-]+:)*/, '');
        // erlaubt: Fläche bg-primary(-hover), Schrift darauf text-primary-foreground, Rand nur am Zahlkreis
        if (/^bg-primary(?:-hover)?$/.test(ohneVariante)) continue;
        if (ohneVariante === 'text-primary-foreground') continue;
        if (ohneVariante === 'border-primary' && datei === 'src/components/flow/flow-shell.tsx') continue;
        // Kachelpfeil: genau eine Glyphe in der Aufgaben-Kachel (eigene Prüfung unten)
        if (ohneVariante === 'text-primary' && datei === KACHELPFEIL) continue;
        verboten.push(`${datei}: ${k}`);
      }
    }
    expect(verboten).toEqual([]);
  });

  it('Schrift in Handlungsfarbe gibt es nur einmal: am Pfeil der Aufgaben-Kachel', () => {
    const text = readFileSync(path.join(WURZEL, KACHELPFEIL), 'utf8');
    expect(alle.get(KACHELPFEIL)).toEqual(['text-primary']);
    // die Klasse sitzt auf der Pfeil-Glyphe, nicht auf Titel, Satz oder Fläche
    expect(text).toMatch(/<GlyphPfeilRechts\b[^>]*?className="[^"]*(?<![\w-])text-primary(?![\w-])[^"]*"/);
  });

  it('die Auswahlkarte zeigt die Wahl in accent, nicht in der Handlungsfarbe', () => {
    const karte = readFileSync(path.join(WURZEL, 'src/components/forms/option-card.tsx'), 'utf8');
    expect(karte).toContain("checked ? 'border-accent bg-accent text-accent-foreground'");
    expect(karte).not.toMatch(PRIMARY_KLASSE);
  });
});
