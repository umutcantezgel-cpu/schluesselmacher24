import type {
  BookingDefaults,
  CarKeyService,
  CompanyLocation,
  KeyKind,
  PriceQuote,
  PricingRule,
  VehicleMake,
  VehicleModel,
} from '@/lib/types';
import { quoteCarKeyService } from '@/lib/pricing';
import { formatCents, formatNumber } from '@/lib/format';
import { istPlatzhalter } from '@/lib/platzhalter';
import { keyKindLabel, keyKindShortLabel } from '@/components/autoschluessel/key-kinds';
import { formatModelYears, hatBaujahre } from '@/components/autoschluessel/vehicle-facts';
import { MARKENZUSATZ, TITEL_MAX_ZEICHEN, titelPasst } from '@/lib/titelbreite';

/* ==========================================================================
   Texte der Marken- und Modellseiten (Autoschlüssel)

   Alles stammt aus den Fahrzeugdaten und den Preisregeln: Baujahre,
   Schlüsselarten, angebotene Leistungen und deren Preis bzw. Preisrahmen —
   berechnet mit `quoteCarKeyService`, derselben Funktion, die der
   Termin-Assistent für dieses Modell aufruft. Hier steht keine eigene
   Preisformel. Eigene Texte aus dem Backend (Einleitung, Titel,
   Beschreibung) gehen immer vor.
   ========================================================================== */

/** Höchstlänge des Titels ohne den Markenzusatz der Vorlage (fertig höchstens 60 Zeichen und 580 px). */
export const TITEL_MAX = TITEL_MAX_ZEICHEN - [...MARKENZUSATZ].length;
export const BESCHREIBUNG_MIN = 120;
export const BESCHREIBUNG_MAX = 160;

/** Ein Preis, wie ihn der Assistent für diese Eingaben nennt. */
export interface PreisZeile {
  /** Schlüsselarten des Modells, für die dieses Ergebnis gilt. */
  arten: KeyKind[];
  quote: PriceQuote;
}

export interface LeistungsPreis {
  service: CarKeyService;
  /** Mit mindestens einem funktionierenden Schlüssel (Auswahl „Ein funktionierender Schlüssel“). */
  mitSchluessel: PreisZeile[];
  /** Ohne funktionierenden Schlüssel — nur, wenn der Assistent dann etwas anderes nennt. */
  ohneSchluessel: PreisZeile[];
}

export interface PreisKontext {
  services: CarKeyService[];
  rules: PricingRule[];
  booking: BookingDefaults;
}

function signatur(quote: PriceQuote): string {
  const { mode, priceCents, priceFromCents, priceToCents, depositCents, slotMinutes, leadTimeDays, requiresVehicleOnSite, note } = quote;
  return JSON.stringify([mode, priceCents, priceFromCents, priceToCents, depositCents, slotMinutes, leadTimeDays, requiresVehicleOnSite, note]);
}

/** Fasst Schlüsselarten mit gleichem Ergebnis zu einer Zeile zusammen. */
function zeilen(make: VehicleMake, model: VehicleModel, service: CarKeyService, arten: KeyKind[], workingKeys: number, kontext: PreisKontext): PreisZeile[] {
  const gruppen = new Map<string, PreisZeile>();
  for (const art of arten) {
    const quote = quoteCarKeyService({ make, model, service, keyKind: art, workingKeys }, kontext.rules, kontext.booking);
    const schluessel = signatur(quote);
    const zeile = gruppen.get(schluessel);
    if (zeile) zeile.arten.push(art);
    else gruppen.set(schluessel, { arten: [art], quote });
  }
  return [...gruppen.values()];
}

/**
 * Leistungen für dieses Modell mit Preis — genau die Leistungen, die der
 * Assistent zu den Schlüsselarten des Modells anbietet (aktiv, Art passt).
 */
export function leistungsPreise(make: VehicleMake, model: VehicleModel, kontext: PreisKontext): LeistungsPreis[] {
  const ergebnis: LeistungsPreis[] = [];
  for (const service of kontext.services) {
    if (!service.active) continue;
    const arten = model.keyKinds.filter((art) => service.keyKinds.includes(art));
    if (!arten.length) continue;
    const mitSchluessel = zeilen(make, model, service, arten, 1, kontext);
    const ohne = zeilen(make, model, service, arten, 0, kontext);
    const gleich =
      ohne.length === mitSchluessel.length
      && ohne.every((zeile, i) => signatur(zeile.quote) === signatur(mitSchluessel[i].quote));
    ergebnis.push({ service, mitSchluessel, ohneSchluessel: gleich ? [] : ohne });
  }
  return ergebnis;
}

