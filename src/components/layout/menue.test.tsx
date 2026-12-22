// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { act, useRef, useState, type ComponentProps } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { defaults } from '@/lib/data/defaults';
import { ERREICHBARKEIT_STANDARD } from '@/lib/erreichbarkeit';
import { formatNumber } from '@/lib/format';
import { navigationsGruppen, shopMenue, type ShopMenue } from '@/lib/navigation';

import { GROSSSTAEDTE_BEREICH } from '@/components/lokal/grossstaedte-menue';

import { istSeite, Menue, MENUE_ID, menueBaum, RUBRIKEN_TITEL, startAuswahl, WEITERE_TITEL } from './menue';

vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: ComponentProps<'a'> & { href: string; prefetch?: boolean }) => {
    const attribute = { ...rest };
    delete attribute.prefetch;
    return (
      <a href={href} {...attribute}>
        {children}
      </a>
    );
  },
}));
// Die Suche ist ein eigenes Paket (S1); hier zählt nur, dass sie oben im schmalen Menü steht.
vi.mock('@/components/suche/seitensuche', () => ({
  Seitensuche: ({ variante }: { variante: string }) => (
    <form role="search" data-variante={variante}>
      <input type="search" aria-label="Suchbegriff" />
    </form>
  ),
}));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const QUELLE = readFileSync(path.join(process.cwd(), 'src/components/layout/menue.tsx'), 'utf8');
const gruppen = navigationsGruppen(defaults.rubriken());
const baum = menueBaum(gruppen);
/** Schalter der Ebene 1: die fünf Gruppen aus G-08, danach die Großstädte (L-063, Auftrag „Lokal“). */
const BEREICHE_IM_MENUE = baum.length + 1;

/* Erfundene Testdaten (G4) */
const TELEFON = { anzeige: '01234 567890', href: 'tel:+491234567890' };
const ERREICHBARKEIT = { kernaussage: ERREICHBARKEIT_STANDARD.kernaussage, zeilen: ERREICHBARKEIT_STANDARD.zeilen };

/* --------------------------------------------------------------------------
   Daten
   -------------------------------------------------------------------------- */

