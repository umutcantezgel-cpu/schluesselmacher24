import { describe, expect, it } from 'vitest';

import { defaults } from '@/lib/data/defaults';
import { erzeugePdf } from '@/lib/pdf/erzeuge-pdf';
import { schliessplanAbschnitte, schliessplanBlatt } from '@/lib/pdf/schliessplan';
import { SCHLIESSANLAGE_EINGABE as EINGABE } from '@/test/projektanfrage-eingaben';

import {
  HAUPTSCHLUESSEL,
  INITIAL,
  SCHLUESSEL_HOECHSTENS,
  TUEREN_HOECHSTENS,
  VORHANGSCHLOSS,
  WERKSPROFIL,
  WOHNUNGEN_HOECHSTENS,
  bauformWechsel,
  bauformenAusKatalog,
  bksInnen27,
  buildPayloadBase,
  buildSummary,
  gefahrenfunktionEinseitig,
  istVorbelegung,
  lieferZeilen,
  lieferprofilAus,
  listenLeer,
  masseFuer,
  masseInnenFuer,
  masseText,
  mitHauptschluessel,
  mitNeuerTuer,
  neueTuer,
  ohneSchluessel,
  ohneTuer,
  planAusFormular,
  planTabelle,
  profilHinweis,
  projektSchnappschuss,
  recommend,
  systemWechsel,
  tuerenFuerWohnungen,
  validateStep,
  wohnungenHinweis,
  wohnungenInListe,
  type ProjectData,
} from './schliessanlage';

/* Schließplan aus Türen, Schlüsseln und Matrix (REQ-37, REQ-42, REQ-43): reine Funktionen, erfundene Daten (G4). */

const BAUFORMEN = bauformenAusKatalog(defaults.cylinderCatalog());
const mitSchluesseln = (n: number, teil: Partial<ProjectData> = {}): ProjectData => ({
  ...INITIAL,
  ...teil,
  groups: [...INITIAL.groups, ...Array.from({ length: n }, (_, i) => ({ uid: `s${i}`, name: `Gruppe ${i}`, schluessel: 1 }))],
});

