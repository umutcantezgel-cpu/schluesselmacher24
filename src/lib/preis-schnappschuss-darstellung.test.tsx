// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import path from 'node:path';

import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import codeLinesJson from '../../content/code-lines.json';
import type { CodeLine } from '@/lib/types';

/*
 * Preis-Schnappschuss der gerenderten Darstellung (Abschnitt 8.2 von 10-SHOP-KONFIGURATOR-KASSE.md).
 * Vor dem Umbau des Aussehens: Jede Seite liefert ihre Beträge („Zahl, Komma, zwei Ziffern, Euro“) als
 * Mehrfachmenge. Verglichen wird gegen die eingecheckte JSON-Datei. Der Test liest nur Text; Klassen und
 * Aufbau des Markups spielen keine Rolle, damit der Umbau die Beträge nicht berührt.
 *
 * Erfundene Beispieldaten (G4): Die Musterlinie aus content/code-lines.json, die Standardpreise der
 * Voreinstellungen und ein fester Testkorb.
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const SCHNAPPSCHUSS = path.join(__dirname, '__snapshots__', 'preis-schnappschuss-darstellung.json');
const soll: Record<string, string[]> = JSON.parse(readFileSync(SCHNAPPSCHUSS, 'utf8'));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/preis-schnappschuss',
  useSearchParams: () => new URLSearchParams(),
  notFound: () => {
    throw new Error('notFound');
  },
  permanentRedirect: (ziel: string) => {
    throw new Error(`redirect ${ziel}`);
  },
}));

vi.mock('@/lib/data', async () => {
  const { defaults } = await import('@/lib/data/defaults');
  const { sichtbareKategorien } = await import('@/lib/data/shop');
  return {
    getShopKategorien: async () => sichtbareKategorien(defaults.kategorien()),
    getKategorien: async () => defaults.kategorien(),
    getCodeLines: async () => (codeLinesJson as CodeLine[]).map((l) => ({ ...l })),
    getCollection: async (name: string) => (name === 'cylinderCatalog' ? defaults.cylinderCatalog() : []),
    getRubrik: async () => null,
    getSettings: async () => defaults.settings(),
    getGuide: async () => null,
    getHersteller: async () => defaults.hersteller(),
    getBildstellen: async () => ({}),
    getAbusMagtec: async () => defaults.abusMagtec(),
    getBksPz88: async () => defaults.bksPz88(),
    getPageContent: async () => null,
    getTutorialsFuer: async () => [],
  };
});

const { defaults } = await import('@/lib/data/defaults');
const { useCartStore } = await import('@/lib/store/cart');
const { WarenkorbAnsicht } = await import('@/app/(site)/warenkorb/warenkorb-ansicht');
const { default: Shop } = await import('@/app/(site)/shop/page');
const { default: CodeSeite } = await import('@/app/(site)/schluessel-nach-code/[slug]/page');
const { default: Konfigurator } = await import('@/app/(site)/gleichschliessende-zylinder/konfigurator/page');

/** Beträge aus dem sichtbaren Text: Tags zu Leerzeichen, geschützte Leerzeichen und Umbrüche zu einfachem Leerzeichen. */
function betraege(html: string): string[] {
  const text = html
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;|&#xa0;|&#8239;|&#x202f;|&thinsp;/gi, ' ')
    .replace(/[   ]/g, ' ')
    .replace(/\s+/g, ' ');
  return [...text.matchAll(/(?<![\d.,])\d{1,3}(?:\.\d{3})*,\d{2} €/g)].map((m) => m[0]);
}

const sortiert = (liste: string[]) => [...liste].sort();

let behaelter: HTMLDivElement;
let wurzel: Root | null = null;

beforeEach(() => {
  window.localStorage.clear();
  useCartStore.getState().clear();
  // Fester Testkorb: eine Zusammenstellung BKS PZ 88 (Gleichschließung) mit festem Preis. Seit dem Meeting vom
  // 21.12.2026 mit Gefahrenfunktion (REQ-23, 34,90 € je Zylinder) und Zusatzschlüssel zu 7,90 € (REQ-26); darum ist
  // „/warenkorb“ in der Datei bewusst geändert: 2 × 34,90 + 2 × 7,90 = 85,60 €. Acht Schlüssel, davon sechs enthalten
  // (drei je Zylinder, E-01).
  useCartStore.getState().addPz88(
    {
      weg: 'sperr',
      gruppen: [
        {
          uid: 'g1',
          name: 'Haus',
          schluessel: 8,
          zylinder: [{ uid: 'z1', ausfuehrung: 'doppel-gf-beidseitig', aussenMm: 31, innenMm: 31, tuer: 'Haustür', menge: 2 }],
        },
      ],
    },
    2 * 3490 + 2 * 790,
  );
  behaelter = document.createElement('div');
  document.body.appendChild(behaelter);
});

