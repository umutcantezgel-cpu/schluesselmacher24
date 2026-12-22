'use server';

import { z } from 'zod';

import { UPLOAD_KATEGORIEN } from '@/lib/server/datei-pruefung';

import { getAbusMagtec, getBksPz88, getCollection, getSettings } from '@/lib/data';
import { MAGTEC_GRUPPEN_SCHLUESSEL_MAX } from '@/lib/abus-magtec/kern';
import type { AbusMagtecDaten } from '@/lib/abus-magtec/typen';
import type { BksPz88Daten } from '@/lib/bks-pz88/typen';
import { systemBestellungSchema } from '@/lib/zylindersystem/bestellung-schema';
import {
  anfrageNoetig,
  aufstellungZeilen,
  bereinigteBestellung,
  bestellDetails,
  bestellungProblem,
  preisAufstellung,
  preisSperre,
} from '@/lib/zylindersystem/kern';
import type { ZylinderSystemDaten } from '@/lib/zylindersystem/typen';
import { codePasst } from '@/lib/code-pattern';
import { verfuegbarkeitVon } from '@/lib/data/shop';
import { standardPositionPruefen, ZUSATZSCHLUESSEL_GRENZE } from '@/lib/varianten';
import { validateCylinderDraft } from '@/lib/cylinder-rules';
import { zylinderDetails } from '@/lib/cylinder-summary';
import { herstellerAngabeProblem, systemeFuerSperrschliessung } from '@/lib/konfigurator/hersteller-angabe';
import { formatCents } from '@/lib/format';
import { SCHUTZ_ERNEUERT, type FormularSchutz, type SchutzAntwort } from '@/lib/formular-schutz';
import { storageStatus } from '@/lib/integrations';
import { LIEFERLAND, MASSE_PRUEFUNG, bestellBereich, istMassbestellung, istSonderanfertigung, type MassePruefung } from '@/lib/kasse';
import { availableShipping, cartTotals, priceCylinderOrder, unitPriceForCodeLine } from '@/lib/pricing';
import { RECHTSTEXTE_FASSUNG } from '@/lib/rechtliches/texte';
import { createRecord } from '@/lib/server/create-record';
import { KUNDENDATEI_ID_MUSTER, UPLOAD_TOKEN_MUSTER } from '@/lib/server/datei-pruefung';
import { botVerdachtMelden, formularSchutzPruefen, scheinNummer } from '@/lib/server/formular-schutz';
import { LIMITS, RATE_LIMIT_MESSAGE, allowRequest } from '@/lib/server/rate-limit';
import { unterlagenAusAblage } from '@/lib/server/unterlagen-ablage';
import { kartenseitenPruefen } from '@/lib/server/unterlagen-pflicht';
import { contactSchema } from '@/lib/server/record-schema';
import type { Cart, CartItem, ContactDetails, OrderLine, OrderTotals, RecordConsents, SummarySection, Verfuegbarkeit } from '@/lib/types';
import {
  KARTENANTWORT_VERALTET,
  UPLOAD_STECKPLAETZE,
  codeVerlangtKarte,
  kartenAntwortVeraltet,
  kartenVermerk,
  steckplatzPasst,
} from '@/lib/wege/nachweis';

export interface CheckoutInput {
  items: CartItem[];
  shippingOptionId: string;
  contact: ContactDetails;
  /** Abweichende Lieferanschrift, falls angegeben. */
  deliveryNote?: string;
  /** AGB gelesen und Widerrufsbelehrung zur Kenntnis genommen. */
  acceptedTerms: boolean;
  /** Nur Pflicht, wenn der Warenkorb Anfertigungen nach Kundenangaben enthält. */
  acceptedCustomMade: boolean;
  /** Freiwillig bei Zylindern nach Maß (REQ-34): „sofort“ mit gesetztem Häkchen; ohne Angabe gilt „abwarten“. */
  massePruefung?: MassePruefung;
  /**
   * Der Gesamtbetrag, den der Kunde beim Absenden gesehen hat. Weicht der
   * serverseitig berechnete Betrag ab, wird nicht bestellt (§ 312j BGB).
   */
  expectedTotalCents: number;
  /** Bot-Schutz: Honigtopf und signierter Startzeitpunkt. */
  schutz?: FormularSchutz;
}

