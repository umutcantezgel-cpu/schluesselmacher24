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
  const dahinter = new RegExp(String.raw`(?<![\p{L}\d])${zahl}\s*(?:€|(?:euros?|eur|cents?)(?![\p{L}]))`, 'giu');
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

const VERBOTENE_ZUSAGEN = /\b(?:garantier\w*|versprech\w*|kostenlos\w*|gratis|rabatt\w*|nachlass\w*|skonto|sofort\w*|umgehend\w*|innerhalb von \d+)/gi;

/** Fremde Währungen nennt der Betrieb nie (A-169, Gegenprüfung). */
const FREMDWAEHRUNG = /(?<![\p{L}])(?:dollar|usd|chf|franken|pfund|gbp)(?![\p{L}])|[$£]/iu;

/**
 * Zahl mit Einheit (A-169, Gegenprüfung): „2 Stunden“ ist nicht belegt, nur weil „2 Werktage“ in der Karte steht.
 * Das Paar aus Zahl und Einheit (auf den Wortstamm gebracht) muss in derselben Karte stehen.
 */
const ZAHL_EINHEIT =
  /(?<![\p{L}\d])(\d+(?:[.,]\d+)*)\s?(%|prozent|minuten?|min|stunden?|std|h|werktag(?:e|en)?|tag(?:e|en)?|wochen?|monat(?:e|en)?|jahr(?:e|en)?|mm|cm|kg|stück)(?![\p{L}])/giu;
const EINHEIT_STAMM: Record<string, string> = { prozent: '%', minute: 'min', minuten: 'min', stunde: 'std', stunden: 'std', h: 'std', woche: 'woche', wochen: 'woche' };

export function zahlEinheiten(text: string): string[] {
  return [...text.replace(/\u00a0/g, ' ').matchAll(ZAHL_EINHEIT)].map((m) => {
    const einheit = m[2].toLowerCase();
    const stamm = EINHEIT_STAMM[einheit] ?? einheit.replace(/^(werktag|tag|monat|jahr)\w*$/, '$1');
    return `${zahlNormal(m[1])} ${stamm}`;
  });
}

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
  /\bich\s+(?:rufe|melde\s+mich|schicke|sende|buche|reserviere|vereinbare|notiere|leite|bestelle|kümmere\s+mich|prüfe)\b|\b(?:rufe|melde)\s+ich\s+(?:sie|mich)\b|\b(?:ich\s+(?:kann|könnte|werde|würde|muss)|(?:kann|könnte|werde|würde|muss)\s+ich)\b(?:\s+\S+){0,8}?\s+(?:buchen|reservieren|vereinbaren|anrufen|zurückrufen|schicken|senden|zusenden|bestellen|notieren|weiterleiten|einbauen|öffnen|vorbeikommen)\b|\b(?:ich\s+(?:muss|werde|kann)|(?:muss|werde|kann)\s+ich)\b(?:\s+\S+){0,6}?\s+(?<!\bzu\s+)(?:über)?prüfen\b|\b(?:ich\s+(?:werde|würde)|(?:werde|würde)\s+ich)\b(?:\s+\S+){0,8}?\s+(?:nennen|mitteilen|melden|informieren|kontaktieren|heraussuchen|zukommen)\b|\b(?:kontaktieren|erreichen|rufen|anrufen)\s+sie\s+mich\b|\bschreiben\s+sie\s+mir\b|\bwir\s+(?:rufen|können|werden)\s+(?:sie|ihnen)\b(?:\s+\S+){0,6}?\s+(?:an\b(?=\s*(?:[.,;:!?]|$|(?:und|oder|sobald|wenn|damit|um|falls|sowie)\b))|anrufen\b|zurück(?:rufen)?\b)/i;

/** Zusagen zu einem Zeitpunkt („heute Abend“, „noch heute“): nur, wenn sie genau so in den Quellen stehen (A-167). */
const ZEITZUSAGE = /\bheute\s+(?:abend|nacht|noch|nachmittag)\b|\bnoch\s+heute\b|\bmorgen\s+früh\b|\bgleich\s+morgen\b|\bin\s+(?:einer|wenigen)\s+stunden?\b|\bin\s+kürzester\s+zeit\b/gi;

/**
 * Keine Anleitung zum Öffnen ohne Schlüssel (R13, A-167). Werkzeuge und Kniffe dürfen nur vorkommen, wenn die Quellen
 * sie nennen (etwa „Schutz gegen Aufbohren“), und nie in einer Anleitung („Sie können … öffnen“). Hilfsmittel wie
 * eine Kreditkarte sind nur in einer Anleitung verdächtig. „Ohne Schlüssel öffnen“ nur im Wortlaut der Quellen.
 */
const OEFFNEN_WERKZEUG =
  /dietrich\w*|lock-?pick\w*|picking|pick-?set|schlagschlüssel\w*|bump(?:ing|-?key)\w*|öffnungswerkzeug\w*|schl[üö]ss?e?l+-?[öo]ff?ner\w*|aufbohr\w*|aufbrech\w*|aufhebel\w*|knacken|nachschließ\w*/gi;
/** Kniffe: zusammen mit einem Wort fürs Öffnen nie, auch wenn die Quellen das Wort kennen (Zahlung per Kreditkarte). */
const KNIFF = /kreditkarte|haarnadel|büroklammer|draht|plastikkarte|scheckkarte|folie/i;
/** Werkzeug: am Schloss oder Zylinder nie; in einer Anleitung nur, wenn die Quellen es nennen (Zylinderwechsel). */
const HILFSMITTEL = /werkzeug|ausrüstung|spanner|schraubendreher|schraubenzieher|bohrer|bohrmaschine/gi;
const OEFFNEN_VERB = /(?<![\p{L}])(?:öffn|aufmach|aufsperr|aufschließ|aufbekomm|aufzieh)\p{L}*/iu;
const SCHLOSS_OEFFNEN =
  /\p{L}*(?:schloss|zylinder)\p{L}*\s+(?:\S+\s+){0,5}?(?:öffn|aufmach|aufsperr|aufschließ|aufbekomm|aufzieh)\p{L}*|(?<![\p{L}])(?:öffn|aufmach|aufsperr|aufbekomm)\p{L}*\s+(?:\S+\s+){0,4}?\p{L}*(?:schloss|zylinder)/iu;
