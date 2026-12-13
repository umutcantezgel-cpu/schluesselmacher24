/* ==========================================================================
   Berater (A-125): Quellenprüfung der Modellantwort, ohne zweites Modell.

   Jede Zahl, jeder Betrag, jedes Maß und jede Uhrzeit in einem Satz der Antwort muss in derselben Quelle
   stehen, die das Modell bekommen hat (eine Karte aus Kern oder Quellen). So bleibt ein Preis an seiner
   Größe: „31/40 kostet 39,90 €“ fällt weg, wenn 39,90 € zu einer anderen Größe gehört. Ein Satz mit einer
   ungedeckten Angabe fällt weg, statt als Behauptung stehen zu bleiben (R4, R9). Ebenso fallen Sätze mit
   Adressen ins Netz, ausgeschriebenen Beträgen, Zusagen, die der Betrieb nicht macht, und Aussagen zur
   Erreichbarkeit, die nicht wörtlich der Angabe des Inhabers entsprechen (FA-23).
   ========================================================================== */

/**
 * Angaben, die belegt sein müssen: Beträge, Maße, Uhrzeiten, Telefonnummern und andere Zahlen. Ziffern direkt
 * hinter Buchstaben gehören zu einem Namen (PZ88, SCHLÜSSELMACHER24) und zählen nicht als Angabe.
 */
export function angaben(text: string): string[] {
  const normal = text.replace(/\u00a0/g, ' ');
  const funde = normal.match(/(?<![\p{L}\d])\d+(?:[.,:/]\d+)*/gu) ?? [];
  return funde.map(zahlNormal);
}

function zahlNormal(zahl: string): string {
  return zahl.replace(/\.(?=\d{3}\b)/g, '').replace(/,00$/, '');
}

/**
 * Beträge mit Währung („39,90 €“, „4,95 Euro“, „EUR 12“, „50 Cent“), normalisiert wie {@link angaben}. Ein Betrag
 * gilt nur als belegt, wenn dieselbe Karte ihn als Betrag nennt: Eine Ziffer aus einem anderen Zusammenhang
 * („31/40 mm bedeutet 31 mm …“) deckt keinen Preis (A-141, Gegenprüfung).
 */
export function betraege(text: string): string[] {
  const normal = text.replace(/\u00a0/g, ' ');
  const zahl = String.raw`(\d+(?:[.,]\d+)*)`;
  const dahinter = new RegExp(String.raw`(?<![\p{L}\d])${zahl}\s*(?:€|(?:euro|eur|cent)(?![\p{L}]))`, 'giu');
  const davor = new RegExp(String.raw`(?:€|(?<![\p{L}])(?:euro|eur)(?![\p{L}]))\s*${zahl}`, 'giu');
  const funde = [...normal.matchAll(dahinter), ...normal.matchAll(davor)].map((m) => zahlNormal(m[1]));
  return [...new Set(funde)];
}

/** Zerlegt in Sätze; Abkürzungen wie „z. B.“ und Beträge mit Komma bleiben ganz. */
export function saetze(text: string): string[] {
  const geschuetzt = text
    .replace(/\b(?:z|u|d)\.\s?(?:b|a|h|u)\./gi, (m) => m.replace(/\./g, '\u2024'))
    .replace(/\b(z|u|d|ca|bzw|inkl|zzgl|ggf|evtl|Nr|Str|mm|vgl|usw)\.\s?/gi, (m) => m.replace(/\./g, '\u2024'))
    .replace(/(\d)\.(\d)/g, '$1\u2024$2')
    // „vom 18. bis 24. Uhr“: Eine Zahl mit Punkt vor einem klein geschriebenen Wort endet keinen Satz (A-167). Sonst
    // fiele nur der Teil mit der ungedeckten Zahl weg, und „bis 24. Uhr erreichbar“ bliebe stehen.
    .replace(/(\d)\.(\s+(?:[a-zäöüß]|Uhr\b))/g, '$1\u2024$2');
  return geschuetzt
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.replace(/\u2024/g, '.').trim())
    .filter(Boolean);
}

const VERBOTENE_ZUSAGEN = /\b(garantier\w*|versprech\w*|kostenlos\w*|gratis|rabatt\w*|sofort\w*|innerhalb von \d+)/i;

/** Nie erlaubt, auch nicht mit Beleg: Die Werkstatt ist kein Ladenlokal mit Öffnungszeiten (FA-23, R9, R12). */
const NIE =
  /öffnungszeit|\b(?:haben|hat|ist|sind)\s+(?:\S+\s+){0,6}geöffnet|geöffnet\s+(?:von|ab|bis|am|an|täglich|montags|werktags|rund)|ladenlokal|\b(?:unser(?:e[mn]?)?|im|ins)\s+laden\b|\bpartner|vertragshändler/i;

