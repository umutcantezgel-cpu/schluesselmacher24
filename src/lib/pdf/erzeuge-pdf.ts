import PDFDocument from 'pdfkit';

import type { Blatt, BlattAbschnitt, BlattBild, BlattTabelle, BlattZeile } from './blatt';
import { Formularfelder, KREUZ_KANTE } from './formularfelder';
import { SCHRIFTEN, laeufe, schriftDaten, type Schnitt } from './schriften';

/*
 * Renderer für Blätter als PDF (A-004): die einzige Stelle, die pdfkit kennt. Ein Wechsel der
 * Bibliothek betrifft nur diese Datei. A4 hoch, IBM Plex Sans, Farben aus den Tokens
 * (`PDF_FARBEN`, geprüft gegen globals.css), Fußzeile mit Seitenzahl auf jeder Seite. Getaggt (M6): Überschriften,
 * Absätze, Tabellen und Bilder stehen im Strukturbaum; Linien, Flächen, Kopf und Fuß sind Artefakte.
 */

/** Hex-Werte der Tokens --foreground, --foreground-muted, --border, --primary, --surface-muted und der Grafikfarbe des Markenblaus. */
export const PDF_FARBEN = {
  text: '#192133',
  leise: '#4f5a6d',
  linie: '#dae2ec',
  primaer: '#123780',
  /* die „24“ der Wortmarke (Grafikfarbe `accent` des Markenblaus) */
  marke: '#2e62c9',
  flaeche: '#f2f6fb',
} as const;

const SEITE = { breite: 595.28, hoehe: 841.89, rand: 48, oben: 54, unten: 62 };
const INHALT = SEITE.breite - 2 * SEITE.rand;
const ZEILENABSTAND = 1.6;
/** Breite des Adressfelds (Begleitschein, zum Ausschneiden oder Abschreiben). */
const ADRESSFELD_BREITE = 260;
/** Höhe eines Textfelds in „Ihre Angaben“ (REQ-37). */
const FELD_HOEHE = 18;

type Dokument = InstanceType<typeof PDFDocument>;
type Struktur = ReturnType<Dokument['struct']>;
interface Fontkit {
  hasGlyphForCodePoint(cp: number): boolean;
  glyphForCodePoint(cp: number): { advanceWidth: number; bbox: unknown };
  characterSet: number[];
}

/**
 * Textebene (E5-PRUEFER-01): fontkit legt jede Glyphe beim ersten Zugriff in einen Zwischenspeicher
 * und behält die Zeichen dieses ersten Zugriffs. Liest `lesbar` die Umrisse eines zusammengesetzten
 * Umlauts (ü aus u und Trema), entsteht die Glyphe „u“ dabei ohne Zeichen, und jedes spätere u
 * fehlte in der Zuordnung zum Text (ToUnicode leer, „Ha stür“ beim Kopieren). Deshalb werden alle
 * Glyphen der Schrift zuerst über ihr Zeichen angelegt, bevor irgendetwas sie liest.
 */
function zeichenVorbelegen(font: Fontkit): void {
  for (const cp of font.characterSet) font.glyphForCodePoint(cp);
}

/**
 * fontkit kann in den Teilschriften manche leeren Glyphen nicht lesen (etwa das Leerzeichen in
 * Plex Mono und latin-ext: „Offset is outside the bounds“). Solche Zeichen gelten als nicht
 * vorhanden und laufen in der nächsten Schrift der Liste.
 */
function lesbar(font: Fontkit, cp: number): boolean {
  try {
    const glyphe = font.glyphForCodePoint(cp);
    return Number.isFinite(glyphe.advanceWidth) && glyphe.bbox !== undefined;
  } catch {
    return false;
  }
}

export interface PdfOptionen {
  /** Ströme komprimieren (Standard ja; Tests lesen den Text unkomprimiert). */
  komprimieren?: boolean;
}