export interface CheckoutResult extends SchutzAntwort {
  ok: boolean;
  reference?: string;
  recordId?: string;
  /** Geheimer Link-Schlüssel für die Bestellbestätigung. */
  accessToken?: string;
  redirectUrl?: string;
  notices: string[];
  error?: string;
  /** Gesetzt, wenn sich der Preis seit der Anzeige geändert hat. */
  priceChanged?: { expectedCents: number; actualCents: number };
}

const uploadRefSchema = z.object({
  id: z.string().max(120),
  fileName: z.string().max(255),
  sizeBytes: z.number().int().min(0).max(30 * 1024 * 1024),
  mimeType: z.string().max(120),
  category: z.enum(UPLOAD_KATEGORIEN),
  storageKey: z.string().regex(KUNDENDATEI_ID_MUSTER).optional(),
  uploadToken: z.string().regex(UPLOAD_TOKEN_MUSTER).optional(),
  uploadedAt: z.string().max(40),
  // Ansicht des Schlüssels oder Sicherungskarte (REQ-16); mit Dateiablage gilt nur, was beim Hochladen gespeichert wurde.
  steckplatz: z.enum(UPLOAD_STECKPLAETZE).optional(),
}).refine((ref) => steckplatzPasst(ref.category, ref.steckplatz), 'Steckplatz und Art der Datei passen nicht zusammen.');

/**
 * BKS PZ 88 (Paket B28-PZ88-01) und ABUS Magtec (B28-MAGTEC-01): nur die Form (gemeinsames Schema der
 * Zylindersysteme). Ausführung, Maße, Stückzahlen, Schlüssel und Grenzen prüft der Fachkern mit
 * verständlichen Meldungen; die Obergrenzen hier liegen deshalb darüber. Bei Magtec gelten die Schlüssel einer
 * Gruppe je Zylinder, darum liegt dort die Formgrenze der Gruppenschlüssel höher.
 */
const pz88BestellungSchema = systemBestellungSchema();
const magtecBestellungSchema = systemBestellungSchema(MAGTEC_GRUPPEN_SCHLUESSEL_MAX);

const cartItemSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('code-schluessel'),
    uid: z.string().max(80),
    codeLineId: z.string().max(80),
    code: z.string().trim().min(1).max(60),
    qty: z.number().int().min(1).max(999),
    unitPriceCents: z.number().int().min(0),
    photoRefs: z.array(uploadRefSchema).max(6),
    sicherungskarte: z.enum(['ja', 'nein', 'unklar']).optional(),
    // Nur noch zum Lesen früherer Körbe (`kartenAntwortVeraltet`); in den Vorgang geht der Text nicht.
    note: z.string().max(1000).optional(),
  }),
  z.object({
    kind: z.literal('zylinder-schliessung'),
    uid: z.string().max(80),
    draft: z.object({
      items: z
        .array(
          z.object({
            uid: z.string().max(80),
            form: z.enum(['doppelzylinder', 'knaufzylinder', 'halbzylinder']),
            measureAMm: z.number().int().min(1).max(400),
            measureBMm: z.number().int().min(1).max(400).optional(),
            functionId: z.string().max(80).optional(),
            qty: z.number().int().min(1).max(999),
          }),
        )
        .max(100),
      keyCount: z.number().int(),
      extraIds: z.array(z.string().max(80)).max(20),
      expandable: z.boolean(),
      manufacturerId: z.string().max(80).optional(),
      components: z
        .array(z.object({ name: z.string().max(200), qty: z.number().int().min(1).max(999) }))
        .max(20)
        .optional(),
      herstellerAngabe: z.string().trim().min(1).max(80).optional(),
    }),
    unitPriceCents: z.number().int().min(0),
    qty: z.literal(1),
    note: z.string().max(1000).optional(),
  }),
  z.object({
    kind: z.literal('bks-pz88'),
    uid: z.string().max(80),
    bestellung: pz88BestellungSchema,
    unitPriceCents: z.number().int().min(0),
    qty: z.literal(1),
    note: z.string().max(1000).optional(),
  }),
  z.object({
    kind: z.literal('abus-magtec'),
    uid: z.string().max(80),
    bestellung: magtecBestellungSchema,
    unitPriceCents: z.number().int().min(0),
    qty: z.literal(1),
    note: z.string().max(1000).optional(),
  }),
  z.object({
    kind: z.literal('standard'),
    uid: z.string().max(80),
    productId: z.string().max(80),
    variantId: z.string().max(80).optional(),
    label: z.string().max(200),
    shippingClass: z.enum(['code-schluessel', 'zylinder', 'zubehoer']),
    qty: z.number().int().min(1).max(999),
    unitPriceCents: z.number().int().min(0),
    zusatzschluessel: z.number().int().min(0).max(ZUSATZSCHLUESSEL_GRENZE).optional(),
    note: z.string().max(1000).optional(),
  }),
]);

