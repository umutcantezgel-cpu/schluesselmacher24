import 'server-only';

import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { artikelPfad } from '@/lib/artikel';
import { BKS_PZ88_ARTIKEL_ID } from '@/lib/artikel-seiten';
import { gefahrenfunktionen, kurzmass, preisSchluessel, preisTabelle, schliessarten, abPreisCents } from '@/lib/bks-pz88/produkt';
import { formatCents } from '@/lib/format';
import { erreichbarkeit, erreichbarkeitSatz } from '@/lib/erreichbarkeit';
import type { Guide, Rubrik, ServicePage, Settings, StandardArticle, Tutorial, VehicleMake } from '@/lib/types';

import { branchenKarten } from './branchen-karten';
import { dateiZuKarten, type Karte } from './karten';
import {
  anleitungKarten,
  kundenserviceKarten,
  leistungKarten,
  lexikonKarten,
  markenKarten,
  normKarten,
  portalKarten,
  ratgeberKarten,
  rubrikKarten,
  seitenfragenKarten,
  seitenKarten,
  type SeitenEinleitung,
  type SeitenFragen,
} from './wissen';

/* ==========================================================================
   Berater (A-125): das ganze Gedächtnis, auf dem Server zusammengestellt.

   Stufe 1 und 2 aus content/berater (Markdown), Stufe 3 aus den Daten: Preise, Versand und Artikel (A-125)
   und seit A-141 die Inhalte der Seiten (`wissen.ts`). Die Route /ki-berater/wissen liefert die Karten an
   den Browser; dort sucht der Berater ohne Netz. Beträge und Kontaktdaten stehen nur in Karten, die aus den
   Daten entstehen, damit sie zu Shop und Kasse passen.
   ========================================================================== */

const ORDNER = path.join(process.cwd(), 'content', 'berater');

const euro = (cents: number) => formatCents(cents).replace(/ /g, ' ');

/** Stufe 1 und 2 aus den Markdown-Dateien: kern.md und themen/*.md, alphabetisch. */
export function markdownKarten(ordner = ORDNER): Karte[] {
  const karten = dateiZuKarten(readFileSync(path.join(ordner, 'kern.md'), 'utf8'), 'kern.md');
  const themen = path.join(ordner, 'themen');
  let dateien: string[] = [];
  try {
    dateien = readdirSync(themen).filter((d) => d.endsWith('.md')).sort();
  } catch {
    dateien = [];
  }
  for (const datei of dateien) {
    karten.push(...dateiZuKarten(readFileSync(path.join(themen, datei), 'utf8'), `themen/${datei}`));
  }
  return karten;
}

/** Kontakt und Erreichbarkeit (Stufe 1, aus den Einstellungen): Erreichbarkeit nur im Wortlaut (FA-23). */
export function kontaktKarten(settings: Pick<Settings, 'company' | 'reachability'>): Karte[] {
  const c = settings.company;
  const zeilen = [
    `Kontakt: ${c.brandName}, ${c.street}, ${c.postalCode} ${c.city}. Telefon ${c.phone}, E-Mail ${c.email}. Kontaktformular auf der Seite /service-und-termin/kontakt.`,
  ];
  const r = erreichbarkeit(settings);
  zeilen.push(`Erreichbarkeit: ${erreichbarkeitSatz(r)}`);
  return [
    {
      id: 'daten/kontakt',
      stufe: 1,
      titel: 'Kontakt',
      text: zeilen.join('\n'),
      link: '/service-und-termin/kontakt',
      stichworte: ['kontakt', 'telefon', 'anrufen', 'email', 'adresse', 'erreichbar', 'notdienst'],
    },
  ];
}