afterEach(() => {
  act(() => wurzel?.unmount());
  wurzel = null;
  behaelter.remove();
  useCartStore.getState().clear();
});

const MUSTER_SLUG = (codeLinesJson as CodeLine[])[0].slug;

describe('Preis-Schnappschuss der gerenderten Darstellung (8.2)', () => {
  it('/shop', async () => {
    const html = renderToStaticMarkup(await Shop());
    const liste = betraege(html);
    // A-110: /shop zeigt seit dem Shop-Umbau Beträge, bewusst geöffnet. Der ab-Preis von BKS PZ 88 kommt aus der
    // verbindlichen Preisliste (A-085) und steht auf den Systemseiten schon sichtbar. ABUS Magtec ist ohne
    // Freigabe und zeigt nur den Satz „Preise in Abstimmung“; das Band „Sofort lieferbar“ hat im Testdatensatz keine Artikel.
    // A-118: Die Kachel des Konfigurators trägt den Ab-Preis aus dem Zylinderkatalog (kleinster bestätigter Grundpreis
    // einer aktiven Bauform, 29,00 € Halbzylinder), wie ihn der Konfigurator selbst an der Bauform nennt. Kein neuer Preis.
    // A-120: Das Band „Sofort bestellbar“ zeigt die Zylinder als einzelne Karten mit eigenem Ab-Preis: BKS PZ 88 Einzel-
    // und Sperrschließung (19,90 €), BKS PZ 88 mit Gefahrenfunktion (34,90 €, wie auf /bks-pz-88), gleichschließende
    // Zylinder (29,00 €) und mit Not- und Gefahrenfunktion (51,00 €, wie im Tutorial seit A-118). Kein neuer Preis.
    // A-121: ABUS Magtec ist freigegeben (Betreiber-Anweisung 09.12.2026); die Kachel trägt den Ab-Preis aus dem
    // Preisraster der Inhaberin vom 28.11.2026 (Halbzylinder 39,90 €), wie ihn /abus-magtec schon in der Tabelle nennt.
    // A-202: Neue Magtec-Preise vom 30.12.2026 sind bis zur Bestätigung durch den Inhaber gesperrt; die Kachel steht
    // wieder ohne Betrag mit „Preise in Abstimmung“.
    expect(soll['/shop']).toEqual(['19,90 €', '19,90 €', '19,90 €', '29,00 €', '29,00 €', '34,90 €', '51,00 €']);
    expect(sortiert(liste)).toEqual(soll['/shop']);
  });

  it('Codeprodukt-Seite des ersten Musterslugs', async () => {
    const html = renderToStaticMarkup(await CodeSeite({ params: Promise.resolve({ slug: MUSTER_SLUG }) }));
    const liste = betraege(html);
    expect(liste.length).toBeGreaterThan(0);
    expect(sortiert(liste)).toEqual(soll['/schluessel-nach-code/[slug]']);
  });

  it('Zylinder-Konfigurator mit Vorbelegung', async () => {
    const html = renderToStaticMarkup(await Konfigurator());
    const liste = betraege(html);
    expect(liste.length).toBeGreaterThan(0);
    expect(sortiert(liste)).toEqual(soll['/gleichschliessende-zylinder/konfigurator']);
  });

  it('Warenkorb mit festem Testkorb', () => {
    act(() => {
      wurzel = createRoot(behaelter);
      wurzel.render(
        <WarenkorbAnsicht
          shipping={defaults.settings().shipping}
          codeLines={[]}
          standardArticles={[]}
          catalog={defaults.cylinderCatalog()}
          pz88={defaults.bksPz88()}
        />,
      );
    });
    const liste = betraege(behaelter.innerHTML);
    expect(liste.length).toBeGreaterThan(0);
    expect(sortiert(liste)).toEqual(soll['/warenkorb']);
  });
});