/** Lieferung nur nach Deutschland: Land fest, Postleitzahl fünfstellig, Anschrift vollständig. */
const lieferanschriftSchema = contactSchema.extend({
  street: z.string().trim().min(1).max(200),
  postalCode: z.string().trim().regex(/^\d{5}$/),
  city: z.string().trim().min(1).max(120),
  country: z.literal(LIEFERLAND),
});

const checkoutSchema = z.object({
  items: z.array(cartItemSchema).min(1).max(50),
  shippingOptionId: z.string().max(80),
  contact: lieferanschriftSchema,
  deliveryNote: z.string().max(2000).optional(),
  acceptedTerms: z.literal(true),
  // Ob die Bestätigung nötig ist, ergibt sich erst aus den geprüften Positionen.
  acceptedCustomMade: z.boolean(),
  massePruefung: z.enum(MASSE_PRUEFUNG).optional(),
  expectedTotalCents: z.number().int().min(0),
});

function fail(error: string): CheckoutResult {
  return { ok: false, notices: [], error };
}

/**
 * Verfügbarkeit (FA-22-10): Nur lieferbare Artikel werden bestellt. Gilt auch für Positionen,
 * die schon im Warenkorb lagen, bevor der Betrieb die Verfügbarkeit geändert hat.
 */
function nichtBestellbar(artikel: { name: string; availability?: Verfuegbarkeit }): string | null {
  switch (verfuegbarkeitVon(artikel)) {
    case 'nicht-lieferbar':
      return `„${artikel.name}“ ist derzeit nicht lieferbar. Bitte entfernen Sie den Artikel aus dem Warenkorb.`;
    case 'auf-anfrage':
      return `„${artikel.name}“ gibt es nur auf Anfrage. Bitte entfernen Sie den Artikel aus dem Warenkorb und fragen Sie ihn bei uns an.`;
    default:
      return null;
  }
}

/**
 * Kennung der Position für eine Zylinder-Zusammenstellung. Sie ist kein
 * Artikel, sondern entsteht im Konfigurator aus dem Zylinderkatalog.
 */
const ZYLINDER_KENNUNG = 'zylinder-schliessung';

/**
 * Nimmt eine Bestellung aus dem Warenkorb an.
 *
 * Preise, Versand und Zusammenstellungen werden auf dem Server neu geprüft
 * und berechnet. Beträge aus dem Browser dienen nur dem Abgleich.
 */