/** Preisangabe wie im Assistenten (fester Preis, Rahmen oder Prüfung). */
export function preisAngabe(quote: PriceQuote): string {
  if (quote.mode === 'fest' && quote.priceCents !== undefined) return formatCents(quote.priceCents);
  if (quote.mode === 'rahmen') {
    if (quote.priceFromCents !== undefined && quote.priceToCents !== undefined) {
      return `${formatCents(quote.priceFromCents)} bis ${formatCents(quote.priceToCents)}`;
    }
    if (quote.priceFromCents !== undefined) return `ab ${formatCents(quote.priceFromCents)}`;
    return 'Preisrahmen nach Prüfung';
  }
  return 'nach Prüfung';
}

/** Wird der Preis erst nach Prüfung der Unterlagen verbindlich? */
export function erstNachPruefung(quote: PriceQuote): boolean {
  return quote.mode !== 'fest' || quote.priceCents === undefined;
}

/** Niedrigster genannter Preis über alle Leistungen (fest oder Untergrenze eines Rahmens). */
export function preisAb(preise: LeistungsPreis[]): number | undefined {
  const werte = preise
    .flatMap((p) => p.mitSchluessel)
    .map(({ quote }) => (quote.mode === 'fest' ? quote.priceCents : quote.mode === 'rahmen' ? quote.priceFromCents : undefined))
    .filter((wert): wert is number => typeof wert === 'number');
  return werte.length ? Math.min(...werte) : undefined;
}

/** „7 Tage“ oder „7 bis 14 Tage“ — Vorlauf über alle Leistungen. */
export function spanne(werte: number[], einheit: (n: number) => string): string | undefined {
  if (!werte.length) return undefined;
  const von = Math.min(...werte);
  const bis = Math.max(...werte);
  return von === bis ? einheit(von) : `${einheit(von).replace(/\s.*$/, '')} bis ${einheit(bis)}`;
}

/** „a“, „a und b“, „a, b und c“. */
export function aufzaehlung(werte: string[]): string {
  if (werte.length <= 1) return werte[0] ?? '';
  return `${werte.slice(0, -1).join(', ')} und ${werte[werte.length - 1]}`;
}

function bisLaenge(pflicht: string, optional: Array<string | undefined>, max: number): string {
  let text = pflicht;
  for (const teil of optional) {
    if (teil && `${text} ${teil}`.length <= max) text = `${text} ${teil}`;
  }
  return text;
}

/**
 * Beschreibung zwischen `BESCHREIBUNG_MIN` und `BESCHREIBUNG_MAX` Zeichen: Pflichtsatz und so viele
 * der weiteren Sätze, wie hineinpassen, frühere vor späteren. Reicht keine Auswahl in den Rahmen,
 * gilt die längste Auswahl bis zur Höchstlänge.
 */
function imRahmen(pflicht: string, optional: Array<string | undefined>): string {
  const teile = optional.filter((teil): teil is string => Boolean(teil));
  const suche = (text: string, i: number): string | undefined => {
    if (i === teile.length) return text.length >= BESCHREIBUNG_MIN && text.length <= BESCHREIBUNG_MAX ? text : undefined;
    const mit = `${text} ${teile[i]}`;
    return (mit.length <= BESCHREIBUNG_MAX ? suche(mit, i + 1) : undefined) ?? suche(text, i + 1);
  };
  return suche(pflicht, 0) ?? bisLaenge(pflicht, teile, BESCHREIBUNG_MAX);
}

/** Erster Titelvorschlag, der samt Markenzusatz in 580 px und 60 Zeichen passt, sonst der letzte. */
function ersterPassender(vorschlaege: string[]): string {
  return vorschlaege.find(titelPasst) ?? vorschlaege[vorschlaege.length - 1];
}

const tage = (n: number) => `${formatNumber(n)} ${n === 1 ? 'Tag' : 'Tage'}`;

/** Leistungsnamen in Anführungszeichen — sie enthalten selbst Kommas („Gehäuse, Tasten und Batterie“). */
function leistungen(namen: string[]): string {
  return aufzaehlung(namen.map((name) => `„${name}“`));
}

/**
 * Eckdaten aus den Preisen: Vorlauf, Fahrzeugbedarf je Leistung. Keine Anzahlung (B28-AUTO-01B): Sie gehört zur
 * verbindlichen Buchung nach der Freigabe und kommt von dort, nicht aus den Preisregeln
 * (`anzahlungBeiBuchungText` in src/lib/autoschluessel-anfrage.ts).
 */