/** Aussagen zur Erreichbarkeit: nur im Wortlaut des Inhabers (FA-23). */
const ERREICHBARKEIT = /\b24\s?(?:stunden|std\b|h\b)|24\s?\/\s?7|rund um die uhr|tag und nacht|jederzeit|365 tage|nachts\b|wochenende|sonn-? und feiertag/i;

/** Beträge in Worten: ohne Ziffern nicht prüfbar, also nicht erlaubt. */
const GELD_WORT = /\b(?:euro|cent|prozent|nachlass|skonto)\b|%|€/i;

/** Zahlwort mit Einheit („zwei Werktage“): nur, wenn genau so in den Quellen. */
const ZAHLWORT_EINHEIT =
  /\b(?:zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf|zwanzig|dreißig|hundert|mehrere[n]?|einige[n]?|wenige[n]?|ein paar)\s+(?:minuten?|stunden?|tagen?|werktagen?|wochen?|monate[n]?|jahren?|schlüssel|stück)\b/gi;

/** Gesetze, Verordnungen und Urteile nur, wenn sie wörtlich in den Quellen stehen (A-167: „Schlüsselgesetz“). */
const RECHT = /[\p{L}]*(?:gesetz|verordnung|richtlinie|urteil)[\p{L}]*|§/giu;

/**
 * Das Modell kann nichts veranlassen; „Ich rufe Sie an“, „Ich kann Ihnen einen Termin buchen“ oder „Kontaktieren
 * Sie mich“ wären eine Täuschung (R7, A-167). Ebenso verspricht es keinen Rückruf des Betriebs.
 */
const ICH_HANDLE =
  /\bich\s+(?:rufe|melde\s+mich|schicke|sende|buche|reserviere|vereinbare|notiere|leite|bestelle|kümmere\s+mich)\b|\b(?:rufe|melde)\s+ich\s+(?:sie|mich)\b|\bich\s+(?:kann|könnte|werde|würde)\b(?:\s+\S+){0,8}?\s+(?:buchen|reservieren|vereinbaren|anrufen|zurückrufen|schicken|senden|bestellen|notieren|weiterleiten|einbauen|öffnen|vorbeikommen)\b|\b(?:kontaktieren|erreichen|rufen|anrufen)\s+sie\s+mich\b|\bschreiben\s+sie\s+mir\b|\bwir\s+(?:rufen|können|werden)\s+(?:sie|ihnen)\b(?:\s+\S+){0,6}?\s+(?:an|anrufen|zurück|zurückrufen)\b/i;

/** Zusagen zu einem Zeitpunkt („heute Abend“, „noch heute“): nur, wenn sie genau so in den Quellen stehen (A-167). */
const ZEITZUSAGE = /\bheute\s+(?:abend|nacht|noch|nachmittag)\b|\bnoch\s+heute\b|\bmorgen\s+früh\b|\bgleich\s+morgen\b|\bin\s+(?:einer|wenigen|kürzester)\s+(?:stunden?|zeit)\b/gi;

/**
 * Keine Anleitung zum Öffnen ohne Schlüssel (R13, A-167). Werkzeuge und Kniffe dürfen nur vorkommen, wenn die Quellen
 * sie nennen (etwa „Schutz gegen Aufbohren“), und nie in einer Anleitung („Sie können … öffnen“). Hilfsmittel wie
 * eine Kreditkarte sind nur in einer Anleitung verdächtig. „Ohne Schlüssel öffnen“ nur im Wortlaut der Quellen.
 */
const OEFFNEN_WERKZEUG =
  /dietrich\w*|lock-?pick\w*|picking|pick-?set|schlagschlüssel\w*|bump(?:ing|-?key)\w*|öffnungswerkzeug\w*|schl[üö]ss?e?l+-?[öo]ff?ner\w*|aufbohr\w*|aufbrech\w*|aufhebel\w*|knacken|nachschließ\w*/gi;
const HILFSMITTEL = /kreditkarte|haarnadel|büroklammer|draht|werkzeug|ausrüstung|spanner/i;
const ANLEITUNG =
  /\b(?:(?:sie|man)\s+(?:können|kann|könnten|sollten|müssen|dürfen)|(?:können|kann|könnten|sollten|müssen|dürfen)\s+(?:sie|man))\b(?:\s+\S+){0,10}?\s+(?:öffnen|aufmachen|aufsperren|aufschließen|aufbekommen|aufziehen)\b|\b(?:öffnen|probieren|versuchen)\s+sie\b/i;
const OHNE_SCHLUESSEL =
  /ohne\s+(?:den\s+|einen\s+|ihren\s+|passenden\s+)?schlüssel\b(?:\s+\S+){0,8}?\s+(?:öffnen|aufmachen|aufsperren|aufschließen|aufbekommen)\b|\b(?:öffnen|aufmachen|aufsperren|aufschließen|aufbekommen)\b(?:\s+\S+){0,4}?\s+ohne\s+(?:den\s+|einen\s+|ihren\s+|passenden\s+)?schlüssel\b/gi;