describe('Türen für Wohnungen (REQ-43a)', () => {
  it.each([0, 1, 4, WOHNUNGEN_HOECHSTENS])('%i Wohnungen: Haustür, Keller und je Wohnung eine Tür und ein Schlüssel', (n) => {
    const plan = tuerenFuerWohnungen(n);
    expect(plan.doors).toHaveLength(n + 2);
    expect(plan.groups).toHaveLength(n + 1);
    expect(plan.doors.length).toBeLessThanOrEqual(TUEREN_HOECHSTENS);
    expect(plan.groups.length).toBeLessThanOrEqual(SCHLUESSEL_HOECHSTENS);
    const { tueren, schluessel } = planTabelle(plan);
    expect(schluessel[0]).toEqual({ name: 'Hauptschlüssel', tueren: tueren.map((_, i) => i + 1) });
    schluessel.slice(1).forEach((s, i) => expect(s).toEqual({ name: `Wohnung ${i + 1}`, tueren: [1, 2, i + 3] }));
    const d = { ...INITIAL, ...plan };
    expect(validateStep(d, 'tueren') && validateStep(d, 'berechtigungen')).toBe(true);
  });

  it('füllt nur leere Listen', () => {
    expect(listenLeer(INITIAL)).toBe(true);
    expect(listenLeer({ ...INITIAL, doors: [neueTuer('t', 'Haustür')] })).toBe(false);
    expect(listenLeer({ ...INITIAL, doors: [{ ...neueTuer('t'), type: 'doppelzylinder' }] })).toBe(false);
    expect(listenLeer(mitSchluesseln(1))).toBe(false);
  });

  it.each([0, 1, 4, WOHNUNGEN_HOECHSTENS])('erkennt eine unveränderte Vorbelegung für %i Wohnungen, auch nach dem Speichern', (n) => {
    const plan = JSON.parse(JSON.stringify(tuerenFuerWohnungen(n))) as ReturnType<typeof tuerenFuerWohnungen>;
    expect(wohnungenInListe(plan)).toBe(n);
    expect(istVorbelegung(plan)).toBe(true);
    const andererName = { ...plan, doors: plan.doors.map((door, i) => (i === plan.doors.length - 1 ? { ...door, label: 'Dachgeschoss' } : door)) };
    expect(istVorbelegung(andererName)).toBe(false);
    // Umbenannt bleibt eine vorbelegte Wohnung eine Wohnung.
    expect(wohnungenInListe(andererName)).toBe(n);
    expect(istVorbelegung({ ...plan, access: { ...plan.access, [HAUPTSCHLUESSEL]: [] } })).toBe(false);
    expect(istVorbelegung({ ...plan, groups: plan.groups.map((group) => ({ ...group, schluessel: 3 })) })).toBe(false);
  });

  it('sagt, was in der Türliste steht, wenn die Zahl der Wohnungen nicht mehr passt', () => {
    const mit = (wohnungen: number, plan = tuerenFuerWohnungen(4)) => wohnungenHinweis({ ...plan, wohnungen });
    expect(mit(4)).toBe('Ihre Türen und Schlüssel sind eingetragen. In den Schritten Türen und Schlüssel ändern Sie alles.');
    expect(mit(6)).toBe('In der Türliste stehen 4 Wohnungen, angegeben sind 6.');
    expect(mit(1)).toBe('In der Türliste stehen 4 Wohnungen, angegeben ist 1.');
    expect(mit(3, tuerenFuerWohnungen(0))).toBe('In der Türliste steht noch keine Wohnung, angegeben sind 3.');
    const bearbeitet = tuerenFuerWohnungen(4);
    bearbeitet.doors[0].type = 'doppelzylinder';
    expect(mit(6, bearbeitet)).toBe(
      'In der Türliste stehen 4 Wohnungen, angegeben sind 6. Bitte ergänzen Sie die Türen im Schritt Türen und ihre Schlüssel im Schritt Schlüssel.',
    );
    expect(mit(0, bearbeitet)).toContain('In der Türliste stehen 4 Wohnungen, angegeben sind 0. Bitte entfernen Sie überzählige Türen und Schlüssel');
    // Von Hand ergänzte Wohnungen zählen mit.
    const ergaenzt = { ...bearbeitet, doors: [...bearbeitet.doors, neueTuer('t5', 'Wohnung 5'), neueTuer('t6', 'Wohnung 6')] };
    expect(mit(6, ergaenzt)).toBe(mit(4, bearbeitet));
    // Ganz eigene Liste: keine Behauptung, wie viele Wohnungen darin stehen.
    expect(mit(6, { ...tuerenFuerWohnungen(0), doors: [neueTuer('t1', 'EG links')] })).toContain('bleiben, wie sie sind');
    expect(wohnungenHinweis({ ...INITIAL, wohnungen: 0 })).toBe('');
  });
});