export async function erzeugePdf(blatt: Blatt, { komprimieren = true }: PdfOptionen = {}): Promise<Buffer> {
  const doc: Dokument = new PDFDocument({
    size: 'A4',
    margins: { top: SEITE.oben, bottom: SEITE.unten, left: SEITE.rand, right: SEITE.rand },
    bufferPages: true,
    compress: komprimieren,
    pdfVersion: '1.7',
    tagged: true,
    lang: 'de-DE',
    displayTitle: true,
    info: {
      Title: blatt.titel,
      Author: 'SCHLÜSSELMACHER24',
      Subject: blatt.betreff ?? 'Vorgangsblatt',
      Creator: 'SCHLÜSSELMACHER24',
      Producer: 'SCHLÜSSELMACHER24',
      CreationDate: blatt.stand,
      ModDate: blatt.stand,
    },
  });
  const teile: Buffer[] = [];
  const fertig = new Promise<Buffer>((ok, fehler) => {
    doc.on('data', (stueck: Buffer) => teile.push(stueck));
    doc.on('end', () => ok(Buffer.concat(teile)));
    doc.on('error', fehler);
  });

  const abdeckung = new Map<string, Fontkit>();
  for (const datei of Object.values(SCHRIFTEN).flat()) {
    if (abdeckung.has(datei.name)) continue;
    doc.registerFont(datei.name, await schriftDaten(datei.datei));
    doc.font(datei.name);
    const font = (doc as unknown as { _font: { font: Fontkit } })._font.font;
    zeichenVorbelegen(font);
    abdeckung.set(datei.name, font);
  }
  const merk = new Map<string, boolean>();
  const hat = (schrift: string, cp: number) => {
    const schluessel = `${schrift}:${cp}`;
    let ja = merk.get(schluessel);
    if (ja === undefined) {
      const font = abdeckung.get(schrift);
      ja = font ? font.hasGlyphForCodePoint(cp) && lesbar(font, cp) : false;
      merk.set(schluessel, ja);
    }
    return ja;
  };

  const wurzel = doc.struct('Document');
  doc.addStructure(wurzel);
  const r = new Zeichner(doc, hat, wurzel);
  r.kopf(blatt);
  r.zeilen(blatt.kopf);
  for (const abschnitt of blatt.abschnitte) r.abschnitt(abschnitt);
  wurzel.end();
  r.fuss(blatt.fuss);
  doc.end();
  return fertig;
}

interface Stil {
  schnitt?: Schnitt;
  groesse?: number;
  farbe?: string;
  breite?: number;
  ausrichtung?: 'left' | 'right';
}

class Zeichner {
  private formular?: Formularfelder;

  constructor(
    private readonly doc: Dokument,
    private readonly hat: (schrift: string, cp: number) => boolean,
    private readonly wurzel: Struktur,
  ) {}

  /** Neues Strukturelement unter `eltern`, etwa eine Tabelle oder Tabellenzeile. */
  private gruppe(typ: string, eltern: Struktur = this.wurzel): Struktur {
    const element = this.doc.struct(typ);
    eltern.add(element);
    return element;
  }

  /** Was `malen` zeichnet, wird Inhalt eines Strukturelements (Tag) unter `eltern`. */
  private tag(typ: string, malen: () => void, eltern: Struktur = this.wurzel, alt?: string): void {
    const element = this.doc.struct(typ, alt ? { alt } : {});
    eltern.add(element);
    element.add(malen);
    element.end();
  }

  /** Schmuck ohne eigenen Inhalt; Vorleseprogramme überspringen ihn. Nie innerhalb von `tag` aufrufen. */
  private artefakt(malen: () => void): void {
    this.doc.markContent('Artifact');
    malen();
    this.doc.endMarkedContent();
  }

  private unten(): number {
    return SEITE.hoehe - SEITE.unten;
  }

  /** Neue Seite, wenn `hoehe` nicht mehr passt. */
  private platz(hoehe: number): void {
    if (this.doc.y + hoehe > this.unten()) {
      this.doc.addPage();
      this.doc.y = SEITE.oben;
    }
  }

  private teile(schnitt: Schnitt): string[] {
    return SCHRIFTEN[schnitt].map((s) => s.name);
  }

