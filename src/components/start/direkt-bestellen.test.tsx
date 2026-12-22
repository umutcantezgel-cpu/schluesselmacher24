import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { abPreisJeSystem } from '@/app/(site)/shop/kategorie-weg';
import { bildAusRegister } from '@/bilder/register';
import { defaults } from '@/lib/data/defaults';
import { formatCents } from '@/lib/format';
import { PREISE_IN_ABSTIMMUNG } from '@/lib/zylindersystem/kern';

import { SCHLIESSPLAN_PFAD, kaufkarten } from '@/components/shop/zylinder-kauf-abschnitt';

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

function props(felder: Partial<DirektBestellenProps> = {}): DirektBestellenProps {
  return {
    anzahlKategorien: 12,
    zylinder: true,
    lead: 'Ohne Termin bestellen oder anfragen',
    bks: defaults.bksPz88(),
    abus: defaults.abusMagtec(),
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
    const abus = abPreisJeSystem(defaults.abusMagtec());
    expect(abus).not.toBeNull();
    expect(html).toContain(`ab ${formatCents(bks as number)}`);
    expect(html).toContain(`ab ${formatCents(abus as number)}`);
    expect(html).not.toContain(PREISE_IN_ABSTIMMUNG);
    expect(html).toContain('href="/bks-pz-88"');
    expect(html).toContain('href="/abus-magtec"');
    expect(html).toContain('href="/gleichschliessende-zylinder/konfigurator"');
    // Gesperrt (Schalter aus, nur im Test): Satz statt Betrag, kein Direktweg.
    const gesperrt = renderToStaticMarkup(<DirektBestellen {...props({ abus: { ...defaults.abusMagtec(), preiseBestaetigt: false } })} />);
    expect(gesperrt).toContain(PREISE_IN_ABSTIMMUNG);
    expect(gesperrt).not.toContain(`ab ${formatCents(abus as number)}`);
    expect(gesperrt).not.toContain('href="/abus-magtec/einzelschliessung"');
  });

  it('ABUS Magtec führt mit freigegebenen Preisen direkt in die Einzelschließung, gleichschließend steht darunter (A-121)', () => {
    const html = renderToStaticMarkup(<DirektBestellen {...props()} />);
    const einzel = html.indexOf('href="/abus-magtec/einzelschliessung"');
    expect(einzel).toBeGreaterThan(-1);
    expect(html.indexOf('href="/abus-magtec/gleichschliessend"')).toBeGreaterThan(einzel);
  });

  it('BKS PZ88 führt zuerst zur Größenwahl, Einzel- und Sperrschließung stehen darunter (A-124)', () => {
    const html = renderToStaticMarkup(<DirektBestellen {...props({ bksAb: 1690 })} />);
    expect(html).toContain('BKS PZ88 Profilzylinder');
    expect(html).toMatch(/href="\/bks-pz-88"[^>]*>Größe wählen</);
    expect(html).toContain('href="/bks-pz-88#weitere"');
    expect(html).toContain(`ab ${formatCents(1690)}`);
    // Ohne Ab-Preis der Seite und ohne Freigabe der Preisliste führt „Zusammenstellen“ zur Seite, ohne Direktweg und Betrag.
    const ohne = renderToStaticMarkup(
      <DirektBestellen {...props({ bks: { ...defaults.bksPz88(), preiseBestaetigt: false }, bksAb: null })} />,
    );
    expect(ohne).not.toContain('Größe wählen');
    expect(ohne).not.toContain('href="/bks-pz-88#weitere"');
    expect(ohne).not.toContain(`ab ${formatCents(1690)}`);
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
    // Ohne Artikel: nur die Zusätze der Systemkarten BKS PZ 88 und ABUS Magtec (freigegeben seit A-121).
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

  it('zeigt „Schließplan selbst anlegen“ als Karte ohne Betrag nach dem Konfigurator, nur mit Karte und sichtbarer Kategorie (A-119, V-03)', () => {
    const [karte] = kaufkarten(['schliessplan'], { bks: defaults.bksPz88(), katalog: defaults.cylinderCatalog() });
    expect(karte).toBeDefined();
    const html = renderToStaticMarkup(<DirektBestellen {...props({ gzAb: 2900, schliessplan: karte })} />);
    expect(html).toContain('Schließplan selbst anlegen');
    expect(html).toContain(`href="${SCHLIESSPLAN_PFAD}"`);
    expect(html).toContain(karte.handlung);
    expect(html.indexOf(`href="${SCHLIESSPLAN_PFAD}"`)).toBeGreaterThan(html.indexOf('href="/gleichschliessende-zylinder/konfigurator"'));
    // Kein Betrag: Der Pflichtzusatz bleibt bei BKS PZ 88, ABUS Magtec und dem Konfigurator.
    expect(html.split('Alle Preise inkl.').length - 1).toBe(3);
    const k08 = bildAusRegister('K08');
    expect(k08).toBeDefined();
    expect(html).toContain(`alt="${k08!.alt}"`);
    // Ohne Karte oder ohne sichtbare Kategorie entfällt sie.
    expect(renderToStaticMarkup(<DirektBestellen {...props({ gzAb: 2900 })} />)).not.toContain(SCHLIESSPLAN_PFAD);
    expect(renderToStaticMarkup(<DirektBestellen {...props({ zylinder: false, codeAb: 490, schliessplan: karte })} />)).not.toContain(
      SCHLIESSPLAN_PFAD,
    );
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
