// Sichtprüfung einer geladenen Seite (Paket „sicht“, Welle A-194 Ü3): zwei Fehler, die der Überlaufzähler nicht sieht.
//   abgeschnittener Text: ein sichtbarer Text beschneidet seinen Inhalt. Gemeldet wird ein Element, das überläuft
//     (overflow hidden oder clip auf der Achse), wenn ein darin sichtbarer Text über seine Box hinausragt. Gemessen wird
//     der Text selbst: je Textknoten die Rechtecke seiner Zeilen (Range) gegen die Box des Elements, senkrecht die
//     Zeilenbox (line-height) statt der Schriftfläche, die über die Zeile hinausreicht. scrollWidth und
//     scrollHeight werden nicht benutzt, weil sie auch Schmuck und absolut gesetzte Teile ohne Text einrechnen.
//     Läuft der Text eines Nachfahren über dessen eigene Box, aber bleibt innerhalb des Elements, meldet die Prüfung
//     nichts: der Besucher sieht den Text. Rollende und kürzende Teile stellen den Text nicht frei, sondern verändern je
//     Achse, was von ihm zu sehen ist; dieser sichtbare Teil wird gegen die Box des Elements geprüft:
//     · Rollbereich zwischen Text und Element (overflow auto oder scroll UND Inhalt größer als die Box, je Achse): der Text
//       ist auf dieser Achse per Rollen erreichbar, solange die Inhaltsbox des Rollbereichs im Element liegt (ohne
//       Innenabstand, denn der rollt mit). Es zählt deshalb die Inhaltsbox statt des Texts. Die andere Achse bleibt geprüft;
//     · text-overflow: ellipsis kürzt nur waagerecht, und nur Text, der im kürzenden Element selbst umbricht. Bei Block- und
//       Flex-Kindern, in einem Flex- oder Grid-Behälter und bei einem Inline-Block am Zeilenanfang schneidet Chromium
//       ohne Auslassungspunkte ab (Foto geprüft), das wird gemeldet;
//     · line-clamp kürzt nur senkrecht: ganz verborgene Zeilen sind Absicht, eine vom Rand durchschnittene Zeile (feste Höhe
//       oder Innenabstand unten) wird gemeldet.
//     Ausgenommen, mit Begründung:
//     · Felder (input, select, textarea): ihr Text rollt im Feld absichtlich;
//     · Inline-Elemente als Rahmen: overflow wirkt dort nicht;
//     · Inhalt, der nicht eingeblendet ist (Deckkraft 0 an sich oder einem Vorfahren): er ist für den Besucher nicht da und
//       kann nicht abgeschnitten sein. Laufende und wartende Eintrittsbewegungen setzt die Prüfung vorher ans Ende;
//     · Text unter aria-hidden="true": Schmuck (Wasserzeichen, Zeichnung), wie bei der Überlappungsprüfung;
//     · Text unter einem versteckten Vorfahren: nur für Hilfstechnik (sr-only) oder zugeklappt (Box unter 2 px, die kappt).
//     Elemente ohne eigenen sichtbaren Text (Schmuck, Pseudo-Elemente, absolut gesetzte Teile ohne Text) melden nicht.
//   überlappende Bedienelemente: zwei sichtbare a, button, input, select, textarea, deren Rechtecke sich um mehr als
//     ein Viertel der kleineren Fläche überdecken. Mehrzeilige Inline-Links werden zeilenweise gemessen (sonst ergibt
//     ihre Umrahmung falsche Überlappungen). Ausgenommen, mit Begründung:
//     · ineinander verschachtelte Elemente (ein Knopf im Link ist kein Fehler);
//     · aria-hidden: für Hilfstechnik ohne Bedienwert, also nicht Gegenstand der Prüfung;
//     · nicht sichtbare Elemente (geschlossene Menüs, zugeklappte Details, Deckkraft 0, display none);
//     · ein Knopf innerhalb seines Eingabefelds (Lupe oder Absenden im Suchfeld): zusammengesetztes Bedienelement, Absicht;
//     · Paare, bei denen nur eines im Fluss liegt und das andere fixiert oder klebend ist (ein Schwebeknopf über dem
//       Inhalt ist Absicht). Zwei fixierte oder klebende Elemente gegeneinander werden dagegen geprüft.
//     Solche fixiert-gegen-Fluss-Paare im ersten Bildschirm meldet die Prüfung getrennt als „fixiert“ (Hinweis, kein Befund).
// Die Prüfung verändert die Seite (Einblendungen stehen danach am Ende): Fotos und andere Messungen vorher machen.
// Bekannte Grenzen: Ein absolut gesetzter Text, dessen Begrenzungsbereich außerhalb des Elements liegt, wird vom Element
// nicht beschnitten, die Prüfung meldet ihn trotzdem, wenn er über die Box ragt. Ein Attrappenfall dafür fehlt. Still
// bleiben: line-clamp, dessen feste Höhe genau zwischen zwei Zeilen endet, und Inhalt, der vor dem Anfang eines
// Rollbereichs liegt (zentrierte Flex-Leiste), SVG-Text, den das svg selbst kappt, und Text, dessen Bewegung unsichtbar
// endet. Fälschlich gemeldet werden: overflow clip mit overflow-clip-margin, ein endloses Laufband und ein langes Wort in
// der letzten Zeile einer Klemme, das Chromium dort mit „…“ kürzt.
// Muster: k-aqua docs/gestaltung/werkzeuge/lib/gemein.mjs (messe), dort mit main statt body.
// Aufruf: const { sichtpruefung } = require(".../sichtpruefung.cjs"); const { abgeschnitten, ueberlappung, fixiert } = await sichtpruefung(seite);

