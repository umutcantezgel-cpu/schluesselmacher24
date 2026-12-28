/*
 * Spieler des Eingangsfilms (A-198): läuft als eigener Rechenfaden, damit der Film auch dann nicht ruckelt, wenn die
 * Startseite daneben noch startet. Lädt die Datei im Strom (Aufbau: _werkstatt/film/szenen3d/packen_eingang.py),
 * dekodiert mit WebCodecs und zeichnet mit WebGL auf die übergebene Leinwand. Oben im Bild steht die Farbe, unten die
 * Deckung: Wo die Türen aufgehen, scheint die echte Seite durch.
 * Meldet „bereit“ (erstes Bild steht, der Rest kommt rechtzeitig), „ende“ oder „aus“; spielt nach der Nachricht „los“.
 */
'use strict';

const MASSE = { quer: [1520, 1200], hoch: [720, 2340] };
const ARTEN = [
  ['av1', 'av01.0.12M.08'],
  ['h264', 'avc1.64002A'],
];
/** So viele fertige Bilder warten höchstens; mehr halten manche Dekodierer nicht aus. */
const VORRAT = 6;
/** Aufzug: Das Metall legt sich vom Schloss aus über die Linien (ms); so lange davon steht das erste Bild noch still. */
const AUFZUG = 640;
const STAND = 240;
/** Höhe des Schlosses im Bild (Anteil von oben), 1,25 cm über der Bildmitte. */
const SCHLOSS = { quer: 0.45, hoch: 0.469 };

const bilder = [];
let gl, uKorn, uAufzug, weit, kopf, daten, dekodierer;
let da = 0;
let naechstes = 0;
let versatz = 0;
let gemeldet = false;

function aus() {
  postMessage('aus');
  close();
}

/** Leinwand, Schattierer und Textur; Korn gegen Streifen in den dunklen Verläufen. */
function einrichten(leinwand, format) {
  const [breite, hoehe] = MASSE[format];
  const bild = (hoehe * 2) / 3;
  leinwand.width = breite;
  leinwand.height = bild;
  weit = Math.hypot(breite / bild, 1.1) / 2 + 0.1;
  gl = leinwand.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false });
  const programm = gl.createProgram();
  for (const [art, text] of [
    [gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 p;void main(){p=vec2(a.x+1.,1.-a.y)*.5;gl_Position=vec4(a,0.,1.);}'],
    [
      gl.FRAGMENT_SHADER,
      `precision highp float;varying vec2 p;uniform sampler2D b;uniform float k,u;
      const float T=${(bild / hoehe).toFixed(6)},R=${(1.5 / hoehe).toFixed(6)};
      void main(){
        vec3 f=texture2D(b,vec2(p.x,clamp(p.y*T,R,T-R))).rgb;
        float a=smoothstep(.03,.97,texture2D(b,vec2(p.x,clamp(T+p.y*(1.-T),T+R,1.-R))).r);
        float n=fract(sin(dot(gl_FragCoord.xy+k,vec2(12.9898,78.233)))*43758.5453)-.5;
        vec2 q=(p-vec2(.5,${SCHLOSS[format]}))*vec2(${(breite / bild).toFixed(4)},1.);
        float d=length(q)-u,m=1.-smoothstep(-.05,0.,d),g=exp(-d*d*(d>0.?900.:5200.))*step(u,9.);
        gl_FragColor=vec4(max(f+n*.02*a,0.)*m+vec3(1.,.5,.2)*g*.8+vec3(g*g*.5),a*m);
      }`,
    ],
  ]) {
    const teil = gl.createShader(art);
    gl.shaderSource(teil, text);
    gl.compileShader(teil);
    gl.attachShader(programm, teil);
  }
  gl.linkProgram(programm);
  gl.useProgram(programm);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(programm, 'a');
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [name, wert] of [
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
  ])
    gl.texParameteri(gl.TEXTURE_2D, name, wert);
  uKorn = gl.getUniformLocation(programm, 'k');
  uAufzug = gl.getUniformLocation(programm, 'u');
}

/** Zeichnet ein neues Bild oder das vorhandene noch einmal; `aufzug` läuft von 0 (nur Linien) bis 1 (ganz Metall). */
function zeichnen(bild, aufzug = 1) {
  if (bild) {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bild);
    gl.uniform1f(uKorn, Math.round((bild.timestamp * kopf.takt) / 1e6) % 97);
  }
  gl.uniform1f(uAufzug, aufzug < 1 ? weit * aufzug ** 1.7 - 0.06 : 99);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

/** Gibt dem Dekodierer Nachschub, soweit geladen und solange der Vorrat klein ist. */
function fuettern() {
  while (naechstes < kopf.stuecke.length && bilder.length + dekodierer.decodeQueueSize < VORRAT) {
    const ende = versatz + kopf.stuecke[naechstes];
    if (ende > da) return;
    dekodierer.decode(
      new EncodedVideoChunk({
        type: naechstes ? 'delta' : 'key',
        timestamp: Math.round((naechstes * 1e6) / kopf.takt),
        duration: Math.round(1e6 / kopf.takt),
        data: daten.subarray(versatz, ende),
      }),
    );
    versatz = ende;
    naechstes += 1;
    if (naechstes === kopf.stuecke.length) dekodierer.flush().catch(aus);
  }
}