describe('Hauptschlüssel und Zeilen (REQ-43h)', () => {
  it('bekommt neue Türen automatisch, verliert entfernte und lässt sich entfernen und zurückholen', () => {
    const zwei = { ...INITIAL, ...mitNeuerTuer(INITIAL, 't2') };
    expect(zwei.access[HAUPTSCHLUESSEL]).toEqual(['tuer-1', 't2']);
    expect(ohneTuer(zwei, 'tuer-1')).toMatchObject({ access: { [HAUPTSCHLUESSEL]: ['t2'] } });
    const ohne = { ...zwei, ...ohneSchluessel(zwei, HAUPTSCHLUESSEL) };
    expect(ohne.access).toEqual({});
    // Ohne Hauptschlüssel bekommt niemand die neue Tür ungefragt.
    expect(mitNeuerTuer(ohne, 't3').access).toEqual({});
    expect(mitHauptschluessel(ohne).access[HAUPTSCHLUESSEL]).toEqual(['tuer-1', 't2']);
  });

  it('schlägt HS vor, GHS bei mehreren Gebäuden, Liegenschaften oder ab vier weiteren Schlüsseln', () => {
    expect(recommend(mitSchluesseln(3)).system).toBe('Hauptschlüsselanlage (HS)');
    expect(recommend(mitSchluesseln(4)).system).toBe('Generalhauptschlüsselanlage (GHS)');
    expect(recommend(mitSchluesseln(0, { buildings: 2 })).system).toBe('Generalhauptschlüsselanlage (GHS)');
    expect(recommend(mitSchluesseln(0, { properties: 2 })).system).toBe('Generalhauptschlüsselanlage (GHS)');
    // Zwölf Wohnungen sind zwölf gleichrangige Schlüssel, keine weitere Stufe.
    expect(recommend({ ...INITIAL, ...tuerenFuerWohnungen(12), objektart: 'mehrfamilienhaus' }).system).toBe('Hauptschlüsselanlage (HS)');
  });

  it('behauptet keinen übergeordneten Schlüssel, wenn keiner alle Türen öffnet', () => {
    const satz = 'Zusätzlich öffnet ein übergeordneter Schlüssel alle Türen der Anlage.';
    expect(recommend(INITIAL).reasons).toContain(satz);
    expect(recommend({ ...INITIAL, access: {} }).reasons).not.toContain(satz);
  });
});