  hoehe(text: string, { schnitt = 'normal', groesse = 10, breite = INHALT }: Stil = {}): number {
    // Gemessen wird mit der ersten Schrift; Zeichen aus anderen Teilen zählen als „n“ (ähnliche Breite),
    // denn die erste Schrift kann sie nicht lesen (etwa das geschützte Leerzeichen in Plex Mono).
    const erste = this.teile(schnitt)[0];
    const ersatz = laeufe(text, this.teile(schnitt), this.hat)
      .map((l) => (l.schrift === erste ? l.text : l.text.replace(/[^\n]/g, 'n')))
      .join('');
    this.doc.font(erste).fontSize(groesse);
    return this.doc.heightOfString(ersatz || ' ', { width: breite, lineGap: ZEILENABSTAND });
  }

  schreibe(text: string, x: number, y: number, { schnitt = 'normal', groesse = 10, farbe = PDF_FARBEN.text, breite = INHALT, ausrichtung = 'left' }: Stil = {}): void {
    const liste = laeufe(text || ' ', this.teile(schnitt), this.hat);
    this.doc.fontSize(groesse).fillColor(farbe);
    liste.forEach((lauf, i) => {
      this.doc.font(lauf.schrift);
      const optionen = { width: breite, align: ausrichtung, lineGap: ZEILENABSTAND, continued: i < liste.length - 1 };
      if (i === 0) this.doc.text(lauf.text, x, y, optionen);
      else this.doc.text(lauf.text, optionen);
    });
  }

  /** Formularfelder des Blatts; entstehen erst mit dem ersten Feld, Blätter ohne Felder bleiben unverändert. */
  private felder(): Formularfelder {
    this.formular ??= new Formularfelder(this.doc);
    return this.formular;
  }

  /** Textfeld mit heller Fläche und Schreiblinie, damit es auch gedruckt als Feld zu erkennen ist. */
  private textfeld(name: string, x: number, y: number, breite: number, hoehe: number, eltern: Struktur): void {
    this.artefakt(() => {
      this.doc.rect(x, y, breite, hoehe).fillColor(PDF_FARBEN.flaeche).fill();
      this.doc.moveTo(x, y + hoehe).lineTo(x + breite, y + hoehe).lineWidth(0.75).strokeColor(PDF_FARBEN.leise).stroke();
    });
    this.felder().text(name, x + 3, y, breite - 6, hoehe, eltern);
  }

  private kreuzfeld(name: string, x: number, y: number, eltern: Struktur): void {
    this.artefakt(() => this.doc.rect(x, y, KREUZ_KANTE, KREUZ_KANTE).lineWidth(0.75).strokeColor(PDF_FARBEN.leise).stroke());
    this.felder().ankreuzen(name, x, y, eltern);
  }

  private linie(y: number, farbe: string = PDF_FARBEN.linie, staerke = 0.75): void {
    this.artefakt(() => this.doc.moveTo(SEITE.rand, y).lineTo(SEITE.rand + INHALT, y).lineWidth(staerke).strokeColor(farbe).stroke());
  }

  kopf(blatt: Blatt): void {
    const y = SEITE.oben;
    const stand = blatt.standOhneZeit
      ? `Stand ${blatt.stand.toLocaleDateString('de-DE', { timeZone: 'Europe/Berlin', dateStyle: 'medium' })}`
      : `Stand ${blatt.stand.toLocaleString('de-DE', { timeZone: 'Europe/Berlin', dateStyle: 'medium', timeStyle: 'short' })} Uhr`;
    this.artefakt(() => {
      this.doc.font(this.teile('fett')[0]).fontSize(12).fillColor(PDF_FARBEN.text);
      this.doc.text('SCHLÜSSELMACHER', SEITE.rand, y, { continued: true, lineBreak: false });
      this.doc.fillColor(PDF_FARBEN.marke).text('24', { continued: false, lineBreak: false });
    });
    this.tag('P', () => this.schreibe(stand, SEITE.rand, y + 2, { groesse: 8.5, farbe: PDF_FARBEN.leise, ausrichtung: 'right' }));
    this.linie(y + 22, PDF_FARBEN.primaer, 1.5);
    const art = blatt.titel.replace(blatt.nummer, '').trim() || 'Vorgangsblatt';
    this.tag('P', () => this.schreibe(art, SEITE.rand, y + 34, { schnitt: 'fett', groesse: 9, farbe: PDF_FARBEN.leise }));
    this.tag('H1', () => this.schreibe(blatt.nummer, SEITE.rand, y + 47, { schnitt: 'mono', groesse: 17 }));
    // Eine lange Nummer (etwa der Titel einer Anleitung) bricht um und schiebt den Rest nach unten.
    this.doc.y = Math.max(y + 78, y + 47 + this.hoehe(blatt.nummer, { schnitt: 'mono', groesse: 17 }) + 4);
  }

