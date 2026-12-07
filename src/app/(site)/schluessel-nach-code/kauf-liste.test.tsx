import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import codeLinesJson from '../../../../content/code-lines.json';
import type { CodeLine, ShopHersteller } from '@/lib/types';
import { nachHerstellerUndSystem } from '@/lib/codelinie';
import { staffelZeile, trefferZeile } from '@/lib/codelinie-texte';
import { formatCents } from '@/lib/format';

/* Kaufliste der Codelinien (A-110, Plan E1-04): Kaufspalte je Zeile, Trefferzeile, Schalter „Nur lieferbare“,
 * Code aus der Adresse. Erfundene Testdaten (G4). Die Adressübernahme im Browser testet kauf-liste-adresse.test.tsx. */

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/schluessel-nach-code',
  useSearchParams: () => new URLSearchParams(),
}));

const { ShopListe, codeAusSuchparametern, codeTrefferZuerst } = await import('./shop-liste');

const LINIEN = codeLinesJson as CodeLine[];
const linie = (id: string, felder: Partial<CodeLine> = {}): CodeLine => ({ ...LINIEN.find((l) => l.id === id)!, example: false, ...felder });
const STAMM: ShopHersteller[] = [
  { id: 'testwerk', slug: 'testwerk', name: 'Testwerk', einsatz: '', angeboten: true, reihenfolge: 10 },
  { id: 'musterbau', slug: 'musterbau', name: 'Musterbau', einsatz: '', angeboten: true, reihenfolge: 20 },
];

/** Die Kaufzeilen aus dem Markup: jeder Link mit dem Raster der Kaufzeile (72 px hoch). */
function kaufZeilen(html: string): string[] {
  return html.match(/<a [^>]*min-h-\[4\.5rem\][\s\S]*?<\/a>/g) ?? [];
}

const LIEFERBAR = linie('ms-01', { manufacturerId: 'testwerk', system: 'A', priceCents: 800, maxQty: 10, bulkPrices: [{ minQty: 3, priceCents: 440 }] });
const NICHT_LIEFERBAR = linie('ms-03', { manufacturerId: 'testwerk', system: 'B', availability: 'nicht-lieferbar' });
const AUF_ANFRAGE = linie('ms-04', { manufacturerId: 'testwerk', system: 'C', availability: 'auf-anfrage' });

describe('Kaufzeile: ein Link, keine Bedienelemente darin (R13)', () => {
  it('jede Linie ist genau ein Link zur Produktseite, ohne Knopf, Feld oder zweiten Link', () => {
    const html = renderToStaticMarkup(<ShopListe lines={[LIEFERBAR, NICHT_LIEFERBAR, AUF_ANFRAGE]} hersteller={STAMM} />);
    const zeilen = kaufZeilen(html);
    expect(zeilen).toHaveLength(3);
    for (const zeile of zeilen) {
      expect(zeile.match(/<a /g), zeile).toHaveLength(1);
      expect(zeile).not.toMatch(/<(button|input|select|textarea)[\s>]/);
    }
    expect(zeilen[0]).toContain(`href="/schluessel-nach-code/${LIEFERBAR.slug}"`);
  });
});

