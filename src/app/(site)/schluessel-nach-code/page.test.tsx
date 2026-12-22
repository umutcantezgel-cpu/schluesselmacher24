import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import codeLinesJson from '../../../../content/code-lines.json';
import seiten from '../../../../content/seo.json';
import { pages } from '@/lib/data/defaults/content';
import type { CodeLine, PageContent, Verfuegbarkeit } from '@/lib/types';

/* Übersicht „Schlüssel nach Code“ (FA-INHALT-03I, L-14 bis L-16, L-21, L-22): Der Kopf beschreibt den
 * Direktkauf nur, wenn mindestens ein Produkt lieferbar ist; der Leerzustand sagt nur, was heute gilt.
 * Erfundene Testdaten aus den Musterlinien (G4). */

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/schluessel-nach-code',
  useSearchParams: () => new URLSearchParams(),
}));

const zustand: { lines: CodeLine[]; page: PageContent | null } = { lines: [], page: null };

vi.mock('@/lib/data', async () => {
  const { defaults } = await import('@/lib/data/defaults');
  return {
    getRubrik: async (id: string) => defaults.rubriken().find((r) => r.id === id) ?? null,
    getPageContent: async () => zustand.page,
    getCodeLines: async () => zustand.lines,
    getSettings: async () => defaults.settings(),
    getGuide: async () => null,
    getHersteller: async () => defaults.hersteller(),
    getKategorien: async () => defaults.kategorien(),
    // Tutorial-Hinweis der Seite (FA-INHALT-01B): hier ohne zugeordnetes Tutorial.
    getTutorialsFuer: async () => [],
  };
});

const { default: Seite, generateMetadata } = await import('./page');

const MUSTER = (codeLinesJson as CodeLine[]).slice(0, 3);
const mit = (...staende: Verfuegbarkeit[]): CodeLine[] =>
  staende.map((availability, i) => ({ ...MUSTER[i], example: false, manufacturer: 'Testwerk', availability }));

async function seite(): Promise<string> {
  return renderToStaticMarkup(await Seite()).replace(/\s+/g, ' ');
}

