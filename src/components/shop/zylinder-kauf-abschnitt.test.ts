import { describe, expect, it } from 'vitest';

import { defaults } from '@/lib/data/defaults';
import { PZ88_POSITION } from '@/lib/bks-pz88/kern';
import { MAGTEC_POSITION } from '@/lib/abus-magtec/kern';
import { PREISE_IN_ABSTIMMUNG } from '@/lib/zylindersystem/kern';
import { abPreisJeSystem } from '@/app/(site)/shop/kategorie-weg';

import {
  ARTIKEL_KAUFWEGE,
  GZ_KONFIGURATOR_PFAD,
  KAUFWEGE_JE_KATEGORIE,
  SCHLIESSPLAN_PFAD,
  kaufkarten,
  ladeKategorieKauf,
  menueKaufwege,
  zeigtKaufabschnitt,
  zeigtKategorieKauf,
} from './zylinder-kauf-abschnitt';

/* Kaufabschnitt für Zylinder (Plan „Direkt kaufen“ 12/2026). Daten aus den Vorgaben, erfundene Abweichungen (G4). */

const bks = defaults.bksPz88();
const katalog = defaults.cylinderCatalog();
/** Seit A-121 sind die Magtec-Preise in den Daten freigegeben. */
const magtecFrei = defaults.abusMagtec();
/** Gesperrter Zustand (Schalter „Preise bestätigt“ aus), nur im Test erzeugt: Der Weg „Bald bestellbar“ bleibt geprüft. */
const magtec = { ...magtecFrei, preiseBestaetigt: false };

describe('kaufkarten', () => {
  it('liefert die gewünschten Wege in der übergebenen Reihenfolge mit Zielen aus den Daten', () => {
    const karten = kaufkarten(['gz', 'bks-einzel', 'bks-sperr', 'schliessplan'], { bks, katalog });
    expect(karten.map((k) => k.weg)).toEqual(['gz', 'bks-einzel', 'bks-sperr', 'schliessplan']);
    expect(karten.map((k) => k.href)).toEqual([
      GZ_KONFIGURATOR_PFAD,
      PZ88_POSITION.einzel.konfigurator,
      PZ88_POSITION.sperr.konfigurator,
      SCHLIESSPLAN_PFAD,
    ]);
    expect(karten[1].titel).toBe(PZ88_POSITION.einzel.label);
    expect(karten[2].text).toBe(PZ88_POSITION.sperr.kurz);
  });

  it('zeigt Ab-Preise nur aus den Daten; der Schließplan hat keinen Betrag', () => {
    const [einzel, gz, plan] = kaufkarten(['bks-einzel', 'gz', 'schliessplan'], { bks, katalog });
    expect(einzel.ab).toBe(1990);
    expect(gz.ab).toBe(Math.min(...katalog.forms.filter((f) => f.active && !f.priceUnconfirmed).map((f) => f.basePriceCents)));
    expect(plan.ab).toBeNull();
  });

  it('nimmt mit Gefahrenfunktion den eigenen Ab-Preis, nicht den des Halbzylinders (R9)', () => {
    const [gf] = kaufkarten(['bks-gefahrenfunktion'], { bks, katalog });
    expect(gf.ab).toBeGreaterThan(1990);
    expect(gf.text).toContain('Doppelzylinder oder Knaufzylinder');
  });

  it('gleichschließend mit Gefahrenfunktion: eigener Ab-Preis aus Bauform und Funktionsaufpreis (R9)', () => {
    const [gf] = kaufkarten(['gz-gefahrenfunktion'], { bks, katalog });
    const fn = katalog.functions.find((f) => f.id !== 'standard' && f.active && !f.priceUnconfirmed)!;
    const grund = Math.min(...katalog.forms.filter((f) => f.active && !f.priceUnconfirmed && fn.forms.includes(f.id)).map((f) => f.basePriceCents));
    expect(gf.ab).toBe(grund + fn.surchargeCents);
    expect(gf.ab).toBeGreaterThan(kaufkarten(['gz'], { bks, katalog })[0].ab!);
    expect(gf.href).toBe(GZ_KONFIGURATOR_PFAD);
    expect(gf.text).toContain('Doppelzylinder');
    const ohneFunktion = { ...katalog, functions: katalog.functions.filter((f) => f.id === 'standard') };
    expect(kaufkarten(['gz-gefahrenfunktion'], { bks, katalog: ohneFunktion })).toEqual([]);
  });

  it('keine Schließplan-Karte, wenn der Katalog Hersteller führt: der Planer macht daraus ein Angebot', () => {
    const mitHersteller = {
      ...katalog,
      manufacturers: [{ id: 'h-test', name: 'Testhersteller', active: true, description: '', surchargeCentsPerCylinder: 500, forms: [], components: [] }],
    };
    expect(kaufkarten(['gz', 'schliessplan'], { bks, katalog: mitHersteller }).map((k) => k.weg)).toEqual(['gz']);
  });

  it('lässt BKS ohne freigegebene Preise weg, ebenso den Konfigurator ohne bestellbare Bauform', () => {
    expect(kaufkarten(['bks-einzel', 'bks-sperr', 'bks-gefahrenfunktion'], { bks: { ...bks, preiseBestaetigt: false }, katalog })).toEqual([]);
    const ohneForm = { ...katalog, forms: katalog.forms.map((f) => ({ ...f, priceUnconfirmed: true })) };
    expect(kaufkarten(['gz', 'schliessplan'], { bks, katalog: ohneForm })).toEqual([]);
  });

  it('nennt den Ziehschutz nur, wenn die Option aktiv und bestätigt ist', () => {
    expect(kaufkarten(['gz'], { bks, katalog }, { ziehschutz: true })[0].text).toContain('Aufbohr- und Ziehschutz ist wählbar');
    const ohne = { ...katalog, extras: katalog.extras.map((e) => (e.id === 'ziehschutz' ? { ...e, active: false } : e)) };
    expect(kaufkarten(['gz'], { bks, katalog: ohne }, { ziehschutz: true })[0].text).not.toContain('Ziehschutz');
    expect(kaufkarten(['gz'], { bks, katalog })[0].text).not.toContain('Ziehschutz');
  });

  it('doppelte Wege ergeben nur eine Karte', () => {
    expect(kaufkarten(['gz', 'gz'], { bks, katalog })).toHaveLength(1);
  });

  it('BKS, Konfigurator und Schließplan sind bestellbar; nur der Schließplan nennt die Anfrage-Bedingung statt eines Preises', () => {
    const karten = kaufkarten(ARTIKEL_KAUFWEGE, { bks, katalog });
    expect(karten.map((k) => k.weg)).toEqual(['bks-einzel', 'bks-sperr', 'bks-gefahrenfunktion', 'gz', 'gz-gefahrenfunktion', 'schliessplan']);
    expect(karten.every((k) => k.bestellbar)).toBe(true);
    expect(karten.filter((k) => k.weg !== 'schliessplan').every((k) => k.hinweis === undefined)).toBe(true);
    // A-164 (Kaufweg SS-04): Die Bedingung steht sichtbar in der Kaufzone, der Schließplan hat keinen Betrag.
    const plan = karten.find((k) => k.weg === 'schliessplan');
    expect(plan?.ab).toBeNull();
    expect(plan?.hinweis).toBe('Eine Anlage mit Ebenen wird eine Anfrage.');
    expect(plan?.text).toBe('Schließt jeder Schlüssel jede Tür, geht der Plan mit Preis in den Warenkorb.');
  });
});