  zeilen(zeilen: BlattZeile[], { breiteName = 0.32 }: { breiteName?: number } = {}): void {
    const nameBreite = INHALT * breiteName;
    const wertBreite = INHALT - nameBreite - 8;
    for (const zeile of zeilen.filter((z) => z.wert !== '' || z.feld)) {
      if (zeile.feld) {
        this.zeileMitFeld(zeile.name, zeile.feld, nameBreite, wertBreite);
        continue;
      }
      const schnitt: Schnitt = zeile.mono ? 'mono' : zeile.betont ? 'fett' : 'normal';
      const h = Math.max(this.hoehe(zeile.name, { groesse: 8.5, breite: nameBreite }), this.hoehe(zeile.wert, { schnitt, breite: wertBreite }));
      this.platz(h + 6);
      const y = this.doc.y;
      this.tag('P', () => {
        this.schreibe(zeile.name, SEITE.rand, y + 1, { groesse: 8.5, farbe: PDF_FARBEN.leise, breite: nameBreite });
        this.schreibe(zeile.wert, SEITE.rand + nameBreite + 8, y, { schnitt, breite: wertBreite });
      });
      this.doc.y = y + h + 3;
      this.linie(this.doc.y);
      this.doc.y += 3;
    }
  }

  private zeileMitFeld(beschriftung: string, name: string, nameBreite: number, wertBreite: number): void {
    this.platz(FELD_HOEHE + 5);
    const y = this.doc.y;
    const absatz = this.gruppe('P');
    this.tag('Span', () => this.schreibe(beschriftung, SEITE.rand, y + 4, { breite: nameBreite }), absatz);
    this.textfeld(name, SEITE.rand + nameBreite + 8, y, wertBreite, FELD_HOEHE, absatz);
    absatz.end();
    this.doc.y = y + FELD_HOEHE + 5;
  }

  /** Höhe des ersten Inhalts eines Abschnitts, damit die Überschrift nie allein am Seitenende steht. */
  private ersteHoehe(abschnitt: BlattAbschnitt): number {
    if (abschnitt.tabelle) {
      const t = abschnitt.tabelle;
      const erste = t.zeilen[0] ?? [];
      return 18 + Math.max(16, t.zeilenHoehe ?? 0, ...erste.map((text, i) => this.hoehe(text, { breite: t.breiten[i] * INHALT - 6 }))) + 6;
    }
    const zeile = abschnitt.zeilen?.find((z) => z.wert !== '' || z.feld);
    if (zeile) return this.hoehe(zeile.wert, { breite: INHALT * 0.68 - 8 }) + 6;
    if (abschnitt.text) return this.hoehe(abschnitt.text) + 4;
    if (abschnitt.adressfeld) return this.adresszeilen(abschnitt.adressfeld).hoehe + 14;
    return INHALT * 0.25 + 28;
  }

  private titel(titel: string, folgt = 0): void {
    this.platz(30 + folgt);
    this.doc.y += 10;
    const y = this.doc.y;
    this.tag('H2', () => this.schreibe(titel, SEITE.rand, y, { schnitt: 'fett', groesse: 11.5 }));
    this.doc.y += 4;
    this.linie(this.doc.y, PDF_FARBEN.text, 0.75);
    this.doc.y += 6;
  }

