import { describe, expect, it } from 'vitest';

import rohAbus from '../../content/abus-magtec.json';
import rohBks from '../../content/bks-pz88.json';
import { defaults } from '@/lib/data/defaults';
import { ladeAbusMagtec } from '@/lib/abus-magtec/laden';
import { ladeBksPz88 } from '@/lib/bks-pz88/laden';
import {
  bestellungProblem as abusProblem,
  preisAufstellung as abusAufstellung,
  stueckpreisCents as abusStueck,
  startSchluessel as abusStartSchluessel,
} from '@/lib/zylindersystem/kern';
import {
  bestellungProblem as bksProblem,
  preisAufstellung as bksAufstellung,
  startSchluessel as bksStartSchluessel,
  stueckpreisCents as bksStueck,
} from '@/lib/bks-pz88/kern';
import { zylinderDetails, zylinderZeilen } from '@/lib/cylinder-summary';
import { availableShipping, cartTotals, priceCylinderOrder, unitPriceForCodeLine } from '@/lib/pricing';
import type { Cart, CartItem, CylinderCatalog, CylinderOrderDraft } from '@/lib/types';
import snapshot from './__snapshots__/preis-schnappschuss.json';

/*
 * Preis-Schnappschuss (Dokument 10, Abschnitt 8.2): Vor jedem Gestaltungsumbau rechnet dieser Test eine feste
 * Liste von Fällen auf den Beispieldaten (SM24_BEISPIELE=1, erfundene Werte) und vergleicht das Ergebnis mit
 * der eingecheckten Datei. Die Datei wird nie aktualisiert, um einen roten Test grün zu machen: Ein Unterschied
 * ist ein Haltepunkt.
 *
 * Bewusst geändert nach dem Meeting vom 21.12.2026: BKS PZ 88 ohne „doppel-standard“ (REQ-23), Zusatzschlüssel 7,90
 * statt 14,90 € (REQ-26), Beschreibungen der beiden Gefahrenfunktionen; ABUS Magtec mit den verkürzten Paaren ohne
 * Preis an „doppel-ng“ (REQ-24). Kein anderer Betrag hat sich geändert.
 *
 * Bewusst geändert nach dem Nachtrag des Inhabers vom 30.12.2026 (A-202): ABUS Magtec 1500 mit neuen Preisen und der
 * Freilaufkupplung, ohne die verkürzten Paare. Bei BKS PZ 88 kommt nur der Systemname der Aufstellung dazu, kein Betrag.
 */

/** Schlüssel sortiert, damit die JSON-Datei stabil bleibt. */
function sortiert(werte: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(werte).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
}

const letzte = <T>(liste: T[]): T => liste[liste.length - 1]!;

