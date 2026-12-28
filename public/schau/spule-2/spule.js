/*
 * Spielt alle Filme an der Hand (A-200) in einem eigenen Rechenfaden: Laden, Dekodieren, weiches Nachlaufen und Malen
 * bremsen das Blättern der Seite nicht mehr, und die Seite bremst die Filme nicht. Die Filme liegen als Datei daneben
 * (Aufbau: _werkstatt/film/szenen3d/packen_spule.py): kurze Gruppen von Bildern, jede beginnt mit einem Vollbild. So
 * läuft der Film in beide Richtungen, und jede Stelle ist nach höchstens einer Gruppe da.
 * Nachrichten an die Spule tragen ihre Nummer `id`. Zurück kommen „bild“ (das erste Bild steht) und „aus“.
 */
'use strict';

/** Der Film läuft der Hand weich nach: So viele Millisekunden, bis rund zwei Drittel des Weges geschafft sind. */
const TRAEGE = 67;
/** So viele fertige Bilder liegen höchstens bereit; mehr halten manche Dekodierer nicht aus. */
const VORRAT = 8;
/** So viele Bilder holt die Spule in Laufrichtung voraus. */
const VORAUS = 3;
/** Eilt die Hand um mehr als so viele Bilder je Takt, holt die Spule nur Vollbilder: Dazwischen sieht ohnehin niemand hin. */
const EILE = 2;
/** Hält der Dekodierer ein Bild so lange zurück (ms), wird er geleert; danach gehen die wartenden Bilder zurück. */
const GEDULD = 90;

const spulen = new Map();
const naechsterTakt = self.requestAnimationFrame ? (f) => self.requestAnimationFrame(f) : (f) => setTimeout(() => f(performance.now()), 16);
let laeuft = false;

function wecke() {
  if (laeuft) return;
  laeuft = true;
  naechsterTakt(takt);
}

function takt() {
  laeuft = false;
  const jetzt = performance.now();
  let weiter = false;
  for (const spule of spulen.values()) weiter = spule.schritt(jetzt) || weiter;
  if (weiter) wecke();
}