  abschnitt(abschnitt: BlattAbschnitt): void {
    this.titel(abschnitt.titel, this.ersteHoehe(abschnitt));
    if (abschnitt.zeilen?.length) this.zeilen(abschnitt.zeilen);
    if (abschnitt.tabelle) this.tabelle(abschnitt.tabelle);
    if (abschnitt.tabelle?.felder) this.doc.y += 3;
    if (abschnitt.text) {
      const h = this.hoehe(abschnitt.text);
      this.platz(h + 4);
      const y = this.doc.y;
      this.tag('P', () => this.schreibe(abschnitt.text ?? '', SEITE.rand, y, { farbe: PDF_FARBEN.leise }));
      this.doc.y = y + h + 4;
    }
    if (abschnitt.bilder?.length) this.bilder(abschnitt.bilder);
    if (abschnitt.adressfeld?.length) this.adressfeld(abschnitt.adressfeld);
  }

  /**
   * Zeilen des Adressfelds mit gemessener Höhe: Eine lange Zeile (etwa ein Firmenname mit Inhaber)
   * bricht um und schiebt die folgenden nach unten, statt sie zu überdecken (E6-OPUS-02).
   */
  private adresszeilen(zeilen: string[]): { stile: Stil[]; abstaende: number[]; hoehe: number } {
    const stile = zeilen.map((_, i): Stil => ({ schnitt: i === 0 ? 'fett' : 'normal', groesse: 13, breite: ADRESSFELD_BREITE - 28 }));
    const abstaende = zeilen.map((zeile, i) => Math.max(19, this.hoehe(zeile, stile[i]) + 3));
    return { stile, abstaende, hoehe: 24 + abstaende.reduce((a, b) => a + b, 0) };
  }

  private adressfeld(zeilen: string[]): void {
    const { stile, abstaende, hoehe } = this.adresszeilen(zeilen);
    this.platz(hoehe + 10);
    const y = this.doc.y + 4;
    this.artefakt(() => {
      this.doc.save();
      this.doc.rect(SEITE.rand, y, ADRESSFELD_BREITE, hoehe).dash(4, { space: 3 }).lineWidth(1).strokeColor(PDF_FARBEN.leise).stroke();
      this.doc.restore();
    });
    let zeileY = y + 12;
    this.tag('P', () =>
      zeilen.forEach((zeile, i) => {
        this.schreibe(zeile, SEITE.rand + 14, zeileY, stile[i]);
        zeileY += abstaende[i];
      }),
    );
    this.doc.y = y + hoehe + 8;
  }

  private tabelle(t: BlattTabelle): void {
    const breiten = t.breiten.map((anteil) => anteil * INHALT);
    const xs = breiten.map((_, i) => SEITE.rand + breiten.slice(0, i).reduce((a, b) => a + b, 0));
    const zelle = (text: string, i: number, y: number, stil: Stil) =>
      this.schreibe(text, xs[i], y, { ...stil, breite: breiten[i] - 6, ausrichtung: t.rechts?.includes(i) ? 'right' : 'left' });
    const kopfStil: Stil = { schnitt: 'fett', groesse: 8.5, farbe: PDF_FARBEN.leise };
    // Nur Blätter mit Feldern haben mehrzeilige Spaltenköpfe („Not- und Gefahrenfunktion“); sonst feste Höhe.
    const kopfHoehe = t.felder ? Math.max(...t.kopf.map((text, i) => this.hoehe(text, { ...kopfStil, breite: breiten[i] - 6 }))) + 3 : 14;
    const ersteZeile = Math.max(16, t.zeilenHoehe ?? 0, ...(t.zeilen[0] ?? []).map((text, i) => this.hoehe(text, { breite: breiten[i] - 6 })));
    const tabelle = this.gruppe('Table');
    /** Der Kopf steht einmal im Strukturbaum; auf Folgeseiten wiederholt er sich als Artefakt. */
    const kopf = (wiederholt = false) => {
      this.platz(kopfHoehe + 4 + ersteZeile + 6);
      const y = this.doc.y;
      if (wiederholt) this.artefakt(() => t.kopf.forEach((text, i) => zelle(text, i, y, kopfStil)));
      else {
        const reihe = this.gruppe('TR', tabelle);
        t.kopf.forEach((text, i) => this.tag('TH', () => zelle(text, i, y, kopfStil), reihe));
        reihe.end();
      }
      this.doc.y = y + kopfHoehe;
      this.linie(this.doc.y);
      this.doc.y += 3;
    };
    kopf();
    for (const zeile of t.zeilen) {
      const h = Math.max(t.zeilenHoehe ?? 0, ...zeile.map((text, i) => this.hoehe(text, { breite: breiten[i] - 6 })));
      if (this.doc.y + h + 6 > this.unten()) {
        this.doc.addPage();
        this.doc.y = SEITE.oben;
        kopf(true);
      }
      const y = this.doc.y;
      const reihe = this.gruppe('TR', tabelle);
      zeile.forEach((text, i) => {
        const feld = t.felder?.[i];
        if (!feld) {
          this.tag('TD', () => zelle(text, i, y + (t.felder ? 3 : 0), {}), reihe);
          return;
        }
        const name = `${t.kopf[0]} ${zeile[0]}, ${t.kopf[i]}`;
        const td = this.gruppe('TD', reihe);
        if (feld === 'text') this.textfeld(name, xs[i], y, breiten[i] - 6, h, td);
        else this.kreuzfeld(name, xs[i], y + (h - KREUZ_KANTE) / 2, td);
        td.end();
      });
      reihe.end();
      this.doc.y = y + h + 3;
      this.linie(this.doc.y);
      this.doc.y += 3;
    }
    tabelle.end();
    if (t.summen?.length) {
      for (const summe of t.summen) {
        this.platz(18);
        const y = this.doc.y;
        const schnitt: Schnitt = summe.betont ? 'fett' : 'normal';
        this.tag('P', () => {
          this.schreibe(summe.name, SEITE.rand, y, { schnitt, breite: INHALT - 110 });
          this.schreibe(summe.wert, SEITE.rand + INHALT - 110, y, { schnitt, breite: 110 - 6, ausrichtung: 'right' });
        });
        this.doc.y = y + 16;
      }
    }
  }