export function eckdaten(preise: LeistungsPreis[]) {
  const quotes = preise.flatMap((p) => p.mitSchluessel.map((z) => z.quote));
  const vorlauf = spanne(quotes.map((q) => q.leadTimeDays), tage);
  const mitFahrzeug = preise.filter((p) => p.mitSchluessel.some((z) => z.quote.requiresVehicleOnSite)).map((p) => p.service.label);
  const ohneFahrzeug = preise.filter((p) => p.mitSchluessel.every((z) => !z.quote.requiresVehicleOnSite)).map((p) => p.service.label);
  const pruefung = preise.filter((p) => p.mitSchluessel.some((z) => erstNachPruefung(z.quote))).map((p) => p.service.label);
  return { vorlauf, mitFahrzeug, ohneFahrzeug, pruefung };
}

/** Werkstatt, falls in den Einstellungen gepflegt (`standort`). */
export type Werkstatt = Pick<CompanyLocation, 'street' | 'postalCode' | 'city'>;

export interface ModellTexte {
  metaTitel: string;
  metaBeschreibung: string;
  /** Unterzeile im Kopf: eigene Einleitung aus dem Backend oder aus den Daten. */
  einleitung: string;
  eigeneEinleitung: boolean;
  faq: { question: string; answer: string }[];
  mitbringen: { titel: string; text: string }[];
  noindex: boolean;
}

export function modellTexte(
  make: VehicleMake,
  model: VehicleModel,
  preise: LeistungsPreis[],
  werkstatt?: Werkstatt,
): ModellTexte {
  const name = `${make.name} ${model.name}`;
  const jahre = formatModelYears(model);
  const erfasst = hatBaujahre(model);
  const arten = model.keyKinds.map((art) => keyKindLabel(art));
  const daten = eckdaten(preise);
  const ab = preisAb(preise);

  // Titel ohne Baujahr und ohne Preise: Marke und Modell vorn, samt Markenzusatz in 580 px (FA-SEO-01B).
  const eigenerTitel = model.seo?.title?.trim();
  const metaTitel = eigenerTitel || ersterPassender([
    `${name} Autoschlüssel`,
    `${name} Schlüssel`,
    name,
    // Nur bei sehr langen Marken- und Modellnamen: das Modell allein (FA-SEO-01B, Nachbesserung).
    `${model.name} Autoschlüssel`,
    model.name,
  ]);

  // Beschreibung aus dem, was die Seite zeigt: Baujahre, Schlüsselarten, Preis je Leistung oder
  // Prüfung, Termin in der Werkstatt, Fahrzeug zum Termin. Keine Beträge und keine Fristen.
  const eigeneBeschreibung = model.seo?.description?.trim();
  const kurzArten = model.keyKinds.map((art) => keyKindShortLabel(art));
  const ort = werkstatt ? ` in ${werkstatt.city}` : ' in der Werkstatt';
  const preisUndTermin = !preise.length
    ? `Termin${ort}.`
    : !daten.pruefung.length
      ? `Preis je Leistung und Termin${ort}.`
      : daten.pruefung.length === preise.length
        ? `Preis nach Prüfung der Unterlagen, Termin${ort}.`
        : `Preis je Leistung, teils nach Prüfung, und Termin${ort}.`;
  const metaBeschreibung =
    eigeneBeschreibung
    || imRahmen(
      kurzArten.length
        ? `Autoschlüssel für ${name}${erfasst ? ` (${jahre})` : ''}: ${aufzaehlung(kurzArten)}.`
        : `Autoschlüssel für ${name}${erfasst ? ` (${jahre})` : ''}. Die Schlüsselart klären wir anhand Ihrer Fotos.`,
      [
        preisUndTermin,
        daten.mitFahrzeug.length ? 'Zum Termin bringen Sie Ihr Fahrzeug mit.' : undefined,
        'Bringen Sie alle vorhandenen Schlüssel mit.',
        'Bitte Fahrzeugschein und Ausweis mitbringen.',
      ],
    );

  const eigeneEinleitung = !istPlatzhalter(model.intro) ? model.intro!.trim() : undefined;
  const einleitung =
    eigeneEinleitung
    ?? [
      arten.length
        ? `Für ${name}${erfasst ? ` (Baujahre ${jahre})` : ''} haben wir ${arten.length === 1 ? 'eine Schlüsselart' : `${formatNumber(arten.length)} Schlüsselarten`} erfasst: ${aufzaehlung(arten)}.`
        : `Für ${name}${erfasst ? ` (Baujahre ${jahre})` : ''} haben wir noch keine Schlüsselart erfasst.`,
      // Preis aus den Preisregeln dieses Modells: Untergrenze, sonst Prüfung; ohne Leistung kein Satz.
      !preise.length
        ? undefined
        : ab !== undefined
          ? `Die Preise beginnen bei ${formatCents(ab)}.`
          : 'Den Preis nennen wir nach Prüfung Ihrer Unterlagen.',
    ]
      .filter(Boolean)
      .join(' ');

  const faq: ModellTexte['faq'] = [
    {
      question: `Welche Schlüsselarten gibt es für ${name}?`,
      answer: arten.length
        ? `Für ${name}${erfasst ? ` (${jahre})` : ''} haben wir erfasst: ${aufzaehlung(arten)}. Welche Art Ihr Fahrzeug hat, sehen wir an Ihren Schlüsselfotos und den Fahrzeugdaten.`
        : 'Für dieses Modell haben wir noch keine Schlüsselart erfasst. Wir klären das anhand Ihrer Schlüsselfotos und der Fahrzeugdaten.',
    },
  ];
  // Fahrzeugbedarf, Anzahlung und Vorlauf stehen in der Einordnung der Seite — hier nicht doppelt.
  if (daten.pruefung.length) {
    const alle = daten.pruefung.length === preise.length;
    faq.push({
      question: alle
        ? `Warum gibt es für ${name} keinen festen Preis?`
        : `Warum steht bei manchen Leistungen für ${name} kein fester Preis?`,
      answer: `${alle ? `Bei ${name}` : `Bei ${leistungen(daten.pruefung)}`} hängt der Aufwand vom einzelnen Fahrzeug ab. Den Preis nennen wir verbindlich nach Prüfung der Unterlagen, noch vor der Terminbestätigung.`,
    });
  }

  const mitbringen = [
    ...(daten.mitFahrzeug.length
      ? [
          {
            titel: `Ihr Fahrzeug (${name})`,
            text: daten.ohneFahrzeug.length
              ? `Wir brauchen es für ${leistungen(daten.mitFahrzeug)}.`
              : 'Wir brauchen es für alle Leistungen auf dieser Seite.',
          },
        ]
      : []),
    {
      titel: 'Alle vorhandenen Schlüssel',
      text: 'Bei manchen Fahrzeugen müssen beim Anlernen alle Schlüssel neu eingetragen werden.',
    },
    {
      titel: 'Fahrzeugschein und Ausweisdokument',
      // Nachweis im Wortlaut der Leistungsseiten (FA-INHALT-03A, R13).
      text: 'Wir arbeiten nur an Fahrzeugen, über die Sie nachweislich verfügen dürfen. Sie zeigen uns Ihren '
        + 'Ausweis und den Fahrzeugschein (Zulassungsbescheinigung Teil I). Steht das Fahrzeug nicht auf '
        + 'Ihren Namen, brauchen wir zusätzlich eine Vollmacht des Halters.',
    },
  ];

  return {
    metaTitel,
    metaBeschreibung,
    einleitung,
    eigeneEinleitung: Boolean(eigeneEinleitung),
    faq,
    mitbringen,
    noindex: Boolean(model.seo?.noindex),
  };
}