const BEDIEN = 'a, button, input, select, textarea';
const FELDER = 'input, select, textarea';
const GRENZE = 50; // je Art höchstens so viele Einträge
const ZAHL_MAX = 1500; // Obergrenze für den Paarvergleich (O(n²))

// Läuft im Browser: alle Hilfsfunktionen stehen in dieser Funktion, weil Playwright nur ihren Quelltext überträgt.
function imBrowser({ BEDIEN, FELDER, GRENZE, ZAHL_MAX }) {
  // Eintrittsbewegungen ans Ende setzen: Vor dem Anrollen stehen sie angehalten auf Deckkraft 0, ihr Text fiele sonst aus der
  // Prüfung (gemessen auf /ratgeber: 36 von 40 Karten, weil das weiche Scrollen dem Durchrollen hinterherläuft).
  for (const bewegung of document.getAnimations()) {
    try { bewegung.finish(); } catch { /* Dauerschleife ohne Ende */ }
  }
  const eingeblendet = (el) => {
    if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    // Inhalt eines geschlossenen <details> hat ein Rechteck, ist aber nicht zu sehen (Chrome legt ihn still).
    if (el.closest('details:not([open])') && !el.closest('summary')) return false;
    const cs = getComputedStyle(el);
    return cs.visibility !== 'hidden' && cs.display !== 'none' && parseFloat(cs.opacity) > 0.05;
  };
  const sichtbar = (el) => {
    const r = el.getBoundingClientRect();
    return r.width >= 2 && r.height >= 2 && eingeblendet(el);
  };
  // Fixiert oder klebend, auch über einen Vorfahren (ein Knopf in einer fixierten Leiste).
  const festGrad = (el) => {
    for (let v = el; v; v = v.parentElement) {
      const p = getComputedStyle(v).position;
      if (p === 'fixed' || p === 'sticky') return true;
    }
    return false;
  };
  // Zustand eines Elements je Achse, einmal gelesen: Box, was sie kappt, rollt und kürzt.
  const speicher = new Map();
  const zustand = (el) => {
    if (speicher.has(el)) return speicher.get(el);
    const cs = getComputedStyle(el);
    const box = el.getBoundingClientRect();
    const kappt = !/^(inline|contents)$/.test(cs.display);
    const px = (wert) => parseFloat(wert) || 0;
    const z = {
      box, display: cs.display,
      kapptX: kappt && /hidden|clip/.test(cs.overflowX),
      kapptY: kappt && /hidden|clip/.test(cs.overflowY),
      rolltX: /auto|scroll/.test(cs.overflowX) && el.scrollWidth > el.clientWidth,
      rolltY: /auto|scroll/.test(cs.overflowY) && el.scrollHeight > el.clientHeight,
      // Rollbereich ohne Innenabstand: Der rollt mit, sein Überstand verdeckt also keinen Text.
      inhalt: {
        left: box.left + px(cs.borderLeftWidth) + px(cs.paddingLeft), right: box.right - px(cs.borderRightWidth) - px(cs.paddingRight),
        top: box.top + px(cs.borderTopWidth) + px(cs.paddingTop), bottom: box.bottom - px(cs.borderBottomWidth) - px(cs.paddingBottom),
      },
      // Im Flex- oder Grid-Behälter wirkt ellipsis nicht (der Text steht in einem anonymen Kind).
      ellipse: kappt && cs.textOverflow === 'ellipsis' && cs.overflowX !== 'visible' && !/flex|grid/.test(cs.display),
      // line-clamp wirkt nur mit display -webkit-box (Chromium rechnet es in flow-root um), nicht mit block.
      klemmt: cs.webkitLineClamp > 0 && cs.overflowY !== 'visible' && /^(flow-root|-webkit-box)$/.test(cs.display),
    };
    speicher.set(el, z);
    return z;
  };
  // Nur für Hilfstechnik (clip, clip-path) oder zugeklappt (Box unter 2 px, die ihren Inhalt kappt).
  const verbirgt = (el) => {
    const cs = getComputedStyle(el);
    const [oben, rechts, unten, links] = (cs.clip.match(/-?[\d.]+px|auto/g) || []).map(parseFloat);
    if (/absolute|fixed/.test(cs.position) && (rechts - links < 2 || unten - oben < 2)) return true;
    if (Number((/^inset\(([\d.]+)%\)$/.exec(cs.clipPath) || [])[1]) >= 50) return true;
    const { width, height } = el.getBoundingClientRect();
    return (width < 2 && cs.overflowX !== 'visible') || (height < 2 && cs.overflowY !== 'visible');
  };
  const gemerkt = new Map([[null, false]]);
  const versteckt = (el) => {
    if (!gemerkt.has(el)) gemerkt.set(el, versteckt(el.parentElement) || verbirgt(el));
    return gemerkt.get(el);
  };
  // Zeilen eines Textknotens. Senkrecht zählt die Zeilenbox (line-height), nicht die Schriftfläche: die reicht über die Zeile
  // hinaus, ohne dass Schrift abgeschnitten wird (Wortmaske der Startseite, Screenshot geprüft). Waagerecht ist die
  // Schriftfläche die Breite. Eingeschrumpft wird mittig, je halber Unterschied oben und unten.
  const zeilen = (knoten) => {
    const bereich = document.createRange();
    bereich.selectNodeContents(knoten);
    const lh = parseFloat(getComputedStyle(knoten.parentElement).lineHeight);
    return [...bereich.getClientRects()].filter((r) => r.width > 0 && r.height > 0).map((r) => {
      const rand = lh > 0 && lh < r.height ? (r.height - lh) / 2 : 0;
      return { left: r.left, right: r.right, top: r.top + rand, bottom: r.bottom - rand };
    });
  };
  // Ersetzt v den Text durch Auslassungspunkte? „teil“ ist der äußerste Nicht-Inline-Teil zwischen Text und v. Ein Inline-Block
  // wird nur ersetzt, wenn in seiner Zeile schon etwas steht; am Zeilenanfang schneidet Chromium ihn hart ab.
  const ersetzt = (v, teil) => {
    if (!teil) return true;
    if (!zustand(teil).display.startsWith('inline-')) return false;
    const k = zustand(teil).box;
    const davor = document.createRange();
    davor.setStart(v, 0);
    davor.setEndBefore(teil);
    return [...davor.getClientRects()].some((r) => r.width > 1 && r.bottom > k.top + 1 && r.top < k.bottom - 1);
  };
  // Der sichtbare Teil einer Textzeile auf dem Weg vom Text zum Element el, oder null, wenn eine Kürzung sie ganz verbirgt.
  const sichtbarerTeil = (zeile, eltern, el) => {
    const t = { ...zeile };
    const kuerze = (box, a, b) => { t[a] = Math.max(t[a], box[a]); t[b] = Math.min(t[b], box[b]); return t[a] < t[b]; };
    let teil = null;
    for (let v = eltern; ; v = v.parentElement) {
      const z = zustand(v);
      if (v !== el && z.rolltX) { t.left = z.inhalt.left; t.right = z.inhalt.right; }
      if (v !== el && z.rolltY) { t.top = z.inhalt.top; t.bottom = z.inhalt.bottom; }
      if (z.ellipse && ersetzt(v, teil) && !kuerze(z.box, 'left', 'right')) return null;
      if (z.klemmt && t.top >= z.box.bottom - 1) return null;
      if (v === el) return t;
      if (z.klemmt && !kuerze(z.box, 'top', 'bottom')) return null;
      if (!/^(inline|contents)$/.test(z.display)) teil = v;
    }
  };
  const innen = (r, s) => r.left >= s.left - 1 && r.right <= s.right + 1 && r.top >= s.top - 1 && r.bottom <= s.bottom + 1;
  const beschreibe = (el) => {
    const klasse = String(el.className).trim().split(/\s+/)[0] || '';
    const text = (el.textContent || el.value || el.placeholder || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    return `${el.tagName.toLowerCase()}${klasse ? '.' + klasse : ''} „${text}“`;
  };

  const texte = [];
  const lauf = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let knoten = lauf.nextNode(); knoten; knoten = lauf.nextNode()) {
    const eltern = knoten.parentElement;
    if (!knoten.textContent.trim() || !eingeblendet(eltern) || eltern.closest('[aria-hidden="true"]') || versteckt(eltern)) continue;
    texte.push({ eltern, zeilen: zeilen(knoten) });
  }
  const abgeschnitten = [];
  for (const el of document.body.querySelectorAll('*')) {
    if (abgeschnitten.length >= GRENZE) break;
    if (!(el instanceof HTMLElement) || el.matches(FELDER) || !sichtbar(el)) continue;
    const { box, kapptX, kapptY } = zustand(el);
    if (!kapptX && !kapptY) continue;
    const teile = texte.filter((t) => el.contains(t.eltern)).flatMap((t) => t.zeilen.map((z) => sichtbarerTeil(z, t.eltern, el))).filter(Boolean);
    // Beide Seiten: scrollWidth und scrollHeight zählen einen Überlauf nach links oder oben nicht.
    if (kapptX && teile.some((r) => r.right > box.right + 1 || r.left < box.left - 1)) abgeschnitten.push(`${beschreibe(el)} ragt seitlich über den Rand`);
    else if (kapptY && teile.some((r) => r.bottom > box.bottom + 1 || r.top < box.top - 1)) abgeschnitten.push(`${beschreibe(el)} ragt oben oder unten über den Rand`);
  }

  // Ein Bedienelement als Rechtecke: mehrzeilige Inline-Elemente zeilenweise, sonst ihre Box.
  const kaesten = [];
  for (const el of document.body.querySelectorAll(BEDIEN)) {
    if (kaesten.length >= ZAHL_MAX) break;
    if (el.closest('[aria-hidden="true"]') || !sichtbar(el)) continue;
    const rechtecke = getComputedStyle(el).display === 'inline' ? [...el.getClientRects()] : [el.getBoundingClientRect()];
    const fest = festGrad(el);
    for (const r of rechtecke) if (r.width > 2 && r.height > 2) kaesten.push({ el, r, fest });
  }
  kaesten.sort((a, b) => a.r.top - b.r.top);
  const imFeld = (feld, knopf) => feld.el.matches(FELDER) && feld.el.parentElement.contains(knopf.el) && innen(knopf.r, feld.r);
  const imErstenBildschirm = (r) => r.top < innerHeight && r.bottom > 0;
  const ueberlappung = [];
  const fixiert = [];
  for (let i = 0; i < kaesten.length && ueberlappung.length < GRENZE; i++) {
    const a = kaesten[i];
    for (let j = i + 1; j < kaesten.length; j++) {
      const b = kaesten[j];
      if (b.r.top >= a.r.bottom) break;
      if (a.el.contains(b.el) || b.el.contains(a.el) || imFeld(a, b) || imFeld(b, a)) continue;
      const breite = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
      const hoehe = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
      if (breite <= 0 || hoehe <= 0) continue;
      const kleiner = Math.min(a.r.width * a.r.height, b.r.width * b.r.height);
      if (breite * hoehe <= 0.25 * kleiner) continue;
      const beschrieben = `${beschreibe(a.el)} × ${beschreibe(b.el)}`;
      if (a.fest !== b.fest) {
        // Nur einer liegt im Fluss: der im Fluss liegende ist der Inhalt, der Schwebende darüber ist Absicht.
        const imFluss = a.fest ? b.r : a.r;
        if (imErstenBildschirm(imFluss) && fixiert.length < GRENZE) fixiert.push(beschrieben);
        continue;
      }
      ueberlappung.push(beschrieben);
      if (ueberlappung.length >= GRENZE) break;
    }
  }
  return { abgeschnitten, ueberlappung, fixiert };
}

async function sichtpruefung(seite) {
  return seite.evaluate(imBrowser, { BEDIEN, FELDER, GRENZE, ZAHL_MAX });
}

module.exports = { sichtpruefung };