/** Versandarten (Stufe 3): Name und Preis, und für welche Produkte sie gelten. */
export function versandKarten(settings: Pick<Settings, 'shipping'>): Karte[] {
  const klassen: Record<string, string> = { 'code-schluessel': 'Schlüssel nach Code', zylinder: 'Zylinder', zubehoer: 'Zubehör' };
  const text = settings.shipping
    .map((s) => {
      const fuer = s.productClasses.map((k) => klassen[k] ?? k).join(', ');
      return `${s.label}: ${s.priceCents > 0 ? euro(s.priceCents) : 'kostenlos'} (für ${fuer})`;
    })
    .join('\n');
  return [
    {
      id: 'daten/versand',
      stufe: 3,
      titel: 'Versandarten und Versandkosten',
      text: `Versandarten im Shop, Preise inklusive Mehrwertsteuer:\n${text}`,
      // Die Seite zeigt dieselbe Liste aus den Einstellungen; der leere Warenkorb zeigt sie nicht (A-141, Gegenprüfung).
      link: '/kundenservice/bestellung-und-lieferung',
      stichworte: ['versand', 'versandkosten', 'porto', 'lieferung', 'paket', 'abholen', 'abholung', 'liefern'],
    },
  ];
}

/** BKS PZ88 (Stufe 3): eine Karte zur Übersicht und je Größe eine mit allen Preisen. */
export function pz88Karten(artikel: readonly StandardArticle[]): Karte[] {
  const pz88 = artikel.find((a) => a.id === BKS_PZ88_ARTIKEL_ID);
  if (!pz88) return [];
  const ab = abPreisCents(pz88);
  const zeilen = preisTabelle(pz88);
  const karten: Karte[] = [
    {
      id: 'daten/pz88',
      stufe: 3,
      titel: 'BKS PZ88 Profilzylinder: Größen und Preise',
      text:
        `Der BKS PZ88 Profilzylinder (Doppelzylinder) ist in ${zeilen.length} Größen von ${kurzmass(zeilen[0]?.groesse ?? '')} bis ` +
        `${kurzmass(zeilen.at(-1)?.groesse ?? '')} mm bestellbar${ab ? `, ab ${euro(ab)} je Stück` : ''}, inklusive Mehrwertsteuer, zuzüglich Versand. ` +
        'Wählbar sind Verschiedenschließend oder Gleichschließend und ohne oder mit beidseitiger Gefahrenfunktion; bei 27-mm-Maßen nur ohne Gefahrenfunktion.',
      link: '/bks-pz-88',
      stichworte: ['pz88', 'pz 88', 'bks', 'profilzylinder', 'zylinder', 'preis', 'kosten', 'größen'],
    },
  ];
  // Lieferumfang, Zusatzschlüssel und Lieferzeit nach der Preisliste vom 11.12.2026 (A-129), nur wenn gepflegt.
  const zusatz = pz88.zusatzschluessel;
  const lieferzeit = pz88.deliveryTime.trim();
  if (zusatz || lieferzeit) {
    karten.push({
      id: 'daten/pz88-schluessel',
      stufe: 3,
      titel: 'BKS PZ88: Lieferumfang, Zusatzschlüssel und Lieferzeit',
      text: [
        `Lieferumfang je BKS PZ88 Profilzylinder: ${pz88.scope}.`,
        zusatz
          ? `Zusatzschlüssel wählen Sie bei der Bestellung im Feld „4. Zusatzschlüssel“, bis zu ${zusatz.max} je Zylinder, je Zusatzschlüssel ${euro(zusatz.priceCents)} inklusive Mehrwertsteuer. ` +
            'Bei verschiedenschließenden Zylindern gilt die Anzahl für jeden Zylinder separat; bei gleichschließenden Zylindern schließen alle Schlüssel jeden gleichschließend bestellten Zylinder der Bestellung, auch in verschiedenen Größen.'
          : '',
        lieferzeit ? `Lieferzeit: ${lieferzeit}.` : '',
      ]
        .filter(Boolean)
        .join(' '),
      link: '/bks-pz-88',
      stichworte: ['pz88', 'schlüssel', 'zusatzschlüssel', 'weitere schlüssel', 'lieferumfang', 'lieferzeit', 'lieferung', 'werktage'],
    });
  }
  for (const z of zeilen) {
    const teile: string[] = [];
    for (const s of schliessarten(pz88)) {
      for (const g of gefahrenfunktionen(pz88)) {
        const p = z.preise[preisSchluessel(s, g)];
        if (p) teile.push(`${s}, ${g}: ${euro(p)}`);
      }
    }
    const mass = kurzmass(z.groesse);
    karten.push({
      id: `daten/pz88-${mass.replace('/', '-')}`,
      stufe: 3,
      titel: `BKS PZ88 ${z.groesse}: Preise`,
      text: `BKS PZ88 Profilzylinder ${z.groesse}, Preis je Stück inklusive Mehrwertsteuer:\n${teile.join('\n')}`,
      link: `/bks-pz-88?groesse=${mass.replace('/', '-')}`,
      stichworte: ['pz88', 'preis', 'kosten', mass, `${mass} mm`],
    });
  }
  return karten;
}

