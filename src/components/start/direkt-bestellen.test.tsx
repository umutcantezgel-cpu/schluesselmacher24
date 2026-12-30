import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { abPreisJeSystem } from '@/app/(site)/shop/kategorie-weg';
import { bildAusRegister } from '@/bilder/register';
import { defaults } from '@/lib/data/defaults';
import { formatCents } from '@/lib/format';
import { PREISE_IN_ABSTIMMUNG } from '@/lib/zylindersystem/kern';

import { DirektBestellen, type DirektBestellenProps } from './direkt-bestellen';

/* Abschnitt „Direkt bestellen“ der Startseite (A-110, Plan E1-12). Erfundene Testdaten (G4). */

function artikel(i: number) {
  return {
    id: `a${i}`,
    slug: `a${i}`,
    name: `Testartikel ${i}`,
    description: 'Erfundener Artikel für den Test.',
    manufacturer: 'Testfirma',
    priceCents: 1000,
    bulkPrices: [],
    maxQty: 5,
    image: { motif: 'Testartikel', ratio: '1/1' },
    tags: [],
    example: false,
    shippingClass: 'brief',
    availability: 'lieferbar',
  } as unknown as DirektBestellenProps['artikel'][number];
}

/** Preise freigegeben, wie nach der Bestätigung durch den Inhaber; in den Daten stehen sie seit A-202 auf gesperrt. */
const MAGTEC_FREI = { ...defaults.abusMagtec(), preiseBestaetigt: true };

function props(felder: Partial<DirektBestellenProps> = {}): DirektBestellenProps {
  return {
    anzahlKategorien: 12,
    zylinder: true,
    lead: 'Ohne Termin bestellen oder anfragen',
    bks: defaults.bksPz88(),
    abus: MAGTEC_FREI,
    fotos: undefined,
    codeAb: undefined,
    artikel: [],
    ...felder,
  };
}