async function laden({ leinwand, format, frist }) {
  const beginn = performance.now();
  const [codedWidth, codedHeight] = MASSE[format];
  // Die Seite selbst geht vor: Der Film lädt mit niedrigem Vorrang.
  const holen = (art, signal) => fetch(`${format}-${art}.bin`, { priority: 'low', signal });
  const einstellung = (codec) => ({ codec, codedWidth, codedHeight, optimizeForLatency: true });
  const kann = async (codec) => (await VideoDecoder.isConfigSupported(einstellung(codec)).catch(() => ({}))).supported;

  // Auf langsamen Geräten zählt jede Zehntelsekunde: Die bevorzugte Art lädt schon, während sich die Grafik einrichtet
  // und der Browser prüft, ob er sie dekodiert.
  const abbruch = new AbortController();
  const zuerst = holen(ARTEN[0][0], abbruch.signal);
  zuerst.catch(() => {});
  einrichten(leinwand, format);
  let [[, codec]] = ARTEN;
  let antwort;
  if (await kann(codec)) antwort = await zuerst;
  else {
    abbruch.abort();
    const ersatz = ARTEN[1];
    codec = ersatz[1];
    if (!(await kann(codec))) return aus();
    antwort = await holen(ersatz[0]);
  }
  if (!antwort.ok) return aus();
  const leser = antwort.body.getReader();
  const ersterByte = performance.now();
  let anfang = new Uint8Array(0);
  let bytes = 0;

  /** Reicht das Tempo, damit beim Abspielen nichts ausgeht? */
  const rest = () => (daten.length - da) / (bytes / Math.max(performance.now() - ersterByte, 1));
  const dauer = () => (kopf.stuecke.length * 1000) / kopf.takt;
  const melden = () => {
    if (gemeldet || !kopf || bilder.length < Math.min(3, kopf.stuecke.length)) return;
    if (da < daten.length && (da < daten.length * 0.3 || rest() > dauer() * 0.5)) return;
    gemeldet = true;
    // Probe, bevor der Film die Zeichnung ablöst: Steht wirklich ein Bild auf der Leinwand?
    zeichnen(bilder[0]);
    const probe = new Uint8Array(4);
    gl.readPixels(leinwand.width / 2, leinwand.height / 2, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, probe);
    if (gl.getError() || probe[3] < 250) return aus();
    zeichnen(bilder[0], 0);
    postMessage('bereit');
  };

  for (;;) {
    const { done, value } = await leser.read();
    if (done) break;
    bytes += value.length;
    if (kopf) {
      daten.set(value, da);
      da += value.length;
    } else {
      const neu = new Uint8Array(anfang.length + value.length);
      neu.set(anfang);
      neu.set(value, anfang.length);
      anfang = neu;
      const laenge = anfang.length < 4 ? Infinity : new DataView(anfang.buffer).getUint32(0, true);
      if (anfang.length < 4 + laenge) continue;
      kopf = JSON.parse(new TextDecoder().decode(anfang.subarray(4, 4 + laenge)));
      daten = new Uint8Array(kopf.stuecke.reduce((a, b) => a + b, 0));
      da = anfang.length - 4 - laenge;
      daten.set(anfang.subarray(4 + laenge));
      dekodierer = new VideoDecoder({
        output: (bild) => {
          bilder.push(bild);
          melden();
        },
        error: aus,
      });
      dekodierer.addEventListener('dequeue', fuettern);
      dekodierer.configure(einstellung(codec));
    }
    fuettern();
    melden();
    // Kommt der Film erkennbar zu spät, bricht das Laden sofort ab und gibt die Leitung für die Seite frei.
    const alter = performance.now();
    if (!gemeldet && da < daten.length && alter - ersterByte > 250 && alter - beginn + rest() - dauer() * 0.5 > frist) return aus();
  }
  melden();
}

function spielen() {
  const naechsterTakt = self.requestAnimationFrame ? (f) => self.requestAnimationFrame(f) : (f) => setTimeout(() => f(performance.now()), 16);
  const beginn = performance.now();
  let start = beginn + STAND;
  let zuletzt = beginn;
  const takt = () => {
    const jetzt = performance.now();
    const soll = Math.max(0, Math.floor(((jetzt - start) * kopf.takt) / 1000));
    const aufzug = (jetzt - beginn) / AUFZUG;
    if (soll >= kopf.stuecke.length) {
      postMessage('ende');
      return close();
    }
    let zeigen = null;
    while (bilder.length && Math.round((bilder[0].timestamp * kopf.takt) / 1e6) <= soll) {
      zeigen?.close();
      zeigen = bilder.shift();
    }
    if (zeigen) {
      zeichnen(zeigen, aufzug);
      zeigen.close();
    } else {
      if (aufzug < 1.1) zeichnen(null, aufzug);
      // Vorrat leer: Die Zeit hält an, statt Bilder zu überspringen.
      if (!bilder.length) start += jetzt - zuletzt;
    }
    zuletzt = jetzt;
    fuettern();
    naechsterTakt(takt);
  };
  takt();
}

self.onmessage = ({ data }) => {
  if (data === 'los') spielen();
  else laden(data).catch(aus);
};
