// Selbsttest der Sichtprüfung (Paket sicht, A-194 Ü3): Attrappen mit bekanntem Ergebnis, je Fall eine Zeile.
// Abgeschnittener Text (A1–A4, A7, X3, X7) und überlappende Bedienelemente (U1–U4) müssen gemeldet werden; bewusste
// Kürzungen (A5, A6), nebeneinanderliegende oder im Eingabefeld sitzende Bedienelemente (U6, U7) und mehrzeilige
// Inline-Links (U8) dürfen nicht gemeldet werden. U5 (fixierte Leiste über einem Knopf im Fluss) ist bewusst ausgenommen
// und erscheint nur als Hinweis „fixiert“. X1, X4, X5, X6 sind Fehlalarm-Attrappen (Rollbereich, Schmuck ohne Text,
// Tabelle im Rollbereich): sie dürfen nicht gemeldet werden. X2 (Text ragt aus einer h3, bleibt aber im breiten
// Vorfahren) ist sichtbar nicht abgeschnitten und darf ebenfalls nicht gemeldet werden. X8 (Wortmaske: Schriftfläche
// über einer engen Zeile, Schrift innen) darf nicht melden; X9 (enge Zeilen ragen über den Kasten) muss melden.
// Runde 4: Kürzung und Rollbereich gelten je Achse. M7–M11 und N1, N3, N5, N7, N9, N10, N12 müssen melden (die Karte schneidet eine
// gekürzte Zeile oder Rollleiste an, oder die Kürzung wirkt nicht). G3b, G3c, G5 (Schmuck unter aria-hidden, sr-only
// mit Kindelement) und N2, N4, N6, N8, N11 dürfen nicht melden. Die Fassung davor scheitert an diesen Fällen.
// Exit 0 bei Übereinstimmung, 1 bei Abweichung.
// Aufruf: NODE_PATH=/opt/node22/lib/node_modules node _werkstatt/ausbau/werkzeuge/livegang/browser/sichtpruefung-selbsttest.cjs
const { chromium } = require('playwright');
const { sichtpruefung } = require('./sichtpruefung.cjs');

const KASTEN = (inhalt) => `<!doctype html><html lang="de"><head><meta charset="utf-8"></head>` +
  `<body style="margin:8px;font:16px sans-serif">${inhalt}</body></html>`;
const ABS = 'position:absolute;display:block;';
const WORT = 'Schließanlagenberechtigungsnachweis';
const SATZ = 'Zeile eins zwei drei vier fünf sechs sieben acht neun zehn';
const ELLIPSE = 'width:120px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;';
const KLAMMER = (zeilen) => `width:120px;margin:0;display:-webkit-box;-webkit-line-clamp:${zeilen};-webkit-box-orient:vertical;overflow:hidden;`;