describe('Bauform, Maß und Gefahrenfunktion (REQ-43e, REQ-43f)', () => {
  it('führt die Formen des Katalogs mit ihren Maßen und das Vorhangschloss ohne Maß', () => {
    expect(BAUFORMEN.map((form) => form.id)).toEqual(['doppelzylinder', 'knaufzylinder', 'halbzylinder', 'vorhangschloss']);
    for (const form of BAUFORMEN) expect([...form.masseA, ...form.masseB], form.id).not.toContain(32);
    expect(BAUFORMEN[0].masseA.slice(0, 4)).toEqual([27, 30, 35, 40]);
    expect(BAUFORMEN[2]).toMatchObject({ masseB: [] });
    // Nicht im Zylinderkatalog: Dort erschiene es im Kaufkonfigurator mit Preis.
    expect(defaults.cylinderCatalog().forms.map((form) => String(form.id))).not.toContain(VORHANGSCHLOSS.id);
  });

  it('gilt ohne Bauform die Liste des Doppelzylinders, ein Wechsel räumt unpassende Maße ab', () => {
    expect(masseFuer(BAUFORMEN, '')).toEqual(BAUFORMEN[0]);
    const tuer = { ...neueTuer('t', 'Haustür'), type: 'doppelzylinder', measureA: '70', measureB: '35', gefahrenfunktion: true };
    expect(bauformWechsel(tuer, 'knaufzylinder', BAUFORMEN)).toEqual({ type: 'knaufzylinder', measureA: '70', measureB: '35', gefahrenfunktion: false });
    // Halbzylinder im Katalog nur bis 65 mm und ohne zweite Seite.
    expect(bauformWechsel(tuer, 'halbzylinder', BAUFORMEN)).toEqual({ type: 'halbzylinder', measureA: '', measureB: '', gefahrenfunktion: false });
  });

  it('nennt Maße in Worten, die auch halb gemessen stimmen', () => {
    const tuer = neueTuer('t');
    expect(masseText(tuer)).toBe('Maß noch nicht gemessen');
    expect(masseText({ ...tuer, measureA: '30', measureB: '35' })).toBe('außen 30 / innen 35 mm');
    expect(masseText({ ...tuer, type: 'halbzylinder', measureA: '30' })).toBe('außen 30 mm');
    expect(masseText({ ...tuer, type: 'vorhangschloss' })).toBe('Größe klären wir im Angebot');
  });

  it('weist nur bei BKS und 27 mm außen auf die einseitige Funktion hin (E-05)', () => {
    const tuer = { ...neueTuer('t'), measureA: '27', measureB: '35' };
    expect(gefahrenfunktionEinseitig(tuer, 'bks')).toBe(true);
    expect(gefahrenfunktionEinseitig(tuer, 'abus')).toBe(false);
    expect(gefahrenfunktionEinseitig({ ...tuer, measureA: '30' }, 'bks')).toBe(false);
  });

  it('lässt bei BKS 27 mm innen nicht zu, bei ABUS und offen schon (E-05)', () => {
    expect(bksInnen27('bks', '27')).toBe(true);
    expect(bksInnen27('bks', '35')).toBe(false);
    expect(bksInnen27('abus', '27')).toBe(false);
    expect(bksInnen27('offen', '27')).toBe(false);
    expect(masseInnenFuer('bks', [27, 30, 35])).toEqual([30, 35]);
    expect(masseInnenFuer('abus', [27, 30, 35])).toEqual([27, 30, 35]);
  });

  it('leert beim Wechsel zu BKS nur das Maß 27 mm innen und nennt die Türen (E-05)', () => {
    const doors = [
      { ...neueTuer('a', 'A'), measureA: '27', measureB: '27' },
      { ...neueTuer('b', 'B'), measureA: '30', measureB: '27' },
      { ...neueTuer('c', 'C'), measureA: '30', measureB: '35' },
    ];
    const wechsel = systemWechsel({ doors, desiredSystem: 'offen', abusModell: '' }, { desiredSystem: 'bks', abusModell: '' }, BAUFORMEN);
    expect(wechsel.hinweise).toEqual(['A', 'B'].map((name) => `${name}: 27 mm innen gibt es bei BKS nicht. Bitte wählen Sie das Maß neu.`));
    expect(wechsel.patch.desiredSystem).toBe('bks');
    expect(wechsel.patch.doors.map((door) => [door.measureA, door.measureB])).toEqual([
      ['27', ''],
      ['30', ''],
      ['30', '35'],
    ]);
    // Unveränderte Türen bleiben dieselben.
    expect(wechsel.patch.doors[2]).toBe(doors[2]);
  });

  it('nennt die Einschränkung auch in Worten: im Überblick und auf dem PDF-Blatt, bei anderen Marken und Maßen nicht (REQ-23)', () => {
    const einseitig = 'mit Not- und Gefahrenfunktion, nur einseitig von außen';
    const beidseitig = 'mit Not- und Gefahrenfunktion';
    const faelle: Array<[ProjectData['desiredSystem'], string, string, string]> = [
      ['bks', '27', '35', einseitig],
      ['bks', '30', '35', beidseitig],
      ['bks', '27', '35', einseitig],
      ['abus', '30', '35', beidseitig],
      ['offen', '27', '35', beidseitig],
    ];
    for (const [desiredSystem, measureA, measureB, erwartet] of faelle) {
      const d = buildPayloadBase({ ...EINGABE, desiredSystem, doors: [{ ...EINGABE.doors[0], measureA, measureB }, EINGABE.doors[1]] });
      const fall = `${desiredSystem} ${measureA}/${measureB}`;
      const tuer1 = buildSummary(d, BAUFORMEN, [], recommend(d)).find((a) => a.title === '5. Türen')!.rows[0].value;
      expect(tuer1, fall).toContain(`· außen ${measureA} / innen ${measureB} mm · ${erwartet} · 2 Stück`);
      const blatt = schliessplanBlatt(projektSchnappschuss(d, BAUFORMEN));
      expect(blatt.abschnitte.find((a) => a.titel === 'Schließplan: Türen')!.tabelle!.zeilen[0][4], fall).toBe(erwartet);
    }
  });
});