  private bilder(bilder: BlattBild[]): void {
    const spalten = 3;
    const abstand = 12;
    const w = (INHALT - abstand * (spalten - 1)) / spalten;
    const h = w * 0.75;
    for (let i = 0; i < bilder.length; i += spalten) {
      this.platz(h + 28);
      const y = this.doc.y + 4;
      bilder.slice(i, i + spalten).forEach((bild, j) => {
        const x = SEITE.rand + j * (w + abstand);
        this.artefakt(() => this.doc.rect(x, y, w, h).fillColor(PDF_FARBEN.flaeche).fill());
        this.tag(
          'Figure',
          () => {
            try {
              this.doc.image(Buffer.from(bild.daten), x, y, { fit: [w, h], align: 'center', valign: 'center' });
            } catch {
              this.schreibe('Vorschau nicht lesbar', x + 8, y + h / 2 - 6, { groesse: 8.5, farbe: PDF_FARBEN.leise, breite: w - 16 });
            }
          },
          this.wurzel,
          `Foto ${bild.name}`,
        );
        this.tag('P', () => this.schreibe(bild.name, x, y + h + 4, { groesse: 8, farbe: PDF_FARBEN.leise, breite: w }));
      });
      this.doc.y = y + h + 22;
    }
  }

  /** Fußzeile mit Seitenzahl auf jeder Seite (nach dem Inhalt, über die gepufferten Seiten). */
  fuss(text: string): void {
    const bereich = this.doc.bufferedPageRange();
    for (let i = bereich.start; i < bereich.start + bereich.count; i += 1) {
      this.doc.switchToPage(i);
      const rand = this.doc.page.margins.bottom;
      this.doc.page.margins.bottom = 0;
      const y = SEITE.hoehe - SEITE.unten + 22;
      this.linie(y - 6);
      this.artefakt(() => {
        this.schreibe(text, SEITE.rand, y, { groesse: 7.5, farbe: PDF_FARBEN.leise, breite: INHALT - 80 });
        this.schreibe(`Seite ${i + 1} von ${bereich.count}`, SEITE.rand + INHALT - 80, y, { groesse: 7.5, farbe: PDF_FARBEN.leise, breite: 80, ausrichtung: 'right' });
      });
      this.doc.page.margins.bottom = rand;
    }
  }
}