describe('Menübaum aus navigationsGruppen()', () => {
  it('hält jedes Ziel des bisherigen Menüs erreichbar', () => {
    const bisher = gruppen.flatMap((g) => [
      ...(g.href ? [g.href] : []),
      ...g.rubriken.map((r) => r.href),
      ...g.spalten.flatMap((s) => s.links.map((l) => l.href)),
      ...(g.hinweis ? [g.hinweis.href] : []),
      ...g.weitere.map((l) => l.href),
    ]);
    const neu = new Set(
      baum.flatMap((b) => [...(b.href ? [b.href] : []), ...(b.hinweis ? [b.hinweis.href] : []), ...b.kategorien.flatMap((k) => k.links.map((l) => l.href))]),
    );
    expect(bisher.length).toBeGreaterThan(20);
    expect(bisher.filter((href) => !neu.has(href))).toEqual([]);
    expect(neu.has('/autoschluessel/anfrage')).toBe(true);
  });

  it('hat die fünf Bereiche von G-08 in ihrer Reihenfolge, als reinen Text ohne Icons', () => {
    expect(baum.map((b) => b.label)).toEqual(['Autoschlüssel', 'Schlüssel nach Code', 'Gleichschließende Zylinder', 'Schließanlagen', 'Mehr']);
    expect(JSON.stringify(baum)).not.toMatch(/"icon"|"bereich"/);
  });

  it('ordnet Spalten, Rubriken mit Zwischenzeile und „Außerdem“ als Kategorien; die Rubrik der Bereichsseite steht unter „Alle anzeigen“', () => {
    const titel = (key: string) => baum.find((b) => b.key === key)!.kategorien.map((k) => k.label);
    expect(titel('autoschluessel')).toEqual(['Leistungen', 'Schlüsselarten und Hilfe', RUBRIKEN_TITEL, 'Weitere Fahrzeuge']);
    expect(titel('mehr')).toEqual([RUBRIKEN_TITEL, WEITERE_TITEL]);
    for (const bereich of baum) {
      for (const kategorie of bereich.kategorien) {
        expect(kategorie.links.length, `${bereich.key}/${kategorie.label}`).toBeGreaterThan(0);
        // Rubriken ohne die Seite des Bereichs; Spalten bleiben wie im Bestand.
        if (kategorie.key.startsWith(`${bereich.key}-r`)) expect(kategorie.links.map((l) => l.href)).not.toContain(bereich.href);
      }
    }
    const rubrik = gruppen.find((g) => g.key === 'autoschluessel')!.rubriken.find((r) => r.href === '/autoschluessel');
    expect(rubrik).toBeDefined();
    expect(baum[0].href).toBe('/autoschluessel');
    expect(baum.find((b) => b.key === 'mehr')?.href).toBeUndefined();
  });

  it('wählt beim Öffnen Bereich und Kategorie der aktuellen Seite, sonst den ersten Bereich', () => {
    expect(startAuswahl(baum, '/')).toEqual({ bereich: 'autoschluessel', kategorie: baum[0].kategorien[0].key, ebene: 1 });
    const leistungen = baum[0].kategorien.find((k) => k.label === 'Leistungen')!;
    expect(startAuswahl(baum, '/autoschluessel/nachmachen')).toEqual({ bereich: 'autoschluessel', kategorie: leistungen.key, ebene: 1 });
    expect(startAuswahl(baum, '/schliessanlagen').bereich).toBe('schliessanlagen');
    // Rubriken gehen Querverweisen vor: der Onlineshop gehört zu „Mehr“, nicht zur Shop-Spalte von „Schlüssel nach Code“.
    expect(startAuswahl(baum, '/shop').bereich).toBe('mehr');
  });

  it('zeigt die Kaufwege unter „Gleichschließende Zylinder“ als eigene Kategorie, nur wenn das Layout sie meldet (A-119)', () => {
    const mitKauf = menueBaum(navigationsGruppen(defaults.rubriken(), { bks: true, magtec: true }));
    const sperr = mitKauf.find((b) => b.key === 'sperrschliessung')!;
    expect(sperr.kategorien.map((k) => k.label)).toEqual(['Konfiguration', 'Direkt bestellen']);
    expect(sperr.kategorien[1].links).toEqual([
      { href: '/bks-pz-88', label: 'BKS PZ 88' },
      { href: '/abus-magtec', label: 'ABUS Magtec.1500' },
    ]);
    // Auf der Systemseite öffnet das Menü bei „Gleichschließende Zylinder“ in dieser Kategorie.
    expect(startAuswahl(mitKauf, '/bks-pz-88')).toMatchObject({ bereich: 'sperrschliessung', kategorie: sperr.kategorien[1].key });
    // Ohne Meldung bleibt der Baum wie bisher.
    expect(baum.find((b) => b.key === 'sperrschliessung')!.kategorien.map((k) => k.label)).toEqual(['Konfiguration']);
  });

  it('markiert nur die genaue Seite, keine Anker', () => {
    expect(istSeite('/schliessanlagen/', '/schliessanlagen')).toBe(true);
    expect(istSeite('/schliessanlagen', '/schliessanlagen#systeme')).toBe(false);
    expect(istSeite('/schliessanlagen/konfigurator', '/schliessanlagen')).toBe(false);
  });
});

/* --------------------------------------------------------------------------
   Verhalten im Browser
   -------------------------------------------------------------------------- */

let behaelter: HTMLDivElement;
let wurzel: Root;
let breit = true;