describe('Übersicht Schlüssel nach Code', () => {
  beforeEach(() => {
    zustand.lines = [];
    zustand.page = null;
  });

  it('nennt Haustür, Briefkasten, Vorhangschloss und Spind in der Unterzeile mit und ohne Codeprodukte, in der Suchbeschreibung mit lieferbaren (REQ-12)', async () => {
    const gepflegt = (seiten as unknown as PageContent[]).find((s) => s.route === 'schluessel-nach-code')!;
    const vorgabe = pages().find((s) => s.route === 'schluessel-nach-code')!;
    for (const page of [gepflegt, vorgabe, null]) {
      zustand.page = page;
      for (const staende of [[], ['lieferbar'], ['auf-anfrage']] as Verfuegbarkeit[][]) {
        zustand.lines = mit(...staende);
        const fall = `${page ? 'gepflegt' : 'Rückfall'} · ${staende.join() || 'ohne Produkte'}`;
        const kopf = (await seite()).split('</h1>')[1].slice(0, 700);
        const beschreibung = String((await generateMetadata()).description);
        expect(kopf, fall).toContain('Haustür (Profilzylinder');
        for (const schloss of ['Haustür', 'Briefkasten', 'Vorhangschloss', 'Spind']) {
          expect(kopf, fall).toContain(schloss);
          // Ohne lieferbares Produkt nennt die Suchbeschreibung kein Sortiment (beispiele-oeffentlich.test.ts).
          expect(beschreibung.includes(schloss), `${fall} · ${schloss}`).toBe(staende.includes('lieferbar'));
        }
        expect(kopf + beschreibung, fall).not.toContain('Möbel');
        expect([...beschreibung].length, fall).toBeGreaterThanOrEqual(120);
        expect([...beschreibung].length, fall).toBeLessThanOrEqual(160);
      }
    }
  });

  it('bittet ohne Produkte um drei freiwillige Fotos wie die Code-Anfrage selbst (REQ-16)', async () => {
    const html = await seite();
    expect(html).toContain('Drei Fotos Ihres Schlüssels helfen uns, sind aber freiwillig.');
    expect(html).not.toContain('Ein Foto von Schlüssel oder Schloss');
  });

  it('mit einem lieferbaren Produkt: Direktkauf im Kopf', async () => {
    zustand.lines = mit('nicht-lieferbar', 'lieferbar');
    const html = await seite();
    expect(html).toContain('Code eingeben, Stückzahl wählen, bestellen.');
    expect(html).toContain('Nach Code bestellen');
    expect(html).not.toContain('Bestellen können Sie hier zurzeit nicht.');
  });

  it('mit Produkten, aber keinem lieferbaren: Kopf „Auf Anfrage“, Anfrage-Fassung, Knopf „Schlüssel finden“', async () => {
    for (const staende of [['auf-anfrage', 'nicht-lieferbar'], ['nicht-lieferbar', 'nicht-lieferbar']] as Verfuegbarkeit[][]) {
      zustand.lines = mit(...staende);
      const html = await seite();
      expect(html, staende.join()).toContain('Auf Anfrage');
      expect(html, staende.join()).toContain('Bestellen können Sie hier zurzeit nicht. Fragen Sie uns mit Ihrem Code an. Wir prüfen ihn und melden uns.');
      expect(html, staende.join()).not.toContain('Code eingeben, Stückzahl wählen, bestellen.');
      expect(html, staende.join()).not.toContain('Nach Code bestellen');
      expect(html, staende.join()).toContain('Schlüssel finden');
    }
  });

  it('ohne lieferbares Produkt: kein Kaufablauf, sondern die Schritte der Anfrage', async () => {
    for (const staende of [[], ['auf-anfrage', 'nicht-lieferbar'], ['nicht-lieferbar']] as Verfuegbarkeit[][]) {
      zustand.lines = mit(...staende);
      const html = await seite();
      expect(html, staende.join()).not.toContain('Stückzahl wählen, bezahlen');
      expect(html, staende.join()).not.toContain('Vom Code zum fertigen Schlüssel');
      expect(html, staende.join()).toContain('Vom Code zur Anfrage');
      expect(html, staende.join()).toContain('Heute beginnt alles mit Ihrer Anfrage.');
      // Berechtigungsnachweis auch im Anfrageweg (R13).
      expect(html, staende.join()).toContain('Sie bestätigen, dass Sie den Schlüssel nachmachen lassen dürfen.');
    }
  });

  it('zeigt mit und ohne Produkte die vier Schlösser als Bild, nie einen leeren Rahmen (REQ-19)', async () => {
    for (const staende of [[], ['lieferbar']] as Verfuegbarkeit[][]) {
      zustand.lines = mit(...staende);
      const html = await seite();
      const reihe = html.slice(html.indexOf('Typische Schlösser mit Code'), html.indexOf('Symbolbilder'));
      expect([...reihe.matchAll(/data-medienplatz="(M\d{2})"/g)].map((m) => m[1]), staende.join()).toEqual(['M01', 'M02', 'M03', 'M04']);
      expect(reihe.match(/<img [^>]*alt="[^"]+"/g), staende.join()).toHaveLength(4);
      for (const name of ['Haustür', 'Briefkasten', 'Vorhangschloss', 'Spind']) expect(reihe).toContain(`>${name}</p>`);
      expect(html.split('Typische Schlösser mit Code')).toHaveLength(2);
    }
  });

  it('mit lieferbarem Produkt: Kaufablauf aus den Rubrikdaten', async () => {
    zustand.lines = mit('lieferbar');
    const html = await seite();
    expect(html).toContain('Vom Code zum fertigen Schlüssel');
    expect(html).toContain('Stückzahl wählen, bezahlen');
    expect(html).not.toContain('Heute beginnt alles mit Ihrer Anfrage.');
  });

  it('Suchtitel und -beschreibung: Anfrage-Fassung, solange kein Produkt lieferbar ist', async () => {
    zustand.lines = mit('lieferbar', 'auf-anfrage');
    const direkt = await generateMetadata();
    expect(String(direkt.description)).toContain('Stückzahl wählen, bestellen');
    for (const staende of [[], ['auf-anfrage'], ['nicht-lieferbar', 'auf-anfrage']] as Verfuegbarkeit[][]) {
      zustand.lines = mit(...staende);
      const meta = await generateMetadata();
      expect(meta.title, staende.join()).toBe('Schlüssel nach Code anfragen');
      expect(String(meta.description), staende.join()).not.toMatch(/bestellen|Stückzahl/);
      expect([...String(meta.description)].length).toBeGreaterThanOrEqual(120);
      expect([...String(meta.description)].length).toBeLessThanOrEqual(160);
    }
  });

  it('Herstellerliste: „Produkt/Produkte“ statt „Linie“, ohne „und Preisen“', async () => {
    zustand.lines = mit('lieferbar', 'auf-anfrage');
    const html = await seite();
    expect(html).toContain('Für jeden Hersteller gibt es eine eigene Seite mit seinen Systemen und Codes.');
    expect(html).toMatch(/2 Produkte/);
    expect(html).not.toMatch(/Linien?\b/);
  });

  it('Herstellerkacheln (M3-T01): über der Liste, mit Systemen und Ab-Preis nur aus lieferbaren Produkten', async () => {
    const [a, b, c] = mit('lieferbar', 'nicht-lieferbar', 'auf-anfrage');
    zustand.lines = [
      { ...a, system: 'Alpha', priceCents: 1290 },
      { ...b, system: 'Beta', priceCents: 900 },
      { ...c, manufacturer: 'Zweitwerk', system: 'Gamma', priceCents: 700 },
    ];
    const html = await seite();
    expect(html.indexOf('Schlüssel nach Hersteller')).toBeGreaterThan(-1);
    expect(html.indexOf('Schlüssel nach Hersteller')).toBeLessThan(html.indexOf('Passenden Schlüssel finden'));
    expect(html).toContain('href="/schluessel-nach-code/hersteller/testwerk"');
    expect(html).toContain('href="/schluessel-nach-code/hersteller/zweitwerk"');
    expect(html.replace(/<[^>]+>/g, '')).toContain('2 Produkte · 2 Systeme');
    expect(html).toContain('Alpha, Beta');
    // Ab-Preis nur aus lieferbaren Produkten (R9): 12,90 € statt 9,00 €; Zweitwerk ganz ohne Betrag.
    expect(html).toMatch(/ab 12,90\s€/);
    expect(html).not.toMatch(/ab 9,00\s€|ab 7,00\s€/);
  });

  it('zeigt die Fundstelle mit Zeichnung, Briefkasten-Satz und rotem Haftungshinweis, mit und ohne Produkte (REQ-20, REQ-21)', async () => {
    for (const lines of [[], mit('lieferbar')]) {
      zustand.lines = lines;
      const html = await seite();
      expect(html).toContain('Wo steht der Code?');
      expect(html).toContain('aria-label="Wo steht die Schlüsselnummer?"');
      expect(html.split('Bei Briefkästen klebt der Code oft innen im Briefkasten.')).toHaveLength(2);
      const hinweis = html.slice(html.indexOf('id="briefkasten-hinweis"'));
      expect(hinweis.slice(0, 400)).toMatch(/bg-danger-soft[^"]*text-danger/);
      expect(hinweis).toContain('Wir haften nicht, wenn der Code auf dem Aufkleber im Briefkasten nicht passt.');
    }
  });

  it('ohne Produkte: keine Herstellerkacheln (A-046)', async () => {
    const html = await seite();
    expect(html).not.toContain('Schlüssel nach Hersteller');
  });

  it('ohne Produkte: keine Zusage eines künftigen Direktkaufs', async () => {
    const html = await seite();
    expect(html).toContain('Direkt bestellen können Sie hier derzeit nicht.');
    expect(html).toContain('Wir prüfen Ihren Code auf Anfrage.');
    expect(html).toContain('Heute beginnt alles mit Ihrer Anfrage. Wir prüfen Ihren Code und melden uns mit einem Angebot oder einer Rückfrage.');
    expect(html).not.toMatch(/sobald|bis dahin|noch nicht/i);
  });
});