function berechne(): Record<string, unknown> {
  const ergebnis: Record<string, unknown> = {};
  const katalog: CylinderCatalog = defaults.cylinderCatalog();

  // 1. Codelinien: Menge 1 und erste Staffelgrenze.
  for (const linie of defaults.codeLines()) {
    const ersteStaffel = [...(linie.bulkPrices ?? [])].sort((a, b) => a.minQty - b.minQty)[0];
    const menge = ersteStaffel?.minQty ?? 1;
    ergebnis[`codelinie/${linie.slug}/menge-1`] = unitPriceForCodeLine(linie, 1);
    ergebnis[`codelinie/${linie.slug}/staffel-ab-${menge}`] = unitPriceForCodeLine(linie, menge);
  }

  // 2. Gleichschließende Zylinder: je Bauform Grundmaß, längstes Maß und alle Funktionen und Extras.
  for (const bauform of katalog.forms) {
    const funktionen = katalog.functions.filter((f) => f.forms.includes(bauform.id));
    const zusammenstellungen: Array<[string, CylinderOrderDraft]> = [
      [
        'grundmass',
        {
          items: [{ uid: 'g', form: bauform.id, measureAMm: bauform.measures === 'eines' ? bauform.baseLengthMm : bauform.baseLengthMm / 2, measureBMm: bauform.measures === 'eines' ? undefined : bauform.baseLengthMm / 2, functionId: 'standard', qty: 1 }],
          keyCount: katalog.includedKeys,
          extraIds: [],
          expandable: false,
        },
      ],
      [
        'laengstes-mass',
        {
          items: [{ uid: 'l', form: bauform.id, measureAMm: bauform.maxMm, measureBMm: bauform.measures === 'eines' ? undefined : bauform.maxMm, functionId: 'standard', qty: 1 }],
          keyCount: katalog.includedKeys,
          extraIds: [],
          expandable: false,
        },
      ],
      [
        'alle-funktionen-und-extras',
        {
          items: funktionen.map((f, i) => ({
            uid: `f${i}`,
            form: bauform.id,
            measureAMm: bauform.measures === 'eines' ? bauform.baseLengthMm : bauform.baseLengthMm / 2,
            measureBMm: bauform.measures === 'eines' ? undefined : bauform.baseLengthMm / 2,
            functionId: f.id,
            qty: 2,
          })),
          keyCount: katalog.includedKeys + 3,
          extraIds: katalog.extras.filter((e) => e.active).map((e) => e.id),
          expandable: true,
        },
      ],
    ];
    for (const [name, entwurf] of zusammenstellungen) {
      const schluessel = `zylinder/${bauform.id}/${name}`;
      ergebnis[`${schluessel}/preis`] = priceCylinderOrder(entwurf, katalog);
      ergebnis[`${schluessel}/zeilen`] = zylinderZeilen(entwurf, katalog);
      ergebnis[`${schluessel}/details`] = zylinderDetails(entwurf, katalog);
    }
  }

  // 3. BKS PZ 88: je Ausführung eine Einzel- und eine Gleichschließung am Grundmaß.
  const pz88 = ladeBksPz88(rohBks);
  for (const a of pz88.ausfuehrungen) {
    const aussenMm = a.aussenMm[0]!;
    const innenMm = a.innenMm?.[0];
    const schluessel = bksStartSchluessel(pz88.regeln);
    const einzel = {
      weg: 'einzel' as const,
      zylinder: [{ uid: 'e1', ausfuehrung: a.id, aussenMm, innenMm, menge: 1, schluessel }],
    };
    const sperr = {
      weg: 'sperr' as const,
      gruppen: [
        {
          uid: 'g1',
          name: 'Haus',
          schluessel,
          zylinder: [
            { uid: 'z1', ausfuehrung: a.id, aussenMm, innenMm, menge: 1 },
            { uid: 'z2', ausfuehrung: a.id, aussenMm, innenMm, menge: 1 },
          ],
        },
      ],
    };
    for (const [name, bestellung] of [['einzel', einzel], ['sperr', sperr]] as const) {
      ergebnis[`bks-pz88/${a.id}/${name}/problem`] = bksProblem(pz88, bestellung);
      ergebnis[`bks-pz88/${a.id}/${name}/aufstellung`] = bksAufstellung(pz88, bestellung);
    }
    ergebnis[`bks-pz88/${a.id}/stueckpreis`] = bksStueck(pz88, { ausfuehrung: a.id, aussenMm, innenMm });
  }

  // 4. ABUS Magtec: je Ausführung des Preisrasters ein Fall am größten Rasterpunkt.
  const magtec = ladeAbusMagtec(rohAbus);
  for (const a of magtec.ausfuehrungen) {
    const aussenMm = letzte(a.aussenMm);
    const innenMm = a.innenMm ? letzte(a.innenMm) : undefined;
    const bestellung = {
      weg: 'einzel' as const,
      zylinder: [{ uid: 'm1', ausfuehrung: a.id, aussenMm, innenMm, menge: 1, schluessel: abusStartSchluessel(magtec.regeln) }],
    };
    ergebnis[`abus-magtec/${a.id}/problem`] = abusProblem(magtec, bestellung);
    ergebnis[`abus-magtec/${a.id}/aufstellung`] = abusAufstellung(magtec, bestellung);
    ergebnis[`abus-magtec/${a.id}/stueckpreis`] = abusStueck(magtec, { ausfuehrung: a.id, aussenMm, innenMm });
  }

  // 5. Warenkorb mit drei Positionsarten, je Versandart die Summe.
  const versand = defaults.settings().shipping;
  const codeLinie = defaults.codeLines()[0]!;
  const zubehoer = defaults.standardArticles().find((a) => a.shippingClass === 'zubehoer')!;
  const zylinderEntwurf: CylinderOrderDraft = {
    items: [{ uid: 'k1', form: 'doppelzylinder', measureAMm: 35, measureBMm: 35, functionId: 'standard', qty: 1 }],
    keyCount: katalog.includedKeys,
    extraIds: [],
    expandable: false,
  };
  const korb: CartItem[] = [
    {
      kind: 'code-schluessel',
      uid: 'c1',
      codeLineId: codeLinie.id,
      code: codeLinie.codeExample,
      qty: 2,
      unitPriceCents: unitPriceForCodeLine(codeLinie, 2),
      photoRefs: [],
    },
    {
      kind: 'zylinder-schliessung',
      uid: 'z1',
      draft: zylinderEntwurf,
      unitPriceCents: priceCylinderOrder(zylinderEntwurf, katalog).totalCents,
      qty: 1,
    },
    {
      kind: 'standard',
      uid: 's1',
      productId: zubehoer.id,
      label: zubehoer.name,
      shippingClass: zubehoer.shippingClass,
      qty: 1,
      unitPriceCents: zubehoer.priceCents,
    },
  ];
  const verfuegbar = availableShipping(korb, versand);
  ergebnis['warenkorb/versandarten-verfuegbar'] = verfuegbar.map((v) => v.id);
  ergebnis['warenkorb/ohne-versandart'] = cartTotals({ items: korb } satisfies Cart, versand);
  for (const option of versand) {
    ergebnis[`warenkorb/versand/${option.id}/verfuegbar`] = verfuegbar.some((v) => v.id === option.id);
    ergebnis[`warenkorb/versand/${option.id}/summe`] = cartTotals({ items: korb, shippingOptionId: option.id }, versand);
  }

  return sortiert(ergebnis);
}

describe('Preis-Schnappschuss', () => {
  it('bleibt gegenüber der eingecheckten Datei unverändert', () => {
    expect(sortiert(berechne())).toEqual(snapshot);
  });
});