describe('Kaufspalte lieferbarer Linien', () => {
  const [zeile] = kaufZeilen(
    renderToStaticMarkup(<ShopListe lines={[LIEFERBAR]} hersteller={STAMM} />),
  );

  it('Preis je Stück fett mit tabellarischen Ziffern und dem Zusatz „je Stück“', () => {
    expect(zeile).toContain(formatCents(800));
    expect(zeile).toMatch(/text-lead font-bold tabular-nums[^"]*">[^<]*<\/span>/);
    expect(zeile).toContain('je Stück');
  });

  it('die gültige Staffel nennt den Betrag: „ab 3 Stück je 4,40 €“', () => {
    expect(staffelZeile({ minQty: 3, priceCents: 440 })).toBe(`ab 3\u00a0Stück je ${formatCents(440)}`);
    expect(zeile).toContain(staffelZeile({ minQty: 3, priceCents: 440 }));
  });

  it('sichtbarer Weg „Code eingeben“ mit Pfeil, nicht „Details ansehen“', () => {
    expect(zeile).toContain('Code eingeben');
    expect(zeile).not.toContain('Details ansehen');
    expect(zeile).toContain('<svg');
  });

  it('die Lieferzeit steht nur mit gepflegtem Feld in der Zeile', () => {
    expect(zeile).not.toContain('Lieferzeit');
    const mitZeit = kaufZeilen(
      renderToStaticMarkup(<ShopListe lines={[linie('ms-01', { manufacturerId: 'testwerk', deliveryTime: '2 bis 4 Werktage' })]} hersteller={STAMM} />),
    )[0];
    expect(mitZeit).toContain('Lieferzeit 2 bis 4 Werktage');
  });
});

describe('Staffel nur mit einer Stufe, die gilt und wirklich günstiger ist', () => {
  it('ohne gültige Stufe steht kein Staffelbetrag in der Zeile', () => {
    for (const bulkPrices of [
      [{ minQty: 20, priceCents: 600 }], // über der Höchstmenge
      [{ minQty: 3, priceCents: 900 }], // nicht günstiger
      [{ minQty: 1, priceCents: 700 }], // ab 1 Stück ist keine Staffel
    ]) {
      const [zeile] = kaufZeilen(renderToStaticMarkup(<ShopListe lines={[{ ...LIEFERBAR, bulkPrices }]} hersteller={STAMM} />));
      expect(zeile, JSON.stringify(bulkPrices)).not.toMatch(/ab \d+\sStück je/);
    }
  });

  it('nur die erste gültige Stufe, nicht alle', () => {
    const [zeile] = kaufZeilen(
      renderToStaticMarkup(
        <ShopListe lines={[{ ...LIEFERBAR, bulkPrices: [{ minQty: 5, priceCents: 600 }, { minQty: 3, priceCents: 700 }] }]} hersteller={STAMM} />,
      ),
    );
    expect(zeile).toContain(`ab 3\u00a0Stück je ${formatCents(700)}`);
    expect(zeile).not.toContain('ab 5 Stück');
  });
});

describe('Nicht lieferbare Linien: Verfügbarkeit statt Preis (Glyphe und Wort)', () => {
  it('„nicht lieferbar“ zeigt Wort und Status ohne Betrag', () => {
    const [zeile] = kaufZeilen(renderToStaticMarkup(<ShopListe lines={[NICHT_LIEFERBAR]} hersteller={STAMM} />));
    expect(zeile).toContain('Derzeit nicht lieferbar');
    // Glyphe und Wort stehen zusammen in der Zeile; die Zeile selbst ist keine Live-Region (Befund Gegenprüfung).
    expect(zeile).toMatch(/<svg[^>]*>[\s\S]*Derzeit nicht lieferbar<\/span>/);
    expect(zeile).not.toContain('role="status"');
    expect(zeile).not.toMatch(/<p[\s>]/);
    expect(zeile).not.toMatch(/\d+,\d{2}\s?€/);
    expect(zeile).not.toContain('je Stück');
    expect(zeile).not.toContain('Code eingeben');
    expect(zeile).toContain('Details ansehen');
  });

  it('„auf Anfrage“ zeigt das Wort „Auf Anfrage“', () => {
    const [zeile] = kaufZeilen(renderToStaticMarkup(<ShopListe lines={[AUF_ANFRAGE]} hersteller={STAMM} />));
    expect(zeile).toContain('Auf Anfrage');
    expect(zeile).not.toMatch(/\d+,\d{2}\s?€/);
  });
});

describe('Bild und Zeilenhöhe', () => {
  it('Bild 56 px am Telefon, 64 px ab 640 px; Zeile mindestens 72 px hoch; Raster für Telefon und Desktop', () => {
    const [zeile] = kaufZeilen(renderToStaticMarkup(<ShopListe lines={[LIEFERBAR]} hersteller={STAMM} />));
    expect(zeile).toMatch(/class="[^"]*\bw-14\b[^"]*\bsm:w-16\b/);
    expect(zeile).toMatch(/min-h-\[4\.5rem\]/);
    expect(zeile).toMatch(/grid-cols-\[auto_minmax\(0,1fr\)\]/);
    expect(zeile).toMatch(/md:grid-cols-\[auto_minmax\(0,1fr\)_11rem\]/);
  });

  it('ohne Produktfoto steht die Fach-Glyphe in der ruhigen Fläche, kein Platzhalterbild', () => {
    const [zeile] = kaufZeilen(renderToStaticMarkup(<ShopListe lines={[LIEFERBAR]} hersteller={STAMM} />));
    expect(zeile).toContain('bg-surface-muted');
    expect(zeile).not.toContain('<img');
  });
});

describe('Trefferzeile und Schalter „Nur lieferbare“', () => {
  it('„8 Codelinien“, bei einem Treffer „1 Codelinie“, mit eingeengtem Bestand „2 von 12 Codelinien“', () => {
    expect(trefferZeile(8)).toBe('8 Codelinien');
    expect(trefferZeile(1)).toBe('1 Codelinie');
    expect(trefferZeile(0)).toBe('0 Codelinien');
    expect(trefferZeile(2, 12)).toBe('2 von 12 Codelinien');
    expect(trefferZeile(1, 12)).toBe('1 von 12 Codelinien');
  });

  it('die Liste zählt ihre Zeilen in der Trefferzeile und lässt den Bestand weg, solange nichts eingeengt ist', () => {
    const html = renderToStaticMarkup(<ShopListe lines={[LIEFERBAR, NICHT_LIEFERBAR, AUF_ANFRAGE]} hersteller={STAMM} />);
    expect(html).toContain('3 Codelinien');
    expect(html).not.toContain(' von 3 ');
    const einer = renderToStaticMarkup(<ShopListe lines={[LIEFERBAR]} hersteller={STAMM} />);
    expect(einer).toMatch(/>1 Codelinie</);
  });

  it('das Ankreuzfeld „Nur lieferbare“ hat eine 44-px-Trefferfläche und ist zunächst nicht gesetzt', () => {
    const html = renderToStaticMarkup(<ShopListe lines={[LIEFERBAR]} hersteller={STAMM} />);
    expect(html).toMatch(/<label [^>]*min-h-touch[^>]*>[\s\S]*?Nur lieferbare<\/label>/);
    expect(html).toMatch(/<input type="checkbox"[^>]*\/>/);
    expect(html).not.toMatch(/<input type="checkbox"[^>]*checked/);
  });
});

describe('Code aus der Adresse (A-110, E1-10)', () => {
  it('übernimmt den Wert von ?code= und kürzt Leerraum am Rand', () => {
    expect(codeAusSuchparametern('?code=C214')).toBe('C214');
    expect(codeAusSuchparametern('?code=%20C2%2014%20')).toBe('C2 14');
    expect(codeAusSuchparametern('?weg=1&code=0812')).toBe('0812');
  });

  it('ohne, leer, nur Leerraum oder über 40 Zeichen ergibt sich nichts', () => {
    expect(codeAusSuchparametern('')).toBeNull();
    expect(codeAusSuchparametern('?foo=1')).toBeNull();
    expect(codeAusSuchparametern('?code=')).toBeNull();
    expect(codeAusSuchparametern('?code=%20%20')).toBeNull();
    expect(codeAusSuchparametern(`?code=${'A'.repeat(41)}`)).toBeNull();
    expect(codeAusSuchparametern(`?code=${'A'.repeat(40)}`)).toBe('A'.repeat(40));
  });
});

describe('Passende Codelinien stehen oben (A-110)', () => {
  const musterbau = linie('ms-01', { manufacturerId: 'musterbau', system: 'M 2' });
  const t1a = linie('ms-02', { manufacturerId: 'testwerk', system: 'T 1' });
  const t1b = linie('ms-03', { manufacturerId: 'testwerk', system: 'T 1' });
  const t0 = linie('ms-04', { manufacturerId: 'testwerk', system: 'T 0' });
  const alle = [t1a, t1b, t0, musterbau];
  const namen = (gruppen: ReturnType<typeof nachHerstellerUndSystem>) => gruppen.map((g) => g.name);

  it('ohne Treffer bleibt die Reihenfolge der Stammliste', () => {
    const basis = nachHerstellerUndSystem(alle, STAMM);
    expect(codeTrefferZuerst(basis, new Set())).toEqual(basis);
    expect(namen(basis)).toEqual(['Testwerk', 'Musterbau']);
  });

  it('eine Gruppe mit Treffer rückt vor die Gruppen davor', () => {
    const sortiert = codeTrefferZuerst(nachHerstellerUndSystem(alle, STAMM), new Set([musterbau.id]));
    expect(namen(sortiert)).toEqual(['Musterbau', 'Testwerk']);
  });

  it('innerhalb einer Gruppe rückt das System mit Treffer vor, und die Zeile mit Treffer an den Anfang ihres Systems', () => {
    const sortiert = codeTrefferZuerst(nachHerstellerUndSystem(alle, STAMM), new Set([t1b.id]));
    const testwerk = sortiert.find((g) => g.name === 'Testwerk')!;
    expect(testwerk.systeme.map((s) => s.name)).toEqual(['T 1', 'T 0']);
    expect(testwerk.systeme[0].lines.map((l) => l.id)).toEqual([t1b.id, t1a.id]);
  });
});