const FALLE = [
  { id: 'A1', titel: 'h3 mit überlangem Wort in 120-px-Box mit overflow hidden', erwartet: { abgeschnitten: true },
    html: '<div style="width:120px;overflow:hidden"><h3 style="margin:0;font-size:20px">Schließanlagenberechtigungsnachweis</h3></div>' },
  { id: 'A2', titel: 'Absätze unten abgeschnitten (Höhe 40 px, overflow hidden)', erwartet: { abgeschnitten: true },
    html: '<div style="height:40px;overflow:hidden"><p style="margin:0">Zeile eins</p><p style="margin:0">Zeile zwei</p><p style="margin:0">Zeile drei</p><p style="margin:0">Zeile vier</p></div>' },
  { id: 'A3', titel: 'nowrap-Knopf mit fester Breite in überlaufender Box', erwartet: { abgeschnitten: true },
    html: '<div style="width:100px;overflow:hidden"><button style="white-space:nowrap;width:80px;text-align:left">Sehr langer Knopftext hier</button></div>' },
  { id: 'A4', titel: 'Flex-nowrap: Geschwister laufen aus der Box', erwartet: { abgeschnitten: true },
    html: '<div style="display:flex;flex-wrap:nowrap;width:150px;overflow:hidden"><span>Eins</span><span>Zwei Schließanlagenberechtigungsnachweis</span></div>' },
  { id: 'A5', titel: 'text-overflow ellipsis: bewusste Kürzung', erwartet: {},
    html: '<div style="width:120px;overflow:hidden"><h3 style="margin:0;font-size:20px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Schließanlagenberechtigungsnachweis</h3></div>' },
  { id: 'A6', titel: 'line-clamp: bewusste Kürzung', erwartet: {},
    html: '<div style="width:120px;overflow:hidden"><p style="margin:0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore</p></div>' },
  { id: 'A7', titel: 'inline-block nowrap in überlaufender Box', erwartet: { abgeschnitten: true },
    html: '<div style="width:120px;overflow:hidden"><span style="display:inline-block;white-space:nowrap">Schließanlagenberechtigungsnachweis</span></div>' },
  { id: 'U1', titel: 'Knopf über Knopf (absolut, beide im Fluss)', erwartet: { ueberlappt: true },
    html: `<div style="position:relative;height:80px"><button style="${ABS}left:0;top:0;width:100px;height:40px">Eins</button><button style="${ABS}left:50px;top:10px;width:100px;height:40px">Zwei</button></div>` },
  { id: 'U2', titel: 'Link über Knopf (absolut)', erwartet: { ueberlappt: true },
    html: `<div style="position:relative;height:80px"><button style="${ABS}left:0;top:0;width:100px;height:40px">Knopf</button><a href="#" style="${ABS}left:50px;top:10px;width:100px;height:40px">Link</a></div>` },
  { id: 'U3', titel: 'Link über Link (absolut)', erwartet: { ueberlappt: true },
    html: `<div style="position:relative;height:80px"><a href="#" style="${ABS}left:0;top:0;width:100px;height:40px">Eins</a><a href="#" style="${ABS}left:50px;top:10px;width:100px;height:40px">Zwei</a></div>` },
  { id: 'U4', titel: 'Knopf über Auswahlfeld, nicht ganz darin', erwartet: { ueberlappt: true },
    html: `<div style="position:relative;height:80px"><select style="${ABS}left:0;top:0;width:200px;height:40px"><option>Wahl</option></select><button style="${ABS}left:150px;top:10px;width:100px;height:40px">Knopf</button></div>` },
  { id: 'U5', titel: 'fixierte Leiste über einem Knopf im Fluss (bewusst ausgenommen)', erwartet: { fixiert: true },
    html: '<div style="position:fixed;top:0;left:0;right:0;height:60px;background:#fff"><a href="#" style="display:block;height:40px">Leiste</a></div><div style="height:300px"><button style="display:block;width:200px;height:40px">Knopf im Fluss</button></div>' },
  { id: 'U6', titel: 'Knöpfe nebeneinander (berühren sich, überlappen nicht)', erwartet: {},
    html: '<div style="display:flex"><button style="width:100px;height:40px">Eins</button><button style="width:100px;height:40px">Zwei</button></div>' },
  { id: 'U7', titel: 'Knopf im Eingabefeld (Lupe)', erwartet: {},
    html: `<form><div style="position:relative;display:inline-block"><input style="width:300px;height:40px;padding-right:50px;box-sizing:border-box"><button type="button" style="${ABS}right:4px;top:4px;width:40px;height:32px">Lupe</button></div></form>` },
  { id: 'U8', titel: 'mehrzeiliger Inline-Link neben einem Link', erwartet: {},
    html: '<p style="width:150px;margin:0">Text <a href="#">ein langer Linktext, der über mehrere Zeilen umbricht und dabei lang bleibt</a> <a href="#">zweiter</a></p>' },
  { id: 'X1', titel: 'Rollbereich (overflow-x auto) mit nowrap-Text in überlaufender Karte, Inhalt per Rollen erreichbar', erwartet: {},
    html: '<div style="width:200px;overflow:hidden;border:1px solid"><div style="overflow-x:auto"><p style="white-space:nowrap;margin:0">Ein sehr langer Text in einer waagerecht rollbaren Leiste ohne Umbruch</p></div></div>' },
  { id: 'X2', titel: 'Text ragt aus einer h3, der Vorfahr ist breit genug (sichtbar, nicht abgeschnitten)', erwartet: {},
    html: '<div style="width:400px;overflow:hidden"><h3 style="width:120px;margin:0">Schließanlagenberechtigungsnachweis</h3></div>' },
  { id: 'X3', titel: 'h3 mit span und Langwort in 120-px-Box', erwartet: { abgeschnitten: true },
    html: '<div style="width:120px;overflow:hidden"><h3 style="margin:0"><span>Schließanlagenberechtigungsnachweis</span></h3></div>' },
  { id: 'X4', titel: 'Karte overflow hidden, dekorativer absoluter Punkt ohne Text außerhalb, Text passt', erwartet: {},
    html: '<div style="width:200px;overflow:hidden"><div style="position:relative">Kurzer Text<span aria-hidden="true" style="position:absolute;left:260px;top:0;width:10px;height:10px;background:red"></span></div></div>' },
  { id: 'X5', titel: '::after-Schmuck außerhalb der Karte, Text passt', erwartet: {},
    html: '<style>.k{position:relative}.k::after{content:"";position:absolute;left:100%;top:0;width:80px;height:10px;background:red}</style><div style="width:200px;overflow:hidden"><p class="k" style="margin:0;width:150px">Kurzer Text</p></div>' },
  { id: 'X6', titel: 'Tabelle in overflow-x auto in Karte overflow hidden', erwartet: {},
    html: '<div style="width:220px;overflow:hidden"><div style="overflow-x:auto"><table><tr><td style="white-space:nowrap">Spalte eins lang lang</td><td style="white-space:nowrap">Spalte zwei lang lang</td></tr></table></div></div>' },
  { id: 'X7', titel: 'Text vertikal in fester Höhe, Vorfahr kappt', erwartet: { abgeschnitten: true },
    html: '<div style="height:30px;overflow:hidden"><h3 style="height:20px;margin:0">Zeile eins<br>Zeile zwei<br>Zeile drei</h3></div>' },
  { id: 'X8', titel: 'Wortmaske: Schriftfläche reicht über eine enge Zeile, die Schrift liegt innen (darf nicht melden)', erwartet: {},
    html: '<div style="height:50px;overflow:hidden"><span style="display:inline-block;font-size:40px;line-height:40px;vertical-align:bottom">Wobei</span></div>' },
  { id: 'X9', titel: 'Zeilen mit line-height 12 px, vier Zeilen in 30 px hohem Kasten (soll melden)', erwartet: { abgeschnitten: true },
    html: '<div style="height:30px;overflow:hidden"><p style="margin:0;font-size:16px;line-height:12px">Zeile eins<br>Zeile zwei<br>Zeile drei<br>Zeile vier</p></div>' },
  { id: 'M7', titel: 'line-clamp mit Langwort: waagerecht hart abgeschnitten', erwartet: { abgeschnitten: true },
    html: `<p style="${KLAMMER(2)}">${WORT} und mehr</p>` },
  { id: 'M8', titel: 'line-clamp 3 in 40 px hoher Karte: die Karte kappt die dritte Zeile', erwartet: { abgeschnitten: true },
    html: `<div style="height:40px;overflow:hidden"><p style="${KLAMMER(3)}">${SATZ}</p></div>` },
  { id: 'M9', titel: 'ellipsis-Zeile in 8 px hoher Karte: senkrecht abgeschnitten', erwartet: { abgeschnitten: true },
    html: '<div style="height:8px;overflow:hidden"><h3 style="margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Kurzer Titel</h3></div>' },
  { id: 'M10', titel: 'overflow-x auto in 30 px hoher Karte: senkrecht rollt nichts', erwartet: { abgeschnitten: true },
    html: '<div style="height:30px;overflow:hidden"><div style="overflow-x:auto"><p style="margin:0">Zeile eins<br>Zeile zwei<br>Zeile drei</p></div></div>' },
  { id: 'M11', titel: 'ellipsis, Inline-Block am Zeilenanfang: ohne Auslassungspunkte abgeschnitten', erwartet: { abgeschnitten: true },
    html: `<div style="${ELLIPSE}"><span style="display:inline-block">${WORT}</span></div>` },
  { id: 'G3b', titel: 'Wasserzeichen-Ziffer unter aria-hidden, bewusst angeschnitten', erwartet: {},
    html: '<div style="position:relative;width:240px;height:120px;overflow:hidden"><p style="margin:0">Kurzer Text</p><span aria-hidden="true" style="position:absolute;right:-50px;bottom:-60px;font-size:140px;line-height:1;opacity:.1">24</span></div>' },
  { id: 'G3c', titel: 'Schmuck-SVG unter aria-hidden mit Beschriftung', erwartet: {},
    html: '<div style="width:200px;height:120px;overflow:hidden"><svg aria-hidden="true" width="400" height="200" viewBox="0 0 400 200"><text x="260" y="40" font-size="16">Ø 30 mm</text></svg></div>' },
  { id: 'G5', titel: 'sr-only mit Kindelement am rechten Kartenrand', erwartet: {},
    html: '<style>.sr{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap}</style><div style="width:200px;overflow:hidden;text-align:right"><a href="#">Mehr<span class="sr"><span>über die Schließanlage und den Sicherungsschein lesen</span></span></a></div>' },
  { id: 'N1', titel: 'Rollleiste breiter als die Karte: ihr Ende ist nie erreichbar', erwartet: { abgeschnitten: true },
    html: `<div style="width:200px;overflow:hidden"><div style="overflow-x:auto;width:400px;white-space:nowrap">${WORT} ${WORT}</div></div>` },
  { id: 'N2', titel: 'Rollleiste ragt nur mit ihrem Innenabstand über die Karte', erwartet: {},
    html: '<div style="width:200px;overflow:hidden"><div style="margin:0 -16px;padding:0 16px;display:flex;gap:8px;overflow-x:auto"><span style="flex:0 0 150px">Kachel eins</span><span style="flex:0 0 150px">Kachel zwei</span></div></div>' },
  { id: 'N3', titel: 'ellipsis, Text im Blockkind: Auslassung wirkt nicht', erwartet: { abgeschnitten: true },
    html: `<div style="${ELLIPSE}"><p style="margin:0">${WORT}</p></div>` },
  { id: 'N4', titel: 'ellipsis, Inline-Block hinter Text wird durch Auslassungspunkte ersetzt', erwartet: {},
    html: `<div style="${ELLIPSE}">Modell <span style="display:inline-block">${WORT}</span></div>` },
  { id: 'N5', titel: 'line-clamp 3 mit 40 px Höhe am selben Element: dritte Zeile durchschnitten', erwartet: { abgeschnitten: true },
    html: `<p style="${KLAMMER(3)}height:40px">${SATZ}</p>` },
  { id: 'N6', titel: 'zugeklappter Bereich (Höhe 0) in kappender Karte', erwartet: {},
    html: `<div style="width:120px;overflow:hidden">Frage<div style="height:0;overflow:hidden"><p style="margin:0">${SATZ}</p></div></div>` },
  { id: 'N7', titel: 'Hülle mit Höhe 0 ohne Kappung, die Karte kappt den sichtbaren Text', erwartet: { abgeschnitten: true },
    html: '<div style="height:20px;overflow:hidden"><div style="height:0">Zeile eins<br>Zeile zwei</div></div>' },
  { id: 'N8', titel: 'line-clamp 2, Langwort erst in einer verborgenen Zeile', erwartet: {},
    html: `<p style="${KLAMMER(2)}">Zeile eins zwei drei vier fünf sechs ${WORT}</p>` },
  { id: 'N9', titel: 'ellipsis am Flex-Behälter: Auslassung wirkt nicht', erwartet: { abgeschnitten: true },
    html: `<div style="${ELLIPSE}display:flex">${WORT}</div>` },
  { id: 'N10', titel: 'clip mit echter Fläche versteckt nichts', erwartet: { abgeschnitten: true },
    html: `<div style="position:relative;width:120px;height:20px;overflow:hidden"><span style="${ABS}clip:rect(0,300px,20px,0);white-space:nowrap">${WORT}</span></div>` },
  { id: 'N11', titel: 'overflow auto größer als die Karte, Inhalt passt: nichts rollt, der Text ist ganz zu sehen', erwartet: {},
    html: '<div style="width:200px;height:40px;overflow:hidden"><div style="overflow:auto;width:400px;height:80px">Kurzer Text</div></div>' },
  { id: 'N12', titel: 'Eintrittsbewegung wartet noch (Deckkraft 0), daneben eine Dauerschleife: der Endzustand zählt', erwartet: { abgeschnitten: true },
    html: `<style>@keyframes ein{from{opacity:0}}@keyframes puls{50%{opacity:.5}}</style><i style="animation:puls 1s infinite">Puls</i><div style="width:120px;overflow:hidden;animation:ein 1s both paused">${WORT}</div>` },
];

