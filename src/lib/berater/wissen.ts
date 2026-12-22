import { ablaufText } from '@/components/rubrik/rubrik-ablauf';
import { aufzaehlung } from '@/lib/codelinie-texte';
import { ablaufWerte } from '@/lib/kundenservice/ablauf';
import { kundenserviceFragen, type FragenEinstellungen, type FragenOptionen } from '@/lib/kundenservice/fragen';
import { NACHWEIS_ZITATE, nachweisInWorten } from '@/lib/kundenservice/nachweise';
import { KUNDENSERVICE_BESCHREIBUNG, KUNDENSERVICE_PFAD, KUNDENSERVICE_SEITEN, kundenservicePfad } from '@/lib/kundenservice/seiten';
import { lexikon, lexikonAnker, type LexikonEintrag } from '@/lib/portal/lexikon';
import { normAnker, normen, type NormEintrag } from '@/lib/portal/normen';
import { PORTAL_BEREICHE, PORTAL_BESCHREIBUNG } from '@/lib/portal/seiten';
import type { Guide, Rubrik, ServicePage, Settings, Tutorial, VehicleMake } from '@/lib/types';

import { istInterneAdresse, KARTE_MAX, type Karte } from './karten';

/* ==========================================================================
   Berater (A-141): Stufe 3 aus allen Inhalten der Seite.

   Jede Karte entsteht aus denselben Daten und Funktionen wie die Seite, auf die sie verweist (R1): Rubriken
   mit Ablauf und Nachweis, Leistungsseiten, Ratgeber, Anleitungen, Lexikon, Normen und Regeln, Kundenservice
   samt häufigen Fragen, Informationsportal und Automarken. Kein Text wird doppelt gepflegt; ändert der Inhaber
   einen Text im Backend, folgt die Karte, sobald die Route `/ki-berater/wissen` neu erzeugt wird.
   Diese Datei ist rein (kein Dateizugriff), damit Tests sie direkt mit den Inhalten aufrufen können.
   ========================================================================== */

type Kopf = Omit<Karte, 'text'>;

const klein = (text: string) => text.toLowerCase().trim();

/** Satzende ergänzen, wenn ein Stichpunkt ohne Punkt endet. */
function satz(text: string): string {
  const t = text.trim();
  return /[.!?:]$/.test(t) ? t : `${t}.`;
}

/**
 * Zerlegt einen Text an Zeilen- und Satzgrenzen in Stücke von höchstens `max` Zeichen. Ein einzelner Satz über
 * der Grenze wird am letzten Leerzeichen davor geteilt; es geht kein Wort verloren. Nur ein einzelnes Wort ohne
 * Leerzeichen über der Grenze wird hart geteilt (in den Daten gibt es keins, der Test hält das fest).
 */
export function stuecke(text: string, max = KARTE_MAX): string[] {
  const teile: string[] = [];
  let aktuell = '';
  const anhaengen = (stueck: string, trenner: string) => {
    const kandidat = aktuell ? `${aktuell}${trenner}${stueck}` : stueck;
    if (kandidat.length <= max) {
      aktuell = kandidat;
      return;
    }
    if (aktuell) teile.push(aktuell);
    aktuell = stueck;
  };
  const zeilen = text
    .split('\n')
    .map((zeile) => zeile.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  for (const zeile of zeilen) {
    // Sätze einer Zeile bleiben mit Leerzeichen verbunden, Zeilen mit Zeilenumbruch.
    zeile.split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ0-9„])/).forEach((saetzchen, i) => {
      let rest = saetzchen;
      while (rest.length > max) {
        if (aktuell) teile.push(aktuell);
        aktuell = '';
        const schnitt = rest.lastIndexOf(' ', max);
        const bis = schnitt > 0 ? schnitt : max;
        teile.push(rest.slice(0, bis).trim());
        rest = rest.slice(bis).trim();
      }
      if (rest) anhaengen(rest, i === 0 ? '\n' : ' ');
    });
  }
  if (aktuell) teile.push(aktuell);
  return teile;
}

/** Karte(n) zu einem Kopf: Ein langer Text wird auf mehrere Karten mit „Teil n“ im Titel verteilt. */
export function teilKarten(kopf: Kopf, text: string): Karte[] {
  if (!istInterneAdresse(kopf.link)) return [];
  const teile = stuecke(text);
  if (teile.length <= 1) return teile.map((t) => ({ ...kopf, text: t }));
  return teile.map((t, i) => ({ ...kopf, id: `${kopf.id}#${i + 1}`, titel: `${kopf.titel} (Teil ${i + 1})`, text: t }));
}

