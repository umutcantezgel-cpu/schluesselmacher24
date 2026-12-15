import { readFileSync } from 'node:fs';
import path from 'node:path';

import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { LeistungsVorlage, type LeistungsVorlageProps } from './leistungs-vorlage';

vi.mock('@/lib/spaet-vorladen', () => ({ SpaetVorladen: () => null }));
vi.mock('@/bilder/register', () => ({
  bildAusRegister: (id: string) =>
    id === 'L11'
      ? {
          id,
          datei: { src: '/kopf-l11.webp', width: 1600, height: 1200, blurDataURL: 'data:image/webp;base64,AA' },
          pfad: 'src/bilder/leistungen/test.webp',
          breite: 1600,
          hoehe: 1200,
          alt: 'Neuer Autoschlüssel auf der Werkbank',
          symbolbild: false,
        }
      : undefined,
}));

const NACHWEIS_TEXT = 'Sie zeigen uns Ihren Ausweis und den Fahrzeugschein.';

const basis: LeistungsVorlageProps = {
  content: null,
  fallback: { headline: 'Autoschlüssel verloren', subline: 'Wir fertigen einen Ersatzschlüssel.', intro: 'Prüfen Sie zuerst, was noch da ist.' },
  eyebrow: 'Leistung',
  crumbs: [
    { href: '/autoschluessel', label: 'Autoschlüssel' },
    { href: '/autoschluessel/schluesselverlust', label: 'Schlüsselverlust' },
  ],
  image: { motif: 'Werkstattfoto', ratio: '4/3', stelle: 'autoschluessel-schluesselverlust' },
  kopfbild: 'L11',
  what: { title: 'Was wir machen', paragraphs: ['Wir fräsen den Bart und lernen den Schlüssel an.'] },
  when: { title: 'Was noch da ist', items: [{ title: 'Es funktioniert noch ein Schlüssel', body: 'Dann ist der Aufwand geringer.' }] },
  need: {
    title: 'Was wir von Ihnen brauchen',
    items: [
      { title: 'Fahrzeugdaten', body: 'Marke, Modell und Baujahr.' },
      { title: 'Ihr Nachweis beim Termin', body: NACHWEIS_TEXT },
    ],
    note: 'Ihre Unterlagen werden nur für diesen Vorgang verwendet.',
  },
  boundary: { title: 'Was nicht dazugehört', items: [{ title: 'Fahrzeugöffnung ist eine eigene Leistung', body: 'Dafür gibt es eine eigene Seite.' }] },
  faq: [{ question: 'Was ist, wenn ich den Schlüssel wiederfinde?', answer: 'Sagen Sie uns bitte Bescheid.' }],
  next: {
    title: 'Der nächste Schritt',
    lead: 'Geben Sie Ihr Fahrzeug an.',
    primary: { href: '/autoschluessel/anfrage?leistung=ersatz-bei-verlust', label: 'Termin anfragen' },
    secondary: { href: '/autoschluessel/marken', label: 'Fahrzeug nachschlagen' },
  },
  related: [{ href: '/autoschluessel/nachmachen', label: 'Autoschlüssel nachmachen', description: 'Zweitschlüssel im Überblick' }],
};

const ablauf = [
  { titel: 'Fahrzeug wählen', text: 'Marke und Modell angeben.' },
  { titel: 'Unterlagen hochladen', text: 'Fotos und Fahrzeugschein.' },
];

const ratgeber = [
  { bildId: 'R01' as const, titel: 'Autoschlüssel verloren', href: '/ratgeber/autoschluessel-verloren-was-tun', text: 'Was Sie tun.' },
  { bildId: 'R11' as const, titel: 'Angaben im Fahrzeugschein', href: '/tutorials/angaben-im-fahrzeugschein', text: 'Wo was steht.' },
  { bildId: 'R10' as const, titel: 'Autoschlüssel fotografieren', href: '/tutorials/autoschluessel-richtig-fotografieren', text: 'So geht es.' },
  { bildId: 'R02' as const, titel: 'Kopie oder Programmierung', href: '/ratgeber/unterschied-kopie-und-programmierung', text: 'Der Unterschied.' },
];