export interface MarkenTexte {
  metaTitel: string;
  metaBeschreibung: string;
  noindex: boolean;
}

export function markenTexte(make: VehicleMake): MarkenTexte {
  const zahl = make.models.length;
  const modelle = [...make.models].sort((a, b) => a.name.localeCompare(b.name, 'de')).map((m) => m.name);
  const metaTitel =
    make.seo?.title?.trim()
    || ersterPassender([
      `${make.name} Autoschlüssel je Modell`,
      `Autoschlüssel für ${make.name}`,
      `${make.name} Autoschlüssel`,
      make.name,
    ]);
  // Lange Modelllisten kürzen, damit Platz für die Sätze zur Seite bleibt.
  const alleModelle = aufzaehlung(modelle);
  const anzahl = `${formatNumber(zahl)} ${zahl === 1 ? 'Modell' : 'Modelle'}`;
  const modellText =
    [alleModelle, `${anzahl}, darunter ${aufzaehlung(modelle.slice(0, 3))}`, `${anzahl}, darunter ${modelle[0]}`].find(
      (text) => text.length <= 70,
    ) ?? anzahl;
  const metaBeschreibung =
    make.seo?.description?.trim()
    || imRahmen(`Autoschlüssel für ${make.name}: ${modellText}.`, [
      'Je Modell sehen Sie Baujahre, Schlüsselarten und Preise.',
      'Termin in der Werkstatt.',
      'Welche Schlüsselart Ihr Fahrzeug hat, erkennen wir an Ihren Schlüsselfotos.',
    ]);
  return { metaTitel, metaBeschreibung, noindex: Boolean(make.seo?.noindex) };
}

/** Darf die Modellseite in Suchmaschinen und in die Sitemap? (`noindex` je Modell im Backend) */
export function modellIndexierbar(model: VehicleModel): boolean {
  return !model.seo?.noindex;
}

/** Darf die Markenseite in Suchmaschinen und in die Sitemap? (`noindex` der Marke im Backend) */
export function markeIndexierbar(make: VehicleMake): boolean {
  return !make.seo?.noindex;
}