export async function submitOrder(input: CheckoutInput): Promise<CheckoutResult> {
  if (!(await allowRequest(LIMITS.bestellung))) return fail(RATE_LIMIT_MESSAGE);

  // Bot-Schutz: Beim Honigtopf still „angenommen“, aber nichts gespeichert
  // und nichts versendet. Sonst ein sichtbarer, wiederholbarer Fehler.
  const befund = formularSchutzPruefen(input?.schutz);
  if (befund === 'honigtopf') {
    botVerdachtMelden('submitOrder', befund);
    return { ok: true, reference: scheinNummer('bestellung'), notices: [] };
  }
  if (befund !== 'ok') {
    botVerdachtMelden('submitOrder', befund);
    return { ...fail(SCHUTZ_ERNEUERT), schutzNeu: true };
  }

  if (!input?.acceptedTerms) {
    return fail('Bitte bestätigen Sie die erforderlichen Hinweise, um die Bestellung abzuschließen.');
  }
  if (!Array.isArray(input.items) || input.items.length === 0) {
    return fail('Ihr Warenkorb ist leer.');
  }
  if (input.contact?.country !== LIEFERLAND) {
    return fail('Wir liefern derzeit nur nach Deutschland. Bitte geben Sie eine Lieferanschrift in Deutschland an.');
  }

  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    return fail('Einige Angaben sind unvollständig oder ungültig. Bitte prüfen Sie das Formular.');
  }
  const data = parsed.data;

  const [settings, codeLines, standardArticles, catalog] = await Promise.all([
    getSettings(),
    getCollection('codeLines'),
    getCollection('standardArticles'),
    getCollection('cylinderCatalog'),
  ]);

  // BKS PZ 88 und ABUS Magtec: Daten nur laden, wenn eine solche Position im Warenkorb liegt.
  let pz88: BksPz88Daten | null = null;
  let magtec: AbusMagtecDaten | null = null;

  /**
   * Position eines Zylindersystems (BKS PZ 88, ABUS Magtec): Ausführung, Maße, Schlüssel und Grenzen aus den
   * Daten prüfen und den Preis neu berechnen; der Betrag aus dem Browser zählt nicht. Sind die Preise des
   * Systems nicht freigegeben oder hat ein Zylinder nur einen „Preis auf Anfrage“ (verkürzt, Sondermaß), ist die
   * Position nicht bestellbar (Weg: kostenlose Anfrage im Konfigurator).
   */
  function systemPosition(daten: ZylinderSystemDaten, item: Extract<CartItem, { kind: 'bks-pz88' | 'abus-magtec' }>): string | null {
    const weg = daten.profil.position[item.bestellung.weg];
    const sperre = preisSperre(daten);
    if (sperre) return `${weg.label}: ${sperre}`;
    const bestellung = bereinigteBestellung(item.bestellung);
    const problem = bestellungProblem(daten, bestellung) ?? anfrageNoetig(daten, bestellung);
    if (problem) return `${weg.label}: ${problem}`;
    const aufstellung = preisAufstellung(daten, bestellung);
    verified.push({ ...item, bestellung, unitPriceCents: aufstellung.summeCents });
    rows.push({
      label: weg.label,
      value:
        `${aufstellung.zylinderAnzahl} Zylinder · ${aufstellung.schluesselGesamt} Schlüssel · `
        + formatCents(aufstellung.summeCents),
    });
    for (const zeile of aufstellungZeilen(aufstellung)) {
      rows.push({ label: `— ${zeile.label}`, value: zeile.value });
    }
    // Festgeschrieben als Zylinder-Schließung: Anfertigung nach Kundenangaben, keine neue Auswahl im Backend.
    positions.push({
      kind: 'zylinder-schliessung',
      productId: weg.productId,
      label: weg.label,
      details: bestellDetails(daten, bestellung),
      qty: 1,
      unitPriceCents: aufstellung.summeCents,
      totalCents: aufstellung.summeCents,
    });
    return null;
  }

  const verified: CartItem[] = [];
  // Stückzahl je Standardartikel und Variante über alle Positionen (Höchstmenge).
  const standardMengen = new Map<string, number>();
  const rows: SummarySection['rows'] = [];
  // Positionen zum Festschreiben — der Steuersatz folgt aus den Summen.
  const positions: Array<Omit<OrderLine, 'vatPercent'>> = [];

  for (const item of data.items) {
    if (item.kind === 'code-schluessel') {
      const line = codeLines.find((l) => l.id === item.codeLineId && l.active && !l.example);
      if (!line) {
        return fail('Ein Artikel im Warenkorb ist nicht mehr verfügbar. Bitte prüfen Sie Ihren Warenkorb.');
      }
      const gesperrt = nichtBestellbar(line);
      if (gesperrt) return fail(gesperrt);
      if (!codePasst(line.codePattern, item.code)) {
        return fail(`Der Code „${item.code}“ passt nicht zum erwarteten Format (${line.codeFormatLabel}).`);
      }
      if (item.qty > line.maxQty) {
        return fail(`Von „${line.name}“ sind höchstens ${line.maxQty} Stück je Bestellung möglich.`);
      }
      if (kartenAntwortVeraltet(item)) return fail(`„${line.name}“: ${KARTENANTWORT_VERALTET}`);
      // Fotos wie bei den Anfragen aus der Ablage bestätigen; was sich nicht bestätigen lässt, zählt nicht als hochgeladen.
      const fotos = await unterlagenAusAblage(item.photoRefs);
      if (!fotos.ok) return fail(fotos.error);
      // Berechtigungsnachweis (R13, E-102): Das Pflichtfoto einer Codelinie ist die Sicherungskarte, beidseitig. Dieselben
      // zwei Seiten verlangt die Antwort „ja“ bei allen anderen Linien, wie in der Code-Anfrage (REQ-18).
      if (codeVerlangtKarte(line) || item.sicherungskarte === 'ja') {
        const fehlt = kartenseitenPruefen(fotos.uploads, storageStatus().configured);
        if (fehlt) return fail(`${fehlt} Legen Sie „${line.name}“ dafür noch einmal mit beiden Fotos in den Warenkorb.`);
      }
      // Die Frage zur Karte hält die Bestellung nicht auf. Fehlt die Antwort, steht das für die Werkstatt im Vorgang (REQ-18).
      const sicherungskarte = item.sicherungskarte ?? (line.photoUpload === 'optional' ? '' : undefined);
      const unit = unitPriceForCodeLine(line, item.qty);
      verified.push({ ...item, sicherungskarte, note: undefined, photoRefs: fotos.uploads, unitPriceCents: unit });
      rows.push({
        label: line.name,
        value: `Code ${item.code} · ${item.qty} Stück · ${formatCents(unit * item.qty)}`,
      });
      // Antwort zur Sicherungskarte (REQ-18), damit die Werkstatt sie vor der Fertigung sieht; der Satz kommt vom Server.
      const vermerk = kartenVermerk(sicherungskarte);
      if (vermerk) rows.push({ label: '— Sicherungskarte', value: vermerk });
      positions.push({
        kind: 'code-schluessel',
        productId: line.id,
        label: line.name,
        details: `Code ${item.code}`,
        qty: item.qty,
        unitPriceCents: unit,
        totalCents: unit * item.qty,
      });
    } else if (item.kind === 'standard') {
      const article = standardArticles.find((a) => a.id === item.productId);
      if (!article) {
        return fail('Ein Artikel im Warenkorb ist nicht mehr verfügbar. Bitte prüfen Sie Ihren Warenkorb.');
      }
      if (article.example) {
        return fail(`„${article.name}“ ist ein Beispielartikel und kann nicht bestellt werden.`);
      }
      const gesperrt = nichtBestellbar(article);
      if (gesperrt) return fail(gesperrt);
      // Varianten (B28-SHOP-01): Die gewählte Variante muss es geben und sie muss lieferbar sein; Preis,
      // Höchstmenge, Bezeichnung und Angaben kommen aus ihr. Ohne Varianten gilt der Artikel wie bisher.
      // Zusatzschlüssel (A-129): Anzahl und Aufpreis prüft der Server aus dem Artikel.
      const pruefung = standardPositionPruefen(article, item.variantId, item.zusatzschluessel);
      if (!pruefung.ok) return fail(pruefung.fehler);
      const { bezeichnung, details, preisdaten } = pruefung;
      // Höchstmenge je Artikel und Variante, auch wenn dieselbe Wahl mehrfach im Warenkorb liegt.
      const mengenSchluessel = `${article.id}\u0000${item.variantId ?? ''}`;
      const menge = (standardMengen.get(mengenSchluessel) ?? 0) + item.qty;
      standardMengen.set(mengenSchluessel, menge);
      if (menge > preisdaten.maxQty) {
        return fail(`Von „${bezeichnung}“ sind höchstens ${preisdaten.maxQty} Stück je Bestellung möglich.`);
      }
      const unit = unitPriceForCodeLine(preisdaten, item.qty);
      // Name, Preis und Versandklasse kommen aus dem Artikel, nie aus dem Browser.
      verified.push({ ...item, label: bezeichnung, shippingClass: article.shippingClass, unitPriceCents: unit });
      rows.push({ label: bezeichnung, value: `${item.qty} Stück · ${formatCents(unit * item.qty)}` });
      positions.push({
        kind: 'standard',
        productId: article.id,
        label: bezeichnung,
        details,
        qty: item.qty,
        unitPriceCents: unit,
        totalCents: unit * item.qty,
      });
    } else if (item.kind === 'bks-pz88') {
      // BKS PZ 88 (B28-PZ88-01): Prüfung und Preis aus der Preisliste.
      pz88 ??= await getBksPz88();
      const problem = systemPosition(pz88, item);
      if (problem) return fail(problem);
    } else if (item.kind === 'abus-magtec') {
      // ABUS Magtec.1500 (B28-MAGTEC-01): derselbe Weg, aber nur mit freigegebenen Preisen.
      magtec ??= await getAbusMagtec();
      const problem = systemPosition(magtec, item);
      if (problem) return fail(problem);
    } else {
      const problem = validateCylinderDraft(item.draft, catalog);
      if (problem) return fail(`Zylinder-Zusammenstellung: ${problem}`);
      // Herstellerwahl ohne Preiswirkung (FA-SHOP-04B): nur ein System aus der Stammliste.
      if (item.draft.herstellerAngabe) {
        const angabe = herstellerAngabeProblem(item.draft, catalog, systemeFuerSperrschliessung(await getCollection('hersteller')));
        if (angabe) return fail(`Zylinder-Zusammenstellung: ${angabe}`);
      }

      const breakdown = priceCylinderOrder(item.draft, catalog);
      verified.push({ ...item, unitPriceCents: breakdown.totalCents });
      rows.push({
        label: 'Gleichschließende Zylinder',
        value:
          `${breakdown.cylinderCount} Zylinder · ${item.draft.keyCount} gemeinsame Schlüssel · `
          + formatCents(breakdown.totalCents),
      });
      for (const line of [...breakdown.lines, ...breakdown.componentLines]) {
        rows.push({ label: `— ${line.label}`, value: `${line.qty} × ${formatCents(line.unitCents)}` });
      }
      positions.push({
        kind: 'zylinder-schliessung',
        productId: ZYLINDER_KENNUNG,
        label: 'Gleichschließende Zylinder',
        details: zylinderDetails(item.draft, catalog),
        qty: 1,
        unitPriceCents: breakdown.totalCents,
        totalCents: breakdown.totalCents,
      });
    }
  }

  // Anfertigungen nach Kundenangaben (kein Widerrufsrecht, § 312g Abs. 2 Nr. 1 BGB):
  // Die Bestätigung ist nur nötig, wenn der geprüfte Warenkorb solche enthält.
  const sonderanfertigung = verified.some(istSonderanfertigung);
  if (sonderanfertigung && !data.acceptedCustomMade) {
    return fail('Bitte bestätigen Sie den Hinweis zur Anfertigung nach Ihren Angaben, um die Bestellung abzuschließen.');
  }

  // Prüfung der Maße (REQ-34): Ob sie zur Bestellung gehört, entscheidet der Server aus den geprüften Positionen.
  const massePruefung = verified.some(istMassbestellung) ? (data.massePruefung ?? 'abwarten') : null;

  // Versandart muss existieren und zu allen Artikeln passen.
  const shipping = availableShipping(verified, settings.shipping).find(
    (option) => option.id === data.shippingOptionId,
  );
  if (!shipping) {
    return fail('Die gewählte Versandart passt nicht zu Ihrem Warenkorb. Bitte wählen Sie erneut.');
  }

  const cart: Cart = { items: verified, shippingOptionId: shipping.id };
  const totals = cartTotals(cart, settings.shipping);

  if (totals.totalCents !== data.expectedTotalCents) {
    return {
      ...fail(
        `Der Gesamtbetrag hat sich geändert: jetzt ${formatCents(totals.totalCents)} statt `
          + `${formatCents(data.expectedTotalCents)}. Bitte prüfen Sie die Übersicht und bestellen Sie erneut.`,
      ),
      priceChanged: { expectedCents: data.expectedTotalCents, actualCents: totals.totalCents },
    };
  }

  // Festgeschrieben: spätere Preis- oder Namensänderungen am Artikel ändern
  // diese Bestellung nicht mehr.
  const vatPercent = Math.round(totals.vatRate * 100);
  const lines: OrderLine[] = positions.map((position) => ({ ...position, vatPercent }));
  const orderTotals: OrderTotals = {
    itemsCents: totals.itemsCents,
    shippingCents: totals.shippingCents,
    totalCents: totals.totalCents,
    vatCents: totals.vatCents,
    shippingLabel: shipping.label,
  };

  const summary: SummarySection[] = [
    { title: 'Artikel', rows },
    {
      title: 'Summe',
      rows: [
        { label: 'Artikel', value: formatCents(totals.itemsCents) },
        { label: 'Versand', value: `${shipping.label} · ${formatCents(totals.shippingCents)}` },
        { label: 'Gesamtbetrag', value: formatCents(totals.totalCents) },
        {
          label: 'Enthaltene Umsatzsteuer',
          value: `${formatCents(totals.vatCents)} (${Math.round(totals.vatRate * 100)} %)`,
        },
      ],
    },
    ...(massePruefung
      ? [
          {
            title: 'Maße',
            rows: [
              { label: 'Prüfung der Maße', value: massePruefung === 'sofort' ? 'Sofort bearbeiten, Maße geprüft' : '48 Stunden Prüfzeit gewünscht' },
            ],
          },
        ]
      : []),
  ];

  const consents: RecordConsents = {
    terms: true,
    withdrawalNotice: true,
    ...(sonderanfertigung ? { customMade: true } : {}),
    at: new Date().toISOString(),
    version: RECHTSTEXTE_FASSUNG,
  };

  return createRecord({
    kind: 'bestellung',
    area: bestellBereich(verified),
    process: 'direktkauf',
    contact: data.contact,
    payload: {
      // Einmal-Schlüssel der Fotos gehören nicht in die gespeicherten Daten.
      items: verified.map((item) =>
        item.kind === 'code-schluessel'
          ? { ...item, photoRefs: item.photoRefs.map((ref) => ({ ...ref, uploadToken: undefined })) }
          : item,
      ),
      shippingOptionId: shipping.id,
      shippingLabel: shipping.label,
      deliveryNote: data.deliveryNote,
      ...(massePruefung ? { massePruefung: { entscheidung: massePruefung, am: consents.at } } : {}),
      totals,
    },
    summary,
    // Fotos zu Code-Schlüsseln: Zuordnung zum Vorgang über den Einmal-Schlüssel.
    uploads: verified.flatMap((item) =>
      item.kind === 'code-schluessel'
        ? item.photoRefs.map((ref) => ({
            fileName: ref.fileName,
            sizeBytes: ref.sizeBytes,
            mimeType: ref.mimeType,
            category: ref.category,
            steckplatz: ref.steckplatz,
            storageKey: ref.storageKey,
            uploadToken: ref.uploadToken,
          }))
        : [],
    ),
    lines,
    totals: orderTotals,
    consents,
    payment: {
      scope: 'gesamt',
      amountCents: totals.totalCents,
      description: `Bestellung über ${formatCents(totals.totalCents)}`,
    },
  });
}
