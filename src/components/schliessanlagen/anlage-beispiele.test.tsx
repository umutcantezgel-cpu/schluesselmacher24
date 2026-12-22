import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { AnlageBeispiele } from './anlage-beispiele';

/*
 * Paket B28-OBJEKT-01 (Briefing S. 7): drei anschauliche Beispiele auf /schliessanlagen als Schema aus dem
 * Schließplan-Generator, dazu der Satz „einzelner Zylinder = Festpreis im Shop (BKS PZ 88), ganze Anlage =
 * kostenlose Projektanfrage, kein Pauschalpreis“.
 */

const SEITE = fs.readFileSync(
  path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../app/(site)/schliessanlagen/page.tsx'),
  'utf8',
);

function text(html: string): string {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
}

describe('Schließanlagen: Beispiele und Preisweg (B28-OBJEKT-01)', () => {
  const html = renderToStaticMarkup(<AnlageBeispiele />);
  const t = text(html);

  it('zeigt Mehrfamilienhaus, Büro oder Betrieb und größere Liegenschaft mit Gruppenschema', () => {
    expect(t).toContain('Mehrfamilienhaus');
    expect(t).toContain('Haustür, Keller und die Wohnungstüren.');
    expect(t).toContain('Büro oder Betrieb');
    expect(t).toContain('Abteilungen, Räume und ein zentraler Führungsschlüssel.');
    expect(t).toContain('Größere Liegenschaft');
    expect(t).toContain('Mehrere Gebäude mit getrennten Zutrittsrechten.');
    expect(t).toContain('persönlichen Ansprechpartner');
    expect(t.split('Schema: Hauptschlüsselanlage (HS)')).toHaveLength(3);
    expect(t).not.toContain('Zentralschlossanlage');
    expect(t).toContain('Haustür und Keller öffnet jeder Wohnungsschlüssel zusätzlich.');
    // Das Schema zeigt nur die Wohnungstüren, der Text nennt auch Haustür und Keller: Bildzeile und Titel sagen es.
    expect(t).toContain('Schema: Hauptschlüsselanlage (HS), gezeichnet sind nur die vier Wohnungstüren');
    expect(html).toContain('unter einem Hauptschlüssel, ohne Haustür und Keller');
    expect(t).toContain('Schema: Generalhauptschlüsselanlage (GHS)');
  });

  it('zeichnet jedes Beispiel als Schema, schmal und breit, nicht als Foto', () => {
    expect((html.match(/<svg/g) ?? []).length).toBe(6);
    expect(html).not.toMatch(/<img/);
  });

  it('nennt keinen Preis für eine Anlage und führt zur kostenlosen Projektanfrage', () => {
    expect(t).not.toMatch(/€|\bab \d/);
    expect(t).toContain('Für keine dieser Anlagen gibt es einen Pauschalpreis.');
    expect(html).toContain('href="/schliessanlagen/konfigurator"');
  });

  it('die Seite trägt die Beispiele und den Satz zum Preisweg mit Verweis auf BKS PZ 88', () => {
    expect(SEITE).toMatch(/<AnlageBeispiele className="mt-16" \/>/);
    expect(SEITE).toContain('Einen einzelnen Zylinder, den Sie selbst konfigurieren, kaufen Sie zum Festpreis im Shop');
    expect(SEITE).toMatch(/<Link href="\/bks-pz-88"[^>]*>\s*BKS PZ 88\s*<\/Link>/);
    expect(SEITE).toContain('Eine vollständige Schließanlage planen wir über eine kostenlose Projektanfrage. Dafür gibt es');
    expect(SEITE).toContain('keinen Pauschalpreis');
  });
});