/* ABUS Magtec.1500 (A-120): ohne Freigabe ehrlich ohne Betrag, mit Freigabe eine Kaufkarte, ohne Codeänderung. */
describe('kaufkarten: ABUS Magtec', () => {
  it('ohne Daten keine Karte (Seite lädt Magtec nicht)', () => {
    expect(kaufkarten(['magtec-einzel', 'magtec-gleich'], { bks, katalog })).toEqual([]);
  });

  it('ohne Freigabe: kein Betrag, nicht bestellbar, der Satz der Inhaberin und der Weg in den Konfigurator', () => {
    expect(magtecFrei.preiseBestaetigt).toBe(true);
    expect(magtec.preiseBestaetigt).toBe(false);
    const [einzel, gleich] = kaufkarten(['magtec-einzel', 'magtec-gleich'], { bks, katalog, magtec });
    expect(einzel).toMatchObject({
      weg: 'magtec-einzel',
      titel: MAGTEC_POSITION.einzel.label,
      href: MAGTEC_POSITION.einzel.konfigurator,
      text: MAGTEC_POSITION.einzel.kurz,
      ab: null,
      bestellbar: false,
      hinweis: `${PREISE_IN_ABSTIMMUNG}.`,
      handlung: 'Zusammenstellen und anfragen',
    });
    expect(gleich).toMatchObject({ titel: MAGTEC_POSITION.sperr.label, href: MAGTEC_POSITION.sperr.konfigurator, ab: null, bestellbar: false });
    for (const k of [einzel, gleich]) expect(k.href).not.toContain('warenkorb');
  });

  it('mit Freigabe: Ab-Preis aus den Regeln, bestellbar, ohne Satz', () => {
    const [einzel, gleich] = kaufkarten(['magtec-einzel', 'magtec-gleich'], { bks, katalog, magtec: magtecFrei });
    const ab = abPreisJeSystem(magtecFrei);
    expect(ab).not.toBeNull();
    for (const k of [einzel, gleich]) {
      expect(k.ab).toBe(ab);
      expect(k.bestellbar).toBe(true);
      expect(k.hinweis).toBeUndefined();
      expect(k.handlung).toBe('Zusammenstellen');
    }
  });

  it('mit Freigabe, aber ohne Ausführungen: keine Karte statt eines Preises aus dem Nichts', () => {
    expect(kaufkarten(['magtec-einzel'], { bks, katalog, magtec: { ...magtecFrei, ausfuehrungen: [] } })).toEqual([]);
  });
});

