import type { StaticImageData } from 'next/image';
import bildA01 from './aufgaben/sm24-a01-aufgabe-autoschluessel.webp';
import bildA02 from './aufgaben/sm24-a02-aufgabe-schluessel-nach-code.webp';
import bildA03 from './aufgaben/sm24-a03-aufgabe-zylinder.webp';
import bildA04 from './aufgaben/sm24-a04-aufgabe-schliessanlage.webp';
import bildA05 from './aufgaben/sm24-a05-aufgabe-zutritt.webp';
import bildA06 from './aufgaben/sm24-a06-aufgabe-einschicken.webp';
import bildB01 from './baender/sm24-b01-band-hausverwaltung.webp';
import bildB02 from './baender/sm24-b02-band-beratung.webp';
import bildB04 from './baender/sm24-b04-band-service.webp';
import bildB05 from './baender/sm24-b05-band-fehlerseite.webp';
import bildC01 from './karten/sm24-c01-karte-schliessanlage.webp';
import bildC02 from './karten/sm24-c02-karte-zylinder.webp';
import bildC03 from './karten/sm24-c03-karte-zutritt.webp';
import bildC04 from './karten/sm24-c04-karte-autoschluessel-anfrage.webp';
import bildC05 from './karten/sm24-c05-karte-code.webp';
import bildC06 from './karten/sm24-c06-karte-sicherheitscheck.webp';
import bildDe01 from './illustrationen/sm24-de01-schluessel-einschicken.webp';
import bildDe02 from './illustrationen/sm24-de02-schluessel-fertigen.webp';
import bildDe03 from './illustrationen/sm24-de03-versand.webp';
import bildDe04 from './illustrationen/sm24-de04-beratung.webp';
import bildDe05 from './illustrationen/sm24-de05-schluessel-nach-code.webp';
import bildDe06 from './illustrationen/sm24-de06-zylinder-messen.webp';
import bildDe07 from './illustrationen/sm24-de07-warenkorb-leer.webp';
import bildDe08 from './illustrationen/sm24-de08-keine-treffer.webp';
import bildDe09 from './illustrationen/sm24-de09-nicht-gefunden.webp';
import bildDe10 from './illustrationen/sm24-de10-nachweis.webp';
import bildDeH2 from './kopf/sm24-deh2-gleichschliessend.webp';
import bildDeH3 from './kopf/sm24-deh3-schliessanlagen.webp';
import bildDeH4 from './kopf/sm24-deh4-zutritt.webp';
import bildDeH5 from './kopf/sm24-deh5-tuer.webp';
import bildDeH6 from './kopf/sm24-deh6-querriegel.webp';
import bildDeH7 from './kopf/sm24-deh7-empfang.webp';
import bildE01 from './beispiele/sm24-e01-schluessel-schritt2.webp';
import bildE02 from './beispiele/sm24-e02-schluessel-schritt3.webp';
import bildE03 from './beispiele/sm24-e03-schluessel-schritt4.webp';
import bildE04 from './beispiele/sm24-e04-autoschluessel-schritt2.webp';
import bildE05 from './beispiele/sm24-e05-autoschluessel-schritt3.webp';
import bildE06 from './beispiele/sm24-e06-autoschluessel-schritt4.webp';
import bildF02 from './fahrzeugklassen/sm24-f02-klasse-motorrad.webp';
import bildF03 from './fahrzeugklassen/sm24-f03-klasse-roller.webp';
import bildF04 from './fahrzeugklassen/sm24-f04-klasse-e-scooter.webp';
import bildF05 from './fahrzeugklassen/sm24-f05-klasse-seniorenmobil.webp';
import bildF06 from './fahrzeugklassen/sm24-f06-klasse-fahrrad.webp';
import bildH01 from './hero/sm24-h01-hero-haustuer-blaue-stunde.webp';
import bildH02 from './hero/sm24-h02-hero-schluesselfraese.webp';
import bildH03 from './hero/sm24-h03-hero-schluessel-stillleben.webp';
import bildK01 from './kategorien/sm24-k01-kategorie-schluessel-nach-code.webp';
import bildK02 from './kategorien/sm24-k02-kategorie-schluessel-nach-vorlage.webp';
import bildK03 from './kategorien/sm24-k03-kategorie-autoschluessel.webp';
import bildK04 from './kategorien/sm24-k04-kategorie-gehaeuse.webp';
import bildK05 from './kategorien/sm24-k05-kategorie-gehaeuse-reparatur.webp';
import bildK06 from './kategorien/sm24-k06-kategorie-customizing.webp';
import bildK07 from './kategorien/sm24-k07-kategorie-gleichschliessende-zylinder.webp';
import bildK08 from './kategorien/sm24-k08-kategorie-schliessanlagen.webp';
import bildK09 from './kategorien/sm24-k09-kategorie-zutritt.webp';
import bildK10 from './kategorien/sm24-k10-kategorie-panikschloesser.webp';
import bildK11 from './kategorien/sm24-k11-kategorie-tuergarnituren.webp';
import bildK12 from './kategorien/sm24-k12-kategorie-sicherheitsbeschlaege.webp';
import bildK13 from './kategorien/sm24-k13-kategorie-schliesstechnik.webp';
import bildK14 from './kategorien/sm24-k14-kategorie-sicherheitstechnik.webp';
import bildK15 from './kategorien/sm24-k15-schluesselart-mechanisch.webp';
import bildK16 from './kategorien/sm24-k16-schluesselart-funk.webp';
import bildK17 from './kategorien/sm24-k17-schluesselart-klapp.webp';
import bildK18 from './kategorien/sm24-k18-schluesselart-keyless.webp';
import bildK19 from './kategorien/sm24-k19-zylinder-doppel.webp';
import bildK20 from './kategorien/sm24-k20-zylinder-knauf.webp';
import bildK21 from './kategorien/sm24-k21-zylinder-halb.webp';
import bildK22 from './kategorien/sm24-k22-profilzylinder-lieferumfang.webp';
import bildK23 from './kategorien/sm24-k23-profilzylinder-wendeschluessel.webp';
import bildK24 from './kategorien/sm24-k24-elektronischer-zylinder.webp';
import bildK25 from './kategorien/sm24-k25-fenster-zusatzschloss.webp';
import bildK26 from './kategorien/sm24-k26-vorhangschloss-messing.webp';
import bildK27 from './kategorien/sm24-k27-schluesseltresor.webp';
import bildK28 from './kategorien/sm24-k28-tuerschlossantrieb.webp';
import bildK29 from './kategorien/sm24-k29-einsteckschloss-buntbart.webp';
import bildK30 from './kategorien/sm24-k30-mehrfachverriegelung.webp';
import bildK32 from './kategorien/sm24-k32-kastenzusatzschloss.webp';
import bildK33 from './kategorien/sm24-k33-bandseitensicherung.webp';
import bildK34 from './kategorien/sm24-k34-tuerschliesser-oben.webp';
import bildK35 from './kategorien/sm24-k35-bodentuerschliesser.webp';
import bildK37 from './kategorien/sm24-k37-panikstange.webp';
import bildK40 from './kategorien/sm24-k40-wechselgarnitur.webp';
import bildK41 from './kategorien/sm24-k41-schutzbeschlag.webp';
import bildK42 from './kategorien/sm24-k42-elektronischer-beschlag.webp';
import bildK43 from './kategorien/sm24-k43-motorschloss.webp';
import bildK44 from './kategorien/sm24-k44-tueroeffner.webp';
import bildK45 from './kategorien/sm24-k45-kategorie-einsteckschloesser.webp';
import bildK46 from './kategorien/sm24-k46-kategorie-zusatzschloesser.webp';
import bildK47 from './kategorien/sm24-k47-kategorie-tuerschliesser.webp';
import bildK48 from './kategorien/sm24-k48-kategorie-vorhangschloesser.webp';
import bildK49 from './kategorien/sm24-k49-kategorie-schluesseltresore.webp';
import bildK50 from './kategorien/sm24-k50-code-haustuer.webp';
import bildK51 from './kategorien/sm24-k51-code-briefkasten.webp';
import bildK52 from './kategorien/sm24-k52-code-vorhangschloss.webp';
import bildK53 from './kategorien/sm24-k53-code-spind.webp';
import bildK54 from './kategorien/sm24-k54-panikschloss-einsteckschloss.webp';
import bildK55 from './kategorien/sm24-k55-vorhaengeschloss-halbzylinder.webp';
import bildK56 from './kategorien/sm24-k56-stulpschrauben-neu.webp';
import bildK57 from './kategorien/sm24-k57-aufmass-zeichen.webp';
import bildL01 from './leistungen/sm24-l01-autoschluessel-schluesselarten.webp';
import bildL02 from './leistungen/sm24-l02-autoschluessel-transponder.webp';
import bildL03 from './leistungen/sm24-l03-autoschluessel-rohlinge.webp';
import bildL04 from './leistungen/sm24-l04-autoschluessel-funkschluessel.webp';
import bildL05 from './leistungen/sm24-l05-autoschluessel-funkschluessel-aufbau.webp';
import bildL06 from './leistungen/sm24-l06-autoschluessel-kopieren.webp';
import bildL07 from './leistungen/sm24-l07-autoschluessel-kopieren-vergleich.webp';
import bildL08 from './leistungen/sm24-l08-autoschluessel-nachmachen.webp';
import bildL09 from './leistungen/sm24-l09-autoschluessel-programmieren.webp';
import bildL10 from './leistungen/sm24-l10-autoschluessel-bart-fraesen.webp';
import bildL11 from './leistungen/sm24-l11-autoschluessel-schluesselverlust.webp';
import bildL12 from './leistungen/sm24-l12-autoschluessel-smart-key.webp';
import bildL13 from './leistungen/sm24-l13-autoschluessel-notschluessel.webp';
import bildL14 from './leistungen/sm24-l14-autoschluessel-fahrzeugoeffnung.webp';
import bildL15 from './leistungen/sm24-l15-vorlage-transponder.webp';
import bildL16 from './leistungen/sm24-l16-kopf-schluessel-nach-code.webp';
import bildL17 from './leistungen/sm24-l17-kopf-schluessel-nach-vorlage.webp';
import bildL18 from './leistungen/sm24-l18-kopf-schluessel-einschicken.webp';
import bildL19 from './leistungen/sm24-l19-kopf-gleichschliessende-zylinder.webp';
import bildL21 from './leistungen/sm24-l21-zutritt-zylinder-transponder.webp';
import bildL22 from './leistungen/sm24-l22-zutritt-hotelflur.webp';
import bildL23 from './leistungen/sm24-l23-zutritt-rezeption.webp';
import bildL24 from './leistungen/sm24-l24-zutritt-klinik.webp';
import bildL25 from './leistungen/sm24-l25-zutritt-verwaltung.webp';
import bildL26 from './leistungen/sm24-l26-zutritt-gewerbe.webp';
import bildL28 from './leistungen/sm24-l28-sicherheitstechnik-hauseingang.webp';
import bildL29 from './leistungen/sm24-l29-vor-ort-zylindertausch.webp';
import bildL30 from './leistungen/sm24-l30-tuer-profilzylinder.webp';
import bildL31 from './leistungen/sm24-l31-tuer-einsteckschloss.webp';
import bildL32 from './leistungen/sm24-l32-tuer-mehrfachverriegelung.webp';
import bildL33 from './leistungen/sm24-l33-tuer-schutzbeschlag.webp';
import bildL34 from './leistungen/sm24-l34-tuer-zusatzschloss.webp';
import bildL35 from './leistungen/sm24-l35-tuer-tuerschliesser.webp';
import bildL36 from './leistungen/sm24-l36-tuer-panik-fluchttuer.webp';
import bildL37 from './leistungen/sm24-l37-tuer-reparatur.webp';
import bildL38 from './leistungen/sm24-l38-tuer-beratung.webp';
import bildL39 from './leistungen/sm24-l39-tuer-montage.webp';
import bildL40 from './leistungen/sm24-l40-sicherheit-video.webp';
import bildL41 from './leistungen/sm24-l41-sicherheit-alarm.webp';
import bildL42 from './leistungen/sm24-l42-sicherheit-aussenhaut.webp';
import bildL43 from './leistungen/sm24-l43-sicherheit-mechanisch.webp';
import bildL44 from './leistungen/sm24-l44-sicherheit-smart.webp';
import bildL46 from './leistungen/sm24-l46-sicherheit-konzept.webp';
import bildL47 from './leistungen/sm24-l47-kopf-motorrad.webp';
import bildL48 from './leistungen/sm24-l48-kopf-roller.webp';
import bildL49 from './leistungen/sm24-l49-kopf-e-scooter.webp';
import bildL50 from './leistungen/sm24-l50-kopf-seniorenmobil.webp';
import bildL51 from './leistungen/sm24-l51-kopf-fahrrad.webp';
import bildL52 from './leistungen/sm24-l52-kopf-gehaeuse.webp';
import bildL53 from './leistungen/sm24-l53-kopf-customizing.webp';
import bildL54 from './leistungen/sm24-l54-kopf-marken.webp';
import bildL55 from './leistungen/sm24-l55-zutritt-hotel-wellness.webp';
import bildL56 from './leistungen/sm24-l56-zutritt-pflege-tuer.webp';
import bildL57 from './leistungen/sm24-l57-zutritt-verwaltung-technikraum.webp';
import bildL58 from './leistungen/sm24-l58-zutritt-gewerbe-halle.webp';
import bildL59 from './leistungen/sm24-l59-code-praegeflaeche.webp';
import bildL60 from './leistungen/sm24-l60-code-briefkasten-innen.webp';
import bildL61 from './leistungen/sm24-l61-foto-spitze-von-vorn.webp';
import bildL62 from './leistungen/sm24-l62-sicherungskarte-beide-seiten.webp';
import bildL63 from './leistungen/sm24-l63-zylinder-aussen.webp';
import bildL64 from './leistungen/sm24-l64-zylinder-schnitt.webp';
import bildL67 from './leistungen/sm24-l67-schluesselrohling.webp';
import bildL68 from './leistungen/sm24-l68-schluessel-nach-rang.webp';
import bildL70 from './leistungen/sm24-l70-foto-seite-1.webp';
import bildL71 from './leistungen/sm24-l71-foto-seite-2.webp';
import bildR01 from './ratgeber/sm24-r01-ratgeber-autoschluessel-verloren.webp';
import bildR02 from './ratgeber/sm24-r02-ratgeber-kopie-programmierung.webp';
import bildR03 from './ratgeber/sm24-r03-ratgeber-zylinder-messen.webp';
import bildR04 from './ratgeber/sm24-r04-ratgeber-schliessanlage.webp';
import bildR05 from './ratgeber/sm24-r05-ratgeber-schluesselcode.webp';
import bildR06 from './ratgeber/sm24-r06-ratgeber-einbruchschutz.webp';
import bildR07 from './ratgeber/sm24-r07-ratgeber-wohnung-verloren.webp';
import bildR08 from './ratgeber/sm24-r08-ratgeber-mechanisch-elektronisch.webp';
import bildR09 from './ratgeber/sm24-r09-tutorial-schluessel-fotografieren.webp';
import bildR10 from './ratgeber/sm24-r10-tutorial-autoschluessel-fotografieren.webp';
import bildR11 from './ratgeber/sm24-r11-tutorial-fahrzeugschein.webp';
import bildR12 from './ratgeber/sm24-r12-tutorial-schluessel-nach-code.webp';
import bildR13 from './ratgeber/sm24-r13-tutorial-einschicken.webp';
import bildR14 from './ratgeber/sm24-r14-tutorial-profilzylinder-messen.webp';
import bildR15 from './ratgeber/sm24-r15-tutorial-not-gefahrenfunktion.webp';
import bildR16 from './ratgeber/sm24-r16-tutorial-gleichschliessend.webp';
import bildR17 from './ratgeber/sm24-r17-tutorial-hs-ghs.webp';
import bildR18 from './ratgeber/sm24-r18-tutorial-gehaeuseumbau.webp';

