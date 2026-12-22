import type PDFDocument from 'pdfkit';

/*
 * Ausfüllbare Felder eines PDF-Blatts (REQ-37): Textfeld und Ankreuzfeld als AcroForm. pdfkit legt mit `formText`
 * und `formCheckbox` weder einen Kurzhinweis noch einen Platz im Strukturbaum noch ein Kreuz an; deshalb entsteht
 * das Feld hier als Anmerkung mit eigenem Aussehen. Jedes Feld steht als `Form` im Strukturbaum und nennt
 * Vorleseprogrammen seinen Namen (`TU`). Eingaben laufen in Helvetica: Die eingebettete Teilschrift enthält nur die
 * Zeichen des Blatts.
 */

type Dokument = InstanceType<typeof PDFDocument>;
type Struktur = ReturnType<Dokument['struct']>;
type Verweis = ReturnType<Dokument['ref']>;

/** Kante eines Ankreuzfelds in Punkt. */
export const KREUZ_KANTE = 12;
const SCHRIFTGROESSE = 10;

/** Was die Typen von pdfkit nicht zeigen: aktuelle Schrift, Formularverzeichnis, Anmerkungen der Seite. */
interface Intern {
  _font: { id: string };
  _root: { data: { AcroForm: { data: { Fields: Verweis[]; NeedAppearances?: boolean } } } };
  page: { annotations: Verweis[] };
  annotate(x: number, y: number, breite: number, hoehe: number, angaben: Record<string, unknown>): void;
}

export class Formularfelder {
  private readonly schrift: string;
  private readonly leer: Verweis;
  private readonly kreuz: Verweis;

  constructor(private readonly doc: Dokument) {
    doc.font('Helvetica').initForm();
    this.schrift = this.intern()._font.id;
    // Leere Textfelder zeigen nichts, Ankreuzfelder bringen ihr Aussehen mit: Der Betrachter zeichnet beim Öffnen nichts neu.
    delete this.intern()._root.data.AcroForm.data.NeedAppearances;
    this.leer = this.aussehen('');
    const [von, bis] = [2.5, KREUZ_KANTE - 2.5];
    this.kreuz = this.aussehen(`1.75 w 1 J ${von} ${von} m ${bis} ${bis} l ${von} ${bis} m ${bis} ${von} l S`);
  }

  private intern(): Intern {
    return this.doc as unknown as Intern;
  }

  private aussehen(inhalt: string): Verweis {
    const bild = this.doc.ref({ Type: 'XObject', Subtype: 'Form', BBox: [0, 0, KREUZ_KANTE, KREUZ_KANTE], Resources: {} });
    bild.end(inhalt || ' ');
    return bild;
  }

  /** Einzeiliges Textfeld. */
  text(name: string, x: number, y: number, breite: number, hoehe: number, eltern: Struktur): void {
    this.anlegen(name, x, y, breite, hoehe, eltern, { FT: 'Tx', DA: new String(`/${this.schrift} ${SCHRIFTGROESSE} Tf 0 g`) });
  }

  /** Ankreuzfeld; `x` und `y` sind die linke obere Ecke. */
  ankreuzen(name: string, x: number, y: number, eltern: Struktur): void {
    this.anlegen(name, x, y, KREUZ_KANTE, KREUZ_KANTE, eltern, {
      FT: 'Btn',
      V: 'Off',
      AS: 'Off',
      AP: { N: { Ja: this.kreuz, Off: this.leer } },
    });
  }

  private anlegen(name: string, x: number, y: number, breite: number, hoehe: number, eltern: Struktur, art: Record<string, unknown>): void {
    const element = this.doc.struct('Form');
    eltern.add(element);
    // F 4: Das Feld erscheint auch im Druck.
    const angaben = { ...art, Subtype: 'Widget', F: 4, T: new String(name), TU: new String(name), structParent: element };
    const intern = this.intern();
    intern.annotate(x, y, breite, hoehe, angaben);
    element.end();
    intern._root.data.AcroForm.data.Fields.push(intern.page.annotations[intern.page.annotations.length - 1]);
  }
}