function Probe({
  pfad = '/',
  telefon = TELEFON,
  shop = null,
  konto,
}: {
  konto?: boolean;
  pfad?: string;
  telefon?: typeof TELEFON | null;
  shop?: ShopMenue | null;
}) {
  const [offen, setOffen] = useState(false);
  const knopf = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button ref={knopf} type="button" aria-controls={MENUE_ID} aria-expanded={offen} onClick={() => setOffen(true)}>
        Menü öffnen
      </button>
      <Menue
        offen={offen}
        onSchliessen={() => setOffen(false)}
        gruppen={gruppen}
        pathname={pfad}
        erreichbarkeit={ERREICHBARKEIT}
        telefon={telefon}
        shop={shop}
        konto={konto}
        rueckfokus={knopf}
      />
    </>
  );
}

function zeichnen(props: ComponentProps<typeof Probe> = {}) {
  act(() => wurzel.render(<Probe {...props} />));
}

const panel = () => document.getElementById(MENUE_ID)!;
const menueKnopf = () => document.querySelector<HTMLButtonElement>('button[aria-controls="menue"]')!;
const schleier = () => document.querySelector<HTMLElement>('.bg-surface-ink\\/70')!;
const offen = () => !panel().hasAttribute('inert');

function oeffnen() {
  act(() => menueKnopf().click());
}

function klick(element: Element | null | undefined) {
  if (!element) throw new Error('Element fehlt');
  act(() => (element as HTMLElement).click());
}

function taste(key: string, shiftKey = false, ziel: Element | null = document.activeElement): KeyboardEvent {
  const ereignis = new KeyboardEvent('keydown', { key, shiftKey, bubbles: true, cancelable: true });
  act(() => {
    (ziel ?? document.body).dispatchEvent(ereignis);
  });
  return ereignis;
}

/** Knöpfe nach sichtbarem Text in einem Bereich. */
function knopf(wurzelElement: ParentNode, text: string): HTMLButtonElement | undefined {
  return Array.from(wurzelElement.querySelectorAll('button')).find((b) => b.textContent?.trim() === text);
}

function link(wurzelElement: ParentNode, text: string): HTMLAnchorElement | undefined {
  return Array.from(wurzelElement.querySelectorAll('a')).find((a) => a.textContent?.trim() === text);
}

/** Bedienbare Elemente außerhalb verborgener Ebenen. */
function bedienbar(): HTMLElement[] {
  return Array.from(panel().querySelectorAll<HTMLElement>('a[href], button, input')).filter((e) => !e.closest('[inert]'));
}

/** Verhindert, dass happy-dom Links wirklich aufruft. */
const keineNavigation = (event: Event) => {
  if (event.target instanceof Element && event.target.closest('a[href]')) event.preventDefault();
};

beforeEach(() => {
  breit = true;
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (anfrage: string) =>
      ({
        matches: anfrage === '(min-width: 1024px)' ? breit : false,
        media: anfrage,
        addEventListener: () => {},
        removeEventListener: () => {},
      }) as unknown as MediaQueryList,
  );
  vi.stubGlobal('requestAnimationFrame', (rueckruf: FrameRequestCallback) => {
    rueckruf(0);
    return 1;
  });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  document.addEventListener('click', keineNavigation, true);
  behaelter = document.createElement('div');
  document.body.appendChild(behaelter);
  wurzel = createRoot(behaelter);
});