/* ==========================================================================
   Bildregister des Fusionslaufs (F5).

   Diese Datei wird von `_werkstatt/ausbau/werkzeuge/bilder-einlesen.mjs` erzeugt: Je freigegebenem Bild
   ein Eintrag mit statischem Import des WebP-Masters aus `src/bilder/<ordner>/` (Dokument 17, Abschnitt 5.6).
   Bildstellen holen Bilder nur von hier; fehlt eine ID, zeigt der Bildrahmen seinen Platzhalter (F3, B6).
   Von Hand nur die Typen ändern, nie die Einträge.
   ========================================================================== */

/** Ein freigegebenes Bild mit Master im Repository. */
export interface BildEintrag {
  /** Bild-ID nach auftraege.csv bzw. GEMINI-DESIGNELEMENTE.md, z. B. `A01`, `K07`, `DE-04`, `DE-H1`. */
  id: string;
  /** Statischer Import des WebP-Masters; Next ermittelt daraus Breite, Höhe und Unschärfe-Platzhalter. */
  datei: StaticImageData;
  /** Hochformat für schmale Fenster (nur Köpfe H01 bis H03 und DE-H1 bis DE-H5). */
  mobil?: StaticImageData;
  /** Pfad des Masters im Repository, z. B. `src/bilder/aufgaben/sm24-a01-aufgabe-autoschluessel.webp`. */
  pfad: string;
  /** Breite des Masters in Pixeln. */
  breite: number;
  /** Höhe des Masters in Pixeln. */
  hoehe: number;
  /** Alt-Text aus auftraege.csv, nur das Bild beschrieben, ohne Zusatz in Klammern (Fusionslauf). */
  alt: string;
  /** Produkt-Symbolbild (Familie K) oder eigenes 3D-Studiobild (DE-H6, DE-H7; E-19): Am Bild steht „Symbolbild“. */
  symbolbild: boolean;
}