describe('zeigtKaufabschnitt', () => {
  it('nur mit sichtbarer Zylinder-Kategorie und mindestens einer bestellbaren Karte', () => {
    expect(zeigtKaufabschnitt(ARTIKEL_KAUFWEGE, { zeigen: true, bks, katalog, magtec })).toBe(true);
    expect(zeigtKaufabschnitt(ARTIKEL_KAUFWEGE, { zeigen: false, bks, katalog, magtec })).toBe(false);
    // ABUS Magtec ohne Freigabe allein trägt keinen Abschnitt (R4).
    expect(zeigtKaufabschnitt(['magtec-einzel', 'magtec-gleich'], { zeigen: true, bks, katalog, magtec })).toBe(false);
    expect(zeigtKaufabschnitt(['magtec-einzel'], { zeigen: true, bks, katalog, magtec: magtecFrei })).toBe(true);
    const ohneForm = { ...katalog, forms: katalog.forms.map((f) => ({ ...f, priceUnconfirmed: true })) };
    expect(zeigtKaufabschnitt(['gz', 'schliessplan'], { zeigen: true, bks, katalog: ohneForm })).toBe(false);
  });
});

/* Kaufwege im Menü (A-119, V-01): dieselben Bedingungen wie die Kaufkarten, dazu die sichtbare Zylinder-Kategorie. */
describe('Zylinder je Artikel-Kategorie (A-120)', () => {
  const daten = { zeigen: true, bks, katalog, magtec };

  it('eine Zuordnung nach Kennung für /artikel, /shop, Menü und Kategorieseiten', () => {
    expect(Object.keys(KAUFWEGE_JE_KATEGORIE).sort()).toEqual(['schliesstechnik-und-zubehoer', 'sicherheitsbeschlaege']);
    expect(KAUFWEGE_JE_KATEGORIE['schliesstechnik-und-zubehoer']?.wege).toBe(ARTIKEL_KAUFWEGE);
    // Zum Beschlag nur der Konfigurator mit wählbarem Schutz: BKS PZ 88 und ABUS Magtec nennen keinen (R4).
    expect(KAUFWEGE_JE_KATEGORIE.sicherheitsbeschlaege).toMatchObject({ wege: ['gz'], ziehschutz: true });
  });

  it('zeigt nur für zugeordnete Kategorien und nur mit bestellbarer Karte', () => {
    expect(zeigtKategorieKauf('schliesstechnik-und-zubehoer', daten)).toBe(true);
    expect(zeigtKategorieKauf('sicherheitsbeschlaege', daten)).toBe(true);
    for (const id of [undefined, 'panikschloesser', 'tuergarnituren', 'elektronische-zutrittsloesungen']) {
      expect(zeigtKategorieKauf(id, daten), String(id)).toBe(false);
    }
    expect(zeigtKategorieKauf('schliesstechnik-und-zubehoer', { ...daten, zeigen: false })).toBe(false);
  });

  it('lädt für Kategorien ohne Zuordnung nichts', async () => {
    await expect(ladeKategorieKauf(undefined)).resolves.toBeNull();
    await expect(ladeKategorieKauf('panikschloesser')).resolves.toBeNull();
  });
});

describe('menueKaufwege', () => {
  it('zeigt BKS PZ 88 und den Schließplan, wenn ihre Karten erscheinen', () => {
    expect(menueKaufwege({ zeigen: true, bks, katalog })).toEqual({ bks: true, schliessplan: true, magtec: false });
  });

  it('ohne sichtbare Zylinder-Kategorie keine Kaufwege im Menü', () => {
    expect(menueKaufwege({ zeigen: false, bks, katalog, magtec: magtecFrei })).toEqual({ bks: false, schliessplan: false, magtec: false });
  });

  it('BKS PZ 88 nur mit freigegebenen Preisen, der Schließplan nur ohne Hersteller und mit bestellbarer Bauform', () => {
    expect(menueKaufwege({ zeigen: true, bks: { ...bks, preiseBestaetigt: false }, katalog })).toEqual({ bks: false, schliessplan: true, magtec: false });
    const mitHersteller = {
      ...katalog,
      manufacturers: [{ id: 'h-test', name: 'Testhersteller', active: true, description: '', surchargeCentsPerCylinder: 500, forms: [], components: [] }],
    };
    expect(menueKaufwege({ zeigen: true, bks, katalog: mitHersteller })).toEqual({ bks: true, schliessplan: false, magtec: false });
    const ohneForm = { ...katalog, forms: katalog.forms.map((f) => ({ ...f, priceUnconfirmed: true })) };
    expect(menueKaufwege({ zeigen: true, bks, katalog: ohneForm }).schliessplan).toBe(false);
  });

  it('ABUS Magtec.1500 nur mit freigegebenen Preisen, nie als „Bald bestellbar“ im Menü (A-121)', () => {
    expect(menueKaufwege({ zeigen: true, bks, katalog, magtec: magtecFrei }).magtec).toBe(true);
    expect(menueKaufwege({ zeigen: true, bks, katalog, magtec }).magtec).toBe(false);
    expect(menueKaufwege({ zeigen: true, bks, katalog }).magtec).toBe(false);
  });
});
