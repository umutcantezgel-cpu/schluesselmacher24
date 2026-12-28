import { INTRO_KLASSE } from '@/lib/bewegung';

/**
 * Eingangsfilm der Startseite (A-198): der Schlüsselschrank vor dem Schlüsselbrett, gerechnet mit
 * `_werkstatt/film/szenen3d/eingang.py`, verpackt mit `packen_eingang.py`, gespielt von `film.js` im selben Ordner.
 * Der Ordner trägt seine Fassung: Die Dateien liegen dauerhaft im Zwischenspeicher (next.config.ts), ein neuer Film
 * braucht also einen neuen Ordner.
 */
export const FILM_ORDNER = '/schau/eingang-1/';

/** Klasse an `<html>`, solange der Film die Zeichnung ablöst (eingang.css). */
export const FILM_KLASSE = 'sm24-film';

/** So lange zeichnet sich der Schrank mindestens, bevor der Film ihn ablöst. */
export const FILM_FRUEHESTENS_MS = 750;

/** Steht der Film bis dahin nicht bereit, öffnet die Zeichnung selbst (eingang.css: Kern dreht ab 1,2 s). */
export const FILM_FRIST_MS = 1150;

/** Zeit vom Start des Films, bis die Seite im Türspalt erscheint; dann beginnt die Ladebewegung im Hero. */
export const FILM_OEFFNET_S = 2.7;

/** Querformat ab diesem Seitenverhältnis, sonst Hochformat (dieselbe Grenze in eingang.css). */
export const FILM_QUER = '(min-aspect-ratio: 4/5)';

/**
 * Inline-Skript im Vorhang (läuft beim Einlesen der Startseite, nur bei `sm24-intro`). Es startet den Spieler, wenn der
 * Browser dekodieren kann und weder „Daten sparen“ noch eine langsame Leitung gemeldet ist. Rechtzeitig bereit, legt es
 * die Leinwand über die Zeichnung; sonst beendet es das Laden, und die Zeichnung öffnet selbst. Nimmt eine Berührung
 * den Vorhang weg, blendet der Film kurz aus. Kein Speicher und keine Abfrage im Gerät; die Leinwand hängt an `<html>`
 * außerhalb dessen, was React verwaltet.
 */
export const FILMSKRIPT = `(function(){var d=document.documentElement,k="${INTRO_KLASSE}",a=performance.now(),l=0;try{var v=navigator.connection||{};if(!d.classList.contains(k)||document.hidden||!self.VideoDecoder||!self.Worker||!HTMLCanvasElement.prototype.transferControlToOffscreen||v.saveData||/2g|3g/.test(v.effectiveType||"")||v.downlink<3)return;var c=document.createElement("canvas"),w=new Worker("${FILM_ORDNER}film.js"),b,z=function(){return performance.now()-a},e=function(){w.terminate();b.disconnect();c.remove()};c.className="sm24-film-leinwand";c.setAttribute("aria-hidden","true");b=new MutationObserver(function(){if(d.classList.contains(k))return;c.setAttribute("data-weg","");setTimeout(e,l?200:0)});b.observe(d,{attributes:true,attributeFilter:["class"]});w.onerror=e;w.onmessage=function(m){if(m.data!=="bereit")return e();setTimeout(function(){if(l||z()>${FILM_FRIST_MS}||!d.classList.contains(k))return;l=1;d.style.setProperty("--vorhang-verzug",(z()/1000+${FILM_OEFFNET_S}).toFixed(2)+"s");d.appendChild(c);d.classList.add("${FILM_KLASSE}");w.postMessage("los")},Math.max(0,${FILM_FRUEHESTENS_MS}-z()))};setTimeout(function(){if(!l)e()},${FILM_FRIST_MS + 50});var o=c.transferControlToOffscreen();w.postMessage({leinwand:o,format:matchMedia("${FILM_QUER}").matches?"quer":"hoch",frist:${FILM_FRIST_MS}},[o])}catch(f){}})();`;