const html = (props: Partial<LeistungsVorlageProps> = {}) => renderToStaticMarkup(<LeistungsVorlage {...basis} {...props} />);

/** Flächen der Sektionen in Reihenfolge (`bg-surface` oder `bg-surface-muted`). */
const flaechen = (markup: string) =>
  [...markup.matchAll(/<section[^>]*class="[^"]*\b(bg-surface-muted|bg-surface)\b[^"]*"/g)].map((treffer) => treffer[1]);

describe('LeistungsVorlage (Fusionslauf T3; Dokument 09, Abschnitte 2.2 bis 2.7)', () => {
  it('hat genau eine H1, das Kopfbild aus dem Register im Kopf und keine Mono-Ziffern', () => {
    const markup = html({ ablauf, ratgeber });
    expect(markup.match(/<h1/g)).toHaveLength(1);
    const img = markup.match(/<img [^>]*>/g) ?? [];
    const kopfbild = img[0] ?? '';
    expect(kopfbild).toContain('alt="Neuer Autoschlüssel auf der Werkbank"');
    expect(kopfbild).toContain('loading="eager"');
    expect(markup.indexOf(kopfbild)).toBeLessThan(markup.indexOf('<h1'));
    // Höchstens ein Bild mit hoher Priorität je Seite (Dokument 09, Abschnitt 2.8); React setzt dazu einen Vorlade-Hinweis.
    expect(img.filter((tag) => /fetchPriority="high"/i.test(tag))).toHaveLength(1);
    expect(markup.match(/<link rel="preload" as="image"/g)?.length ?? 0).toBeLessThanOrEqual(1);
    expect(markup).not.toMatch(/font-mono|>0[1-9]</);
    expect(markup).not.toContain('Häufige Fragen<');
  });

  it('zeigt ein Foto der Bildstelle vor dem Registerbild; ohne beides keinen Bildrahmen im Kopf', () => {
    const foto = html({ image: { ...basis.image, bild: { url: '/api/medien/file/werkstatt.jpg', alt: 'Werkstattfoto', width: 1200, height: 900 } } });
    expect(foto).toContain('alt="Werkstattfoto"');
    expect(foto).not.toContain('kopf-l11');
    const ohne = html({ kopfbild: undefined });
    expect(ohne).not.toContain('<img');
    expect(ohne).not.toContain('lg:grid-cols-[minmax(0,609px)_minmax(0,503px)]');
  });

  it('setzt den Nachweis genau einmal als Kasten direkt unter den Kopf und nimmt ihn aus „Was wir brauchen“ (R13)', () => {
    const markup = html();
    expect(markup.match(/data-nachweis=""/g)).toHaveLength(1);
    expect(markup.match(new RegExp(NACHWEIS_TEXT.replace('.', '\\.'), 'g'))).toHaveLength(1);
    const kopfEnde = markup.indexOf('</header>');
    const kasten = markup.indexOf('data-nachweis');
    const ersteSektion = markup.indexOf('<section');
    expect(kasten).toBeGreaterThan(kopfEnde);
    expect(kasten).toBeLessThan(ersteSektion);
    expect(markup).toMatch(/data-nachweis=""[^>]*><div class="[^"]*border-l-4 border-accent[^"]*"/);
    expect(markup).toContain('Fahrzeugdaten');
  });

  it('nimmt einen ausdrücklich übergebenen Nachweistext und lässt „Was wir brauchen“ dann vollständig', () => {
    const markup = html({ nachweis: { title: 'Ohne Nachweis keine Öffnung', body: 'Wir öffnen nur mit Nachweis.' } });
    expect(markup.match(/data-nachweis=""/g)).toHaveLength(1);
    expect(markup).toContain('Ohne Nachweis keine Öffnung');
    expect(markup).toContain(NACHWEIS_TEXT);
  });

  it('zeigt den Ablauf nur aus der Rubrik als Schrittliste ohne Pillen darüber; ohne Ablauf keine Liste (R4, A-177)', () => {
    const mit = html({ ablauf });
    expect(mit).toContain('id="ablauf"');
    expect(mit).toMatch(/<ul class="max-w-\[797px\] space-y-5">/);
    expect(mit).not.toMatch(/<ol class="flex flex-wrap gap-2/);
    expect(mit).toContain('<span class="sr-only">Schritt 1: </span>Fahrzeug wählen');
    const ohne = html();
    expect(ohne).not.toContain('id="ablauf"');
    expect(ohne).not.toMatch(/<ul class="max-w-\[797px\] space-y-5">/);
  });

  it('wechselt die Flächen je Sektion; zwei gleiche Flächen stehen nie nebeneinander', () => {
    for (const markup of [html(), html({ ablauf, ratgeber }), html({ ablauf, funktion: <figure />, children: <p>Zusatz</p> }), html({ faq: [] })]) {
      const folge = flaechen(markup);
      expect(folge.length).toBeGreaterThanOrEqual(5);
      expect(folge[0]).toBe('bg-surface-muted');
      folge.slice(1).forEach((flaeche, index) => expect(flaeche, folge.join(' ')).not.toBe(folge[index]));
    }
  });

  it('zeigt höchstens drei Ratgeber-Karten und keinen Ratgeber-Abschnitt ohne Beiträge', () => {
    const mit = html({ ratgeber });
    expect(mit).toContain('id="ratgeber-titel"');
    expect(mit).toContain('/ratgeber/autoschluessel-verloren-was-tun');
    expect(mit).toContain('/tutorials/autoschluessel-richtig-fotografieren');
    expect(mit).not.toContain('/ratgeber/unterschied-kopie-und-programmierung');
    expect(html()).not.toContain('ratgeber-titel');
  });

  it('schließt mit einem Kasten, der sich von seiner Fläche abhebt: Hauptknopf und Textlink, darunter „Passend dazu“', () => {
    const markup = html();
    const abschluss = markup.slice(markup.lastIndexOf('<section'));
    const flaeche = abschluss.match(/<section[^>]*class="[^"]*\b(bg-surface-muted|bg-surface)\b/)?.[1];
    const kasten = abschluss.match(/data-abschluss="" class="[^"]*\b(bg-surface-muted|bg-surface)\b/)?.[1];
    expect(flaeche).toBeDefined();
    expect(kasten).toBeDefined();
    expect(kasten).not.toBe(flaeche);
    expect(abschluss).toContain('rounded-karte');
    expect(abschluss).toContain('href="/autoschluessel/anfrage?leistung=ersatz-bei-verlust"');
    // Der zweite Weg ist ein Textlink, kein zweiter gleichrangiger Knopf.
    expect(abschluss).toMatch(/<a [^>]*class="[^"]*underline[^"]*" href="\/autoschluessel\/marken">/);
    expect(abschluss.indexOf('Passend dazu')).toBeGreaterThan(abschluss.indexOf('data-abschluss'));
    expect(abschluss).not.toContain('class="eyebrow"');
  });
});

