/*
 * Pixel-Hintergrund (A-189): zeichnet die Pixelfiguren dezent auf eine Leinwand hinter dem Inhalt ihres Wirts.
 * Figuren tauchen an freien Stellen auf (Pixel für Pixel, Karten klappen in acht Stufen auf) und gehen nach 7 bis
 * 15 s wieder. Mit feinem Zeiger: leichte Parallaxe, in Zeigernähe deutlicher, das kleine Vorhängeschloss öffnet
 * sich, Funken und Staubspur. „Ruhig“ (`html[data-bewegung]`): ein stilles Bild ohne Schleife. Außer Sicht oder
 * im verborgenen Tab ruht die Schleife. Farben kommen aus den Rollen-Tokens `--px-*` des Wirts (pixel.css).
 * Nach der Vorlage `pixel-bg.js` aus dem Paket des Nutzers (20.12.2026), umgeschrieben für Tokens und Schalter.
 */
import { bilderAus, rollenFarben, teilBild } from './bilder';
import { SCHLOSS_AUF, WAND_FIGUREN } from './figuren-daten';
import { freieStelle, type Kasten, ueberlappt, waehleFigur, zellgroesse, zielAnzahl } from './figuren';

export interface WandOptionen {
  /** `kopf`: Fläche neben dem Text eines Seitenkopfs; `fries`: Regal über dem Fuß, Figuren stehen auf der Kante. */
  art: 'kopf' | 'fries';
  /** Selektor im Wirt für Bereiche, die frei bleiben. */
  frei?: string;
  ruhig: boolean;
  /** Feiner Zeiger (Maus, Stift): nur dann Nähe, Parallaxe, Funken und Staub. */
  zeiger: boolean;
}

export interface Wand {
  setzeRuhig(ruhig: boolean): void;
  beende(): void;
}

const ART = {
  kopf: { deckkraft: [0.1, 0.22], naehe: 0.6, radius: 170, parallaxe: 16, ausweichen: 14, randNeigung: 0.55, karte: 0.45 },
  fries: { deckkraft: [0.4, 0.55], naehe: 0.95, radius: 120, parallaxe: 0, ausweichen: 0, randNeigung: 0, karte: 0 },
} as const;
const EIN = 750;
const AUS = 800;

interface Figur extends Kasten {
  name: string;
  karte: boolean;
  s: number;
  tiefe: number;
  /** Aktive Zeit in ms: zählt nur, solange die Schleife läuft (eine Pause lässt nichts verfallen). */
  alter: number;
  leben: number;
  aus: number;
  takt: number;
  phase: number;
  naehe: number;
  ox: number;
  oy: number;
  schloss: number;
  funkte: boolean;
}

interface Teilchen {
  name: string;
  staub: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  geboren: number;
  leben: number;
}