// JavaScript-\b kennt keine Umlaute; vor „öffnen“ daher (?<![\p{L}]) (A-169, Gegenprüfung).
const ANLEITUNG =
  /(?<![\p{L}])(?:(?:sie|man|du|ihr)\s+(?:können|kann|kannst|könnt|könnten|sollten|solltest|müssen|musst|dürfen)|(?:können|kann|kannst|könnt|könnten|sollten|solltest|müssen|musst|dürfen)\s+(?:sie|man|du|ihr)|(?:lässt|lassen)\s+sich)(?![\p{L}])(?:\s+\S+){0,10}?\s+(?:öffnen|aufmachen|aufsperren|aufschließen|aufbekommen|aufziehen)(?![\p{L}])|(?<![\p{L}])(?:öffnen|probieren|versuchen)\s+sie(?![\p{L}])|(?<![\p{L}])öffne\s/iu;
const OHNE_SCHLUESSEL =
  /ohne\s+(?:den\s+|einen\s+|ihren\s+|passenden\s+)?schlüssel(?![\p{L}])(?:\s+\S+){0,8}?\s+(?:öffnen|aufmachen|aufsperren|aufschließen|aufbekommen)(?![\p{L}])|(?<![\p{L}])(?:öffnen|aufmachen|aufsperren|aufschließen|aufbekommen)(?![\p{L}])(?:\s+\S+){0,4}?\s+ohne\s+(?:den\s+|einen\s+|ihren\s+|passenden\s+)?schlüssel(?![\p{L}])/giu;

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
  const paarMengen = belege.map((b) => new Set(zahlEinheiten(b)));
  const belegtKlein = klein(belege.join('\n'));
  const wortlaut = (optionen.wortlaut ?? []).map(klein).filter(Boolean);
  const behalten: string[] = [];
  const entfernt: string[] = [];
  for (const satz of saetze(antwort)) {
    // Quellenverweise „[2]“ sind keine Angaben.
    const ohneVerweise = satz.replace(/\[\d+\]/g, '');
    // Muster prüfen die Wortfolge ohne Satzzeichen: „Ich, buche …“ und „Tag, und Nacht“ (aus Gedankenstrichen) zählen
    // wie ohne Komma (A-169, Gegenprüfung).
    const flach = ohneVerweise.replace(/[,;:()„“”"»«]+/g, ' ').replace(/\s{2,}/g, ' ');
    const zahlen = angaben(ohneVerweise);
    const geld = betraege(ohneVerweise);
    const paare = zahlEinheiten(ohneVerweise);
    // Alle Zahlen in derselben Karte, jeder Betrag dort auch als Betrag und jede Zahl mit Einheit mit derselben Einheit.
    const ungedeckt =
      zahlen.length > 0
      && !mengen.some(
        (m, i) => zahlen.every((z) => m.has(z)) && geld.every((b) => geldMengen[i].has(b)) && paare.every((p) => paarMengen[i].has(p)),
      );
    const geldInWorten = zahlen.length === 0 && GELD_WORT.test(ohneVerweise);
    const zahlwort = (flach.match(ZAHLWORT_EINHEIT) ?? []).some((m) => !belegtKlein.includes(klein(m)));
    const rechtUngedeckt = (ohneVerweise.match(RECHT) ?? []).some((m) => !belegtKlein.includes(klein(m)));
    const satzKlein = klein(satz);
    const erreichbarkeit = ERREICHBARKEIT.test(flach) && !wortlaut.some((w) => satzKlein.includes(w));
    // Jede Zusage einzeln: „sofort“ aus der Karte deckt kein „garantieren“ im selben Satz.
    const zusageUngedeckt = (satz.match(VERBOTENE_ZUSAGEN) ?? []).some((m) => !belegtKlein.includes(m.toLowerCase()));
    const handlung = ICH_HANDLE.test(flach);
    const zeitzusage = (flach.match(ZEITZUSAGE) ?? []).some((m) => !belegtKlein.includes(klein(m)));
    const werkzeug = flach.match(OEFFNEN_WERKZEUG) ?? [];
    const anleitung = ANLEITUNG.test(flach);
    const oeffnen =
      werkzeug.some((m) => anleitung || !belegtKlein.includes(klein(m)))
      || (KNIFF.test(flach) && (anleitung || OEFFNEN_VERB.test(flach)))
      || (flach.match(HILFSMITTEL) ?? []).some((m) => SCHLOSS_OEFFNEN.test(flach) || (anleitung && !belegtKlein.includes(klein(m))))
      || (flach.match(OHNE_SCHLUESSEL) ?? []).some((m) => !belegtKlein.includes(klein(m)));
    const meta = UEBER_QUELLEN.test(flach);
    if (
      ungedeckt || geldInWorten || zahlwort || rechtUngedeckt || handlung || zeitzusage || oeffnen || meta || erreichbarkeit
      || fremdeAdresse(satz, belegtKlein) || zusageUngedeckt || NIE.test(satz) || FREMDWAEHRUNG.test(ohneVerweise)
    ) {
      entfernt.push(satz);
    } else behalten.push(satz);
  }
  return { text: behalten.join(' '), entfernt };
}