/**
 * Satz aus dem Nachweiskasten der Wegseite, wortgleich (R13): auch wo die Rubrik beim Bestellen keinen Nachweis
 * verlangt, nennt die Seite ihn für Nachschlüssel oder für Arbeiten vor Ort; die Karte sagt dasselbe (R1).
 */
function nachweisZitat(ziel: string): string | undefined {
  return Object.values(NACHWEIS_ZITATE).find((zitat) => zitat.href === ziel)?.satz;
}

/** Rubriken (Wege im Hub): Erklärung, Nachweis und Ablauf mit den Werten aus den Einstellungen. */
export function rubrikKarten(rubriken: readonly Rubrik[], settings: Pick<Settings, 'booking'>): Karte[] {
  const werte = ablaufWerte(settings);
  return rubriken
    .filter((rubrik) => rubrik.status === 'live')
    .flatMap((rubrik) => {
      // Dieselben Worte wie auf „Formulare und Anfragen“ (Roller: Ersatznachweis, Service vor Ort: Bestätigung in der Anfrage).
      const nachweis = rubrik.nachweis !== 'keiner' || rubrik.ziel === NACHWEIS_ZITATE.vorOrt.href ? nachweisInWorten(rubrik) : '';
      const schritte = rubrik.ablauf
        .map((schritt, i) => ({ i, text: ablaufText(schritt.text, werte), titel: schritt.titel }))
        .filter((schritt) => schritt.text)
        .map(({ i, text, titel }) => `Schritt ${i + 1}, ${titel}: ${text}`);
      const zitat = nachweisZitat(rubrik.ziel);
      const text = [
        satz(rubrik.erklaerung),
        nachweis ? `Nachweis: ${nachweis}.` : '',
        zitat ? `Berechtigungsnachweis: ${zitat}` : '',
        ...schritte,
      ]
        .filter(Boolean)
        .join('\n');
      return teilKarten(
        {
          id: `daten/rubrik-${rubrik.id}`,
          stufe: 3,
          titel: rubrik.zusatz ? `${rubrik.name} (${rubrik.zusatz})` : rubrik.name,
          link: rubrik.ziel,
          stichworte: [...new Set([klein(rubrik.name), klein(rubrik.laienname)])],
        },
        text,
      );
    });
}

const BEREICHE: Readonly<Record<string, string>> = {
  'tuer-und-schliesstechnik': 'Tür- und Schließtechnik',
  sicherheitstechnik: 'Sicherheitstechnik',
};

/** Leistungsseiten der Tür- und Schließtechnik und der Sicherheitstechnik, nur aktive (wie `getServicePages`). */
export function leistungKarten(seiten: readonly ServicePage[]): Karte[] {
  return seiten
    .filter((seite) => seite.active)
    .flatMap((seite) =>
      teilKarten(
        {
          id: `daten/leistung-${seite.area}-${seite.slug}`,
          stufe: 3,
          titel: `${BEREICHE[seite.area] ?? 'Leistung'}: ${seite.title}`,
          link: `/${seite.area}/${seite.slug}`,
          stichworte: [klein(seite.title)],
        },
        [satz(seite.summary), ...seite.bullets.map(satz)].join('\n'),
      ),
    );
}

/** Ratgeber: Einleitung und je Abschnitt eine Karte. */
export function ratgeberKarten(ratgeber: readonly Guide[]): Karte[] {
  return ratgeber.flatMap((guide) => {
    const link = `/ratgeber/${guide.slug}`;
    return [
      ...teilKarten({ id: `daten/ratgeber-${guide.slug}`, stufe: 3, titel: `Ratgeber: ${guide.title}`, link, stichworte: [klein(guide.title)] }, guide.excerpt),
      ...guide.body.flatMap((abschnitt, i) =>
        teilKarten(
          { id: `daten/ratgeber-${guide.slug}-${i + 1}`, stufe: 3, titel: `${guide.title}: ${abschnitt.heading}`, link, stichworte: [] },
          abschnitt.text,
        ),
      ),
    ];
  });
}