/** Herstellerartikel auf Anfrage (Stufe 3): je Artikel eine Karte mit Produktart und Weg. */
export function anfrageKarten(artikel: readonly StandardArticle[]): Karte[] {
  return artikel
    .filter((a) => a.availability === 'auf-anfrage' && !a.example)
    .map((a) => ({
      id: `daten/artikel-${a.slug}`,
      stufe: 3 as const,
      titel: `${a.name} (auf Anfrage)`,
      text: `${a.description} Der Artikel ist nicht direkt bestellbar; über „Artikel anfragen“ auf seiner Seite schicken Sie eine Anfrage.`,
      link: artikelPfad(a.slug),
      stichworte: [a.manufacturer.toLowerCase(), ...a.tags.map((t) => t.toLowerCase()), 'anfrage'],
    }));
}

/** Was das Gedächtnis aus den Daten braucht; dieselben Quellen wie die Seiten (`getRubriken`, `getServicePages` …). */
export interface WissensQuellen {
  settings: Settings;
  artikel: readonly StandardArticle[];
  rubriken?: readonly Rubrik[];
  leistungen?: readonly ServicePage[];
  ratgeber?: readonly Guide[];
  anleitungen?: readonly Tutorial[];
  marken?: readonly VehicleMake[];
  /** Anzeigetexte der Online-Zahlarten wie im Kundenservice; `null` ohne Online-Zahlung. */
  zahlarten?: string[] | null;
  /** Häufige Fragen der Wegseiten (Autoschlüssel, Gleichschließung, Schließanlagen, Service und Termin, ABUS Magtec). */
  seitenfragen?: readonly SeitenFragen[];
  /** Überschrift und Einleitung der Wegseiten (A-141). */
  seiten?: readonly SeitenEinleitung[];
}

/** Alle Karten für /ki-berater: Kern, Themen, Daten des Shops und (A-141) die Inhalte der Seiten. */
export function gedaechtnis(quellen: WissensQuellen): Karte[] {
  const { settings, artikel } = quellen;
  return [
    ...markdownKarten(),
    ...kontaktKarten(settings),
    ...versandKarten(settings),
    ...pz88Karten(artikel),
    ...anfrageKarten(artikel),
    ...rubrikKarten(quellen.rubriken ?? [], settings),
    ...leistungKarten(quellen.leistungen ?? []),
    ...ratgeberKarten(quellen.ratgeber ?? []),
    ...anleitungKarten(quellen.anleitungen ?? []),
    ...lexikonKarten(),
    ...normKarten(),
    ...branchenKarten(),
    ...kundenserviceKarten(settings, { zahlarten: quellen.zahlarten ?? null }),
    ...seitenfragenKarten(quellen.seitenfragen ?? []),
    ...seitenKarten(quellen.seiten ?? []),
    ...portalKarten(),
    ...markenKarten(quellen.marken ?? []),
  ];
}