const NAMEN = { abgeschnitten: 'abgeschnitten', ueberlappt: 'überlappt', fixiert: 'Hinweis fixiert' };

(async () => {
  const browser = await chromium.launch();
  let abweichungen = 0;
  // Schließen auch bei einem Fehler: Ein offener Browser hielte den Lauf (und tore.sh) für immer an.
  try {
    const seite = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    for (const f of FALLE) {
      await seite.setContent(KASTEN(f.html));
      const gefunden = await sichtpruefung(seite);
      const sicht = { abgeschnitten: gefunden.abgeschnitten.length > 0, ueberlappt: gefunden.ueberlappung.length > 0, fixiert: gefunden.fixiert.length > 0 };
      const passt = Object.keys(sicht).every((k) => sicht[k] === Boolean(f.erwartet[k]));
      if (!passt) abweichungen++;
      const liste = (k) => ({ abgeschnitten: gefunden.abgeschnitten, ueberlappt: gefunden.ueberlappung, fixiert: gefunden.fixiert })[k];
      const erwartet = Object.keys(f.erwartet).map((k) => NAMEN[k]).join(', ') || 'nichts';
      const ist = Object.keys(sicht).filter((k) => sicht[k]).map((k) => NAMEN[k]).join(', ') || 'nichts';
      console.log(`${passt ? 'ok  ' : 'ABW '} ${f.id} ${f.titel} · erwartet: ${erwartet} · gemeldet: ${ist}`);
      for (const k of Object.keys(sicht).filter((x) => sicht[x])) liste(k).forEach((t) => console.log(`       ${NAMEN[k]}: ${t}`));
    }
  } finally {
    await browser.close();
  }
  console.log(`\nSelbsttest Sichtprüfung: ${FALLE.length - abweichungen} von ${FALLE.length} Fällen wie erwartet, ${abweichungen} Abweichungen`);
  process.exitCode = abweichungen ? 1 : 0;
})().catch((e) => { console.error(e); process.exitCode = 1; });
