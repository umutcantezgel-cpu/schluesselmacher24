/**
 * Zentrales Bewegungsmodul (KERN K-007, A-007, E3-OPUS-03).
 *
 * Eine Quelle für „Bewegung an oder ruhig“: das Attribut `data-bewegung` auf `<html>`.
 * Ein kleines Inline-Skript (`STARTSKRIPT`, im Root-Layout vor dem ersten Rendern) setzt es aus
 * der gespeicherten Wahl im Gerät (`localStorage` `sm24-bewegung`) oder, ohne Wahl, aus der
 * Systemeinstellung „Bewegung reduzieren“. Der Schalter im Fuß (`BewegungSchalter`) ändert es.
 *
 * CSS koppelt alle Animationen an `html[data-bewegung="an"]` (globals.css, Tailwind-Varianten
 * `bewegt:` und `ruhig:`). Ohne JavaScript fehlt das Attribut: Dann bewegt sich
 * nichts, und alles ist sofort sichtbar. JavaScript-Bewegung (WAAPI, `scrollTo`) fragt
 * `bewegungReduziert()`.
 */

export type Bewegung = 'an' | 'ruhig';

/** Schlüssel der Wahl im Gerät. */
export const BEWEGUNG_SCHLUESSEL = 'sm24-bewegung';

/** Ereignis an `document`, wenn die Wahl wechselt (für Hüllen ohne React). */
export const BEWEGUNG_EREIGNIS = 'sm24-bewegung';

/** Klasse für Startzustände der Inszenierung; das Startskript nimmt sie nach höchstens 2 s weg. */
export const START_KLASSE = 'sm24-start';

/** Zeitlimit, nach dem alles sichtbar ist (Auftrag 12: „nach 2 s zeigt ein Zeitlimit alles“). */
export const START_ZEITLIMIT_MS = 2000;

const ANFRAGE_REDUZIERT = '(prefers-reduced-motion: reduce)';
const ANFRAGE_FEINER_ZEIGER = '(hover: hover) and (pointer: fine)';

/** Wahl aus gespeichertem Wert und Systemeinstellung: Eine gültige Wahl im Gerät gewinnt. */
export function bewegungAusWahl(gespeichert: string | null | undefined, systemReduziert: boolean): Bewegung {
  if (gespeichert === 'an' || gespeichert === 'ruhig') return gespeichert;
  return systemReduziert ? 'ruhig' : 'an';
}

/**
 * Inline-Skript vor dem ersten Rendern (CSP: `script-src 'unsafe-inline'` ist gesetzt). Kurz, ohne
 * Abhängigkeiten, jeder Zugriff abgesichert: Ein Fehler lässt die Seite ruhig und sichtbar.
 * Bei „an“ setzt es `sm24-start` und nimmt die Klasse nach 2 s weg; die Inszenierung nimmt sie
 * früher weg, sobald sie bereit ist.
 */
export const STARTSKRIPT = `(function(){var d=document.documentElement,w="ruhig";try{var g=localStorage.getItem("${BEWEGUNG_SCHLUESSEL}");w=g==="an"||g==="ruhig"?g:(window.matchMedia&&window.matchMedia("${ANFRAGE_REDUZIERT}").matches?"ruhig":"an")}catch(e){try{w=window.matchMedia("${ANFRAGE_REDUZIERT}").matches?"ruhig":"an"}catch(f){}}d.setAttribute("data-bewegung",w);if(w==="an"){d.classList.add("${START_KLASSE}");setTimeout(function(){d.classList.remove("${START_KLASSE}")},${START_ZEITLIMIT_MS})}})();`;

/** Klasse für den Eingangsvorhang der Startseite (A-176). */
export const INTRO_KLASSE = 'sm24-intro';

/** Klasse, solange der Hero beim Einstieg fertig dasteht statt sich einzublenden (A-198): Hinter den Türen wartet das fertige Bild. */
export const EINSTIEG_KLASSE = 'sm24-einstieg';

/** Klasse, während eine Berührung den Vorhang weich ausblendet (A-198). */
export const AUF_KLASSE = 'sm24-auf';

/** Spätestens dann ist der Vorhang weg (A-176). */
export const INTRO_ZEITLIMIT_MS = 6500;

/** So lange nach der ersten Berührung ist der Vorhang ausgeblendet (320 ms, eingang.css) und geht weg. */
export const INTRO_ABBRUCH_MS = 340;

const INTRO_ABBRUCH = ['pointerdown', 'keydown', 'wheel', 'touchstart'];

/**
 * Eingangsvorhang (A-176): nur beim Aufruf der Startseite von außen, nur bei Bewegung „an“. Kein Speicher im Gerät:
 * Neu laden, Zurück und ein Sprung von einer eigenen Seite zeigen ihn nicht (Navigationsart und Herkunft; Seiten mit
 * Zugangsschlüssel senden keine Herkunft, ein harter Sprung von dort zählt wie ein Einstieg von außen). Jede
 * Berührung, Taste oder jedes Scrollen blendet ihn weich aus, sonst endet er nach dem Zeitlimit. Der Klick, der zu
 * einem Antippen des Vorhangs gehört, verfällt (`q`), auch wenn der Finger länger liegt: Wer nur überspringen will,
 * löst keinen Verweis aus, den er noch nicht sieht. Schon das nächste Antippen wirkt wie immer. Läuft nach dem
 * STARTSKRIPT, das `data-bewegung` setzt; ein Fehler lässt ihn einfach aus.
 */
