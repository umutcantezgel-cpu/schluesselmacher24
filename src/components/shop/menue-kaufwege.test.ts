import { beforeEach, describe, expect, it, vi } from 'vitest';

/*
 * Laden der Kaufwege für das Menü (A-119, V-01, A-121): aus den Kategorien, BKS PZ 88, ABUS Magtec und dem Zylinderkatalog. Ist die
 * Datenquelle nicht erreichbar, bleibt das Menü ohne Kaufwege. Daten aus den Vorgaben, Abweichungen erfunden (G4).
 */

const zustand = vi.hoisted(() => ({ fehler: false, ohneZylinder: false, magtecGesperrt: false, magtecFehler: false }));

vi.mock('@/lib/data', async () => {
  const { defaults } = await import('@/lib/data/defaults');
  const { sichtbareKategorien } = await import('@/lib/data/shop');
  return {
    getShopKategorien: async () => {
      if (zustand.fehler) throw new Error('Test: Datenquelle nicht erreichbar');
      return sichtbareKategorien(
        defaults.kategorien().map((k) => (zustand.ohneZylinder && k.slug === 'gleichschliessende-zylinder' ? { ...k, sichtbar: false } : k)),
      );
    },
    getBksPz88: async () => defaults.bksPz88(),
    getAbusMagtec: async () => {
      if (zustand.magtecFehler) throw new Error('Test: Magtec nicht lesbar');
      return zustand.magtecGesperrt ? { ...defaults.abusMagtec(), preiseBestaetigt: false } : defaults.abusMagtec();
    },
    getCollection: async () => defaults.cylinderCatalog(),
    getBildstellen: async () => ({}),
  };
});

const { ladeMenueKaufwege } = await import('./zylinder-kauf-abschnitt');

beforeEach(() => {
  zustand.fehler = false;
  zustand.ohneZylinder = false;
  zustand.magtecGesperrt = false;
  zustand.magtecFehler = false;
});

describe('ladeMenueKaufwege', () => {
  it('liefert die Kaufwege aus den Daten', async () => {
    expect(await ladeMenueKaufwege()).toEqual({ bks: true, schliessplan: true, magtec: true });
  });

  it('ABUS Magtec ohne Freigabe oder ohne lesbare Daten nicht im Menü, die übrigen Wege bleiben (A-121)', async () => {
    zustand.magtecGesperrt = true;
    expect(await ladeMenueKaufwege()).toEqual({ bks: true, schliessplan: true, magtec: false });
    zustand.magtecGesperrt = false;
    zustand.magtecFehler = true;
    const stumm = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(await ladeMenueKaufwege()).toEqual({ bks: true, schliessplan: true, magtec: false });
    stumm.mockRestore();
  });

  it('bei verborgener Zylinder-Kategorie keine Kaufwege', async () => {
    zustand.ohneZylinder = true;
    expect(await ladeMenueKaufwege()).toEqual({ bks: false, schliessplan: false, magtec: false });
  });

  it('ohne erreichbare Daten undefined (Menü wie bisher)', async () => {
    zustand.fehler = true;
    const stumm = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(await ladeMenueKaufwege()).toBeUndefined();
    expect(stumm).toHaveBeenCalled();
    stumm.mockRestore();
  });
});
