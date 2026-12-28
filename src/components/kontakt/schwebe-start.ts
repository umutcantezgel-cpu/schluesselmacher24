/** Unter dieser Breite (Telefon, quer, Tablet) warten die schwebenden Knöpfe im ersten Bildschirm (A-177). */
export const SCHWEBE_GRENZE_PX = 1024;

/**
 * Warten die Knöpfe? Unter 1024 px, solange die Seite weniger als einen halben Bildschirm gescrollt ist, auf Seiten
 * ab anderthalb Bildschirmen Höhe: Im ersten Bildschirm liegt der Hauptknopf der Seite frei.
 */
export function schwebeWarten(breite: number, hoehe: number, y: number, seitenhoehe: number): boolean {
  return breite < SCHWEBE_GRENZE_PX && y < hoehe * 0.5 && seitenhoehe > hoehe * 1.5;
}

/**
 * Liegt ein schwebender Knopf auf einem Knopf der Seite? Geprüft an beiden Kanten, oben, mittig und unten; das trifft
 * jeden Knopf ab 44 px Höhe. Der WhatsApp-Knopf lässt sich verschieben, darum zählt seine wirkliche Lage (A-197).
 */
export function schwebeVerdecktKnopf(): boolean {
  return [...document.querySelectorAll('[data-schwebend]')].some((knopf) => {
    const r = knopf.getBoundingClientRect();
    return [r.left + 1, r.right - 1].some((x) =>
      [r.top + 1, (r.top + r.bottom) / 2, r.bottom - 1].some((y) =>
        document.elementsFromPoint(x, y).some((e) => e.closest('main :is(a, button).rounded-knopf')),
      ),
    );
  });
}

/**
 * Startskript direkt vor den Knöpfen im HTML (A-177): Es läuft, bevor der Browser sie zum ersten Mal malen kann, und
 * kennt die Seite darüber schon; so blinken die Knöpfe weder auf langen Seiten auf noch erscheinen sie auf kurzen erst
 * nach dem Hydrieren. Dieselbe Regel wie `schwebeWarten`; der eigene Scroll-Hörer zeigt sie auch dann, wenn das
 * JavaScript der Seite nicht lädt, und endet, sobald sie einmal stehen.
 */
export const SCHWEBE_STARTSKRIPT = `(function(){var d=document.documentElement,p=function(){var h=innerHeight,w=innerWidth<${SCHWEBE_GRENZE_PX}&&scrollY<h*0.5&&d.scrollHeight>h*1.5;w?d.setAttribute("data-schwebe-warten",""):d.removeAttribute("data-schwebe-warten");return w},f=function(){p()||removeEventListener("scroll",f)};p()&&addEventListener("scroll",f,{passive:true})})();`;