/** Anleitungen: Kurzantwort und die Schritte (nur veröffentlichte, wie `getTutorials`). */
export function anleitungKarten(anleitungen: readonly Tutorial[]): Karte[] {
  return anleitungen.flatMap((tutorial) => {
    const link = `/tutorials/${tutorial.slug}`;
    const schritte = tutorial.steps.map((schritt, i) => `Schritt ${i + 1}, ${schritt.heading}: ${schritt.text}`).join('\n');
    return [
      ...teilKarten(
        { id: `daten/anleitung-${tutorial.slug}`, stufe: 3, titel: `Anleitung: ${tutorial.title}`, link, stichworte: [klein(tutorial.title)] },
        tutorial.answer,
      ),
      ...(schritte
        ? teilKarten({ id: `daten/anleitung-${tutorial.slug}-schritte`, stufe: 3, titel: `${tutorial.title}: Schritt für Schritt`, link, stichworte: [] }, schritte)
        : []),
    ];
  });
}

/** Lexikon der Schließtechnik: je Begriff eine Karte mit Anker auf der Lexikonseite. */
export function lexikonKarten(eintraege: readonly LexikonEintrag[] = lexikon()): Karte[] {
  return eintraege.flatMap((eintrag) =>
    teilKarten(
      {
        id: `daten/lexikon-${eintrag.id}`,
        stufe: 3,
        titel: `Lexikon: ${eintrag.begriff}`,
        link: `/informationsportal/lexikon#${lexikonAnker(eintrag.id)}`,
        stichworte: [...new Set([eintrag.begriff, ...(eintrag.auch ?? [])].map(klein))],
      },
      [eintrag.auch?.length ? `${eintrag.begriff}, auch ${aufzaehlung(eintrag.auch)} genannt.` : '', ...eintrag.text].filter(Boolean).join('\n'),
    ),
  );
}

/** Normen und Regeln: je Eintrag eine Karte mit Anker; die Quelle beim Herausgeber nur mit Namen, ohne Adresse. */
export function normKarten(eintraege: readonly NormEintrag[] = normen()): Karte[] {
  return eintraege.flatMap((eintrag) =>
    teilKarten(
      {
        id: `daten/norm-${eintrag.id}`,
        stufe: 3,
        titel: `${eintrag.kennung}: ${eintrag.kurz}`,
        link: `/informationsportal/normen#${normAnker(eintrag.id)}`,
        stichworte: [...new Set([klein(eintrag.kennung), klein(eintrag.kennung).replace(/\s+/g, ''), klein(eintrag.kurz)])],
      },
      [`${eintrag.kennung}: ${eintrag.titelTeile.join(', ')}.`, eintrag.gegenstand, eintrag.fuerSie, `Herausgeber: ${eintrag.quelle.herausgeber}.`].join('\n'),
    ),
  );
}

/** Kundenservice: Übersicht, die acht Unterseiten und jede häufige Frage (dieselben Antworten wie auf der Seite). */
export function kundenserviceKarten(settings: FragenEinstellungen, optionen: FragenOptionen): Karte[] {
  const uebersicht: Karte = {
    id: 'daten/kundenservice',
    stufe: 3,
    titel: 'Kundenservice',
    text: `${KUNDENSERVICE_BESCHREIBUNG}\nThemen: ${aufzaehlung(KUNDENSERVICE_SEITEN.map((seite) => seite.titel))}.`,
    link: KUNDENSERVICE_PFAD,
    stichworte: ['kundenservice', 'service', 'hilfe'],
  };
  const seiten = KUNDENSERVICE_SEITEN.flatMap((seite) =>
    teilKarten(
      { id: `daten/kundenservice-${seite.slug}`, stufe: 3, titel: `Kundenservice: ${seite.titel}`, link: kundenservicePfad(seite.slug), stichworte: [klein(seite.titel)] },
      `${satz(seite.kurz)}\n${seite.beschreibung}`,
    ),
  );
  const fragen = kundenserviceFragen(settings, optionen).flatMap((gruppe) =>
    gruppe.fragen.flatMap((frage) =>
      teilKarten(
        {
          id: `daten/frage-${frage.id}`,
          stufe: 3,
          titel: frage.frage,
          link: `${kundenservicePfad('haeufige-fragen')}#frage-${frage.id}`,
          stichworte: [klein(gruppe.titel)],
        },
        frage.antwort.join('\n'),
      ),
    ),
  );
  return [uebersicht, ...seiten, ...fragen];
}