const zufall = (a: number, b: number) => a + Math.random() * (b - a);
const nah = (a: number, b: number, t: number) => a + (b - a) * t;
const klemme = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export function starteWand(leinwand: HTMLCanvasElement, wirt: HTMLElement, o: WandOptionen): Wand {
  const kontext = leinwand.getContext('2d');
  if (!kontext) return { setzeRuhig() {}, beende() {} };
  const ctx: CanvasRenderingContext2D = kontext;
  const art = ART[o.art];
  const bild = bilderAus(rollenFarben(wirt));
  const figuren: Figur[] = [];
  const teilchen: Teilchen[] = [];
  const funken = Object.keys(WAND_FIGUREN).filter((n) => WAND_FIGUREN[n]?.gruppe === 'funke');
  const staub = Object.keys(WAND_FIGUREN).filter((n) => WAND_FIGUREN[n]?.gruppe === 'staub' && (WAND_FIGUREN[n]?.b ?? 99) <= 8);
  let ruhig = o.ruhig;
  let W = 1;
  let H = 1;
  let dpr = 1;
  let frei: Kasten[] = [];
  let vorrat: { name: string; gewicht: number }[] = [];
  let naechste = 0;
  let schleife = 0;
  let zuletzt = performance.now();
  let sichtbar = false;
  const zeiger = { x: -9999, y: -9999, tx: 0, ty: 0, da: false, zuletzt: 0 };
  const par = { x: 0, y: 0 };

  function vermessen() {
    const r = leinwand.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, r.width);
    H = Math.max(1, r.height);
    leinwand.width = Math.round(W * dpr);
    leinwand.height = Math.round(H * dpr);
    ctx.imageSmoothingEnabled = false;
    frei = o.frei
      ? [...wirt.querySelectorAll(o.frei)].map((el) => {
          const k = el.getBoundingClientRect();
          return { x: k.left - r.left, y: k.top - r.top, b: k.width, h: k.height };
        })
      : [];
    // Was nicht mehr passt (schmaler, Text umgebrochen), geht sofort.
    for (let i = figuren.length - 1; i >= 0; i--) {
      const f = figuren[i]!;
      if (f.x + f.b > W || f.y + f.h > H || frei.some((k) => ueberlappt(f, k, 8))) figuren.splice(i, 1);
    }
    vorrat = Object.entries(WAND_FIGUREN)
      .filter(([name, f]) => f.gruppe === 'ding' || name === SCHLOSS_AUF[0] || (f.gruppe === 'karte' && art.karte > 0))
      .filter(([, f]) => zellgroesse(f, H) !== null)
      .map(([name, f]) => ({ name, gewicht: (f.gruppe === 'karte' ? art.karte : 1) * (name.includes('schluessel') ? 1.4 : 1) }));
  }

  function neueFigur(alter: number) {
    const name = waehleFigur(vorrat, new Set(figuren.map((f) => f.name)));
    const daten = name ? WAND_FIGUREN[name] : undefined;
    if (!name || !daten) return;
    const tiefe = o.art === 'fries' ? 1 : [0.35, 0.65, 1][Math.floor(Math.random() * 3)]!;
    const s = zellgroesse(daten, H, tiefe);
    // Gezeichnet wird mit ganzen Gerätepixeln je Zelle; die Box misst genau das, auch bei 125 % oder 150 % Zoom.
    const zelle = s ? Math.max(1, Math.round(s * dpr)) / dpr : 0;
    const stelle = s && freieStelle({ breite: W, hoehe: H, b: daten.b * zelle, h: daten.h * zelle, frei, belegt: figuren, randNeigung: art.randNeigung, regal: o.art === 'fries', rand: 8 + art.parallaxe + art.ausweichen });
    if (!s || !stelle) return;
    figuren.push({ ...stelle, name, karte: daten.gruppe === 'karte', s, tiefe, alter, leben: zufall(7000, 15000), aus: 0, takt: zufall(2600, 4600), phase: Math.random() * 6.28, naehe: 0, ox: 0, oy: 0, schloss: 0, funkte: false });
  }

  function zeichne(name: string, x: number, y: number, s: number, deck: number, zeigen = 1, spalten = 1) {
    const b = bild(name);
    if (!b) return;
    const ps = Math.max(1, Math.round(s * dpr));
    const quelle = zeigen < 1 ? teilBild(b, zeigen) : b.leinwand;
    const sp = Math.max(1, Math.round(b.b * spalten));
    ctx.globalAlpha = deck;
    ctx.drawImage(quelle, 0, 0, b.b, b.h, Math.round(x * dpr) + Math.round((b.b - sp) / 2) * ps, Math.round(y * dpr), sp * ps, b.h * ps);
  }

  /** Hintere Figuren blasser, vordere deutlicher. */
  const grunddeckkraft = (tiefe: number) => nah(art.deckkraft[0], art.deckkraft[1], (tiefe - 0.35) / 0.65);

  function stillesBild() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, leinwand.width, leinwand.height);
    for (let k = 0; figuren.length < zielAnzahl(o.art, W, H) && k < 12; k++) neueFigur(EIN);
    for (const f of figuren) {
      f.alter = Math.max(f.alter, EIN); // ganz gezeigt: Wird es wieder bewegt, taucht nichts noch einmal auf
      zeichne(f.name, f.x, f.y, f.s, grunddeckkraft(f.tiefe));
    }
    ctx.globalAlpha = 1;
  }

  function takt(jetzt: number) {
    const dt = Math.min(64, jetzt - zuletzt);
    zuletzt = jetzt;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, leinwand.width, leinwand.height);
    const still = jetzt - zeiger.zuletzt > 4000;
    par.x = nah(par.x, still ? 0 : zeiger.tx, 0.04);
    par.y = nah(par.y, still ? 0 : zeiger.ty, 0.04);
    if (jetzt > naechste && figuren.filter((f) => !f.aus).length < zielAnzahl(o.art, W, H)) {
      neueFigur(0);
      naechste = jetzt + zufall(400, 2600);
    }
    for (let i = figuren.length - 1; i >= 0; i--) {
      const f = figuren[i]!;
      f.alter += dt;
      if (!f.aus && f.alter > f.leben && f.naehe < 0.2) f.aus = f.alter;
      const sicht = f.aus ? 1 - klemme((f.alter - f.aus) / AUS, 0, 1) : klemme(f.alter / EIN, 0, 1);
      if (f.aus && sicht <= 0) {
        figuren.splice(i, 1);
        continue;
      }
      const mx = f.x + f.b / 2;
      const my = f.y + f.h / 2;
      const d = zeiger.da ? Math.hypot(zeiger.x - mx, zeiger.y - my) - Math.max(f.b, f.h) * 0.35 : 9999;
      f.naehe = nah(f.naehe, klemme(1 - d / art.radius, 0, 1), 0.12);
      const winkel = Math.atan2(my - zeiger.y, mx - zeiger.x);
      f.ox = nah(f.ox, zeiger.da ? Math.cos(winkel) * art.ausweichen * f.naehe * f.tiefe : 0, 0.1);
      f.oy = nah(f.oy, zeiger.da ? (o.art === 'fries' ? -2 * f.s * f.naehe : Math.sin(winkel) * art.ausweichen * f.naehe * f.tiefe) : 0, 0.1);
      if (f.naehe > 0.55 && !f.funkte) {
        f.funkte = true;
        for (let k = 0; k < 2; k++) funke(f.x + zufall(0, f.b), f.y + zufall(0, f.h * 0.6), jetzt);
      }
      if (f.naehe < 0.2) f.funkte = false;
      let name = f.name;
      if (name === SCHLOSS_AUF[0]) {
        f.schloss = klemme(f.schloss + ((f.naehe > 0.5 ? 1 : -1) * dt) / 420, 0, 1);
        name = SCHLOSS_AUF[Math.min(3, Math.floor(f.schloss * 4))] ?? name;
      }
      const schweben = o.art === 'kopf' ? Math.round(Math.sin((jetzt / f.takt) * 6.283 + f.phase)) * f.s * 0.5 : 0;
      const x = f.x + par.x * art.parallaxe * f.tiefe + f.ox;
      const y = f.y + par.y * art.parallaxe * f.tiefe * 0.6 + f.oy + schweben;
      const deck = nah(grunddeckkraft(f.tiefe), art.naehe, f.naehe);
      const kommt = sicht < 1 && !f.aus;
      zeichne(name, Math.round(x), Math.round(y), f.s, deck, f.karte && kommt ? 1 : sicht, f.karte && kommt ? Math.round(sicht * 8) / 8 : 1);
    }
    for (let i = teilchen.length - 1; i >= 0; i--) {
      const t = teilchen[i]!;
      const a = (jetzt - t.geboren) / t.leben;
      if (a >= 1) {
        teilchen.splice(i, 1);
        continue;
      }
      t.x += t.vx * dt;
      t.y += t.vy * dt;
      zeichne(t.name, Math.round(t.x), Math.round(t.y), t.staub ? 3 : 2, t.staub ? (1 - a) * 0.35 : (a < 0.5 ? a * 2 : (1 - a) * 2) * 0.7);
    }
    ctx.globalAlpha = 1;
    schleife = requestAnimationFrame(takt);
  }

  function funke(x: number, y: number, jetzt: number) {
    const name = funken[Math.floor(Math.random() * funken.length)];
    if (name) teilchen.push({ name, staub: false, x, y, vx: 0, vy: 0, geboren: jetzt, leben: 650 });
  }

  function lauf() {
    cancelAnimationFrame(schleife);
    schleife = 0;
    if (ruhig) return stillesBild();
    if (!sichtbar || document.hidden) return;
    zuletzt = performance.now();
    schleife = requestAnimationFrame(takt);
  }

  function bewegt(e: PointerEvent) {
    if (e.pointerType === 'touch') return;
    const r = leinwand.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const weg = Math.hypot(x - zeiger.x, y - zeiger.y);
    Object.assign(zeiger, { x, y, da: true, zuletzt: performance.now(), tx: klemme((x / W - 0.5) * 2, -1, 1), ty: klemme((y / H - 0.5) * 2, -1, 1) });
    const drin = x > 0 && y > 0 && x < W && y < H && !frei.some((k) => ueberlappt({ x, y, b: 1, h: 1 }, k, 12));
    const name = staub[Math.floor(Math.random() * staub.length)];
    if (schleife && drin && name && weg > 14 && Math.random() < 0.22 && teilchen.length < 24)
      teilchen.push({ name, staub: true, x: x + zufall(-6, 6), y: y + zufall(-6, 6), vx: zufall(-0.02, 0.02), vy: zufall(-0.035, -0.01), geboren: performance.now(), leben: zufall(500, 900) });
  }
  const weg = () => Object.assign(zeiger, { x: -9999, y: -9999, tx: 0, ty: 0, da: false });

  const groesse = new ResizeObserver(() => {
    vermessen();
    lauf();
  });
  const sicht = new IntersectionObserver(([e]) => {
    sichtbar = Boolean(e?.isIntersecting);
    if (!ruhig) lauf();
  });
  vermessen();
  groesse.observe(wirt);
  sicht.observe(wirt);
  document.addEventListener('visibilitychange', lauf);
  if (o.zeiger) {
    window.addEventListener('pointermove', bewegt, { passive: true });
    document.documentElement.addEventListener('pointerleave', weg);
  }
  // Startbestand: ein paar Figuren sofort und schon halb im Leben, damit die Wand nicht leer beginnt.
  for (let k = 0; k < Math.min(zielAnzahl(o.art, W, H), 4); k++) neueFigur(zufall(0, 600));
  lauf();

  return {
    setzeRuhig(wert) {
      ruhig = wert;
      teilchen.length = 0;
      for (let i = figuren.length - 1; i >= 0; i--) if (figuren[i]?.aus) figuren.splice(i, 1);
      lauf();
    },
    beende() {
      cancelAnimationFrame(schleife);
      groesse.disconnect();
      sicht.disconnect();
      document.removeEventListener('visibilitychange', lauf);
      window.removeEventListener('pointermove', bewegt);
      document.documentElement.removeEventListener('pointerleave', weg);
      ctx.clearRect(0, 0, leinwand.width, leinwand.height);
    },
  };
}