afterEach(() => {
  act(() => wurzel.unmount());
  behaelter.remove();
  document.removeEventListener('click', keineNavigation, true);
  document.body.style.overflow = '';
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Menü: Dialog, Schleier, Tastatur (beide Breiten)', () => {
  it('ist geschlossen unsichtbar und nicht bedienbar; der Inhalt hängt erst beim Öffnen ein', () => {
    zeichnen();
    expect(panel().getAttribute('role')).toBe('dialog');
    expect(panel().hasAttribute('inert')).toBe(true);
    expect(panel().className).toContain('invisible translate-x-full transition-[transform,visibility]');
    expect(panel().querySelector('nav')).toBeNull();
    expect(schleier().className).toContain('invisible opacity-0');
  });

  it('öffnet als modaler Dialog „Menü“, fährt von rechts herein (300 ms), Fokus auf „Menü schließen“, Seite gesperrt', () => {
    zeichnen();
    oeffnen();
    const p = panel();
    expect(offen()).toBe(true);
    expect(p.getAttribute('aria-modal')).toBe('true');
    expect(p.getAttribute('aria-label')).toBe('Menü');
    expect(p.className).toContain('fixed inset-y-0 right-0 z-drawer');
    expect(p.className).toContain('duration-base ease-standard ruhig:transition-none');
    // Sichtbar sofort, damit der Fokus im ersten Bild ankommt; nur das Schließen wartet auf das Gleiten (A-131).
    expect(p.className).toContain('visible translate-x-0 shadow-overlay transition-transform');
    expect(p.className).not.toContain('visibility');
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Menü schließen');
    expect(document.body.style.overflow).toBe('hidden');
    expect(schleier().className).toContain('fixed inset-0 z-overlay bg-surface-ink/70');
    expect(schleier().className).toContain('visible opacity-100');
    expect(schleier().getAttribute('aria-hidden')).toBe('true');
    expect(p.querySelector('nav[aria-label="Hauptnavigation"]')).not.toBeNull();
  });

  it('Escape schließt und gibt den Fokus an den Menüknopf zurück', () => {
    zeichnen();
    oeffnen();
    taste('Escape');
    expect(offen()).toBe(false);
    expect(document.activeElement).toBe(menueKnopf());
    expect(document.body.style.overflow).toBe('');
  });

  it('lässt Escape der Suche (Vorschläge schließen, Eingabe leeren) dort und bleibt offen', () => {
    breit = false;
    zeichnen();
    oeffnen();
    const feld = panel().querySelector('input')!;
    const ereignis = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    ereignis.preventDefault();
    act(() => {
      feld.dispatchEvent(ereignis);
    });
    expect(offen()).toBe(true);
  });

  it('ein Klick auf den Schleier schließt', () => {
    zeichnen();
    oeffnen();
    klick(schleier());
    expect(offen()).toBe(false);
    expect(document.activeElement).toBe(menueKnopf());
  });

  it('„Menü schließen“ schließt; der Knopf ist 44 × 44 px groß', () => {
    zeichnen();
    oeffnen();
    const x = panel().querySelector<HTMLButtonElement>('button[aria-label="Menü schließen"]')!;
    expect(x.className).toContain('h-11 w-11');
    expect(x.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    klick(x);
    expect(offen()).toBe(false);
  });

  it.each([true, false])('Fokusfalle: Tab und Umschalt+Tab bleiben im Panel (breit: %s)', (istBreit) => {
    breit = istBreit;
    zeichnen();
    oeffnen();
    const elemente = bedienbar();
    const erstes = elemente[0];
    const letztes = elemente[elemente.length - 1];
    expect(erstes.getAttribute('aria-label')).toBe('Menü schließen');
    act(() => letztes.focus());
    expect(taste('Tab').defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(erstes);
    expect(taste('Tab', true).defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(letztes);
  });

  // A-111, Folgepaket: Die Falle greift auch, wenn der Fokus auf dem Panel selbst oder auf der Seite (BODY) liegt.
  it.each([true, false])('Fokusfalle greift auch vom Panel selbst und von der Seite aus (breit: %s)', (istBreit) => {
    breit = istBreit;
    zeichnen();
    oeffnen();
    expect(panel().getAttribute('tabindex')).toBe('-1');
    const elemente = bedienbar();
    const erstes = elemente[0];
    const letztes = elemente[elemente.length - 1];

    act(() => panel().focus());
    expect(document.activeElement).toBe(panel());
    expect(taste('Tab', true, panel()).defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(letztes);

    act(() => (document.activeElement as HTMLElement | null)?.blur());
    expect(document.activeElement).toBe(document.body);
    expect(taste('Tab', false, document.body).defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(erstes);
  });

  it('ein Klick auf einen Link schließt (auch Anker auf derselben Seite)', () => {
    zeichnen({ pfad: '/schliessanlagen' });
    oeffnen();
    klick(link(panel(), 'Systeme im Vergleich'));
    expect(offen()).toBe(false);
  });

  it('beginnt bei jedem Öffnen frisch', () => {
    breit = false;
    zeichnen();
    oeffnen();
    klick(knopf(panel(), 'Autoschlüssel'));
    taste('Escape');
    oeffnen();
    const ebene1 = panel().querySelector('ul[aria-label="Bereiche"]')!.parentElement!;
    expect(ebene1.hasAttribute('inert')).toBe(false);
    expect(knopf(panel(), 'Autoschlüssel')?.getAttribute('aria-expanded')).toBe('false');
  });

  it('ist eine Website-Navigation: Listen, keine ARIA-Rolle menu, keine Fach- oder Bereichs-Icons', () => {
    for (const istBreit of [true, false]) {
      breit = istBreit;
      zeichnen();
      oeffnen();
      expect(panel().querySelectorAll('[role="menu"], [role="menuitem"], [role="menubar"]')).toHaveLength(0);
      expect(panel().querySelectorAll('nav[aria-label="Hauptnavigation"] ul').length).toBeGreaterThan(1);
      for (const glyphe of Array.from(panel().querySelectorAll('svg'))) expect(glyphe.getAttribute('aria-hidden')).toBe('true');
      taste('Escape');
      act(() => wurzel.render(<></>));
    }
    expect(QUELLE).not.toMatch(/fach-icon|bereich-icon|area-scope|FachIcon|BereichIcon|AreaScope/);
    expect(QUELLE).not.toMatch(/onMouseEnter|onPointerEnter|motion-(?:reduce|safe):/);
  });
});

describe('Menü ab 1024 px: drei Spalten im Drill-down', () => {
  it('Spalte 1 auf der dunklen Fläche mit Schaltern; aktiver Eintrag mit 4-px-Balken in Akzentfarbe', () => {
    zeichnen();
    oeffnen();
    const spalte1 = panel().querySelector('ul[aria-label="Bereiche"]')!;
    expect(spalte1.className).toContain('flaeche-dunkel w-[300px]');
    const schalter = Array.from(spalte1.querySelectorAll('button'));
    expect(schalter.map((b) => b.textContent)).toEqual([...baum.map((b) => b.label), GROSSSTAEDTE_BEREICH.label]);
    expect(schalter.map((b) => b.getAttribute('aria-expanded'))).toEqual(['true', 'false', 'false', 'false', 'false', 'false']);
    expect(schalter[0].className).toContain('bg-surface before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-accent');
    expect(schalter[1].className).not.toContain('before:bg-accent');
    for (const b of schalter) {
      expect(b.className).toContain('min-h-12');
      expect(b.className).toContain('px-4 py-3');
      expect(b.className).toContain('text-body font-medium');
      expect(b.className).toContain('zeiger:hover:bg-surface-muted');
      expect(document.getElementById(b.getAttribute('aria-controls')!)).not.toBeNull();
    }
    expect(panel().className).toContain('lg:w-[820px]');
  });

  it('Spalten 2 und 3 weiß; Wechsel des Bereichs und der Kategorie; „Alle anzeigen“ in Akzentfarbe, 600', () => {
    zeichnen();
    oeffnen();
    klick(knopf(panel().querySelector('ul[aria-label="Bereiche"]')!, 'Schließanlagen'));
    expect(knopf(panel(), 'Schließanlagen')?.getAttribute('aria-expanded')).toBe('true');
    expect(knopf(panel(), 'Autoschlüssel')?.getAttribute('aria-expanded')).toBe('false');
    const systeme = knopf(panel(), 'Systeme')!;
    expect(systeme.getAttribute('aria-expanded')).toBe('true');
    expect(systeme.className).toContain('bg-surface-muted font-semibold text-accent');
    expect(panel().querySelector('.flaeche-dunkel')?.contains(systeme)).toBe(false);
    expect(link(panel(), 'Systeme im Vergleich')?.getAttribute('href')).toBe('/schliessanlagen#systeme');
    expect(link(panel(), 'Schließanlage konfigurieren')?.className).toContain('font-semibold text-accent');
    const alle = Array.from(panel().querySelectorAll('a')).find((a) => a.textContent?.startsWith('Alle anzeigen'))!;
    expect(alle.getAttribute('href')).toBe('/schliessanlagen');
    expect(alle.textContent).toBe('Alle anzeigen: Schließanlagen');
    expect(alle.className).toContain('font-semibold text-accent');
    // Pfadzeile: aktives Glied 600 in Akzentfarbe
    const pfad = panel().querySelector('p')!;
    expect(pfad.textContent).toBe('MenüSchließanlagenSysteme');
    expect(pfad.className).toContain('text-caption');
    expect(pfad.lastElementChild?.className).toBe('font-semibold text-accent');
    expect(panel().querySelector('.h-1.bg-accent')).not.toBeNull();
  });

  it('„Mehr“ hat keine eigene Seite und zeigt deshalb kein „Alle anzeigen“', () => {
    zeichnen();
    oeffnen();
    klick(knopf(panel().querySelector('ul[aria-label="Bereiche"]')!, 'Mehr'));
    expect(knopf(panel(), WEITERE_TITEL)).toBeDefined();
    expect(Array.from(panel().querySelectorAll('a')).some((a) => a.textContent?.startsWith('Alle anzeigen'))).toBe(false);
  });

  it('öffnet bei der aktuellen Seite und markiert sie mit aria-current', () => {
    zeichnen({ pfad: '/autoschluessel/nachmachen' });
    oeffnen();
    expect(knopf(panel(), 'Leistungen')?.getAttribute('aria-expanded')).toBe('true');
    const aktuell = link(panel(), 'Autoschlüssel nachmachen')!;
    expect(aktuell.getAttribute('aria-current')).toBe('page');
    expect(aktuell.className).toContain('font-semibold text-accent');
  });
});

describe('Menü unter 1024 px: Vollbild von rechts, Ebenen schieben nach', () => {
  beforeEach(() => {
    breit = false;
  });

  it('Kopfzeile „Menü“, oben die Suche, Bereiche als Schalter, am Ende Erreichbarkeit im Wortlaut und „Anrufen“', () => {
    zeichnen();
    oeffnen();
    expect(panel().className).toContain('w-full');
    expect(panel().querySelector('h2')?.textContent).toBe('Menü');
    const nav = panel().querySelector('nav[aria-label="Hauptnavigation"]')!;
    expect(nav.querySelector('form[role="search"]')?.getAttribute('data-variante')).toBe('menue');
    const bereiche = Array.from(nav.querySelectorAll('ul[aria-label="Bereiche"] > li > button'));
    expect(bereiche).toHaveLength(BEREICHE_IM_MENUE);
    for (const b of bereiche) {
      expect(b.getAttribute('aria-expanded')).toBe('false');
      expect(b.className).toContain('min-h-14');
      expect(b.querySelector('.text-title.font-semibold.text-foreground')).not.toBeNull();
    }
    const erreichbar = nav.querySelector('ul[aria-label="Erreichbarkeit"]')!;
    expect(Array.from(erreichbar.querySelectorAll('li')).map((li) => li.textContent)).toEqual([
      ERREICHBARKEIT.kernaussage,
      ...ERREICHBARKEIT.zeilen,
    ]);
    const anrufen = link(nav, `Anrufen: ${TELEFON.anzeige}`)!;
    expect(anrufen.getAttribute('href')).toBe(TELEFON.href);
    expect(anrufen.className).toContain('h-12 w-full');
    expect(anrufen.className).toContain('rounded-knopf border-2 border-accent');
    expect(anrufen.className).not.toMatch(/primary/);
  });

  it('ohne Nummer entfällt „Anrufen“, die Erreichbarkeit bleibt', () => {
    zeichnen({ telefon: null });
    oeffnen();
    expect(Array.from(panel().querySelectorAll('a')).some((a) => a.textContent?.startsWith('Anrufen'))).toBe(false);
    expect(panel().textContent).toContain(ERREICHBARKEIT.zeilen[1]);
  });

  it('Unterebenen schieben von rechts nach, mit Zurück-Zeile oben; der Fokus folgt', () => {
    zeichnen();
    oeffnen();
    const auto = knopf(panel(), 'Autoschlüssel')!;
    klick(auto);
    expect(auto.getAttribute('aria-expanded')).toBe('true');
    const ebene2 = document.getElementById(auto.getAttribute('aria-controls')!)!;
    expect(ebene2.hasAttribute('inert')).toBe(false);
    expect(ebene2.className).toContain('visible translate-x-0 transition-transform');
    expect(ebene2.className).toContain('duration-base ease-standard ruhig:transition-none');
    // Ruhige Fassung: Nachfahren ohne Übergang, sonst bliebe der Eintrag beim Fokussieren kurz unsichtbar (A-132).
    expect(ebene2.className).toContain('ruhig:[&_*]:!transition-none');
    expect(ebene2.className).not.toContain('visibility');
    expect(auto.closest('[inert]')).not.toBeNull();
    const zurueck2 = ebene2.querySelector('button')!;
    expect(zurueck2.textContent).toBe('Zurück');
    expect(zurueck2.className).toContain('min-h-12');
    expect(document.activeElement).toBe(zurueck2);
    expect(ebene2.querySelector('h3')?.textContent).toBe('Autoschlüssel');
    expect(link(ebene2, 'Termin anfragen')?.getAttribute('href')).toBe('/autoschluessel/anfrage');

    const leistungen = knopf(ebene2, 'Leistungen')!;
    klick(leistungen);
    const ebene3 = document.getElementById(leistungen.getAttribute('aria-controls')!)!;
    expect(leistungen.getAttribute('aria-expanded')).toBe('true');
    expect(ebene3.className).toContain('visible translate-x-0');
    expect(ebene2.hasAttribute('inert')).toBe(true);
    expect(link(ebene3, 'Autoschlüssel nachmachen')?.getAttribute('href')).toBe('/autoschluessel/nachmachen');
    const alle = Array.from(ebene3.querySelectorAll('a')).find((a) => a.textContent?.startsWith('Alle anzeigen'))!;
    expect(alle.getAttribute('href')).toBe('/autoschluessel');
    expect(document.activeElement?.textContent).toBe('Zurück');

    klick(document.activeElement);
    expect(document.activeElement).toBe(leistungen);
    expect(ebene3.className).toContain('invisible translate-x-full transition-[transform,visibility]');
    klick(zurueck2);
    expect(document.activeElement).toBe(auto);
    expect(auto.getAttribute('aria-expanded')).toBe('false');
  });
});

/* --------------------------------------------------------------------------
   Block „Shop“ im schmalen Menü (A-110, Shop-Umbau)
   -------------------------------------------------------------------------- */

describe('Menü unter 1024 px: Block Shop am Anfang (A-110)', () => {
  const SHOP = shopMenue([
    { key: 'code', label: 'Schlüssel nach Code', href: '/schluessel-nach-code', anzahl: 12 },
    { key: 'zylinder', label: 'Zylinder', href: '/gleichschliessende-zylinder/konfigurator', anzahl: 1234 },
  ])!;

  beforeEach(() => {
    breit = false;
  });

  it('beginnt das Menü mit der Überschrift „Shop“, den Kategorien mit Zahl in Klammern und „Alle Kategorien“', () => {
    zeichnen({ shop: SHOP });
    oeffnen();
    const ebene1 = panel().querySelector('nav[aria-label="Hauptnavigation"]')!.firstElementChild!;
    const abschnitt = ebene1.firstElementChild!;
    expect(abschnitt.tagName).toBe('SECTION');
    expect(abschnitt.querySelector('h3')?.textContent).toBe('Shop');
    const zeilen = Array.from(abschnitt.querySelectorAll('ul > li > a'));
    expect(zeilen.map((a) => a.children[0].textContent)).toEqual(['Schlüssel nach Code', 'Zylinder']);
    expect(zeilen.map((a) => a.children[1].textContent)).toEqual(['(12)', `(${formatNumber(1234)})`]);
    expect(zeilen.map((a) => a.getAttribute('href'))).toEqual(['/schluessel-nach-code', '/gleichschliessende-zylinder/konfigurator']);
    expect(link(abschnitt, 'Alle Kategorien')?.getAttribute('href')).toBe('/shop');
    // Der Block steht vor der Suche und den Bereichen.
    expect(abschnitt.nextElementSibling?.querySelector('form[role="search"]')).not.toBeNull();
  });

  it('die Zeilen sind Textlinks, keine Schalter; die Bereiche bleiben Schalter', () => {
    zeichnen({ shop: SHOP });
    oeffnen();
    const abschnitt = panel().querySelector('section[aria-labelledby]')!;
    expect(abschnitt.querySelectorAll('button')).toHaveLength(0);
    expect(panel().querySelectorAll('ul[aria-label="Bereiche"] > li > button')).toHaveLength(BEREICHE_IM_MENUE);
  });

  it('markiert die aktuelle Seite mit aria-current, Anker auf der Übersicht nicht', () => {
    zeichnen({ shop: SHOP, pfad: '/shop' });
    oeffnen();
    expect(link(panel(), 'Alle Kategorien')?.getAttribute('aria-current')).toBe('page');
    expect(panel().querySelector('[aria-current="page"][href="/schluessel-nach-code"]')).toBeNull();
  });

  it('ein Klick auf eine Kategorie schließt das Menü', () => {
    zeichnen({ shop: SHOP });
    oeffnen();
    expect(offen()).toBe(true);
    klick(panel().querySelector('a[href="/gleichschliessende-zylinder/konfigurator"]'));
    expect(offen()).toBe(false);
  });

  it('zeigt bei null Produkten keine Klammer: weder „(0)“ noch eine Zahl, wo keine gilt (A-110, Korrektur)', () => {
    zeichnen({
      shop: shopMenue([
        { key: 'zylinder', label: 'Gleichschließende Zylinder', href: '/gleichschliessende-zylinder/konfigurator', anzahl: null },
        { key: 'artikel', label: 'Ohne Produkte', href: '/artikel/anfrage', anzahl: 0 },
        { key: 'code', label: 'Mit Produkten', href: '/schluessel-nach-code', anzahl: 3 },
      ])!,
    });
    oeffnen();
    const zeilen = Array.from(panel().querySelectorAll('section[aria-labelledby] ul > li > a'));
    expect(zeilen.map((a) => a.textContent)).toEqual(['Gleichschließende Zylinder', 'Ohne Produkte', 'Mit Produkten(3)']);
    expect(panel().querySelector('section[aria-labelledby]')?.textContent).not.toContain('(0)');
  });

  it('ohne Kategorien entfällt der Block vollständig (kein Ersatz, keine Beispiele)', () => {
    expect(shopMenue([])).toBeNull();
    zeichnen({ shop: null });
    oeffnen();
    expect(panel().querySelector('section[aria-labelledby]')).toBeNull();
    expect(panel().querySelector('a[href="/shop"]')).toBeNull();
    expect(panel().querySelectorAll('ul[aria-label="Bereiche"] > li > button')).toHaveLength(BEREICHE_IM_MENUE);
  });
});

describe('Zugang zum Kundenkonto (E-14)', () => {
  it.each([true, false])('steht im Menü nur, wenn es das Konto gibt (breit: %s)', (istBreit) => {
    breit = istBreit;
    zeichnen();
    oeffnen();
    expect(link(panel(), 'Mein Konto')).toBeUndefined();

    zeichnen({ konto: true, pfad: '/konto' });
    const zugang = link(panel(), 'Mein Konto')!;
    expect(zugang.getAttribute('href')).toBe('/konto');
    expect(zugang.getAttribute('aria-current')).toBe('page');
    expect(zugang.className).toMatch(/\bmin-h-(touch|12)\b/);
    expect(bedienbar()).toContain(zugang);
    klick(zugang);
    expect(offen()).toBe(false);
  });
});
