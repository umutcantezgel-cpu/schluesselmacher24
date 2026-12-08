import { describe, expect, it } from 'vitest';

import { defaults } from '@/lib/data/defaults';
import { PZ88_POSITION } from '@/lib/bks-pz88/kern';

import { GZ_KONFIGURATOR_PFAD, SCHLIESSPLAN_PFAD, kaufkarten, menueKaufwege } from './zylinder-kauf-abschnitt';

/* Kaufabschnitt für Zylinder (Plan „Direkt kaufen“ 12/2026). Daten aus den Vorgaben, erfundene Abweichungen (G4). */

const bks = defaults.bksPz88();
const katalog = defaults.cylinderCatalog();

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
});

/* Kaufwege im Menü (A-119, V-01): dieselben Bedingungen wie die Kaufkarten, dazu die sichtbare Zylinder-Kategorie. */
describe('menueKaufwege', () => {
  it('zeigt BKS PZ 88 und den Schließplan, wenn ihre Karten erscheinen', () => {
    expect(menueKaufwege({ zeigen: true, bks, katalog })).toEqual({ bks: true, schliessplan: true });
  });

  it('ohne sichtbare Zylinder-Kategorie keine Kaufwege im Menü', () => {
    expect(menueKaufwege({ zeigen: false, bks, katalog })).toEqual({ bks: false, schliessplan: false });
  });

  it('BKS PZ 88 nur mit freigegebenen Preisen, der Schließplan nur ohne Hersteller und mit bestellbarer Bauform', () => {
    expect(menueKaufwege({ zeigen: true, bks: { ...bks, preiseBestaetigt: false }, katalog })).toEqual({ bks: false, schliessplan: true });
    const mitHersteller = {
      ...katalog,
      manufacturers: [{ id: 'h-test', name: 'Testhersteller', active: true, description: '', surchargeCentsPerCylinder: 500, forms: [], components: [] }],
    };
    expect(menueKaufwege({ zeigen: true, bks, katalog: mitHersteller })).toEqual({ bks: true, schliessplan: false });
    const ohneForm = { ...katalog, forms: katalog.forms.map((f) => ({ ...f, priceUnconfirmed: true })) };
    expect(menueKaufwege({ zeigen: true, bks, katalog: ohneForm }).schliessplan).toBe(false);
  });
});