/** Informationsportal: Übersicht und alle Bereiche. */
export function portalKarten(): Karte[] {
  return [
    {
      id: 'daten/portal',
      stufe: 3,
      titel: 'Informationsportal',
      text: `${PORTAL_BESCHREIBUNG}\nBereiche: ${aufzaehlung(PORTAL_BEREICHE.map((b) => b.titel))}.`,
      link: '/informationsportal',
      stichworte: ['informationsportal', 'wissen', 'anleitung', 'ratgeber', 'lexikon'],
    },
    ...PORTAL_BEREICHE.flatMap((bereich) =>
      teilKarten(
        { id: `daten/portal-${bereich.id}`, stufe: 3, titel: `Informationsportal: ${bereich.titel}`, link: bereich.href, stichworte: [klein(bereich.titel)] },
        [satz(bereich.kurz), bereich.beschreibung ?? ''].filter(Boolean).join('\n'),
      ),
    ),
  ];
}

function baujahre(model: VehicleMake['models'][number]): string {
  return model.yearTo ? `${model.name} (Baujahre ${model.yearFrom} bis ${model.yearTo})` : `${model.name} (ab Baujahr ${model.yearFrom})`;
}

/**
 * Automarken mit eigener Seite: Modelle mit Baujahren, im Wortlaut der Markenseite („Für … sehen Sie Baujahre,
 * Schlüsselarten und Preise“). Preise stehen nicht in der Karte; sie hängen am Modell und an der Schlüsselart.
 */
export function markenKarten(marken: readonly VehicleMake[]): Karte[] {
  return marken
    .filter((marke) => marke.models.length > 0)
    .flatMap((marke) =>
      teilKarten(
        {
          id: `daten/marke-${marke.slug}`,
          stufe: 3,
          titel: `Autoschlüssel für ${marke.name}`,
          link: `/autoschluessel/marken/${marke.slug}`,
          stichworte: [...new Set([klein(marke.name), ...marke.models.map((m) => klein(`${marke.name} ${m.name}`)), ...marke.models.map((m) => klein(m.name))])],
        },
        `Auf der Seite für ${marke.name} sehen Sie zu ${aufzaehlung(marke.models.map(baujahre))} Baujahre, Schlüsselarten und Preise. ` +
          'Den verbindlichen Preis nennen wir Ihnen nach der Prüfung, bevor Sie einen Termin buchen.',
      ),
    );
}

/** Häufige Fragen einer Wegseite, so wie die Seite sie zeigt (gepflegt oder die Vorgabe der Seite). */
export interface SeitenFragen {
  /** Pfad der Seite ohne Schrägstrich, wie `ROUTE` in der Seite. */
  route: string;
  titel: string;
  /** Kennung der Überschrift über den Fragen. */
  anker: string;
  fragen: readonly { question: string; answer: string }[];
}

/** Häufige Fragen der Wegseiten (A-141): je Frage eine Karte, Verweis auf den Fragenteil der Seite. */
export function seitenfragenKarten(seiten: readonly SeitenFragen[]): Karte[] {
  return seiten.flatMap((seite) =>
    seite.fragen
      .filter((f) => f.question.trim() && f.answer.trim())
      .flatMap((f, i) =>
        teilKarten(
          {
            id: `daten/seitenfrage-${seite.route}-${i + 1}`,
            stufe: 3,
            titel: f.question.trim(),
            link: `/${seite.route}#${seite.anker}`,
            stichworte: [klein(seite.titel), 'häufige fragen'],
          },
          satz(f.answer),
        ),
      ),
  );
}

export interface SeitenEinleitung {
  /** Pfad ohne führenden Schrägstrich; '' ist die Startseite. */
  route: string;
  /** Überschrift der Seite. */
  titel: string;
  /** Sichtbare Texte der Seite in ihrer Reihenfolge (Unterzeile, Einleitung, Eckdaten). */
  texte: readonly string[];
}

/** Überschrift und Einleitung der Wegseiten (A-141): eine Karte je Seite, Verweis auf die Seite selbst. */
export function seitenKarten(seiten: readonly SeitenEinleitung[]): Karte[] {
  return seiten
    .filter((seite) => seite.texte.length > 0)
    .flatMap((seite) =>
      teilKarten(
        {
          id: `daten/seite-${seite.route ? seite.route.replaceAll('/', '-') : 'startseite'}`,
          stufe: 3,
          titel: seite.route ? seite.titel : `Startseite: ${seite.titel}`,
          link: `/${seite.route}`,
          stichworte: [klein(seite.titel)],
        },
        seite.texte.map(satz).join('\n'),
      ),
    );
}