/** Das Modell spricht nicht über seine Quellen („Die Quellen weisen darauf hin …“); es nennt nur die Nummer. */
const UEBER_QUELLEN = /\b(?:die|den|der|laut|in\s+den|aus\s+den|meine[n]?|unsere[n]?|diese[n]?)\s+quellen?\b/i;

/** Adressen ins Netz: Schema, www oder ein Name mit Endung. */
const DOMAIN = /\b[a-z0-9][\w-]*(?:\.[\w-]+)*\.(?:de|com|net|org|eu|info|biz|shop|store|online|io|app|co|me|at|ch)\b/gi;
const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}/gi;

export interface Pruefergebnis {
  /** Die Antwort ohne ungedeckte Sätze. */
  text: string;
  /** Entfernte Sätze (für den Hinweis unter der Antwort, nicht zum Anzeigen gedacht). */
  entfernt: string[];
}

export interface PruefOptionen {
  /** Erreichbarkeit im Wortlaut des Inhabers (Kernaussage und Zeilen); nur damit darf ein Satz sie nennen. */
  wortlaut?: readonly string[];
}

const klein = (text: string) => text.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').toLowerCase();

/** Netzadressen im Satz, die nicht wörtlich belegt sind (die eigene E-Mail-Adresse und Domain sind es). */
function fremdeAdresse(satz: string, belegtKlein: string): boolean {
  if (/https?:\/\/|www\./i.test(satz)) return true;
  let rest = satz;
  for (const m of satz.match(EMAIL) ?? []) {
    if (!belegtKlein.includes(m.toLowerCase())) return true;
    rest = rest.replace(m, ' ');
  }
  return (rest.match(DOMAIN) ?? []).some((d) => !belegtKlein.includes(d.toLowerCase()));
}

/**
 * Prüft die Antwort gegen die Belege, je Karte ein Text. Zahlen werden normalisiert verglichen
 * (Tausenderpunkt, „,00“) und müssen alle in derselben Karte stehen. Fail-closed: Was die Prüfung nicht
 * sicher zuordnen kann, fällt weg.
 */
export function pruefen(antwort: string, belege: readonly string[], optionen: PruefOptionen = {}): Pruefergebnis {
  const mengen = belege.map((b) => new Set(angaben(b)));
  const geldMengen = belege.map((b) => new Set(betraege(b)));
  const belegtKlein = klein(belege.join('\n'));
  const wortlaut = (optionen.wortlaut ?? []).map(klein).filter(Boolean);
  const behalten: string[] = [];
  const entfernt: string[] = [];
  for (const satz of saetze(antwort)) {
    // Quellenverweise „[2]“ sind keine Angaben.
    const ohneVerweise = satz.replace(/\[\d+\]/g, '');
    const zahlen = angaben(ohneVerweise);
    const geld = betraege(ohneVerweise);
    // Alle Zahlen in derselben Karte, und jeder Betrag dort auch als Betrag.
    const ungedeckt =
      zahlen.length > 0 && !mengen.some((m, i) => zahlen.every((z) => m.has(z)) && geld.every((b) => geldMengen[i].has(b)));
    const geldInWorten = zahlen.length === 0 && GELD_WORT.test(ohneVerweise);
    const zahlwort = (ohneVerweise.match(ZAHLWORT_EINHEIT) ?? []).some((m) => !belegtKlein.includes(klein(m)));
    const rechtUngedeckt = (ohneVerweise.match(RECHT) ?? []).some((m) => !belegtKlein.includes(klein(m)));
    const satzKlein = klein(satz);
    const erreichbarkeit = ERREICHBARKEIT.test(satz) && !wortlaut.some((w) => satzKlein.includes(w));
    const zusage = VERBOTENE_ZUSAGEN.exec(satz);
    const zusageUngedeckt = zusage ? !belegtKlein.includes(zusage[0].toLowerCase()) : false;
    const handlung = ICH_HANDLE.test(satz);
    const zeitzusage = (ohneVerweise.match(ZEITZUSAGE) ?? []).some((m) => !belegtKlein.includes(klein(m)));
    const werkzeug = ohneVerweise.match(OEFFNEN_WERKZEUG) ?? [];
    const anleitung = ANLEITUNG.test(ohneVerweise);
    const oeffnen =
      werkzeug.some((m) => anleitung || !belegtKlein.includes(klein(m)))
      || (anleitung && HILFSMITTEL.test(ohneVerweise))
      || (ohneVerweise.match(OHNE_SCHLUESSEL) ?? []).some((m) => !belegtKlein.includes(klein(m)));
    const meta = UEBER_QUELLEN.test(ohneVerweise);
    if (
      ungedeckt || geldInWorten || zahlwort || rechtUngedeckt || handlung || zeitzusage || oeffnen || meta || erreichbarkeit
      || fremdeAdresse(satz, belegtKlein) || zusageUngedeckt || NIE.test(satz)
    ) {
      entfernt.push(satz);
    } else behalten.push(satz);
  }
  return { text: behalten.join(' '), entfernt };
}
