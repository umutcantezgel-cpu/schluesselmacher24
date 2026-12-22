import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { SERVICE_FAQ } from '@/app/(site)/service-und-termin/faq';
import { LIEFERZEIT_LANG } from '@/lib/projektanfrage/schliessanlage-daten';
import { RATGEBER_BEITRAEGE } from '@/lib/ratgeber/beitraege';
import { vertiefungFuer } from '@/lib/ratgeber/vertiefung';

import branchen from '../../content/branchen.json';
import tutorials from '../../content/tutorials.json';

/*
 * Aussagen zu Schließanlagen, die an vielen Stellen stehen (REQ-43l, REQ-43m, REQ-43n). Inhaltsdateien können die
 * Konstante im Code nicht lesen; dieser Test hält ihren Wortlaut gleich und die gestrichenen Aussagen draußen.
 */

const WURZEL = path.join(__dirname, '../..');

/** Dateien unter diesen Ordnern, deren Text zum Muster passt; ohne Tests, Startwerte des Livegangs und Migrationen. */
function dateienMit(muster: RegExp, ordner: string[]): string[] {
  return ordner
    .flatMap((o) => (readdirSync(path.join(WURZEL, o), { recursive: true }) as string[]).map((d) => `${o}/${d.split(path.sep).join('/')}`))
    .filter((d) => /\.(?:tsx?|json|md)$/.test(d) && !/\.test\.tsx?$/.test(d) && !/^(?:content\/startwerte|src\/migrations)\//.test(d))
    .filter((d) => muster.test(readFileSync(path.join(WURZEL, d), 'utf8').replace(/['`]\s*\+\s*['`]/g, '')));
}

describe('Schließanlagen: Aussagen an allen Stellen gleich', () => {
  it('Erweiterung: Die falsche Aussage „nur zu Beginn“ und das Aufbauen von vorn kommen nicht mehr vor (REQ-43l)', () => {
    expect(dateienMit(/nur zu Beginn festlegen|[Mm]uss zu Beginn festgelegt werden|neu aufgebaut werden/, ['src', 'content'])).toEqual([]);
    // Auch nicht als Bedingung: Reserven helfen, die Erweiterung hängt aber nicht an ihnen.
    expect(dateienMit(/wenn der Schließplan Reserven/, ['src', 'content'])).toEqual([]);
  });

  it('Systeme: Die Gleichschließung zählt an keiner Stelle zu den Schließanlagen (REQ-41)', () => {
    expect(dateienMit(/[Vv]on der Gleichschließung bis/, ['src', 'content'])).toEqual([]);
  });

  it('Konfigurator: Kein Text verspricht einen Schritt „Nutzer“, Personennamen oder ein Fotofeld (REQ-43c, REQ-43j)', () => {
    expect(dateienMit(/Türen, Nutzer und Bereiche ein|Namen brauchen wir erst/, ['src', 'content'])).toEqual([]);
    const mitAnlage = branchen.filter((b) => b.ablauf[0].text.startsWith('Im Projektkonfigurator'));
    expect(mitAnlage).toHaveLength(5);
    for (const b of mitAnlage) {
      expect(b.ablauf[0].text, b.slug).toBe(
        'Im Projektkonfigurator ist die Objektart schon gewählt. Sie tragen Türen, Schlüssel und Bereiche ein, gern mit Grundriss oder Skizze.',
      );
      expect(b.unterlagen.join(' '), b.slug).not.toContain('Fotos');
    }
  });

  it('Quellen: Ratgeber und Lexikon verweisen auf die Schritte des Konfigurators, nicht mehr auf die Hülle', () => {
    expect(dateienMit(/projekt-konfigurator\.tsx/, ['content'])).toEqual([]);
  });

  it('Budgetrahmen: In keinem Formular und keiner Themenkarte wird danach gefragt (REQ-43m)', () => {
    expect(dateienMit(/Budgetrahmen/, ['src/app', 'content/berater'])).toEqual([]);
  });

  it('Lieferzeit: Ratgeber, Vertiefung, Tutorial und Service nennen sie im Wortlaut der Konstante (REQ-43n)', () => {
    const beitrag = (slug: string) => RATGEBER_BEITRAEGE.find((b) => b.slug === slug)!.body.map((a) => a.text).join('\n');
    expect(beitrag('schliessanlage-planen')).toContain(LIEFERZEIT_LANG);
    expect(beitrag('schliessanlage-mehrfamilienhaus')).toContain(LIEFERZEIT_LANG);
    expect(vertiefungFuer('welche-schliessanlage-passt').map((a) => a.text).join('\n')).toContain(LIEFERZEIT_LANG);
    expect(tutorials.find((t) => t.slug === 'hs-und-ghs')!.steps.find((s) => s.heading === 'Lieferzeit')?.text).toBe(LIEFERZEIT_LANG);
    expect(SERVICE_FAQ.map((f) => f.answer).join('\n')).toContain(LIEFERZEIT_LANG);
  });

  it('Lieferzeit ist ein Regelfall, verbindlich erst mit dem Angebot', () => {
    expect(LIEFERZEIT_LANG).toContain('in der Regel');
    expect(LIEFERZEIT_LANG).toContain('Verbindlich nennen wir sie Ihnen mit dem Angebot.');
  });
});
