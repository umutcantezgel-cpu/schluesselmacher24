'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';

import { cn } from '@/lib/cn';
import { useBewegung } from '@/components/visual/motion/use-bewegung';

import { fensterAnteil, folgeStand, fraeserLage, kameraTransform, szenenStand, type SchrittMass, type Stand } from './fraes-fortschritt';
import { FRAES_BAHN, FRAES_FENSTER, FRAESER_HUB, FRAESER_RADIUS, KAMERAS, istZeichnungsArt, type Kamera } from './fraes-geometrie';

/** Kennung der Szene: Bewegungsregister B-37 (KERN K-007). */
export const FRAES_KENNUNG = 'B-37';

/** Ab dieser Breite steht die Bühne neben den Schritten (Tailwind `lg`). */
const BREIT = '(min-width: 1024px)';

interface Linie {
  element: SVGElement;
  von: number;
  bis: number;
  wert: string;
}

interface Bild {
  huelle: HTMLElement;
  kamera: Kamera;
  transform: string;
  linien: Linie[];
  fraeser: { element: SVGGElement; rad: SVGGElement | null; kontakt: SVGElement | null; zuletzt: string } | null;
}

/** Lage der Szene und ihrer Schritte als Versatz ab Seitenanfang; je Bild genügt dann `scrollY`. */
interface Lagen {
  oben: number;
  unten: number;
  schritte: SchrittMass[];
}

function zahl(wert: string | undefined, standard: number): number {
  const n = Number(wert);
  return wert !== undefined && Number.isFinite(n) ? n : standard;
}

/** Liest die Motive der Bühne einmal aus dem Markup (Zeitfenster stehen an den Linien). */
function sammle(buehne: HTMLElement): Bild[] {
  return [...buehne.querySelectorAll<HTMLElement>('[data-fraes-bild]')].map((huelle) => {
    const art = huelle.dataset.art;
    const fraeser = huelle.querySelector<SVGGElement>('[data-fraeser]');
    return {
      huelle,
      kamera: istZeichnungsArt(art) ? KAMERAS[art] : KAMERAS.rohling,
      transform: '',
      linien: [...huelle.querySelectorAll<SVGElement>('[data-strich]')].map((element) => ({
        element,
        von: zahl(element.dataset.von, 0),
        bis: zahl(element.dataset.bis, 1),
        wert: '',
      })),
      fraeser: fraeser
        ? { element: fraeser, rad: fraeser.querySelector('[data-rad]'), kontakt: fraeser.querySelector('[data-kontakt]'), zuletzt: '' }
        : null,
    };
  });
}

/** Misst Szene und Schritte (nur beim Start und bei Größenänderungen, nie je Bild). */
function vermesse(szene: HTMLElement, schritte: readonly HTMLElement[]): Lagen {
  const versatz = window.scrollY;
  const rahmen = szene.getBoundingClientRect();
  return {
    oben: rahmen.top + versatz,
    unten: rahmen.bottom + versatz,
    schritte: schritte.map((schritt) => {
      const lage = schritt.getBoundingClientRect();
      return { oben: lage.top + versatz, hoehe: lage.height };
    }),
  };
}

/** Schreibt nur, was sich geändert hat: Linien, Kamera der Hülle, Lage und Schnitt des Fräsers. */
function schreibe(bild: Bild, z: number): void {
  for (const linie of bild.linien) {
    const wert = (1 - fensterAnteil(z, linie.von, linie.bis)).toFixed(3);
    if (wert === linie.wert) continue;
    linie.element.style.strokeDashoffset = wert;
    linie.wert = wert;
  }
  const transform = kameraTransform(bild.kamera, z);
  if (transform !== bild.transform) {
    bild.huelle.style.transform = transform;
    bild.transform = transform;
  }
  const fraeser = bild.fraeser;
  if (!fraeser) return;
  const lage = fraeserLage(z, FRAES_BAHN, FRAES_FENSTER, FRAESER_RADIUS, FRAESER_HUB);
  const zuletzt = `${lage.x} ${lage.y} ${lage.drehung} ${lage.sichtbar} ${lage.schneidet}`;
  if (zuletzt === fraeser.zuletzt) return;
  fraeser.zuletzt = zuletzt;
  fraeser.element.setAttribute('transform', `translate(${lage.x} ${lage.y})`);
  fraeser.element.style.opacity = lage.sichtbar ? '1' : '0';
  fraeser.rad?.setAttribute('transform', `rotate(${lage.drehung})`);
  if (fraeser.kontakt) fraeser.kontakt.style.opacity = lage.schneidet ? '1' : '0';
}