/** Malt freigestellte Filme: oben im Bild die Farbe, unten die Deckung. */
function freiMalen(leinwand, bildHoehe, hoehe) {
  const gl = leinwand.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false });
  const programm = gl.createProgram();
  const rand = (1.5 / hoehe).toFixed(6);
  for (const [art, text] of [
    [gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 p;void main(){p=vec2(a.x+1.,1.-a.y)*.5;gl_Position=vec4(a,0.,1.);}'],
    [
      gl.FRAGMENT_SHADER,
      `precision highp float;varying vec2 p;uniform sampler2D b;const float T=${(bildHoehe / hoehe).toFixed(6)},R=${rand};
      void main(){
        vec3 f=texture2D(b,vec2(p.x,clamp(p.y*T,R,T-R))).rgb;
        float a=smoothstep(.03,.97,texture2D(b,vec2(p.x,clamp(T+p.y*(1.-T),T+R,1.-R))).r);
        gl_FragColor=vec4(min(f,vec3(a)),a);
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
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(gl.getAttribLocation(programm, 'a'), 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const name of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, name, gl.CLAMP_TO_EDGE);
  for (const name of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, name, gl.LINEAR);
  return (bild) => {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bild);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

/** AV1 ist kleiner und feiner, H.264 kann fast jedes Gerät in der Hardware: Schwache Geräte bekommen, was sie nicht anstrengt. */
async function waehle(arten) {
  const kann = async (art) => (await VideoDecoder.isConfigSupported(einstellung(art)).catch(() => ({}))).supported;
  const leicht = async (art) => {
    const video = { contentType: `video/mp4; codecs="${art.codec}"`, width: art.breite, height: art.hoehe, bitrate: 6e6, framerate: 60 };
    const urteil = await navigator.mediaCapabilities?.decodingInfo({ type: 'file', video }).catch(() => null);
    return !urteil || (urteil.smooth && urteil.powerEfficient);
  };
  const [av1, h264] = arten;
  const av1Geht = await kann(av1);
  if (av1Geht && (await leicht(av1))) return av1;
  if (await kann(h264)) return h264;
  return av1Geht ? av1 : null;
}

const einstellung = ({ codec, breite, hoehe }) => ({ codec, codedWidth: breite, codedHeight: hoehe, optimizeForLatency: true });

class Spule {
  constructor({ id, leinwand, adresse, arten, frei, weich, wo }) {
    Object.assign(this, { id, leinwand, adresse, arten, frei, weich, soll: wo, ist: wo });
    this.hand = -1;
    this.richtung = 1;
    this.eilt = false;
    this.gemalt = -1;
    this.zuletzt = 0;
    this.nah = false;
    /** Fertige Bilder und Bilder, die gerade dekodiert werden, je Nummer. */
    this.offen = new Map();
    this.unterwegs = new Map();
    this.daten = null;
    /** Zahl der vollständig geladenen Bilder und Zeiger des Dekodierers; -1: Er braucht zuerst ein Vollbild. */
    this.bis = 0;
    this.zeiger = -1;
  }

  aus() {
    postMessage({ id: this.id, was: 'aus' });
    this.ende();
  }

  naehe(nah) {
    this.nah = nah;
    if (!nah) return this.ruhe();
    if (!this.laedt) this.laedt = this.lade().catch(() => this.aus());
    wecke();
  }

  /** Weit weg: Dekodierer und fertige Bilder gehen zurück, die geladene Datei bleibt. */
  ruhe() {
    if (this.dekodierer && this.dekodierer.state !== 'closed') this.dekodierer.close();
    this.dekodierer = null;
    for (const bild of this.offen.values()) bild.close();
    this.offen.clear();
    this.unterwegs.clear();
    this.zeiger = -1;
  }

  ende() {
    this.nah = false;
    this.abbruch?.abort();
    this.ruhe();
    spulen.delete(this.id);
  }

  async lade() {
    this.art = await waehle(this.arten);
    if (!this.art) return this.aus();
    this.abbruch = new AbortController();
    const antwort = await fetch(`${this.adresse}-${this.art.name}.bin`, { signal: this.abbruch.signal });
    if (!antwort.ok) return this.aus();
    const leser = antwort.body.getReader();
    let anfang = new Uint8Array(0);
    let da = 0;
    const melde = () => {
      while (this.bis < this.anzahl && this.lage[this.bis + 1] <= da) this.bis += 1;
      wecke();
    };
    for (;;) {
      const { done, value } = await leser.read();
      if (done) break;
      if (this.daten) {
        this.daten.set(value, da);
        da += value.length;
      } else {
        const neu = new Uint8Array(anfang.length + value.length);
        neu.set(anfang);
        neu.set(value, anfang.length);
        anfang = neu;
        const laenge = anfang.length < 4 ? Infinity : new DataView(anfang.buffer).getUint32(0, true);
        if (anfang.length < 4 + laenge) continue;
        const kopf = JSON.parse(new TextDecoder().decode(anfang.subarray(4, 4 + laenge)));
        this.anzahl = kopf.stuecke.length;
        this.gruppe = kopf.gruppe;
        this.lage = [0];
        for (const stueck of kopf.stuecke) this.lage.push(this.lage.at(-1) + stueck);
        this.leinwand.width = kopf.breite;
        this.leinwand.height = kopf.bild;
        if (this.frei) this.male = freiMalen(this.leinwand, kopf.bild, kopf.hoehe);
        else {
          const stift = this.leinwand.getContext('2d', { alpha: false });
          this.male = (bild) => stift.drawImage(bild, 0, 0);
        }
        this.daten = new Uint8Array(this.lage.at(-1));
        this.daten.set(anfang.subarray(4 + laenge));
        da = anfang.length - 4 - laenge;
      }
      melde();
    }
    if (this.bis < this.anzahl) this.aus();
  }

  /** Ein Takt; `true`, solange der Film der Hand noch nachläuft. */
  schritt(jetzt) {
    const vergangen = Math.min(100, jetzt - this.zuletzt);
    this.zuletzt = jetzt;
    if (!this.nah) return false;
    const rest = this.soll - this.ist;
    this.ist = !this.weich || Math.abs(rest) < 0.0006 ? this.soll : this.ist + rest * (1 - Math.exp(-vergangen / TRAEGE));
    if (!this.bis) return this.ist !== this.soll;
    const hand = Math.min(this.bis - 1, Math.round(this.ist * (this.anzahl - 1)));
    this.eilt = this.hand >= 0 && Math.abs(hand - this.hand) > EILE;
    if (hand !== this.hand) {
      this.richtung = hand < this.hand ? -1 : 1;
      this.hand = hand;
    }
    this.zeige();
    if (this.nah) this.fuettere(jetzt);
    return this.ist !== this.soll || !this.offen.has(this.hand);
  }

  /** Malt das fertige Bild, das der Hand am nächsten liegt; das allererste erst, wenn es das richtige ist. */
  zeige() {
    let wahl = -1;
    for (const i of this.offen.keys()) if (wahl < 0 || Math.abs(i - this.hand) < Math.abs(wahl - this.hand)) wahl = i;
    const erstes = this.gemalt < 0;
    if (wahl < 0 || wahl === this.gemalt || (erstes ? Math.abs(wahl - this.hand) > 1 : Math.abs(wahl - this.hand) >= Math.abs(this.gemalt - this.hand))) return;
    try {
      this.male(this.offen.get(wahl));
    } catch {
      return this.aus();
    }
    this.gemalt = wahl;
    if (erstes) postMessage({ id: this.id, was: 'bild' });
  }

  fuettere(jetzt) {
    if (!this.dekodierer) {
      this.dekodierer = new VideoDecoder({ output: (bild) => this.nimm(bild), error: () => this.nah && this.aus() });
      this.dekodierer.configure(einstellung(this.art));
    }
    this.gedulde(jetzt);
    if (this.dekodierer.decodeQueueSize > VORAUS) return;
    // Gebraucht wird die Stelle der Hand, danach die nächsten in Laufrichtung; in Eile geht es von Vollbild zu Vollbild.
    const weite = this.eilt ? this.gruppe : 1;
    const start = Math.round(this.hand / weite) * weite;
    for (let weit = 0; weit <= VORAUS; weit++) {
      const i = start + weit * weite * this.richtung;
      if (i < 0 || i >= this.bis) return;
      if (this.offen.has(i) || this.unterwegs.has(i)) continue;
      const voll = i - (i % this.gruppe);
      const ab = this.zeiger < voll || this.zeiger > i ? voll : this.zeiger;
      for (let k = ab; k <= i; k++) {
        this.unterwegs.set(k, jetzt);
        this.dekodierer.decode(new EncodedVideoChunk({ type: k % this.gruppe ? 'delta' : 'key', timestamp: k * 1000, data: this.daten.subarray(this.lage[k], this.lage[k + 1]) }));
      }
      this.zeiger = i + 1;
      return;
    }
  }

  /** Manche Dekodierer geben das letzte Bild erst nach dem Leeren heraus oder stocken, bis Bilder zurückgehen. */
  gedulde(jetzt) {
    const seit = this.unterwegs.size ? jetzt - Math.min(...this.unterwegs.values()) : 0;
    if (seit < GEDULD || this.leert) return;
    if (seit > GEDULD * 3) {
      for (const bild of this.offen.values()) bild.close();
      this.offen.clear();
    }
    if (this.dekodierer.decodeQueueSize) return;
    const geleert = () => {
      this.leert = false;
      wecke();
    };
    this.leert = true;
    this.zeiger = -1;
    this.dekodierer.flush().then(geleert, geleert);
  }

  nimm(bild) {
    const i = Math.round(bild.timestamp / 1000);
    this.unterwegs.delete(i);
    this.offen.get(i)?.close();
    this.offen.set(i, bild);
    // Zuerst geht zurück, was am weitesten weg ist; hinter der Laufrichtung zählt doppelt.
    const weit = (k) => {
      const vor = (k - this.hand) * this.richtung;
      return vor < 0 ? vor * -2 : vor;
    };
    while (this.offen.size > VORRAT) {
      const fern = [...this.offen.keys()].reduce((a, k) => (weit(k) > weit(a) ? k : a));
      this.offen.get(fern).close();
      this.offen.delete(fern);
    }
    wecke();
  }
}

self.onmessage = ({ data }) => {
  if (data.leinwand) spulen.set(data.id, new Spule(data));
  const spule = spulen.get(data.id);
  if (!spule) return;
  if (data.ende) return spule.ende();
  if (data.wo !== undefined) spule.soll = data.wo;
  if (data.nah !== undefined && data.nah !== spule.nah) spule.naehe(data.nah);
  wecke();
};