describe('Lieferprofil (REQ-42)', () => {
  const EIGENTEXT = 'Ihre Anlage liefern wir in einem erfundenen Testprofil.';
  const eigen = (eigenprofilText: string) => lieferprofilAus({ profil: 'eigenprofil', eigenprofilText });

  it('liefert in der Vorgabe im Werksprofil und verspricht kein Eigenprofil', () => {
    expect(lieferprofilAus(defaults.settings().keyProfile)).toEqual(WERKSPROFIL);
    const heute = profilHinweis(WERKSPROFIL);
    expect(heute.titel).toBe('Lieferung im Werksprofil');
    expect(heute.text).toContain('Ein Eigenprofil bieten wir derzeit nicht an.');
    expect(heute.zeile).toBe('Werksprofil des Herstellers');
  });

  it('bleibt ohne gepflegten Text beim Werksprofil, auch bei Leerzeichen, Platzhaltern und älteren Ständen', () => {
    for (const leer of ['', '  \n ', '[Text eintragen]', 'Wir liefern im Profil [Platzhalter: Name].']) expect(eigen(leer), leer).toEqual(WERKSPROFIL);
    expect(lieferprofilAus(undefined)).toEqual(WERKSPROFIL);
    // Ein vorbereiteter Text allein schaltet nichts um.
    expect(lieferprofilAus({ profil: 'werksprofil', eigenprofilText: EIGENTEXT })).toEqual(WERKSPROFIL);
  });

  it('zeigt im Eigenprofil den gepflegten Text als ganzen Satz; der Hinweis zum Schlüsselverlust gilt in beiden', () => {
    expect(eigen(EIGENTEXT)).toEqual({ profil: 'eigenprofil', text: EIGENTEXT });
    expect(eigen(' Ihre Anlage liefern wir\nin einem erfundenen Testprofil ')).toEqual(eigen(EIGENTEXT));
    const hinweis = profilHinweis(eigen(EIGENTEXT));
    expect(hinweis.titel).toBe('Lieferung im Eigenprofil');
    expect(hinweis.text).toContain(EIGENTEXT);
    expect(hinweis.text).not.toContain('Werksprofil');
    expect(hinweis.zeile).toBe(`Eigenprofil. ${EIGENTEXT}`);
    for (const profil of [WERKSPROFIL, eigen(EIGENTEXT)]) {
      expect(profilHinweis(profil).text).toContain('Bei Schlüsselverlust ist ein Ersatz der Schließung auf Anfrage möglich.');
    }
  });

  it('steht in der Zusammenfassung in der Zeile „Schlüsselprofil“, ohne Angabe im Werksprofil', () => {
    const zeile = (...profil: Parameters<typeof lieferZeilen>) =>
      buildSummary(EINGABE, BAUFORMEN, [], recommend(EINGABE), ...profil)
        .find((abschnitt) => abschnitt.title === 'Lieferung')!
        .rows.find((r) => r.label === 'Schlüsselprofil')!.value;
    expect(zeile()).toBe('Werksprofil des Herstellers');
    expect(zeile(eigen(EIGENTEXT))).toBe(`Eigenprofil. ${EIGENTEXT}`);
    expect(lieferZeilen(eigen(EIGENTEXT)).map((r) => r.label)).toEqual(lieferZeilen().map((r) => r.label));
  });
});