/**
 * Bühne der Fräs-Szene ab 1024 px bei Bewegung „an“ (CSS blendet sie sonst aus): klebt links neben den
 * Schritten, zeigt das Motiv des Schritts an der Leselinie und zeichnet es nach dem Scrollweg. Natives
 * Scrollen, nichts wird gekapert. Gemessen wird nur beim Start, bei Größenänderung (Fenster, Szene, Seite)
 * und einmal nach dem Laden der Schriften; je Bild liest die Bühne nur `scrollY` und `innerHeight`, dann
 * schreibt sie. Ein Bild läuft nur, solange die Szene im Fenster liegt und die Trägheit ihr Ziel noch nicht
 * erreicht hat; unter 1024 px hört sie nicht aufs Scrollen. Der erste Stand steht im Layout-Effekt, also
 * vor dem ersten Malen (DESIGN.md, Meide-Liste). Dekorativ: Die Schritte daneben tragen jede Aussage.
 */
export function FraesBuehne({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const bewegung = useBewegung();

  useLayoutEffect(() => {
    const buehne = ref.current;
    const szene = buehne?.closest<HTMLElement>('[data-fraes-szene]');
    // Beim Hydrieren liefert `useBewegung` noch den Serverwert „ruhig“; das Attribut des Startskripts ist schon richtig.
    // So steht der erste Stand auch dann vor dem ersten Malen. `bewegung` bleibt Abhängigkeit für spätere Wechsel.
    const an = bewegung === 'an' || document.documentElement.dataset.bewegung === 'an';
    if (!an || !buehne || !szene || typeof window.matchMedia !== 'function') return;
    const schritte = [...szene.querySelectorAll<HTMLElement>('[data-fraes-schritt]')];
    const bilder = sammle(buehne);
    const breit = window.matchMedia(BREIT);
    let lagen: Lagen | null = null;
    let gezeigt: Stand | null = null;
    let aktiv = -1;
    let bildKennung = 0;
    let hoert = false;
    let beendet = false;

    const zeige = (schritt: number) => {
      if (schritt === aktiv) return;
      aktiv = schritt;
      bilder.forEach((bild, i) => {
        bild.huelle.dataset.aktiv = i === schritt ? 'true' : 'false';
      });
    };

    const bild = () => {
      bildKennung = 0;
      if (!breit.matches || !lagen) return;
      const versatz = window.scrollY;
      const hoehe = window.innerHeight;
      if (lagen.unten < versatz || lagen.oben > versatz + hoehe) {
        gezeigt = null;
        return;
      }
      const ziel = szenenStand(lagen.schritte, hoehe, versatz);
      gezeigt = folgeStand(gezeigt, ziel);
      zeige(gezeigt.schritt);
      const aktuell = bilder[gezeigt.schritt];
      if (aktuell) schreibe(aktuell, gezeigt.z);
      if (gezeigt.z !== ziel.z) bildKennung = requestAnimationFrame(bild);
    };

    const anfordern = () => {
      if (!bildKennung) bildKennung = requestAnimationFrame(bild);
    };

    const neuMessen = () => {
      if (beendet || !hoert || !breit.matches) return;
      lagen = vermesse(szene, schritte);
      anfordern();
    };

    /* Die Szene ändert ihre Höhe (Schriften, Umbruch); die Seite ändert sie, wenn sich darüber etwas verschiebt. */
    const beobachter = typeof ResizeObserver === 'function' ? new ResizeObserver(neuMessen) : null;

    const abmelden = () => {
      window.removeEventListener('scroll', anfordern);
      window.removeEventListener('resize', neuMessen);
      beobachter?.disconnect();
      cancelAnimationFrame(bildKennung);
      bildKennung = 0;
      lagen = null;
      gezeigt = null;
    };

    /** Scroll-Hörer und Messung nur ab 1024 px; beim Wechsel der Breite an- oder abmelden. */
    const umschalten = () => {
      if (breit.matches === hoert) return;
      hoert = breit.matches;
      if (!hoert) {
        abmelden();
        return;
      }
      window.addEventListener('scroll', anfordern, { passive: true });
      window.addEventListener('resize', neuMessen);
      beobachter?.observe(szene);
      beobachter?.observe(document.body);
      lagen = vermesse(szene, schritte);
      bild();
    };

    breit.addEventListener?.('change', umschalten);
    umschalten();
    document.fonts?.ready.then(neuMessen, () => {});
    return () => {
      beendet = true;
      breit.removeEventListener?.('change', umschalten);
      abmelden();
    };
  }, [bewegung]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-motion={FRAES_KENNUNG}
      className={cn('lg:sticky lg:top-[max(7rem,calc(50vh_-_11rem))] lg:self-start', className)}
    >
      {children}
    </div>
  );
}