describe('DirektBestellen (A-110)', () => {
  it('zeigt BKS PZ 88 und ABUS Magtec (A-121) mit Ab-Preis; ohne Freigabe steht bei Magtec der Satz, ohne Betrag', () => {
    const html = renderToStaticMarkup(<DirektBestellen {...props()} />);
    const bks = abPreisJeSystem(defaults.bksPz88());
    const abus = abPreisJeSystem(MAGTEC_FREI);
    expect(abus).not.toBeNull();
    expect(html).toContain(`ab ${formatCents(bks as number)}`);
    expect(html).toContain(`ab ${formatCents(abus as number)}`);
    expect(html).not.toContain(PREISE_IN_ABSTIMMUNG);
    expect(html).toContain('href="/bks-pz-88"');
    expect(html).toContain('href="/abus-magtec"');
    expect(html).toContain('href="/gleichschliessende-zylinder/konfigurator"');
    // Auch die dritte Karte hat einen zweiten Weg: Preise und Knöpfe stehen so auf einer Höhe (A-197).
    expect(html).toMatch(/href="\/gleichschliessende-zylinder#bauformen"[^>]*>Bauformen ansehen</);
    // Gesperrt (Schalter aus, nur im Test): Satz statt Betrag, kein Direktweg.
    const gesperrt = renderToStaticMarkup(<DirektBestellen {...props({ abus: { ...defaults.abusMagtec(), preiseBestaetigt: false } })} />);
    expect(gesperrt).toContain(PREISE_IN_ABSTIMMUNG);
    expect(gesperrt).not.toContain(`ab ${formatCents(abus as number)}`);
    expect(gesperrt).not.toContain('href="/abus-magtec/einzelschliessung"');
  });

  it('ABUS Magtec führt mit freigegebenen Preisen direkt in die Einzelschließung, die Sperrschließung steht darunter (A-121, REQ-22)', () => {
    const html = renderToStaticMarkup(<DirektBestellen {...props()} />);
    const einzel = html.indexOf('href="/abus-magtec/einzelschliessung"');
    expect(einzel).toBeGreaterThan(-1);
    expect(html.indexOf('href="/abus-magtec/sperrschliessung"')).toBeGreaterThan(einzel);
    expect(html).toMatch(/href="\/abus-magtec\/sperrschliessung"[^>]*>Sperrschließung</);
  });

  it('BKS PZ88 führt zuerst zur Größenwahl, „Einzeln oder gleichschließend“ steht darunter (A-124, REQ-22)', () => {
    const html = renderToStaticMarkup(<DirektBestellen {...props({ bksAb: 2290 })} />);
    expect(html).toContain('BKS PZ88 Profilzylinder');
    expect(html).toMatch(/href="\/bks-pz-88"[^>]*>Größe wählen</);
    expect(html).toMatch(/href="\/bks-pz-88#weitere"[^>]*>Einzeln oder gleichschließend</);
    expect(html).toContain(`ab ${formatCents(2290)}`);
    // Ohne Ab-Preis der Seite und ohne Freigabe der Preisliste führt „Zusammenstellen“ zur Seite, ohne Direktweg und Betrag.
    const ohne = renderToStaticMarkup(
      <DirektBestellen {...props({ bks: { ...defaults.bksPz88(), preiseBestaetigt: false }, bksAb: null })} />,
    );
    expect(ohne).not.toContain('Größe wählen');
    expect(ohne).not.toContain('href="/bks-pz-88#weitere"');
    expect(ohne).not.toContain(`ab ${formatCents(2290)}`);
  });

  it('der Konfigurator zeigt seinen Ab-Preis mit Pflichtzusatz nur, wenn einer übergeben wird (G9, R9)', () => {
    const ohne = renderToStaticMarkup(<DirektBestellen {...props()} />);
    expect(ohne).not.toContain(`ab ${formatCents(2900)}`);
    const mit = renderToStaticMarkup(<DirektBestellen {...props({ gzAb: 2900 })} />);
    expect(mit).toContain(`ab ${formatCents(2900)}`);
    expect(mit.split('Alle Preise inkl.').length - 1).toBe(3);
  });

  it('„Schlüssel nach Code“ erscheint nur mit einer lieferbaren Codelinie und führt in die Liste', () => {
    expect(renderToStaticMarkup(<DirektBestellen {...props()} />)).not.toContain('Schlüssel nach Code');
    const html = renderToStaticMarkup(<DirektBestellen {...props({ codeAb: 490 })} />);
    expect(html).toContain('Schlüssel nach Code');
    expect(html).toContain(`ab ${formatCents(490)}`);
    expect(html).toContain('href="/schluessel-nach-code"');
  });

  it('der Link „Alle Kategorien im Shop“ trägt die Zahl der Hauptkategorien', () => {
    const html = renderToStaticMarkup(<DirektBestellen {...props({ anzahlKategorien: 12 })} />);
    expect(html).toContain('Alle Kategorien im Shop (12)');
    expect(html).toContain('href="/shop"');
  });

  it('der Pflichtzusatz zu den Preisen steht im Abschnitt nach den Artikelkarten, nur wenn es Artikel gibt (R9, G9)', () => {
    // Ohne Artikel: nur die Zusätze der Systemkarten BKS PZ 88 und ABUS Magtec (freigegeben).
    const ohne = renderToStaticMarkup(<DirektBestellen {...props()} />);
    expect(ohne.split('Alle Preise inkl.').length - 1).toBe(2);
    // Gesperrtes Magtec (nur im Test) trägt keinen Betrag und damit keinen Zusatz.
    const gesperrt = renderToStaticMarkup(<DirektBestellen {...props({ abus: { ...defaults.abusMagtec(), preiseBestaetigt: false } })} />);
    expect(gesperrt.split('Alle Preise inkl.').length - 1).toBe(1);
    // Mit Artikeln kommt ein Zusatz nach der Wischleiste dazu.
    const mit = renderToStaticMarkup(<DirektBestellen {...props({ artikel: [artikel(1)] })} />);
    expect(mit.split('Alle Preise inkl.').length - 1).toBe(3);
    const nachDenArtikeln = mit.slice(mit.lastIndexOf('Testartikel 1'));
    expect(nachDenArtikeln).toContain('Alle Preise inkl.');
  });

  it('zeigt höchstens vier Standardartikel als Artikelkarten', () => {
    const html = renderToStaticMarkup(<DirektBestellen {...props({ artikel: [1, 2, 3, 4, 5, 6].map(artikel) })} />);
    expect(new Set(html.match(/Testartikel \d+/g))).toEqual(new Set(['Testartikel 1', 'Testartikel 2', 'Testartikel 3', 'Testartikel 4']));
  });

  it('zeigt die Systeme und den Konfigurator nur mit sichtbarer Kategorie; ohne Karte entfällt der Abschnitt (Gegenprüfung P9)', () => {
    const ohne = renderToStaticMarkup(<DirektBestellen {...props({ zylinder: false, codeAb: 490 })} />);
    expect(ohne).toContain('Schlüssel nach Code');
    expect(ohne).not.toContain('href="/bks-pz-88"');
    expect(ohne).not.toContain('href="/abus-magtec"');
    expect(ohne).not.toContain('href="/gleichschliessende-zylinder/konfigurator"');
    expect(renderToStaticMarkup(<DirektBestellen {...props({ zylinder: false })} />)).toBe('');
  });

  it('zeigt ohne Produktfoto je Karte ein eigenes Symbolbild: K19, K20 und das Kategoriebild K07', () => {
    const html = renderToStaticMarkup(<DirektBestellen {...props()} />);
    for (const id of ['K19', 'K20', 'K07']) {
      const eintrag = bildAusRegister(id);
      expect(eintrag, id).toBeDefined();
      expect(html).toContain(`alt="${eintrag!.alt}"`);
    }
    expect(html).not.toContain('data-bild-id');
  });

  it('die Code-Karte zeigt ihr Kategoriebild K01 als Symbolbild (A-119)', () => {
    const html = renderToStaticMarkup(<DirektBestellen {...props({ codeAb: 490 })} />);
    const k01 = bildAusRegister('K01');
    expect(k01).toBeDefined();
    expect(html).toContain(`alt="${k01!.alt}"`);
    expect(html).not.toContain('data-bild-id');
  });

  it('führt unter „Direkt bestellen“ nur Wege mit Preis, keinen Weg zu den Schließanlagen (REQ-36)', () => {
    const html = renderToStaticMarkup(<DirektBestellen {...props({ gzAb: 2900 })} />);
    // Pflichtzusatz bei BKS PZ 88, ABUS Magtec und dem Konfigurator: je Karte einer.
    expect(html.split('Alle Preise inkl.').length - 1).toBe(3);
    expect(html.match(/<article/g)).toHaveLength(3);
    expect(html).not.toContain('href="/schliessanlagen');
  });

  it('bringt keine Strukturdaten für Produkte mit', () => {
    const html = renderToStaticMarkup(<DirektBestellen {...props({ codeAb: 490, artikel: [artikel(1)] })} />);
    expect(html).not.toContain('application/ld+json');
  });
});

describe('DirektBestellen: Fläche des Abschnitts (REQ-01)', () => {
  function flaeche(html: string): string[] {
    const tag = html.match(/<section[^>]*aria-labelledby="direkt-titel"[^>]*>/)?.[0] ?? '';
    return (tag.match(/class="([^"]*)"/)?.[1] ?? '').split(/\s+/);
  }

  it('ist standardmäßig hell und wird mit tone="muted" getönt', () => {
    expect(flaeche(renderToStaticMarkup(<DirektBestellen {...props()} />))).toContain('bg-surface');
    expect(flaeche(renderToStaticMarkup(<DirektBestellen {...props({ tone: 'muted' })} />))).toContain('bg-surface-muted');
  });
});