export const INTROSKRIPT = `(function(){var d=document.documentElement,c=d.classList,k="${INTRO_KLASSE}",o="${AUF_KLASSE}",f="${EINSTIEG_KLASSE}";try{var n=performance.getEntriesByType("navigation")[0];if(d.getAttribute("data-bewegung")!=="an"||location.pathname!=="/"||(n&&n.type!=="navigate")||document.referrer.indexOf(location.origin+"/")===0)return;c.add(k,f);var t=${JSON.stringify(INTRO_ABBRUCH)},r=function(){t.forEach(function(x){removeEventListener(x,e,true)})},w=function(){c.remove(k,o)},a=["click","pointerdown","keydown"],q=function(x){if(x.type==="click"){x.preventDefault();x.stopPropagation()}a.forEach(function(y){removeEventListener(y,q,true)})},e=function(x){r();c.add(o);setTimeout(w,${INTRO_ABBRUCH_MS});var z=x.target;if(z&&z.closest&&z.closest(".sm24-vorhang,.sm24-film-leinwand"))a.forEach(function(y){addEventListener(y,q,true)})};t.forEach(function(x){addEventListener(x,e,{capture:true,passive:true})});setTimeout(function(){r();w();c.remove(f)},${INTRO_ZEITLIMIT_MS})}catch(g){}})();`;

function systemReduziert(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return true;
  return window.matchMedia(ANFRAGE_REDUZIERT).matches;
}

/** Aktuelle Wahl im Browser: Attribut auf `<html>`, sonst die Systemeinstellung. Ohne Browser: ruhig. */
export function aktuelleBewegung(): Bewegung {
  if (typeof document === 'undefined' || !document.documentElement) return systemReduziert() ? 'ruhig' : 'an';
  const wert = document.documentElement.getAttribute('data-bewegung');
  if (wert === 'an' || wert === 'ruhig') return wert;
  return systemReduziert() ? 'ruhig' : 'an';
}

/** Ob gerade nichts bewegt werden soll („ruhig“ oder „Bewegung reduzieren“). Ohne Browser: ja. */
export function bewegungReduziert(): boolean {
  if (typeof window === 'undefined') return true;
  return aktuelleBewegung() === 'ruhig';
}

/**
 * Scrollverhalten für `scrollTo`/`scrollIntoView`: sanft, außer bei ruhiger
 * Darstellung – dann springt die Seite sofort an die Stelle.
 */
export function scrollVerhalten(reduziert: boolean = bewegungReduziert()): ScrollBehavior {
  return reduziert ? 'auto' : 'smooth';
}

/** Ob ein feiner Zeiger da ist (Maus, Stift): nur dann Zeiger-Effekte (Auftrag 12). */
export function zeigerFein(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia(ANFRAGE_FEINER_ZEIGER).matches;
}

/** Wahl setzen: Attribut, Gerät (abgesichert) und Ereignis. Die Startklasse entfällt bei „ruhig“. */
export function setzeBewegung(wahl: Bewegung): void {
  if (typeof document === 'undefined') return;
  const html = document.documentElement;
  html.setAttribute('data-bewegung', wahl);
  if (wahl === 'ruhig') html.classList.remove(START_KLASSE);
  try {
    window.localStorage.setItem(BEWEGUNG_SCHLUESSEL, wahl);
  } catch {
    /* Privates Fenster oder gesperrter Speicher: Die Wahl gilt dann nur für diese Seite. */
  }
  document.dispatchEvent(new CustomEvent(BEWEGUNG_EREIGNIS, { detail: wahl }));
}

/** Benachrichtigt bei jeder Änderung der Wahl (Attribut oder Systemeinstellung). Gibt die Abmeldung zurück. */
export function beobachteBewegung(rueckruf: () => void): () => void {
  if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return () => {};
  const beobachter = new MutationObserver(rueckruf);
  beobachter.observe(document.documentElement, { attributes: true, attributeFilter: ['data-bewegung'] });
  const anfrage = typeof window.matchMedia === 'function' ? window.matchMedia(ANFRAGE_REDUZIERT) : null;
  // Ohne gespeicherte Wahl folgt das Attribut der Systemeinstellung auch nach dem Laden; der Beobachter meldet es.
  const nachziehen = () => {
    let gespeichert: string | null = null;
    try {
      gespeichert = window.localStorage.getItem(BEWEGUNG_SCHLUESSEL);
    } catch {
      /* Gesperrter Speicher: Dann gilt die Systemeinstellung. */
    }
    const wahl = bewegungAusWahl(gespeichert, anfrage?.matches ?? true);
    const html = document.documentElement;
    if (html.getAttribute('data-bewegung') !== wahl) html.setAttribute('data-bewegung', wahl);
    else rueckruf();
  };
  anfrage?.addEventListener?.('change', nachziehen);
  return () => {
    beobachter.disconnect();
    anfrage?.removeEventListener?.('change', nachziehen);
  };
}
