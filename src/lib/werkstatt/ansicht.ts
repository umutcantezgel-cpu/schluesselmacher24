import { useSyncExternalStore } from 'react';

import { bewegungReduziert } from '@/lib/bewegung';

/*
 * Werkstatt-Ansicht (A-191): die Belohnung des Werkstatt-Spiels. Nach dem Eintauchen (Schlagzahlen prägen einen
 * Schlüssel, schlagzahlen.ts) trägt `<html>` das Attribut `data-werkstatt="an"`, und werkstatt-ansicht.css legt
 * Zeichenraster, Maßlinie, Lineal, Passmarken und einen Pixelzeiger über die Seite. Stand wie die Sammlung nur im
 * Besuch (Arbeitsspeicher, kein Eintrag im Gerät): Neu laden stellt die gewohnte Ansicht her.
 */

export const ANSICHT_ATTRIBUT = 'data-werkstatt';

let an = false;
let laeuft = false;
const hoerer = new Set<() => void>();

function melden() {
  for (const h of hoerer) h();
}

function abonnieren(h: () => void) {
  hoerer.add(h);
  return () => hoerer.delete(h);
}

/** Schaltet die Werkstatt-Ansicht ohne Inszenierung (ruhige Darstellung, Rückfall, Tests). */
export function ansichtSetzen(wert: boolean) {
  an = wert;
  if (typeof document !== 'undefined') {
    if (wert) document.documentElement.setAttribute(ANSICHT_ATTRIBUT, 'an');
    else document.documentElement.removeAttribute(ANSICHT_ATTRIBUT);
  }
  melden();
}

/**
 * Eintauchen: bei Bewegung „an“ die Schlagzahlen (nachgeladen, erst beim ersten Mal), dann die Ansicht; ruhig sofort.
 * `ursprung` ist der Mittelpunkt des Auslösers, dort öffnet sich die Blende.
 */
export async function eintauchen(ursprung?: { x: number; y: number }) {
  if (laeuft) return;
  if (bewegungReduziert() || document.visibilityState === 'hidden') {
    ansichtSetzen(true);
    return;
  }
  laeuft = true;
  try {
    const { schlagzahlen } = await import('./schlagzahlen');
    await schlagzahlen({ ursprung, umschalten: () => ansichtSetzen(true) });
  } catch {
    ansichtSetzen(true);
  } finally {
    laeuft = false;
  }
}

/**
 * Auftauchen: zurück zur gewohnten Ansicht. Bei Bewegung „an“ schließt sich eine kurze Blende am Knopf, die Seite
 * schaltet darunter um, und die Blende öffnet sich wieder; ruhig sofort. Kennung B-76.
 */
export async function auftauchen(ursprung?: { x: number; y: number }) {
  if (laeuft) return;
  if (bewegungReduziert() || document.visibilityState === 'hidden' || typeof Element.prototype.animate !== 'function') {
    ansichtSetzen(false);
    return;
  }
  laeuft = true;
  const { x, y } = ursprung ?? { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  const voll = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const blende = document.createElement('div');
  blende.className = 'sm24-tauchgang';
  blende.setAttribute('aria-hidden', 'true');
  document.body.append(blende);
  const kreis = (r: number) => ({ clipPath: `circle(${r}px at ${x}px ${y}px)` });
  try {
    await blende.animate([kreis(0), kreis(voll)], { duration: 260, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' }).finished;
    ansichtSetzen(false);
    await blende.animate([kreis(voll), kreis(0)], { duration: 320, easing: 'cubic-bezier(0, 0, 0.2, 1)', fill: 'forwards' }).finished;
  } catch {
    ansichtSetzen(false);
  } finally {
    blende.remove();
    laeuft = false;
  }
}

export function useWerkstattAnsicht(): boolean {
  return useSyncExternalStore(
    abonnieren,
    () => an,
    () => false,
  );
}

/** Geheimer Einstieg: „sm24“ tippen, während der Fokus im Werkstattregal liegt. */
export const GEHEIMCODE = 'sm24';

/** Prüft die zuletzt getippten Zeichen; gibt den neuen Puffer und ob der Code vollständig ist zurück. */
export function codePruefen(puffer: string, taste: string): { puffer: string; treffer: boolean } {
  const neu = (puffer + taste.toLowerCase()).slice(-GEHEIMCODE.length);
  return { puffer: neu, treffer: neu === GEHEIMCODE };
}