/** Alle freigegebenen Bilder nach ID. */
export const BILDREGISTER: Readonly<Record<string, BildEintrag>> = {
  A01: {
    id: 'A01',
    datei: bildA01,
    pfad: 'src/bilder/aufgaben/sm24-a01-aufgabe-autoschluessel.webp',
    breite: 704,
    hoehe: 704,
    alt: 'Zeichnung eines Klapp-Funkschlüssels mit ausgeklapptem Bart und eines kleinen Transponderchips',
    symbolbild: false,
  },
  A02: {
    id: 'A02',
    datei: bildA02,
    pfad: 'src/bilder/aufgaben/sm24-a02-aufgabe-schluessel-nach-code.webp',
    breite: 704,
    hoehe: 704,
    alt: 'Zeichnung zweier flacher Möbelschlüssel an einem kleinen Ring, einer mit orangem Kunststoffkopf',
    symbolbild: false,
  },
  A03: {
    id: 'A03',
    datei: bildA03,
    pfad: 'src/bilder/aufgaben/sm24-a03-aufgabe-zylinder.webp',
    breite: 704,
    hoehe: 704,
    alt: 'Zeichnung eines Profil-Doppelzylinders mit zwei gleichen Schlüsseln davor',
    symbolbild: false,
  },
  A04: {
    id: 'A04',
    datei: bildA04,
    pfad: 'src/bilder/aufgaben/sm24-a04-aufgabe-schliessanlage.webp',
    breite: 704,
    hoehe: 704,
    alt: 'Zeichnung eines Mehrfamilienhaus-Modells mit einem Schlüsselring mit vier Zylinderschlüsseln davor',
    symbolbild: false,
  },
  A05: {
    id: 'A05',
    datei: bildA05,
    pfad: 'src/bilder/aufgaben/sm24-a05-aufgabe-zutritt.webp',
    breite: 704,
    hoehe: 704,
    alt: 'Zeichnung eines digitalen Knaufzylinders aus Edelstahl neben einem Transponder-Anhänger',
    symbolbild: false,
  },
  A06: {
    id: 'A06',
    datei: bildA06,
    pfad: 'src/bilder/aufgaben/sm24-a06-aufgabe-einschicken.webp',
    breite: 704,
    hoehe: 704,
    alt: 'Zeichnung einer gepolsterten Versandtasche, auf der ein Hausschlüssel liegt',
    symbolbild: false,
  },
  B01: {
    id: 'B01',
    datei: bildB01,
    pfad: 'src/bilder/baender/sm24-b01-band-hausverwaltung.webp',
    breite: 1600,
    hoehe: 1200,
    alt: 'Geöffneter Schlüsselschrank aus Holz und Weiß mit Schlüsseln an hellen Anhängern',
    symbolbild: false,
  },
  B02: {
    id: 'B02',
    datei: bildB02,
    pfad: 'src/bilder/baender/sm24-b02-band-beratung.webp',
    breite: 1920,
    hoehe: 1080,
    alt: 'Heller Beratungstisch mit Schlüsseln, einem Profilzylinder und einem Notizbuch',
    symbolbild: false,
  },
  B04: {
    id: 'B04',
    datei: bildB04,
    pfad: 'src/bilder/baender/sm24-b04-band-service.webp',
    breite: 1920,
    hoehe: 1080,
    alt: 'Geschlossene Werkzeugtasche vor einer Wohnungstür im Treppenhaus',
    symbolbild: false,
  },
  B05: {
    id: 'B05',
    datei: bildB05,
    pfad: 'src/bilder/baender/sm24-b05-band-fehlerseite.webp',
    breite: 1920,
    hoehe: 1080,
    alt: 'Einzelner Hausschlüssel auf einer weißen Tischplatte mit viel Freiraum',
    symbolbild: false,
  },
  C01: {
    id: 'C01',
    datei: bildC01,
    pfad: 'src/bilder/karten/sm24-c01-karte-schliessanlage.webp',
    breite: 1600,
    hoehe: 1000,
    alt: 'Lageplan einer Wohnanlage mit einzelnen Schlüsseln an weißen Anhängern und einem Bleistift',
    symbolbild: false,
  },
  C02: {
    id: 'C02',
    datei: bildC02,
    pfad: 'src/bilder/karten/sm24-c02-karte-zylinder.webp',
    breite: 1600,
    hoehe: 1000,
    alt: 'Drei gleichschließende Profilzylinder in einer Reihe mit einem gemeinsamen Schlüssel auf einer Werkbank',
    symbolbild: false,
  },
  C03: {
    id: 'C03',
    datei: bildC03,
    pfad: 'src/bilder/karten/sm24-c03-karte-zutritt.webp',
    breite: 1600,
    hoehe: 1000,
    alt: 'Hand hält eine Zugangskarte an einen Wandleser neben einer Glastür',
    symbolbild: false,
  },
  C04: {
    id: 'C04',
    datei: bildC04,
    pfad: 'src/bilder/karten/sm24-c04-karte-autoschluessel-anfrage.webp',
    breite: 1600,
    hoehe: 1000,
    alt: 'Zwei Hände fotografieren einen Klapp-Funkschlüssel mit dem Smartphone',
    symbolbild: false,
  },
  C05: {
    id: 'C05',
    datei: bildC05,
    pfad: 'src/bilder/karten/sm24-c05-karte-code.webp',
    breite: 1600,
    hoehe: 1000,
    alt: 'Briefkastenschloss mit steckendem flachem Schlüssel und Zweitschlüssel',
    symbolbild: false,
  },
  C06: {
    id: 'C06',
    datei: bildC06,
    pfad: 'src/bilder/karten/sm24-c06-karte-sicherheitscheck.webp',
    breite: 1600,
    hoehe: 1000,
    alt: 'Notizblock mit abgehakter Liste auf einer Konsole vor der Haustür',
    symbolbild: false,
  },
  'DE-01': {
    id: 'DE-01',
    datei: bildDe01,
    pfad: 'src/bilder/illustrationen/sm24-de01-schluessel-einschicken.webp',
    breite: 704,
    hoehe: 704,
    alt: 'Gepolsterter Versandumschlag, aus dem ein Hausschlüssel mit leerem Anhänger gleitet',
    symbolbild: false,
  },
  'DE-02': {
    id: 'DE-02',
    datei: bildDe02,
    pfad: 'src/bilder/illustrationen/sm24-de02-schluessel-fertigen.webp',
    breite: 704,
    hoehe: 704,
    alt: 'Schlüsselrohling in der Spannbacke einer Kopierfräse mit feinen Metallspänen',
    symbolbild: false,
  },
  'DE-03': {
    id: 'DE-03',
    datei: bildDe03,
    pfad: 'src/bilder/illustrationen/sm24-de03-versand.webp',
    breite: 704,
    hoehe: 704,
    alt: 'Geschlossener Versandkarton, davor ein neuer Hausschlüssel am Ring',
    symbolbild: false,
  },
  'DE-04': {
    id: 'DE-04',
    datei: bildDe04,
    pfad: 'src/bilder/illustrationen/sm24-de04-beratung.webp',
    breite: 704,
    hoehe: 704,
    alt: 'Notizblock mit Bleistift, darauf Hausschlüssel, Klapp-Funkschlüssel und Profilzylinder',
    symbolbild: false,
  },
  'DE-05': {
    id: 'DE-05',
    datei: bildDe05,
    pfad: 'src/bilder/illustrationen/sm24-de05-schluessel-nach-code.webp',
    breite: 704,
    hoehe: 704,
    alt: 'Leere Sicherungskarte neben einem Hausschlüssel und dem passenden Profilzylinder',
    symbolbild: false,
  },
  'DE-06': {
    id: 'DE-06',
    datei: bildDe06,
    pfad: 'src/bilder/illustrationen/sm24-de06-zylinder-messen.webp',
    breite: 704,
    hoehe: 704,
    alt: 'Profilzylinder in Seitenansicht mit Maßlinien von der Mitte zu beiden Enden',
    symbolbild: false,
  },
  'DE-07': {
    id: 'DE-07',
    datei: bildDe07,
    pfad: 'src/bilder/illustrationen/sm24-de07-warenkorb-leer.webp',
    breite: 704,
    hoehe: 704,
    alt: 'Leerer Drahtkorb mit umgelegten Griffen',
    symbolbild: false,
  },
  'DE-08': {
    id: 'DE-08',
    datei: bildDe08,
    pfad: 'src/bilder/illustrationen/sm24-de08-keine-treffer.webp',
    breite: 704,
    hoehe: 704,
    alt: 'Lupe über einem einzelnen Hausschlüssel',
    symbolbild: false,
  },
  'DE-09': {
    id: 'DE-09',
    datei: bildDe09,
    pfad: 'src/bilder/illustrationen/sm24-de09-nicht-gefunden.webp',
    breite: 704,
    hoehe: 704,
    alt: 'Alter Bartschlüssel neben einem leeren Schlüsselschild',
    symbolbild: false,
  },
  'DE-10': {
    id: 'DE-10',
    datei: bildDe10,
    pfad: 'src/bilder/illustrationen/sm24-de10-nachweis.webp',
    breite: 704,
    hoehe: 704,
    alt: 'Leere Ausweiskarte unter einem Autoschlüssel und einem Hausschlüssel',
    symbolbild: false,
  },
  'DE-H2': {
    id: 'DE-H2',
    datei: bildDeH2,
    pfad: 'src/bilder/kopf/sm24-deh2-gleichschliessend.webp',
    breite: 2560,
    hoehe: 960,
    alt: 'Zwei gleiche Wohnungstüren mit identischen Profilzylindern im Abendlicht',
    symbolbild: false,
  },
  'DE-H3': {
    id: 'DE-H3',
    datei: bildDeH3,
    pfad: 'src/bilder/kopf/sm24-deh3-schliessanlagen.webp',
    breite: 2560,
    hoehe: 960,
    alt: 'Büroflur mit mehreren Glas-Stahl-Türen, eine Tür hell erleuchtet',
    symbolbild: false,
  },
  'DE-H4': {
    id: 'DE-H4',
    datei: bildDeH4,
    pfad: 'src/bilder/kopf/sm24-deh4-zutritt.webp',
    breite: 2560,
    hoehe: 960,
    alt: 'Dunkle Glastür mit schlankem Wandleser und warmem Statuslicht',
    symbolbild: false,
  },
  'DE-H5': {
    id: 'DE-H5',
    datei: bildDeH5,
    pfad: 'src/bilder/kopf/sm24-deh5-tuer.webp',
    breite: 2560,
    hoehe: 960,
    alt: 'Massive Holztür mit Edelstahldrücker und Langschild, einen Spalt geöffnet',
    symbolbild: false,
  },
  'DE-H6': {
    id: 'DE-H6',
    datei: bildDeH6,
    pfad: 'src/bilder/kopf/sm24-deh6-querriegel.webp',
    breite: 2560,
    hoehe: 960,
    alt: 'Querriegelschloss auf einer dunkelblauen Tür, Schlüssel im Zylinder, der Riegel greift in den Schließkasten',
    symbolbild: true,
  },
  'DE-H7': {
    id: 'DE-H7',
    datei: bildDeH7,
    pfad: 'src/bilder/kopf/sm24-deh7-empfang.webp',
    breite: 2560,
    hoehe: 960,
    alt: 'Tischglocke auf einem Holztresen, daneben ein Schlüssel mit Papieranhänger',
    symbolbild: true,
  },
  E01: {
    id: 'E01',
    datei: bildE01,
    pfad: 'src/bilder/beispiele/sm24-e01-schluessel-schritt2.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Zeichnung: Zylinderschlüssel flach von oben, Reide und Bart vollständig',
    symbolbild: false,
  },
  E02: {
    id: 'E02',
    datei: bildE02,
    pfad: 'src/bilder/beispiele/sm24-e02-schluessel-schritt3.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Zeichnung: gewendeter Zylinderschlüssel mit eingeprägter Nummer auf der Reide',
    symbolbild: false,
  },
  E03: {
    id: 'E03',
    datei: bildE03,
    pfad: 'src/bilder/beispiele/sm24-e03-schluessel-schritt4.webp',
    breite: 1920,
    hoehe: 1920,
    alt: 'Zeichnung: Blick von vorn auf die Spitze eines angelehnten Zylinderschlüssels mit erkennbarem Profil',
    symbolbild: false,
  },
  E04: {
    id: 'E04',
    datei: bildE04,
    pfad: 'src/bilder/beispiele/sm24-e04-autoschluessel-schritt2.webp',
    breite: 1920,
    hoehe: 1080,
    alt: 'Zeichnung: Klappschlüssel eines Autos mit Tastenseite von oben und ausgeklapptem Bart',
    symbolbild: false,
  },
  E05: {
    id: 'E05',
    datei: bildE05,
    pfad: 'src/bilder/beispiele/sm24-e05-autoschluessel-schritt3.webp',
    breite: 1920,
    hoehe: 1080,
    alt: 'Zeichnung: Rückseite eines Autoschlüssels mit eingeprägter Nummer auf dem Gehäuse',
    symbolbild: false,
  },
  E06: {
    id: 'E06',
    datei: bildE06,
    pfad: 'src/bilder/beispiele/sm24-e06-autoschluessel-schritt4.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Zeichnung: Blick von vorn auf die Spitze eines ausgeklappten Autoschlüsselbarts mit erkennbarem Profil, gehalten von einer Hand',
    symbolbild: false,
  },
  F02: {
    id: 'F02',
    datei: bildF02,
    pfad: 'src/bilder/fahrzeugklassen/sm24-f02-klasse-motorrad.webp',
    breite: 1200,
    hoehe: 900,
    alt: 'Generisches Naked-Bike in Graphit ohne Markenzeichen',
    symbolbild: false,
  },
  F03: {
    id: 'F03',
    datei: bildF03,
    pfad: 'src/bilder/fahrzeugklassen/sm24-f03-klasse-roller.webp',
    breite: 1200,
    hoehe: 900,
    alt: 'Generischer hellgrauer Motorroller ohne Markenzeichen',
    symbolbild: false,
  },
  F04: {
    id: 'F04',
    datei: bildF04,
    pfad: 'src/bilder/fahrzeugklassen/sm24-f04-klasse-e-scooter.webp',
    breite: 1200,
    hoehe: 900,
    alt: 'Generischer schwarzer E-Scooter ohne Markenzeichen',
    symbolbild: false,
  },
  F05: {
    id: 'F05',
    datei: bildF05,
    pfad: 'src/bilder/fahrzeugklassen/sm24-f05-klasse-seniorenmobil.webp',
    breite: 1200,
    hoehe: 900,
    alt: 'Generisches weiß-silbernes Seniorenmobil mit Korb ohne Markenzeichen',
    symbolbild: false,
  },
  F06: {
    id: 'F06',
    datei: bildF06,
    pfad: 'src/bilder/fahrzeugklassen/sm24-f06-klasse-fahrrad.webp',
    breite: 1200,
    hoehe: 900,
    alt: 'Generisches Trekkingrad mit Rahmenschloss, in dem der Schlüssel steckt',
    symbolbild: false,
  },
  H01: {
    id: 'H01',
    datei: bildH01,
    pfad: 'src/bilder/hero/sm24-h01-hero-haustuer-blaue-stunde.webp',
    breite: 2560,
    hoehe: 960,
    alt: 'Moderne nachtblaue Haustür mit senkrechter Edelstahl-Griffstange neben einer dunklen Klinkerwand, beleuchtet von einem Deckenspot im Vordach in der Abenddämmerung',
    symbolbild: false,
  },
  H02: {
    id: 'H02',
    datei: bildH02,
    pfad: 'src/bilder/hero/sm24-h02-hero-schluesselfraese.webp',
    breite: 2560,
    hoehe: 960,
    alt: 'Schlüsselfräse fräst Einschnitte in den Bart eines Autoschlüssels, feine Metallspäne auf Spannbacke und Werkbank',
    symbolbild: false,
  },
  H03: {
    id: 'H03',
    datei: bildH03,
    pfad: 'src/bilder/hero/sm24-h03-hero-schluessel-stillleben.webp',
    breite: 2560,
    hoehe: 960,
    alt: 'Klapp-Funkschlüssel, Hausschlüssel und Transponder auf einer dunklen Steinplatte im seitlichen warmen Licht',
    symbolbild: false,
  },
  K01: {
    id: 'K01',
    datei: bildK01,
    pfad: 'src/bilder/kategorien/sm24-k01-kategorie-schluessel-nach-code.webp',
    breite: 960,
    hoehe: 960,
    alt: 'Drei Codeschlüssel für Möbel, Briefkasten und Spind, fächerförmig angeordnet',
    symbolbild: true,
  },
  K02: {
    id: 'K02',
    datei: bildK02,
    pfad: 'src/bilder/kategorien/sm24-k02-kategorie-schluessel-nach-vorlage.webp',
    breite: 960,
    hoehe: 960,
    alt: 'Zwei Schlüsselrohlinge und ein fertig gefräster Hausschlüssel nebeneinander',
    symbolbild: true,
  },
  K03: {
    id: 'K03',
    datei: bildK03,
    pfad: 'src/bilder/kategorien/sm24-k03-kategorie-autoschluessel.webp',
    breite: 960,
    hoehe: 960,
    alt: 'Klapp-Funkschlüssel und Smart Key nebeneinander',
    symbolbild: true,
  },
  K04: {
    id: 'K04',
    datei: bildK04,
    pfad: 'src/bilder/kategorien/sm24-k04-kategorie-gehaeuse.webp',
    breite: 960,
    hoehe: 960,
    alt: 'Leeres Klappschlüssel-Gehäuse in zwei Hälften mit losem Tastengummi',
    symbolbild: true,
  },
  K05: {
    id: 'K05',
    datei: bildK05,
    pfad: 'src/bilder/kategorien/sm24-k05-kategorie-gehaeuse-reparatur.webp',
    breite: 960,
    hoehe: 960,
    alt: 'Geöffneter Funkschlüssel mit Platine, Knopfzelle und Feinschraubendreher',
    symbolbild: true,
  },
  K06: {
    id: 'K06',
    datei: bildK06,
    pfad: 'src/bilder/kategorien/sm24-k06-kategorie-customizing.webp',
    breite: 960,
    hoehe: 960,
    alt: 'Klappschlüssel in mattschwarzem Gehäuse mit roter Zierleiste',
    symbolbild: true,
  },
  K07: {
    id: 'K07',
    datei: bildK07,
    pfad: 'src/bilder/kategorien/sm24-k07-kategorie-gleichschliessende-zylinder.webp',
    breite: 960,
    hoehe: 960,
    alt: 'Drei gleiche Profilzylinder mit drei gleichen Schlüsseln',
    symbolbild: true,
  },
  K08: {
    id: 'K08',
    datei: bildK08,
    pfad: 'src/bilder/kategorien/sm24-k08-kategorie-schliessanlagen.webp',
    breite: 960,
    hoehe: 960,
    alt: 'Vier Profilzylinder mit Schlüsseln, deren Kappen in vier gedämpften Farben gehalten sind',
    symbolbild: true,
  },
  K09: {
    id: 'K09',
    datei: bildK09,
    pfad: 'src/bilder/kategorien/sm24-k09-kategorie-zutritt.webp',
    breite: 960,
    hoehe: 960,
    alt: 'Digitaler Knaufzylinder, Wandleser und Transponderkarte',
    symbolbild: true,
  },
  K10: {
    id: 'K10',
    datei: bildK10,
    pfad: 'src/bilder/kategorien/sm24-k10-kategorie-panikschloesser.webp',
    breite: 960,
    hoehe: 960,
    alt: 'Panik-Einsteckschloss mit Edelstahlstulp',
    symbolbild: true,
  },
  K11: {
    id: 'K11',
    datei: bildK11,
    pfad: 'src/bilder/kategorien/sm24-k11-kategorie-tuergarnituren.webp',
    breite: 960,
    hoehe: 960,
    alt: 'Türdrücker-Garnitur aus mattem Edelstahl mit Rund-Rosetten',
    symbolbild: true,
  },
  K12: {
    id: 'K12',
    datei: bildK12,
    pfad: 'src/bilder/kategorien/sm24-k12-kategorie-sicherheitsbeschlaege.webp',
    breite: 960,
    hoehe: 960,
    alt: 'Schutzbeschlag aus Edelstahl mit Knauf und Zylinderabdeckung',
    symbolbild: true,
  },
  K13: {
    id: 'K13',
    datei: bildK13,
    pfad: 'src/bilder/kategorien/sm24-k13-kategorie-schliesstechnik.webp',
    breite: 960,
    hoehe: 960,
    alt: 'Einsteckschloss und Profilzylinder nebeneinander',
    symbolbild: true,
  },
  K14: {
    id: 'K14',
    datei: bildK14,
    pfad: 'src/bilder/kategorien/sm24-k14-kategorie-sicherheitstechnik.webp',
    breite: 960,
    hoehe: 960,
    alt: 'Weiße Kuppelkamera und weißer Bewegungsmelder',
    symbolbild: true,
  },
  K15: {
    id: 'K15',
    datei: bildK15,
    pfad: 'src/bilder/kategorien/sm24-k15-schluesselart-mechanisch.webp',
    breite: 1200,
    hoehe: 900,
    alt: 'Mechanischer Autoschlüssel ohne Tasten mit sichtbarem Bart',
    symbolbild: true,
  },
  K16: {
    id: 'K16',
    datei: bildK16,
    pfad: 'src/bilder/kategorien/sm24-k16-schluesselart-funk.webp',
    breite: 1200,
    hoehe: 900,
    alt: 'Funkschlüssel mit festem Bart und Tastenfeld',
    symbolbild: true,
  },
  K17: {
    id: 'K17',
    datei: bildK17,
    pfad: 'src/bilder/kategorien/sm24-k17-schluesselart-klapp.webp',
    breite: 1200,
    hoehe: 900,
    alt: 'Klappschlüssel zweimal, links zugeklappt und rechts ausgeklappt',
    symbolbild: true,
  },
  K18: {
    id: 'K18',
    datei: bildK18,
    pfad: 'src/bilder/kategorien/sm24-k18-schluesselart-keyless.webp',
    breite: 1200,
    hoehe: 900,
    alt: 'Ausschnitt einer silbernen Autotür mit Türgriff und Sensorfläche',
    symbolbild: true,
  },
  K19: {
    id: 'K19',
    datei: bildK19,
    pfad: 'src/bilder/kategorien/sm24-k19-zylinder-doppel.webp',
    breite: 1200,
    hoehe: 900,
    alt: 'Profil-Doppelzylinder in exakter Seitenansicht, vernickelt, ohne Prägung',
    symbolbild: true,
  },
  K20: {
    id: 'K20',
    datei: bildK20,
    pfad: 'src/bilder/kategorien/sm24-k20-zylinder-knauf.webp',
    breite: 1200,
    hoehe: 900,
    alt: 'Knaufzylinder in exakter Seitenansicht, vernickelt, ohne Prägung',
    symbolbild: true,
  },
  K21: {
    id: 'K21',
    datei: bildK21,
    pfad: 'src/bilder/kategorien/sm24-k21-zylinder-halb.webp',
    breite: 1200,
    hoehe: 900,
    alt: 'Halbzylinder in exakter Seitenansicht, vernickelt, ohne Prägung',
    symbolbild: true,
  },
  K22: {
    id: 'K22',
    datei: bildK22,
    pfad: 'src/bilder/kategorien/sm24-k22-profilzylinder-lieferumfang.webp',
    breite: 1200,
    hoehe: 900,
    alt: 'Profil-Doppelzylinder mit drei Schlüsseln und Befestigungsschraube',
    symbolbild: true,
  },
  K23: {
    id: 'K23',
    datei: bildK23,
    pfad: 'src/bilder/kategorien/sm24-k23-profilzylinder-wendeschluessel.webp',
    breite: 1200,
    hoehe: 900,
    alt: 'Profilzylinder mit zwei Wendeschlüsseln mit Bohrmulden',
    symbolbild: true,
  },
  K24: {
    id: 'K24',
    datei: bildK24,
    pfad: 'src/bilder/kategorien/sm24-k24-elektronischer-zylinder.webp',
    breite: 1200,
    hoehe: 900,
    alt: 'Elektronischer Profilzylinder mit zwei glatten Knäufen ohne Tasten',
    symbolbild: true,
  },
  K25: {
    id: 'K25',
    datei: bildK25,
    pfad: 'src/bilder/kategorien/sm24-k25-fenster-zusatzschloss.webp',
    breite: 1200,
    hoehe: 900,
    alt: 'Abschließbares Fenster-Zusatzschloss auf einem weißen Fensterflügel',
    symbolbild: true,
  },
  K26: {
    id: 'K26',
    datei: bildK26,
    pfad: 'src/bilder/kategorien/sm24-k26-vorhangschloss-messing.webp',
    breite: 1200,
    hoehe: 900,
    alt: 'Vorhangschloss aus Messing mit geschlossenem Bügel und zwei Schlüsseln',
    symbolbild: true,
  },
  K27: {
    id: 'K27',
    datei: bildK27,
    pfad: 'src/bilder/kategorien/sm24-k27-schluesseltresor.webp',
    breite: 1200,
    hoehe: 900,
    alt: 'Schlüsseltresor mit vier gerändelten Zahlenrädern und geschlossener Front, davor ein Schlüssel',
    symbolbild: true,
  },
  K28: {
    id: 'K28',
    datei: bildK28,
    pfad: 'src/bilder/kategorien/sm24-k28-tuerschlossantrieb.webp',
    breite: 1200,
    hoehe: 900,
    alt: 'Motorischer Türschlossantrieb auf der Innenseite einer weißen Haustür unter dem Türdrücker',
    symbolbild: true,
  },
  K29: {
    id: 'K29',
    datei: bildK29,
    pfad: 'src/bilder/kategorien/sm24-k29-einsteckschloss-buntbart.webp',
    breite: 1200,
    hoehe: 900,
    alt: 'Einsteckschloss mit Schlüsselloch für einen Buntbartschlüssel und ein Buntbartschlüssel davor',
    symbolbild: true,
  },
  K30: {
    id: 'K30',
    datei: bildK30,
    pfad: 'src/bilder/kategorien/sm24-k30-mehrfachverriegelung.webp',
    breite: 1200,
    hoehe: 900,
    alt: 'Kante einer geöffneten Haustür mit langem Stulp, Hauptschloss und zwei Zusatzriegeln',
    symbolbild: true,
  },
  K32: {
    id: 'K32',
    datei: bildK32,
    pfad: 'src/bilder/kategorien/sm24-k32-kastenzusatzschloss.webp',
    breite: 1200,
    hoehe: 900,
    alt: 'Kastenzusatzschloss innen auf einer Wohnungstür mit Schließkasten am Rahmen',
    symbolbild: true,
  },
  K33: {
    id: 'K33',
    datei: bildK33,
    pfad: 'src/bilder/kategorien/sm24-k33-bandseitensicherung.webp',
    breite: 1200,
    hoehe: 900,
    alt: 'Geöffnete Haustür mit zwei Stahlbolzen an der Bandseite und Gegenstücken im Rahmen',
    symbolbild: true,
  },
  K34: {
    id: 'K34',
    datei: bildK34,
    pfad: 'src/bilder/kategorien/sm24-k34-tuerschliesser-oben.webp',
    breite: 1200,
    hoehe: 900,
    alt: 'Türschließer oben auf einer weißen Tür mit Gestänge zum Rahmen',
    symbolbild: true,
  },
  K35: {
    id: 'K35',
    datei: bildK35,
    pfad: 'src/bilder/kategorien/sm24-k35-bodentuerschliesser.webp',
    breite: 1200,
    hoehe: 900,
    alt: 'Glastür mit Bodentürschließer, dessen Deckplatte bündig im Boden liegt',
    symbolbild: true,
  },
  K37: {
    id: 'K37',
    datei: bildK37,
    pfad: 'src/bilder/kategorien/sm24-k37-panikstange.webp',
    breite: 1200,
    hoehe: 900,
    alt: 'Innenseite einer grauen Stahltür mit waagerechter Panikstange',
    symbolbild: true,
  },
  K40: {
    id: 'K40',
    datei: bildK40,
    pfad: 'src/bilder/kategorien/sm24-k40-wechselgarnitur.webp',
    breite: 1200,
    hoehe: 900,
    alt: 'Wechselgarnitur aus Edelstahl mit festem Knauf und Drücker auf Rosetten',
    symbolbild: true,
  },
  K41: {
    id: 'K41',
    datei: bildK41,
    pfad: 'src/bilder/kategorien/sm24-k41-schutzbeschlag.webp',
    breite: 1200,
    hoehe: 900,
    alt: 'Schutzbeschlag aus Edelstahl mit Knauf und offener Zylinderöffnung',
    symbolbild: true,
  },
  K42: {
    id: 'K42',
    datei: bildK42,
    pfad: 'src/bilder/kategorien/sm24-k42-elektronischer-beschlag.webp',
    breite: 1200,
    hoehe: 900,
    alt: 'Elektronischer Langschildbeschlag mit Drücker und dunklem Lesefeld',
    symbolbild: true,
  },
  K43: {
    id: 'K43',
    datei: bildK43,
    pfad: 'src/bilder/kategorien/sm24-k43-motorschloss.webp',
    breite: 1200,
    hoehe: 900,
    alt: 'Einsteckschloss mit eingebautem Motor und Kabel',
    symbolbild: true,
  },
  K44: {
    id: 'K44',
    datei: bildK44,
    pfad: 'src/bilder/kategorien/sm24-k44-tueroeffner.webp',
    breite: 1200,
    hoehe: 900,
    alt: 'Elektrischer Türöffner mit beweglicher Falle und zwei Anschlussdrähten',
    symbolbild: true,
  },
  K45: {
    id: 'K45',
    datei: bildK45,
    pfad: 'src/bilder/kategorien/sm24-k45-kategorie-einsteckschloesser.webp',
    breite: 960,
    hoehe: 960,
    alt: 'Einsteckschloss und Stulp einer Mehrfachverriegelung nebeneinander',
    symbolbild: true,
  },
  K46: {
    id: 'K46',
    datei: bildK46,
    pfad: 'src/bilder/kategorien/sm24-k46-kategorie-zusatzschloesser.webp',
    breite: 960,
    hoehe: 960,
    alt: 'Aufgesetzter Schlosskasten mit Drehknauf und kleines Fensterschloss mit Schlüssel',
    symbolbild: true,
  },
  K47: {
    id: 'K47',
    datei: bildK47,
    pfad: 'src/bilder/kategorien/sm24-k47-kategorie-tuerschliesser.webp',
    breite: 960,
    hoehe: 960,
    alt: 'Obenliegender Türschließer mit Gestänge und Haftmagnet mit Gegenplatte',
    symbolbild: true,
  },
  K48: {
    id: 'K48',
    datei: bildK48,
    pfad: 'src/bilder/kategorien/sm24-k48-kategorie-vorhangschloesser.webp',
    breite: 960,
    hoehe: 960,
    alt: 'Zwei Vorhangschlösser aus Messing in zwei Breiten mit einem Schlüssel',
    symbolbild: true,
  },
  K49: {
    id: 'K49',
    datei: bildK49,
    pfad: 'src/bilder/kategorien/sm24-k49-kategorie-schluesseltresore.webp',
    breite: 960,
    hoehe: 960,
    alt: 'Geöffneter Schlüsseltresor mit gerändelten Zahlenrädern und einem Schlüssel am Haken',
    symbolbild: true,
  },
  K50: {
    id: 'K50',
    datei: bildK50,
    pfad: 'src/bilder/kategorien/sm24-k50-code-haustuer.webp',
    breite: 960,
    hoehe: 960,
    alt: 'Vernickelter Profilzylinder mit halb eingestecktem Hausschlüssel',
    symbolbild: true,
  },
  K51: {
    id: 'K51',
    datei: bildK51,
    pfad: 'src/bilder/kategorien/sm24-k51-code-briefkasten.webp',
    breite: 960,
    hoehe: 960,
    alt: 'Kleines Briefkastenschloss mit flachem Hebel neben dem passenden Schlüssel',
    symbolbild: true,
  },
  K52: {
    id: 'K52',
    datei: bildK52,
    pfad: 'src/bilder/kategorien/sm24-k52-code-vorhangschloss.webp',
    breite: 960,
    hoehe: 960,
    alt: 'Geschlossenes Vorhangschloss aus Messing mit zwei gleichen Schlüsseln',
    symbolbild: true,
  },
  K53: {
    id: 'K53',
    datei: bildK53,
    pfad: 'src/bilder/kategorien/sm24-k53-code-spind.webp',
    breite: 960,
    hoehe: 960,
    alt: 'Zylinderschloss für einen Spind neben dem passenden kleinen Schlüssel',
    symbolbild: true,
  },
  K54: {
    id: 'K54',
    datei: bildK54,
    pfad: 'src/bilder/kategorien/sm24-k54-panikschloss-einsteckschloss.webp',
    breite: 1200,
    hoehe: 900,
    alt: 'Einsteckschloss aus Stahl mit Falle, Riegel, Nuss und Ausschnitt für den Zylinder',
    symbolbild: true,
  },
  K55: {
    id: 'K55',
    datei: bildK55,
    pfad: 'src/bilder/kategorien/sm24-k55-vorhaengeschloss-halbzylinder.webp',
    breite: 1200,
    hoehe: 900,
    alt: 'Vorhängeschloss aus Stahl mit eingesetztem Halbzylinder, daneben ein Schlüssel',
    symbolbild: true,
  },
  K56: {
    id: 'K56',
    datei: bildK56,
    pfad: 'src/bilder/kategorien/sm24-k56-stulpschrauben-neu.webp',
    breite: 1200,
    hoehe: 900,
    alt: 'Zwei neue Stulpschrauben neben einem Profilzylinder',
    symbolbild: true,
  },
  K57: {
    id: 'K57',
    datei: bildK57,
    pfad: 'src/bilder/kategorien/sm24-k57-aufmass-zeichen.webp',
    breite: 960,
    hoehe: 960,
    alt: 'Profilzylinder zwischen den Schenkeln eines Messschiebers',
    symbolbild: true,
  },
  L01: {
    id: 'L01',
    datei: bildL01,
    pfad: 'src/bilder/leistungen/sm24-l01-autoschluessel-schluesselarten.webp',
    breite: 1920,
    hoehe: 1280,
    alt: 'Mechanischer Autoschlüssel, Klapp-Funkschlüssel und Smart Key nebeneinander auf einer hellen Steinfläche',
    symbolbild: false,
  },
  L02: {
    id: 'L02',
    datei: bildL02,
    pfad: 'src/bilder/leistungen/sm24-l02-autoschluessel-transponder.webp',
    breite: 1920,
    hoehe: 1280,
    alt: 'Geöffneter Kopf eines Autoschlüssels mit sichtbarem Transponder in Nahaufnahme',
    symbolbild: false,
  },
  L03: {
    id: 'L03',
    datei: bildL03,
    pfad: 'src/bilder/leistungen/sm24-l03-autoschluessel-rohlinge.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Sortierte Rohlinge für Autoschlüssel in einem Fächerregal aus Metall, ohne Beschriftung',
    symbolbild: false,
  },
  L04: {
    id: 'L04',
    datei: bildL04,
    pfad: 'src/bilder/leistungen/sm24-l04-autoschluessel-funkschluessel.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Geöffneter Funkschlüssel mit Platine und Knopfzelle auf einer Reparaturmatte',
    symbolbild: false,
  },
  L05: {
    id: 'L05',
    datei: bildL05,
    pfad: 'src/bilder/leistungen/sm24-l05-autoschluessel-funkschluessel-aufbau.webp',
    breite: 1920,
    hoehe: 1280,
    alt: 'Einzelteile eines Klapp-Funkschlüssels nebeneinander: Gehäusehälften, Platine, Knopfzelle, Tastengummi und Schlüsselbart',
    symbolbild: false,
  },
  L06: {
    id: 'L06',
    datei: bildL06,
    pfad: 'src/bilder/leistungen/sm24-l06-autoschluessel-kopieren.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Schlüsselkopierfräse mit eingespanntem Originalschlüssel und Rohling',
    symbolbild: false,
  },
  L07: {
    id: 'L07',
    datei: bildL07,
    pfad: 'src/bilder/leistungen/sm24-l07-autoschluessel-kopieren-vergleich.webp',
    breite: 1920,
    hoehe: 1280,
    alt: 'Mechanischer Autoschlüssel ohne Tasten neben einem vollständigen Funkschlüssel mit gleichem Bart',
    symbolbild: false,
  },
  L08: {
    id: 'L08',
    datei: bildL08,
    pfad: 'src/bilder/leistungen/sm24-l08-autoschluessel-nachmachen.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Fertig gefräster Autoschlüssel neben dem abgenutzten Original auf einer Werkbank',
    symbolbild: false,
  },
  L09: {
    id: 'L09',
    datei: bildL09,
    pfad: 'src/bilder/leistungen/sm24-l09-autoschluessel-programmieren.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Diagnosegerät an der Fahrzeugschnittstelle im Fußraum, daneben ein Klappschlüssel auf dem Sitz',
    symbolbild: false,
  },
  L10: {
    id: 'L10',
    datei: bildL10,
    pfad: 'src/bilder/leistungen/sm24-l10-autoschluessel-bart-fraesen.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Schlüsselfräse schneidet Einschnitte in einen eingespannten Autoschlüssel-Rohling, feine Metallspäne fliegen',
    symbolbild: false,
  },
  L11: {
    id: 'L11',
    datei: bildL11,
    pfad: 'src/bilder/leistungen/sm24-l11-autoschluessel-schluesselverlust.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Neuer Autoschlüssel auf einer Werkbank neben einem gefalteten Formular ohne lesbaren Inhalt',
    symbolbild: false,
  },
  L12: {
    id: 'L12',
    datei: bildL12,
    pfad: 'src/bilder/leistungen/sm24-l12-autoschluessel-smart-key.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Smart Key neben einem Diagnosegerät auf dem Fahrzeugsitz beim Anlernen',
    symbolbild: false,
  },
  L13: {
    id: 'L13',
    datei: bildL13,
    pfad: 'src/bilder/leistungen/sm24-l13-autoschluessel-notschluessel.webp',
    breite: 1920,
    hoehe: 1280,
    alt: 'Smart Key mit herausgezogenem Notschlüssel in Nahaufnahme',
    symbolbild: false,
  },
  L14: {
    id: 'L14',
    datei: bildL14,
    pfad: 'src/bilder/leistungen/sm24-l14-autoschluessel-fahrzeugoeffnung.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Lackschutz an der Fahrertür vor einer Fahrzeugöffnung, daneben ein geschlossener Werkzeugkoffer',
    symbolbild: false,
  },
  L15: {
    id: 'L15',
    datei: bildL15,
    pfad: 'src/bilder/leistungen/sm24-l15-vorlage-transponder.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Mechanischer Fahrzeugschlüssel neben einem baugleichen Schlüssel mit geöffnetem Kopf und sichtbarem Transponder',
    symbolbild: false,
  },
  L16: {
    id: 'L16',
    datei: bildL16,
    pfad: 'src/bilder/leistungen/sm24-l16-kopf-schluessel-nach-code.webp',
    breite: 1920,
    hoehe: 1080,
    alt: 'Codeschlüssel in Nahaufnahme mit unscharfer, unlesbarer Prägung, daneben ein kleiner Möbelschlüssel',
    symbolbild: false,
  },
  L17: {
    id: 'L17',
    datei: bildL17,
    pfad: 'src/bilder/leistungen/sm24-l17-kopf-schluessel-nach-vorlage.webp',
    breite: 1920,
    hoehe: 1080,
    alt: 'Drei Hausschlüssel auf weißem Papier, darüber ein Smartphone in einer Halterung, das sie von oben fotografiert',
    symbolbild: false,
  },
  L18: {
    id: 'L18',
    datei: bildL18,
    pfad: 'src/bilder/leistungen/sm24-l18-kopf-schluessel-einschicken.webp',
    breite: 1920,
    hoehe: 1080,
    alt: 'Gepolsterte Versandtasche mit einem Hausschlüssel im Beutel und einem leeren Begleitschein',
    symbolbild: false,
  },
  L19: {
    id: 'L19',
    datei: bildL19,
    pfad: 'src/bilder/leistungen/sm24-l19-kopf-gleichschliessende-zylinder.webp',
    breite: 1920,
    hoehe: 1080,
    alt: 'Satz aus vier gleichschließenden Profilzylindern mit identischen Schlüsseln auf einer Werkbank',
    symbolbild: false,
  },
  L21: {
    id: 'L21',
    datei: bildL21,
    pfad: 'src/bilder/leistungen/sm24-l21-zutritt-zylinder-transponder.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Digitaler Knaufzylinder und Transponder neben einem ausgebauten mechanischen Profilzylinder',
    symbolbild: false,
  },
  L22: {
    id: 'L22',
    datei: bildL22,
    pfad: 'src/bilder/leistungen/sm24-l22-zutritt-hotelflur.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Heller Hotelflur mit Zimmertüren und elektronischen Türbeschlägen, ohne Personen',
    symbolbild: false,
  },
  L23: {
    id: 'L23',
    datei: bildL23,
    pfad: 'src/bilder/leistungen/sm24-l23-zutritt-rezeption.webp',
    breite: 1920,
    hoehe: 1080,
    alt: 'Leere Hotelrezeption mit Kartenkodiergerät und zwei Schlüsselkarten',
    symbolbild: false,
  },
  L24: {
    id: 'L24',
    datei: bildL24,
    pfad: 'src/bilder/leistungen/sm24-l24-zutritt-klinik.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Heller Klinikflur mit Stationstür und Wandleser, ohne Personen',
    symbolbild: false,
  },
  L25: {
    id: 'L25',
    datei: bildL25,
    pfad: 'src/bilder/leistungen/sm24-l25-zutritt-verwaltung.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Glastür zu einem Bürobereich in einem Verwaltungsgebäude, daneben ein Wandleser, ohne Personen',
    symbolbild: false,
  },
  L26: {
    id: 'L26',
    datei: bildL26,
    pfad: 'src/bilder/leistungen/sm24-l26-zutritt-gewerbe.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Bürotür in einem Gewerbebetrieb mit Transponderleser daneben, ohne Personen',
    symbolbild: false,
  },
  L28: {
    id: 'L28',
    datei: bildL28,
    pfad: 'src/bilder/leistungen/sm24-l28-sicherheitstechnik-hauseingang.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Moderner Hauseingang mit Außenkamera, Türkontakt und Schutzbeschlag, ohne Personen',
    symbolbild: false,
  },
  L29: {
    id: 'L29',
    datei: bildL29,
    pfad: 'src/bilder/leistungen/sm24-l29-vor-ort-zylindertausch.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Hände tauschen den Profilzylinder an einer geöffneten Wohnungstür',
    symbolbild: false,
  },
  L30: {
    id: 'L30',
    datei: bildL30,
    pfad: 'src/bilder/leistungen/sm24-l30-tuer-profilzylinder.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Doppelzylinder, Knaufzylinder und Halbzylinder mit je einem Schlüssel auf einer Werkbank',
    symbolbild: false,
  },
  L31: {
    id: 'L31',
    datei: bildL31,
    pfad: 'src/bilder/leistungen/sm24-l31-tuer-einsteckschloss.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Stulp eines Einsteckschlosses mit Falle und Riegel an der Kante einer hellgrauen Wohnungstür',
    symbolbild: false,
  },
  L32: {
    id: 'L32',
    datei: bildL32,
    pfad: 'src/bilder/leistungen/sm24-l32-tuer-mehrfachverriegelung.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Stulp einer Mehrfachverriegelung mit mehreren Verriegelungspunkten an der Kante einer Haustür aus Eiche',
    symbolbild: false,
  },
  L33: {
    id: 'L33',
    datei: bildL33,
    pfad: 'src/bilder/leistungen/sm24-l33-tuer-schutzbeschlag.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Schutzbeschlag mit festem Knauf und Zylinderabdeckung an einer anthrazitfarbenen Haustür',
    symbolbild: false,
  },
  L34: {
    id: 'L34',
    datei: bildL34,
    pfad: 'src/bilder/leistungen/sm24-l34-tuer-zusatzschloss.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Türzusatzschloss mit Drehknauf innen an einer weißen Wohnungstür',
    symbolbild: false,
  },
  L35: {
    id: 'L35',
    datei: bildL35,
    pfad: 'src/bilder/leistungen/sm24-l35-tuer-tuerschliesser.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Obentürschließer mit Gleitschiene an einer halb geöffneten weißen Tür',
    symbolbild: false,
  },
  L36: {
    id: 'L36',
    datei: bildL36,
    pfad: 'src/bilder/leistungen/sm24-l36-tuer-panik-fluchttuer.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Fluchttür mit Panikstange in einem hellen Flur',
    symbolbild: false,
  },
  L37: {
    id: 'L37',
    datei: bildL37,
    pfad: 'src/bilder/leistungen/sm24-l37-tuer-reparatur.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Ausgebautes Einsteckschloss mit Profilzylinder und Schraubendreher auf einer Werkbank',
    symbolbild: false,
  },
  L38: {
    id: 'L38',
    datei: bildL38,
    pfad: 'src/bilder/leistungen/sm24-l38-tuer-beratung.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Hand misst mit einem Zollstock den Falz einer weißen Türzarge neben dem Schließblech',
    symbolbild: false,
  },
  L39: {
    id: 'L39',
    datei: bildL39,
    pfad: 'src/bilder/leistungen/sm24-l39-tuer-montage.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Akkuschrauber auf einem Tritt neben einer halb geöffneten Tür mit neu montiertem Türdrücker',
    symbolbild: false,
  },
  L40: {
    id: 'L40',
    datei: bildL40,
    pfad: 'src/bilder/leistungen/sm24-l40-sicherheit-video.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Weiße Außenkamera an einer hellen Hausfassade unter dem Dachüberstand',
    symbolbild: false,
  },
  L41: {
    id: 'L41',
    datei: bildL41,
    pfad: 'src/bilder/leistungen/sm24-l41-sicherheit-alarm.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Bedienteil einer Alarmanlage an einer hellen Flurwand',
    symbolbild: false,
  },
  L42: {
    id: 'L42',
    datei: bildL42,
    pfad: 'src/bilder/leistungen/sm24-l42-sicherheit-aussenhaut.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Abschließbarer Fenstergriff und Pilzkopfzapfen am Flügel eines leicht geöffneten Fensters',
    symbolbild: false,
  },
  L43: {
    id: 'L43',
    datei: bildL43,
    pfad: 'src/bilder/leistungen/sm24-l43-sicherheit-mechanisch.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Querriegelschloss innen an einer weißen Wohnungstür',
    symbolbild: false,
  },
  L44: {
    id: 'L44',
    datei: bildL44,
    pfad: 'src/bilder/leistungen/sm24-l44-sicherheit-smart.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Smartphone mit einer Sicherheitsanwendung auf einer Konsole im Eingangsbereich',
    symbolbild: false,
  },
  L46: {
    id: 'L46',
    datei: bildL46,
    pfad: 'src/bilder/leistungen/sm24-l46-sicherheit-konzept.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Hauseingang mit Kamera, Bewegungsmelder und Wegeleuchten bei Tageslicht',
    symbolbild: false,
  },
  L47: {
    id: 'L47',
    datei: bildL47,
    pfad: 'src/bilder/leistungen/sm24-l47-kopf-motorrad.webp',
    breite: 1920,
    hoehe: 1080,
    alt: 'Schlüssel steckt im Zündschloss eines Motorrads, der Tank ist unscharf im Vordergrund',
    symbolbild: false,
  },
  L48: {
    id: 'L48',
    datei: bildL48,
    pfad: 'src/bilder/leistungen/sm24-l48-kopf-roller.webp',
    breite: 1920,
    hoehe: 1080,
    alt: 'Schlüssel steckt im Zündschloss eines Motorrollers',
    symbolbild: false,
  },
  L49: {
    id: 'L49',
    datei: bildL49,
    pfad: 'src/bilder/leistungen/sm24-l49-kopf-e-scooter.webp',
    breite: 1920,
    hoehe: 1080,
    alt: 'Schlüssel steckt im Schloss am Lenkrohr eines E-Scooters',
    symbolbild: false,
  },
  L50: {
    id: 'L50',
    datei: bildL50,
    pfad: 'src/bilder/leistungen/sm24-l50-kopf-seniorenmobil.webp',
    breite: 1920,
    hoehe: 1080,
    alt: 'Lenker und Bedienpult eines Seniorenmobils von der Fahrerseite, im Zündschloss steckt ein Schlüssel',
    symbolbild: false,
  },
  L51: {
    id: 'L51',
    datei: bildL51,
    pfad: 'src/bilder/leistungen/sm24-l51-kopf-fahrrad.webp',
    breite: 1920,
    hoehe: 1080,
    alt: 'Rahmenschloss mit steckendem Schlüssel am Hinterrad eines Fahrrads',
    symbolbild: false,
  },
  L52: {
    id: 'L52',
    datei: bildL52,
    pfad: 'src/bilder/leistungen/sm24-l52-kopf-gehaeuse.webp',
    breite: 1920,
    hoehe: 1080,
    alt: 'Klapp-Funkschlüssel mit abgenutztem Gehäuse neben demselben Schlüssel in einem neuen Gehäuse',
    symbolbild: false,
  },
  L53: {
    id: 'L53',
    datei: bildL53,
    pfad: 'src/bilder/leistungen/sm24-l53-kopf-customizing.webp',
    breite: 1920,
    hoehe: 1080,
    alt: 'Vier leere Autoschlüsselgehäuse in verschiedenen Formen nebeneinander',
    symbolbild: false,
  },
  L54: {
    id: 'L54',
    datei: bildL54,
    pfad: 'src/bilder/leistungen/sm24-l54-kopf-marken.webp',
    breite: 1920,
    hoehe: 1080,
    alt: 'Hand hält einen Autoschlüssel vor einer unscharfen Wand mit Schlüsselrohlingen',
    symbolbild: false,
  },
  L55: {
    id: 'L55',
    datei: bildL55,
    pfad: 'src/bilder/leistungen/sm24-l55-zutritt-hotel-wellness.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Holztür mit Milchglasstreifen im Wellnessbereich eines Hotels, daneben ein Wandleser und eine Bank mit Handtüchern, ohne Personen',
    symbolbild: false,
  },
  L56: {
    id: 'L56',
    datei: bildL56,
    pfad: 'src/bilder/leistungen/sm24-l56-zutritt-pflege-tuer.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Weiße Zimmertür mit elektronischem Türbeschlag in einem hellen Pflegeflur mit Handlauf, ohne Personen',
    symbolbild: false,
  },
  L57: {
    id: 'L57',
    datei: bildL57,
    pfad: 'src/bilder/leistungen/sm24-l57-zutritt-verwaltung-technikraum.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Hellgraue Stahltür zu einem Technikraum mit Wandleser daneben in einem ruhigen Verwaltungsflur, ohne Personen',
    symbolbild: false,
  },
  L58: {
    id: 'L58',
    datei: bildL58,
    pfad: 'src/bilder/leistungen/sm24-l58-zutritt-gewerbe-halle.webp',
    breite: 1920,
    hoehe: 1440,
    alt: 'Stahltür und geschlossenes Rolltor in einer hellen Halle, dazwischen ein Wandleser, ohne Personen',
    symbolbild: false,
  },
  L59: {
    id: 'L59',
    datei: bildL59,
    pfad: 'src/bilder/leistungen/sm24-l59-code-praegeflaeche.webp',
    breite: 1440,
    hoehe: 1080,
    alt: 'Hausschlüssel in Nahaufnahme auf hellem Holz, am Schlüsselkopf eine glatte, leere Fläche',
    symbolbild: false,
  },
  L60: {
    id: 'L60',
    datei: bildL60,
    pfad: 'src/bilder/leistungen/sm24-l60-code-briefkasten-innen.webp',
    breite: 1320,
    hoehe: 990,
    alt: 'Geöffneter Briefkasten in Anthrazit, innen klebt ein leerer weißer Aufkleber',
    symbolbild: false,
  },
  L61: {
    id: 'L61',
    datei: bildL61,
    pfad: 'src/bilder/leistungen/sm24-l61-foto-spitze-von-vorn.webp',
    breite: 1440,
    hoehe: 1080,
    alt: 'Smartphone im Holzständer, auf dem Bildschirm die Spitze eines Hausschlüssels von vorn',
    symbolbild: false,
  },
  L62: {
    id: 'L62',
    datei: bildL62,
    pfad: 'src/bilder/leistungen/sm24-l62-sicherungskarte-beide-seiten.webp',
    breite: 1440,
    hoehe: 1080,
    alt: 'Zwei leere weiße Karten im Scheckkartenformat neben einem Hausschlüssel',
    symbolbild: false,
  },
  L63: {
    id: 'L63',
    datei: bildL63,
    pfad: 'src/bilder/leistungen/sm24-l63-zylinder-aussen.webp',
    breite: 1520,
    hoehe: 855,
    alt: 'Vernickelter Profil-Doppelzylinder von der Seite, in der Mitte der Schließbart',
    symbolbild: false,
  },
  L64: {
    id: 'L64',
    datei: bildL64,
    pfad: 'src/bilder/leistungen/sm24-l64-zylinder-schnitt.webp',
    breite: 1520,
    hoehe: 855,
    alt: 'Derselbe Profilzylinder im Längsschnitt, sichtbar sind Stifte, Federn und Schließbart',
    symbolbild: false,
  },
  L67: {
    id: 'L67',
    datei: bildL67,
    pfad: 'src/bilder/leistungen/sm24-l67-schluesselrohling.webp',
    breite: 1536,
    hoehe: 864,
    alt: 'Einzelner Schlüsselrohling ohne Einschnitte vor weißem Grund',
    symbolbild: false,
  },
  L68: {
    id: 'L68',
    datei: bildL68,
    pfad: 'src/bilder/leistungen/sm24-l68-schluessel-nach-rang.webp',
    breite: 1440,
    hoehe: 1080,
    alt: 'Sieben Schlüssel in drei Reihen auf Schiefer: oben einer, in der Mitte zwei, unten vier',
    symbolbild: false,
  },
  L70: {
    id: 'L70',
    datei: bildL70,
    pfad: 'src/bilder/leistungen/sm24-l70-foto-seite-1.webp',
    breite: 1440,
    hoehe: 1080,
    alt: 'Funkschlüssel flach von oben, die glatten Tasten zeigen zur Kamera',
    symbolbild: false,
  },
  L71: {
    id: 'L71',
    datei: bildL71,
    pfad: 'src/bilder/leistungen/sm24-l71-foto-seite-2.webp',
    breite: 1440,
    hoehe: 1080,
    alt: 'Derselbe Funkschlüssel gewendet, die glatte Rückseite zeigt zur Kamera',
    symbolbild: false,
  },
  R01: {
    id: 'R01',
    datei: bildR01,
    pfad: 'src/bilder/ratgeber/sm24-r01-ratgeber-autoschluessel-verloren.webp',
    breite: 1600,
    hoehe: 1000,
    alt: 'Leere Schlüsselschale auf einer Kommode im Flur, daneben nur ein Hausschlüsselbund',
    symbolbild: false,
  },
  R02: {
    id: 'R02',
    datei: bildR02,
    pfad: 'src/bilder/ratgeber/sm24-r02-ratgeber-kopie-programmierung.webp',
    breite: 1600,
    hoehe: 1000,
    alt: 'Mechanischer Autoschlüssel neben einem geöffneten Funkschlüssel mit Platine',
    symbolbild: false,
  },
  R03: {
    id: 'R03',
    datei: bildR03,
    pfad: 'src/bilder/ratgeber/sm24-r03-ratgeber-zylinder-messen.webp',
    breite: 1600,
    hoehe: 1000,
    alt: 'Ausgebauter Profilzylinder mit Befestigungsschraube und zusammengeklapptem Zollstock auf einem Holztisch',
    symbolbild: false,
  },
  R04: {
    id: 'R04',
    datei: bildR04,
    pfad: 'src/bilder/ratgeber/sm24-r04-ratgeber-schliessanlage.webp',
    breite: 1600,
    hoehe: 1000,
    alt: 'Eingang eines Mehrfamilienhauses mit Klingeltableau ohne Namen',
    symbolbild: false,
  },
  R05: {
    id: 'R05',
    datei: bildR05,
    pfad: 'src/bilder/ratgeber/sm24-r05-ratgeber-schluesselcode.webp',
    breite: 1600,
    hoehe: 1000,
    alt: 'Möbelschlüssel auf der Kante einer offenen Schublade über dem Schubladenschloss',
    symbolbild: false,
  },
  R06: {
    id: 'R06',
    datei: bildR06,
    pfad: 'src/bilder/ratgeber/sm24-r06-ratgeber-einbruchschutz.webp',
    breite: 1600,
    hoehe: 1000,
    alt: 'Terrassentür mit abschließbarem Griff in einem hellen Wohnraum',
    symbolbild: false,
  },
  R07: {
    id: 'R07',
    datei: bildR07,
    pfad: 'src/bilder/ratgeber/sm24-r07-ratgeber-wohnung-verloren.webp',
    breite: 1600,
    hoehe: 1000,
    alt: 'Weiße Wohnungstür von innen mit Türdrücker und Profilzylinder',
    symbolbild: false,
  },
  R08: {
    id: 'R08',
    datei: bildR08,
    pfad: 'src/bilder/ratgeber/sm24-r08-ratgeber-mechanisch-elektronisch.webp',
    breite: 1600,
    hoehe: 1000,
    alt: 'Mechanischer Profilzylinder und digitaler Knaufzylinder nebeneinander',
    symbolbild: false,
  },
  R09: {
    id: 'R09',
    datei: bildR09,
    pfad: 'src/bilder/ratgeber/sm24-r09-tutorial-schluessel-fotografieren.webp',
    breite: 1600,
    hoehe: 1000,
    alt: 'Hand fotografiert einen Hausschlüssel auf weißem Papier mit dem Smartphone',
    symbolbild: false,
  },
  R10: {
    id: 'R10',
    datei: bildR10,
    pfad: 'src/bilder/ratgeber/sm24-r10-tutorial-autoschluessel-fotografieren.webp',
    breite: 1600,
    hoehe: 1000,
    alt: 'Hand fotografiert einen Klapp-Funkschlüssel auf weißem Papier von oben',
    symbolbild: false,
  },
  R11: {
    id: 'R11',
    datei: bildR11,
    pfad: 'src/bilder/ratgeber/sm24-r11-tutorial-fahrzeugschein.webp',
    breite: 1600,
    hoehe: 1000,
    alt: 'Finger zeigt auf ein leeres Feld eines Formulars, das einem Fahrzeugschein nachempfunden ist',
    symbolbild: false,
  },
  R12: {
    id: 'R12',
    datei: bildR12,
    pfad: 'src/bilder/ratgeber/sm24-r12-tutorial-schluessel-nach-code.webp',
    breite: 1600,
    hoehe: 1000,
    alt: 'Spindschloss mit steckendem Codeschlüssel und Zweitschlüssel',
    symbolbild: false,
  },
  R13: {
    id: 'R13',
    datei: bildR13,
    pfad: 'src/bilder/ratgeber/sm24-r13-tutorial-einschicken.webp',
    breite: 1600,
    hoehe: 1000,
    alt: 'Hände stecken einen Hausschlüssel in eine gepolsterte Versandtasche',
    symbolbild: false,
  },
  R14: {
    id: 'R14',
    datei: bildR14,
    pfad: 'src/bilder/ratgeber/sm24-r14-tutorial-profilzylinder-messen.webp',
    breite: 1600,
    hoehe: 1000,
    alt: 'Ausgebauter Profilzylinder neben einem Stahllineal auf weißem Papier',
    symbolbild: false,
  },
  R15: {
    id: 'R15',
    datei: bildR15,
    pfad: 'src/bilder/ratgeber/sm24-r15-tutorial-not-gefahrenfunktion.webp',
    breite: 1600,
    hoehe: 1000,
    alt: 'Doppelzylinder mit je einem steckenden Schlüssel auf beiden Seiten',
    symbolbild: false,
  },
  R16: {
    id: 'R16',
    datei: bildR16,
    pfad: 'src/bilder/ratgeber/sm24-r16-tutorial-gleichschliessend.webp',
    breite: 1600,
    hoehe: 1000,
    alt: 'Ein Schlüssel auf einer Bank vor drei gleichen Türen in einem hellen Flur',
    symbolbild: false,
  },
  R17: {
    id: 'R17',
    datei: bildR17,
    pfad: 'src/bilder/ratgeber/sm24-r17-tutorial-hs-ghs.webp',
    breite: 1600,
    hoehe: 1000,
    alt: 'Schlüsselbund mit einem hervorgehobenen Schlüssel mit schwarzer Kappe',
    symbolbild: false,
  },
  R18: {
    id: 'R18',
    datei: bildR18,
    pfad: 'src/bilder/ratgeber/sm24-r18-tutorial-gehaeuseumbau.webp',
    breite: 1600,
    hoehe: 1000,
    alt: 'Altes Klappschlüsselgehäuse mit Elektronik neben einem neuen leeren Gehäuse',
    symbolbild: false,
  },
};

/** Das Bild zu einer ID oder `undefined`, wenn es (noch) nicht eingelesen ist. */
export function bildAusRegister(id: string): BildEintrag | undefined {
  return Object.prototype.hasOwnProperty.call(BILDREGISTER, id) ? BILDREGISTER[id] : undefined;
}