describe('Schließplan für das PDF (REQ-37)', () => {
  const JETZT = new Date('2026-12-21T12:00:00.000Z');

  it('trägt Türen, Schlüssel und Matrix der Eingabe, keine Kontaktdaten und keine Bemerkungen', () => {
    const plan = projektSchnappschuss(buildPayloadBase(EINGABE), BAUFORMEN, JETZT);
    expect(plan.system).toBe('BKS');
    expect(plan.preis.art).toBe('angebot');
    expect(plan.tueren).toMatchObject([
      { nr: 1, bezeichnung: 'Haustür Test (2 Stück)', bauform: 'Doppelzylinder, BKS', masse: 'außen 30 / innen 35 mm', funktion: 'mit Not- und Gefahrenfunktion' },
      { nr: 2, bezeichnung: 'Keller Test (vorgemerkt, noch nicht bestellt)', bauform: 'Bauform offen, BKS', masse: 'Maß noch nicht gemessen' },
    ]);
    expect(plan.schluessel).toMatchObject([
      { nr: 1, bezeichnung: 'Generalschlüssel Test', anzahl: 5, tueren: [1, 2] },
      { nr: 2, bezeichnung: 'Reinigung Test', anzahl: 8, tueren: [2] },
    ]);
    const text = JSON.stringify(plan);
    for (const privat of ['Erika', 'erika@example.org', '0301234567', 'Testgenossenschaft', 'Testviertel', 'Brandschutz']) expect(text).not.toContain(privat);
  });

  it('zeigt je Schlüssel eine Anzahl; 0 heißt im PDF wie im Konfigurator vorgemerkt', () => {
    const eingabe = buildPayloadBase({ ...EINGABE, groups: EINGABE.groups.map((group, i) => (i === 1 ? { ...group, schluessel: 0 } : group)) });
    const blatt = schliessplanBlatt(projektSchnappschuss(eingabe, BAUFORMEN, JETZT), { jetzt: JETZT });
    const { kopf, breiten, zeilen } = blatt.abschnitte.find((a) => a.titel === 'Schließplan: Schlüssel')!.tabelle!;
    expect(kopf).toEqual(['Nr.', 'Schlüssel', 'Anzahl', 'Schließt']);
    expect(breiten.reduce((a, b) => a + b, 0)).toBeCloseTo(1);
    expect(zeilen).toEqual([
      ['1', 'Generalschlüssel Test', '5 Stück', 'alle Türen'],
      ['2', 'Reinigung Test', 'vorgemerkt, noch nicht bestellt', 'Tür 2'],
    ]);
    expect(blatt.kopf[1]).toEqual({ name: 'Schlüssel', wert: '5 Stück' });
    // Das Vorgangsblatt alter Planer-Vorgänge zählt weiter getrennt.
    const planer = schliessplanAbschnitte(projektSchnappschuss(eingabe, BAUFORMEN, JETZT)).find((a) => a.titel === 'Schließplan: Schlüssel')!;
    expect(planer.tabelle!.kopf).toEqual(['Nr.', 'Schlüssel', 'Jetzt', 'Vorgemerkt', 'Schließt']);
  });

  it('auch der größte erlaubte Plan ergibt ein PDF', async () => {
    const plan = projektSchnappschuss({ ...tuerenFuerWohnungen(WOHNUNGEN_HOECHSTENS), desiredSystem: 'abus', abusModell: 'magtec-1500' }, BAUFORMEN, JETZT);
    const pdf = await erzeugePdf(schliessplanBlatt(plan, { jetzt: JETZT }));
    expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
  });

  it('nimmt aus dem Formularfeld nur vollständige Pläne nach den Regeln des Konfigurators', () => {
    const { desiredSystem, doors, groups, access } = buildPayloadBase(EINGABE);
    const roh = (teil: object = {}) => JSON.stringify({ desiredSystem, doors, groups, access, ...teil });
    expect(planAusFormular(roh(), BAUFORMEN)?.tueren).toHaveLength(2);
    const ungueltig: unknown[] = [
      null,
      '',
      '{',
      '[]',
      roh({ doors: [] }),
      roh({ access: {} }),
      roh({ doors: [{ ...doors[0], label: ' ' }] }),
      roh({ doors: [{ ...doors[0], measureB: '32' }, doors[1]] }),
      roh({ doors: [doors[0], doors[0]] }),
    ];
    for (const wert of ungueltig) expect(planAusFormular(wert, BAUFORMEN), String(wert).slice(0, 60)).toBeNull();
  });
});
