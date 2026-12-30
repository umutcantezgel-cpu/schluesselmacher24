import { INTRO_KLASSE } from '@/lib/bewegung';

/** Frühestens dann dreht der Kern der Zeichnung: Sie ist fertig und stand einen Augenblick. */
export const TUER_FRUEHESTENS_MS = 1200;

/** So lange warten die Türen auf die Bilder und Schriften des Hero, danach öffnen sie in jedem Fall. */
export const TUER_FRIST_MS = 3200;

/**
 * Inline-Skript im Vorhang (läuft beim Einlesen der Startseite, nur bei `sm24-intro`; A-198).
 *
 * Die Türen gehen erst auf, wenn der Hero dahinter fertig dasteht (Bilder im Fenster dekodiert, Schriften da; was
 * weiter unten erst beim Blättern lädt, hält sie nicht auf). Zuerst gilt die späteste Zeit; ist der Hero da, rückt das
 * Skript die noch wartenden Verzögerungen vor. Kein Speicher und keine Abfrage im Gerät. Der gerechnete Film des
 * Schlüsselschranks läuft seit A-203 nur noch auf Knopfdruck unter „Technik zum Anfassen“ (`lib/schau/schrank.ts`).
 */
export const EINGANGSKRIPT = `(function(){var d=document.documentElement;if(!d.classList.contains("${INTRO_KLASSE}"))return;var a=performance.now(),z=function(){return performance.now()-a},y=function(t){d.style.setProperty("--vorhang-loesen",Math.round(t)+"ms");d.style.setProperty("--vorhang-heben",Math.round(t+350)+"ms")};y(${TUER_FRIST_MS});document.addEventListener("DOMContentLoaded",function(){Promise.all([document.fonts.ready].concat([].filter.call(document.querySelectorAll(".sm24-nach-vorhang img"),function(b){return b.getBoundingClientRect().top<innerHeight}).map(function(b){return b.decode().catch(function(){})}))).then(function(){if(z()<=${TUER_FRIST_MS - 100})y(Math.max(${TUER_FRUEHESTENS_MS},z()+60))})})})();`;
