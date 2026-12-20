import { SCHLUESSEL_WENDE, type PixelFigur } from '@/components/pixel/figuren';

import { figurZellen, praegestellen } from './praegestellen';

/*
 * Eintauchen in die Werkstatt (A-191), nachgeladen erst beim Auslösen. Eine Blende öffnet sich am Auslöser; dahinter
 * liegt ein Wendeschlüssel-Rohling. Schlagzahlen (Stahlstempel, mit denen die Werkstatt Ziffern einschlägt) fallen
 * nacheinander von oben auf die Prägestellen des Schafts: Jeder Schlag setzt eine Bohrmulde, wirft Funken und schreibt
 * eine Ziffer in den Schließcode darunter. Dann wendet sich der Schlüssel einmal (er passt auch umgedreht), die Seite
 * schaltet um, und die Blende schließt sich um ihn. Gestaltung aus der eigenen Werkstatt (R12, G-13, B-33): Werkzeug,
 * Rohling, Schließcode, Farben aus den Tokens; kein Zeichenregen. Klick, eine Taste, ein verborgener Tab oder eine
 * Größenänderung beenden sofort.
 */

const sanft = (t: number) => 1 - (1 - t) ** 3;
const klemmen = (t: number) => Math.min(1, Math.max(0, t));
const ruhetasten = new Set(['Shift', 'Control', 'Alt', 'Meta', 'CapsLock']);