describe('Leistungsseiten der Autoschlüssel nutzen die Vorlage mit Kopfbild, Ablauf und Nachweis (Dokument 09, Abschnitt 3.2)', () => {
  const SEITEN: Record<string, string> = {
    nachmachen: 'L08',
    programmieren: 'L09',
    kopieren: 'L06',
    funkschluessel: 'L04',
    'smart-key': 'L12',
    'schluesselbart-fraesen': 'L10',
    schluesselverlust: 'L11',
    fahrzeugoeffnung: 'L14',
  };

  it.each(Object.entries(SEITEN))('/autoschluessel/%s: Kopfbild %s, Ablauf der Rubrik, genau ein Nachweistext', (seite, kopf) => {
    const quelle = readFileSync(path.join(process.cwd(), 'src/app/(site)/autoschluessel', seite, 'page.tsx'), 'utf8');
    expect(quelle).toContain('<LeistungsArtikel');
    expect(quelle).toContain(`kopfbild="${kopf}"`);
    expect(quelle).toContain('ablaufRubrik="autoschluessel"');
    const eintraege = quelle.match(/title: 'Ihr Nachweis\b/g)?.length ?? 0;
    const ausdruecklich = quelle.match(/\bnachweis=\{\{/g)?.length ?? 0;
    expect(eintraege + ausdruecklich).toBe(1);
  });
});
