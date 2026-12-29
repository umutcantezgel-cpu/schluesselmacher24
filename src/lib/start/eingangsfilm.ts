import { AUF_KLASSE, INTRO_KLASSE } from '@/lib/bewegung';

/**
 * Eingangsfilm der Startseite (A-198): der Schlüsselschrank vor dem ersten Bildschirm, gerechnet mit
 * `_werkstatt/film/szenen3d/eingang.py`, verpackt mit `packen_eingang.py`, gespielt von `film.js` im selben Ordner.
 * Der Ordner trägt seine Fassung: Die Dateien liegen dauerhaft im Zwischenspeicher (next.config.ts), ein neuer Film
 * braucht also einen neuen Ordner.
 */
export const FILM_ORDNER = '/schau/eingang-1/';

/** So lange zeichnet sich der Schrank mindestens, bevor der Film ihn ablöst. */
export const FILM_FRUEHESTENS_MS = 750;

/** So lange warten die Türen der Zeichnung auf den Film; steht er dann nicht bereit, öffnen sie selbst. */
export const FILM_FRIST_MS = 1600;

/** Frühestens dann dreht der Kern der Zeichnung: Sie ist fertig und stand einen Augenblick. */
export const TUER_FRUEHESTENS_MS = 1200;

/** So lange warten die Türen auf die Bilder und Schriften des Hero, danach öffnen sie in jedem Fall. */
export const TUER_FRIST_MS = 3200;

/** Querformat ab diesem Seitenverhältnis, sonst Hochformat (dieselbe Grenze in eingang.css). */
export const FILM_QUER = '(min-aspect-ratio: 4/5)';

/**
 * Inline-Skript im Vorhang (läuft beim Einlesen der Startseite, nur bei `sm24-intro`).
 *
 * Türen: Sie gehen erst auf, wenn der Hero dahinter fertig dasteht (Bilder im Fenster dekodiert, Schriften da; was
 * weiter unten erst beim Blättern lädt, hält sie nicht auf). Zuerst gilt die späteste Zeit; sind Hero und Film
 * entschieden, rückt das Skript die noch wartenden Verzögerungen vor (`g`).
 *
 * Film: Es startet den Spieler, wenn der Browser dekodieren kann und weder „Daten sparen“ noch eine langsame Leitung
 * gemeldet ist. Rechtzeitig bereit, legt es die Leinwand über die Zeichnung, die unter dem Metall verschwindet, bevor
 * sich die Türen im Film öffnen (2,6 s nach seinem Start). Sonst beendet es das Laden, und die Zeichnung öffnet selbst.
 * Die Leinwand hängt an `<html>`, außerhalb dessen, was React verwaltet, und fängt Tipper ab, bis der Hero dahinter zu
 * sehen ist. Kein Speicher und keine Abfrage im Gerät.
 */
export const EINGANGSKRIPT = `(function(){var d=document.documentElement,k=d.classList,i="${INTRO_KLASSE}";if(!k.contains(i))return;var a=performance.now(),h=0,f=0,l=0,o=0,z=function(){return performance.now()-a},y=function(t,v){d.style.setProperty("--vorhang-loesen",Math.round(t)+"ms");d.style.setProperty("--vorhang-heben",Math.round(v)+"ms")},g=function(){if(!h||f||l||o||z()>${TUER_FRIST_MS - 100})return;o=1;var t=Math.max(${TUER_FRUEHESTENS_MS},z()+60);y(t,t+350)};y(${TUER_FRIST_MS},${TUER_FRIST_MS + 350});document.addEventListener("DOMContentLoaded",function(){Promise.all([document.fonts.ready].concat([].filter.call(document.querySelectorAll(".sm24-nach-vorhang img"),function(b){return b.getBoundingClientRect().top<innerHeight}).map(function(b){return b.decode().catch(function(){})}))).then(function(){h=1;g()})});try{var v=navigator.connection||{};if(document.hidden||!self.VideoDecoder||!self.Worker||!HTMLCanvasElement.prototype.transferControlToOffscreen||v.saveData||/2g|3g/.test(v.effectiveType||"")||v.downlink<3)return;f=1;var c=document.createElement("canvas"),w=new Worker("${FILM_ORDNER}film.js"),b,e=function(){w.terminate();b.disconnect();c.remove();f=0;g()};c.className="sm24-film-leinwand";c.setAttribute("aria-hidden","true");b=new MutationObserver(function(){k.contains(i)||e()});b.observe(d,{attributes:true,attributeFilter:["class"]});w.onerror=e;w.onmessage=function(m){if(m.data!=="bereit")return e();setTimeout(function(){if(l||o||z()>${FILM_FRIST_MS}||!k.contains(i)||k.contains("${AUF_KLASSE}"))return;l=1;y(9e3,z()+1650);d.appendChild(c);w.postMessage("los");setTimeout(function(){c.style.pointerEvents="none"},3100)},Math.max(0,${FILM_FRUEHESTENS_MS}-z()))};setTimeout(function(){l||e()},${FILM_FRIST_MS + 50});var q=c.transferControlToOffscreen();w.postMessage({leinwand:q,format:matchMedia("${FILM_QUER}").matches?"quer":"hoch",frist:${FILM_FRIST_MS}},[q])}catch(x){f=0;g()}})();`;