export function schlagzahlen({
  ursprung,
  umschalten,
  figur = SCHLUESSEL_WENDE,
}: {
  ursprung?: { x: number; y: number };
  umschalten: () => void;
  figur?: PixelFigur;
}): Promise<void> {
  return new Promise((fertig) => {
    const B = window.innerWidth;
    const H = window.innerHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const css = getComputedStyle(document.documentElement);
    const token = (name: string, ersatz: string) => {
      const wert = css.getPropertyValue(name).trim();
      return wert ? `oklch(${wert})` : ersatz;
    };
    const tinte = token('--surface-ink', '#1c2333');
    const farben = new Map<string, string>();
    const farbe = (rolle: string) => {
      if (!farben.has(rolle)) farben.set(rolle, token(`--px-${rolle}`, '#d3d7de'));
      return farben.get(rolle)!;
    };

    // Raster: ganzzahlige Zelle k, Schlüssel mittig, Schließcode darunter
    const k = Math.max(4, Math.min(14, Math.floor(Math.min((B * 0.8) / figur.b, (H * 0.36) / figur.h))));
    const ox = Math.round((B - figur.b * k) / 2);
    const oy = Math.round((H - figur.h * k) / 2 - k * 2);
    const mitte = { x: ox + (figur.b * k) / 2, y: oy + (figur.h * k) / 2 };
    const auf = ursprung ?? mitte;
    const zellen = figurZellen(figur);
    const stellen = praegestellen(figur);
    const geschlagen = new Set(stellen.flatMap((s) => s.zellen.map((z) => `${z.x},${z.y}`)));
    const code = stellen.map(() => String(Math.floor(Math.random() * 10)));

    const n = stellen.length;
    const T = { blendeAuf: 450, rohlingAb: 150, rohlingDauer: 350, schlagAb: 650, takt: 230, fall: 260, flug: 300 };
    const aufschlag = (i: number) => T.schlagAb + i * T.takt + T.fall;
    const wendeAb = aufschlag(n - 1) + 380;
    const wendeDauer = 520;
    const umschaltenAb = wendeAb + wendeDauer + 80;
    const blendeZu = umschaltenAb + 40;
    const ende = blendeZu + 480;

    // Maße der Schlagzahl und des Schließcodes, auf kleinen Bildschirmen mit Mindestgröße
    const stempelB = Math.max(20, 2.4 * k);
    const stempelH = Math.max(44, 6 * k);
    const zifferPx = Math.round(Math.max(14, 1.5 * k));
    const codeY = oy + (figur.h + 3) * k;
    const abstand = Math.max(20, 1.9 * k);
    const slot = (i: number) => mitte.x + (i - (n - 1) / 2) * abstand;
    const funkeGr = Math.max(2, Math.round(k / 3));
    const funken = stellen.flatMap((s, i) =>
      Array.from({ length: 8 }, (_, j) => {
        const winkel = -Math.PI + 0.35 + Math.random() * (Math.PI - 0.7);
        const v = (140 + Math.random() * 160) * (k / 10);
        return { i, vx: Math.cos(winkel) * v, vy: Math.sin(winkel) * v, rolle: ['messing-hell', 'signal-hell', 'glanz'][j % 3] };
      }),
    );

    const huelle = document.createElement('div');
    huelle.className = 'sm24-tauchgang font-mono';
    huelle.setAttribute('aria-hidden', 'true');
    const leinwand = document.createElement('canvas');
    leinwand.width = Math.round(B * dpr);
    leinwand.height = Math.round(H * dpr);
    const hinweis = document.createElement('p');
    hinweis.className = 'sm24-tauchgang-hinweis font-sans text-small';
    hinweis.textContent = 'Überspringen mit einer Taste oder einem Klick';
    huelle.append(leinwand, hinweis);
    document.body.append(huelle);
    const schrift = getComputedStyle(huelle).fontFamily;
    const ctx = leinwand.getContext('2d');
    if (!ctx) {
      huelle.remove();
      umschalten();
      fertig();
      return;
    }
    ctx.scale(dpr, dpr);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Zwei Bilder des Schlüssels: Rohling (Prägestellen in blankem Stahl) und fertig
    const bild = (roh: boolean) => {
      const c = document.createElement('canvas');
      c.width = Math.round(figur.b * k * dpr);
      c.height = Math.round(figur.h * k * dpr);
      const b = c.getContext('2d');
      if (b) {
        b.scale(dpr, dpr);
        for (const z of zellen) {
          b.fillStyle = farbe(roh && geschlagen.has(`${z.x},${z.y}`) ? 'hell' : z.rolle);
          b.fillRect(z.x * k, z.y * k, k, k);
        }
      }
      return c;
    };
    const rohling = bild(true);
    const schluessel = bild(false);

    huelle.animate(
      [{ clipPath: `circle(0px at ${auf.x}px ${auf.y}px)` }, { clipPath: `circle(${Math.hypot(B, H)}px at ${auf.x}px ${auf.y}px)` }],
      { duration: T.blendeAuf, easing: 'cubic-bezier(0.2, 0, 0, 1)', fill: 'forwards' },
    );

    let beginn = 0;
    let rahmen = 0;
    let umgeschaltet = false;
    let zuGestartet = false;
    let beendet = false;

    const schalten = () => {
      if (umgeschaltet) return;
      umgeschaltet = true;
      umschalten();
    };
    const aufraeumen = () => {
      if (beendet) return;
      beendet = true;
      cancelAnimationFrame(rahmen);
      window.removeEventListener('keydown', taste, true);
      window.removeEventListener('resize', abbrechen);
      document.removeEventListener('visibilitychange', verborgen);
      huelle.remove();
      fertig();
    };
    function abbrechen() {
      schalten();
      huelle.getAnimations().forEach((a) => a.cancel());
      huelle.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' }).finished.then(aufraeumen, aufraeumen);
    }
    // Jede Taste überspringt und erreicht die verdeckte Seite nicht (kein Tab-Sprung hinter die Blende)
    function taste(e: KeyboardEvent) {
      if (ruhetasten.has(e.key)) return;
      e.preventDefault();
      e.stopPropagation();
      abbrechen();
    }
    function verborgen() {
      if (document.visibilityState === 'hidden') abbrechen();
    }
    huelle.addEventListener('click', abbrechen);
    window.addEventListener('keydown', taste, true);
    window.addEventListener('resize', abbrechen);
    document.addEventListener('visibilitychange', verborgen);

    const zeichnen = (jetzt: number) => {
      if (!beginn) beginn = jetzt;
      const t = jetzt - beginn;
      ctx.globalAlpha = 1;
      ctx.fillStyle = tinte;
      ctx.fillRect(0, 0, B, H);
      ctx.imageSmoothingEnabled = false;

      // Schließcode: Platzhalter, dann die geschlagenen Ziffern
      ctx.font = `600 ${zifferPx}px ${schrift}`;
      stellen.forEach((_, i) => {
        const da = t >= aufschlag(i) + T.flug;
        ctx.globalAlpha = da ? 1 : 0.45;
        ctx.fillStyle = farbe(da ? 'hell' : 'mittel');
        ctx.fillText(da ? code[i] : '·', slot(i), codeY);
      });

      if (t >= wendeAb) {
        // Wenden: der Schlüssel dreht sich um seine Längsachse und zeigt die gleiche Seite wieder
        const p = klemmen((t - wendeAb) / wendeDauer);
        ctx.globalAlpha = 1;
        ctx.save();
        ctx.translate(mitte.x, mitte.y);
        ctx.scale(1, Math.max(0.06, Math.abs(Math.cos(Math.PI * p))));
        ctx.drawImage(schluessel, -(figur.b * k) / 2, -(figur.h * k) / 2, figur.b * k, figur.h * k);
        ctx.restore();
        return weiter(t);
      }

      ctx.globalAlpha = klemmen((t - T.rohlingAb) / T.rohlingDauer);
      ctx.drawImage(rohling, ox, oy, figur.b * k, figur.h * k);

      stellen.forEach((s, i) => {
        const start = T.schlagAb + i * T.takt;
        const nach = t - aufschlag(i);
        if (t < start) return;
        const sx = ox + s.mx * k;
        const sy = oy + s.my * k;
        // Mulde: kurz hell aufblitzen, dann in ihrer Farbe
        if (nach >= 0) {
          ctx.globalAlpha = 1;
          for (const z of s.zellen) {
            ctx.fillStyle = farbe(nach < 90 ? 'glanz' : z.rolle);
            ctx.fillRect(ox + z.x * k, oy + z.y * k, k, k);
          }
        }
        // Schlagzahl: fällt beschleunigt, prallt kurz zurück und verblasst
        const fall = klemmen((t - start) / T.fall);
        const rueck = nach > 0 ? Math.sin(klemmen(nach / 180) * Math.PI) * k * 0.8 : 0;
        const spitze = -stempelH * 0.2 + (sy + stempelB * 0.25 + stempelH * 0.2) * fall * fall - rueck;
        const sicht = nach > 0 ? 1 - klemmen((nach - 80) / 200) : 1;
        if (sicht > 0) {
          ctx.globalAlpha = sicht;
          ctx.fillStyle = farbe('mittel');
          ctx.fillRect(sx - stempelB / 2, spitze - stempelH, stempelB, stempelH - stempelB * 0.35);
          ctx.fillStyle = farbe('hell');
          ctx.fillRect(sx - stempelB / 2, spitze - stempelH, Math.max(2, stempelB * 0.18), stempelH - stempelB * 0.35);
          ctx.fillStyle = farbe('dunkel');
          ctx.fillRect(sx - stempelB * 0.3, spitze - stempelB * 0.35, stempelB * 0.6, stempelB * 0.35);
          ctx.fillStyle = tinte;
          ctx.fillText(code[i], sx + 1, spitze - stempelH / 2 - stempelB * 0.1);
        }
        if (nach < 0) return;
        // Ziffer fliegt in den Schließcode
        if (nach < T.flug) {
          const p = sanft(nach / T.flug);
          ctx.globalAlpha = 1;
          ctx.fillStyle = farbe('hell');
          ctx.fillText(code[i], sx + (slot(i) - sx) * p, sy + (codeY - sy) * p);
        }
        // Funken: Pixel im Werkstoff, Wurf mit Schwerkraft
        const tau = nach / 1000;
        if (nach < 420) {
          ctx.globalAlpha = 1 - klemmen((nach - 250) / 170);
          for (const f of funken) {
            if (f.i !== i) continue;
            ctx.fillStyle = farbe(f.rolle);
            const fx = sx + f.vx * tau;
            const fy = sy + f.vy * tau + 0.5 * 1400 * (k / 10) * tau * tau;
            ctx.fillRect(Math.round(fx), Math.round(fy), funkeGr, funkeGr);
          }
        }
      });
      weiter(t);
    };

    const weiter = (t: number) => {
      if (t >= umschaltenAb) schalten();
      // Die Blende schließt sich um den Schlüssel; darunter steht schon die Werkstatt-Ansicht
      if (t >= blendeZu && !zuGestartet) {
        zuGestartet = true;
        huelle.animate(
          [
            { clipPath: `circle(${Math.hypot(B, H)}px at ${mitte.x}px ${mitte.y}px)` },
            { clipPath: `circle(0px at ${mitte.x}px ${mitte.y}px)` },
          ],
          { duration: ende - blendeZu, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' },
        );
      }
      if (t >= ende) return aufraeumen();
      rahmen = requestAnimationFrame(zeichnen);
    };

    rahmen = requestAnimationFrame(zeichnen);
  });
}
