# Kunden-Login: Konzept und Entscheidungsgrundlage (REQ-56)

**Stand:** 22.12.2026, Payload 3.96.0. **Status:** Konzept, kein Code. An Supabase, Vercel und Resend ist nichts geändert (G3).
Dieses Dokument nennt bewusst keine Beträge und keine Tarife (G13).

## 1 · Ergebnis in Kürze

- **Empfehlung: Weg B.** Kunden melden sich ohne Passwort an: E-Mail-Adresse eingeben, Einmal-Link aus der Mail öffnen,
  fertig. Die Konten liegen in eigenen Sammlungen in Payload. Es kommt kein neuer Dienst dazu.
- **Nicht über die eingebaute Payload-Anmeldung.** Sie ist auf Passwörter ausgelegt und teilt sich mit dem Team ein Cookie
  (Abschnitt 3). Kundenkonten bekommen eine eigene, kleine Sitzung nach dem Muster des vorhandenen Zugriffslinks.
- **Alles Bisherige bleibt:** Bestellen ohne Konto, der persönliche Link in jeder Mail und die Statusabfrage.
- **Vorab härten:** Die Zugriffsregel der Team-Konten prüft nur die Nummer des Kontos, nicht die Sammlung (Abschnitt 2). Heute
  ist das unkritisch, und Weg B löst es nicht aus. Mit einer zweiten Anmeldung in Payload selbst wäre es eine Lücke.

## 2 · Ist-Stand am Code

| Thema | Heute | Beleg |
|---|---|---|
| Team-Anmeldung | Sammlung `benutzer` mit Passwort, Sperre nach 5 Fehlversuchen für 15 Minuten, Sitzung 8 Stunden, Rollen Inhaber und Mitarbeiter | `src/payload/collections/Benutzer.ts`, `src/payload/access/rollen.ts` |
| Schutz der Team-Anmeldung | keine offene Registrierung, Passwort ab 12 Zeichen, Grenze je Anschluss | `src/payload/hooks/benutzer-schutz.ts` |
| Kunden | melden sich nicht an, es gibt kein Kundenkonto | Kommentar in `src/payload/access/rollen.ts` |
| Zugriffslink | je Vorgang ein Zufallsschlüssel aus 32 Byte, gespeichert nur als SHA-256-Wert, Vergleich in gleichbleibender Zeit | `src/lib/server/access-token.ts`, Feld `zugriffsHash` in `Vorgaenge.ts` |
| Gültigkeit des Links | kein Ablaufdatum; wird die Bestätigung neu gesendet, gilt nur noch der neue Link | `verifyAccessToken`, `src/payload/hooks/bestaetigung-senden.ts` |
| Statusabfrage | Vorgangsnummer und E-Mail-Adresse; 20 Versuche in 10 Minuten je Anschluss, 10 je Stunde und Adresse | `fetchRecordStatus` in `src/lib/actions/booking.ts`, `src/lib/server/rate-limit.ts` |
| Dateien der Kunden | nur für das Team lesbar, Löschung nach Frist im täglichen Lauf | `Kundendateien.ts`, `api/cron/taeglich/route.ts` |
| Vorgänge | nur für das Team lesbar; der tägliche Lauf löscht Dateien und Zähler, aber keine Vorgänge | `Vorgaenge.ts`, `api/cron/taeglich/route.ts` |
| E-Mail am Vorgang | in der Schreibweise des Kunden gespeichert; die Statusabfrage vergleicht in Kleinschreibung | `record-schema.ts`, `booking.ts` |

**Grenzen für Kunden:** Wer mehrere Vorgänge hat, sucht je Vorgang die richtige Mail. Eine Übersicht fehlt, und angefangene
Zusammenstellungen bleiben auf dem Gerät (REQ-35).

**Befund, unabhängig vom Weg zu beheben:** In `Benutzer.ts` lauten die Regeln für Lesen und Ändern sinngemäß „angemeldet und
gleiche Nummer“. Die Nummern zählt die Datenbank je Sammlung ab 1. Bekäme eine zweite Sammlung die eingebaute Anmeldung, dürfte
dort Konto Nr. 3 über `/api/benutzer/3` das Team-Konto Nr. 3 lesen und ändern. Die Regeln sollen zusätzlich
`user.collection === 'benutzer'` verlangen, mit eigenem Test. Alle anderen Sammlungen prüfen Rollen.

## 3 · Was Payload dafür mitbringt (geprüft in `node_modules/payload`, 3.96.0)

| Frage | Befund | Fundstelle in `dist/auth` |
|---|---|---|
| Einmal-Link eingebaut? | Nein. Es gibt Passwort, API-Schlüssel und eigene Strategien (`strategies`). | `types.d.ts`, `strategies/` |
| „Passwort vergessen“ als Einmal-Link nutzen? | Ungeeignet: Der Schlüssel steht im Klartext in der Datenbank, und der Weg setzt ein neues Passwort. | `operations/forgotPassword.js`, `resetPassword.js` |
| Zwei Anmeldungen im selben Browser? | Alle Sammlungen teilen ein Cookie `payload-token`. Meldet sich jemand vom Team als Kunde an, ist er im Backend abgemeldet. | `cookies.js` (`generatePayloadCookie`) |
| Passwort abschalten? | Mit `disableLocalStrategy` lehnt Payload auch seine eigenen Sitzungen für diese Sammlung ab. Eine eigene Prüfung braucht es dann ohnehin. | `strategies/jwt.js`, `operations/login.js` |
| Sperre nach Fehlversuchen? | Zählt nur bei der Anmeldung mit Passwort. | `operations/login.js` |
| Zugang zum Backend? | Prüft die Regel `admin` der Sammlung, sonst nur `benutzer`. | `../utilities/canAccessAdmin.js` |

**Folgerung:** Die Sammlung `kunden` entsteht ohne den Schalter `auth`. Kunden werden nie `req.user`. Damit bleibt das Backend
genau so geschützt wie heute, und die Payload-Schnittstelle kennt keine Kundenanmeldung.

## 4 · Drei Wege im Vergleich

| | A · Bestand ausbauen | **B · Einmal-Link, eigene Sammlungen** | C · fremder Anmeldedienst |
|---|---|---|---|
| Was der Kunde erlebt | Link je Vorgang; neu: „Links zu meinen Vorgängen zusenden“ | eine Übersicht aller Vorgänge, kein Passwort | Übersicht, je nach Dienst auch Passwort oder Anmeldung über andere Konten |
| Sicherheit | gut; der Link gilt unbegrenzt und wandert mit weitergeleiteten Mails | sehr gut: Link nur kurz und einmal gültig, Sitzung widerrufbar, kein Passwort, das jemand erraten kann | gut; zusätzliche Angriffsfläche durch Verknüpfung zweier Nutzerverwaltungen |
| Aufwand | klein | mittel | mittel bis groß: Anbindung, Abgleich mit Payload, zweite Pflege |
| Laufende Kosten | ohne zusätzlichen Dienst | ohne zusätzlichen Dienst; einige Mails mehr | abhängig von Tarif und Zahl der Konten, vor einer Entscheidung zu klären |
| DSGVO | unverändert | ein neuer Eintrag im Verzeichnis, keine neuen Empfänger | neuer Empfänger, Vertrag nach Art. 28, je nach Anbieter Drittland |
| Betrieb | keine Änderung | hängt am Mailversand; Rückfall ist die Statusabfrage | hängt an Mailversand und Dienst; ein Wechsel ist später mühsam |
| Zwischenstand auf allen Geräten (REQ-35) | nein | ja, Stufe 3 | ja |

Die Anmeldung von Supabase zählt zu Weg C: Sie käme zwar vom vorhandenen Anbieter, wäre aber eine zweite Nutzerverwaltung
neben Payload und eine Änderung am Projekt dort (G3).

**Empfehlung B.** Weg B löst die Übersicht und später den Zwischenstand, nutzt nur, was schon läuft, und lässt sich bei Bedarf
wieder abschalten, ohne dass ein Kunde den Zugang zu seinen Vorgängen verliert. Weg A bleibt der Rückfall. Weg C lohnt erst, wenn
Anmeldungen über andere Konten oder Firmenanmeldungen verlangt werden; dafür gibt es heute keine Anforderung.

## 5 · Datenmodell (nur Ergänzungen, G6)

**`kunden`**

| Feld | Art | Zweck |
|---|---|---|
| `email` | E-Mail, Pflicht | Schreibweise des Kunden, für den Versand |
| `emailSchluessel` | Text, eindeutig, indexiert | gekürzt und klein geschrieben, einziger Vergleichswert |
| `letzteAnmeldungAm` | Datum | Grundlage der Löschfrist |
| `gesperrt`, `sperrGrund` | Schalter, Text | Sperre durch das Team |

Name, Anschrift und Telefon stehen weiter nur am Vorgang. Doppelte Daten entstehen nicht.

**`kundenlinks`** (Einmal-Links) und **`kundensitzungen`**

| Feld | Links | Sitzungen | Zweck |
|---|---|---|---|
| `tokenHash` | ja | ja | SHA-256 wie beim Zugriffslink, nie der Schlüssel selbst |
| `emailSchluessel` | ja | – | Konto entsteht erst beim Einlösen |
| `kunde` | – | Beziehung | Zuordnung |
| `laeuftAbAm` | ja | ja | Ablauf |
| `verbrauchtAm` / `beendetAm` | ja | ja | einmalige Nutzung, Abmelden |
| `ziel` | ja | – | Seite nach der Anmeldung, nur aus einer festen Liste |

**`vorgaenge`:** ein zusätzliches, ausgeblendetes Feld `kontakt.emailSchluessel` mit Index. Die Migration füllt es aus dem Bestand,
danach setzt es ein Hook. Ohne dieses Feld müsste die Suche Groß- und Kleinschreibung raten.

**Betrieb ohne Datenbank:** Der JSON-Rückfall enthält nie Kundendaten. Die Anmeldeseite sagt dann, dass das Konto gerade nicht
erreichbar ist, und verweist auf Telefon und Kontakt.

## 6 · Zugriffsregeln

| Wer | Darf | Darf nicht |
|---|---|---|
| Besucher | Link anfordern, Link einlösen | erkennen, ob es zu einer Adresse ein Konto gibt |
| Kunde mit Sitzung | eigene Vorgänge ansehen (Nummer, Art, Stand, Termin, Zahlung, Sendung, Zusammenfassung), sich überall abmelden, das Konto löschen | fremde Vorgänge, hochgeladene Ausweise und Fahrzeugscheine, Notizen, Vermittlung, Auszahlung, Mail-Protokoll |
| Mitarbeiter | Konto sehen, sperren, Sitzungen beenden | Schlüssel oder deren Werte lesen, sich als Kunde anmelden |
| Inhaber | zusätzlich Konto löschen | Schlüssel oder deren Werte lesen |

Feste Regeln für den Bau:

1. Kunden greifen nur über eigene Serverfunktionen zu, nie über die Payload-Schnittstelle. `read` der drei Sammlungen ist
   `istTeam` oder strenger, `create` und `update` sind von außen gesperrt, `tokenHash` liest niemand.
2. Jede Abfrage filtert nach dem `emailSchluessel` der Sitzung, nie nach einer Angabe aus dem Browser. Das gilt je Seite, je
   Datei und je Aktion neu.
3. Fremd und nicht vorhanden geben dieselbe Antwort: „nicht gefunden“.
4. Ausgegeben wird eine feste Liste von Feldern wie in `fetchRecordStatus`, nie der ganze Datensatz.
5. Zahlen, Termin buchen und Nachweise bleiben auf ihren heutigen Wegen. Der Berechtigungsnachweis entfällt durch ein Konto nie (R13).

## 7 · Ablauf, Fristen und Sperren

Alle Werte sind Vorschläge. Sie stehen später an einer Stelle im Code.

1. **Anfordern:** Kunde gibt die E-Mail-Adresse ein. Die Antwort ist immer gleich: „Gibt es zu dieser Adresse Vorgänge, schicken
   wir Ihnen jetzt einen Link.“ Gibt es keine, geht keine Mail raus. Der Versand läuft nach der Antwort, damit die Dauer nichts verrät.
2. **Mail:** Link mit Zufallsschlüssel, 15 Minuten gültig, einmal nutzbar. Ein neuer Link macht ältere ungültig. Im
   Mail-Protokoll steht nur, dass er gesendet wurde.
3. **Einlösen:** Der Link öffnet eine Seite mit dem Knopf „Jetzt anmelden“. Erst der Knopf verbraucht den Link. Sonst würden
   Programme, die Mails vorab prüfen, den Link aufbrauchen.
4. **Sitzung:** neuer Zufallsschlüssel im Cookie `__Host-sm24-kunde` (nur per HTTPS, für Skripte unsichtbar, `SameSite=Lax`).
   Gültig 14 Tage ab Anmeldung, danach ein neuer Link.
5. **Abmelden:** auf diesem Gerät oder überall. Sperrt das Team ein Konto, enden alle Sitzungen sofort.

| Schutz | Vorschlag | Vorbild im Bestand |
|---|---|---|
| Link anfordern je Adresse | 5 je Stunde | `allowRequestJe`, `statusJeAdresse` |
| Link anfordern je Anschluss | 10 in 15 Minuten | `ANMELDE_LIMITS` |
| Link einlösen je Anschluss | 20 in 15 Minuten | `allowRequest` |
| Aufräumen | abgelaufene Links und Sitzungen täglich löschen | `api/cron/taeglich` |

Seiten unter `/konto`: nicht im Suchindex, nicht zwischengespeichert, `Referrer-Policy: no-referrer`, Eintrag in `PRIVATE_PFADE`
(keine Statistik, `src/components/statistik/google-analytics.tsx`) und in `src/app/robots.ts`.

## 8 · Bestehende Vorgänge übernehmen

- Mit der ersten Anmeldung erscheinen alle Vorgänge mit derselben E-Mail-Adresse. Niemand muss etwas eintragen oder umziehen.
- Der Einmal-Link belegt den Zugriff auf das Postfach. Dorthin gingen schon bisher alle Mails mit dem persönlichen Link.
- **Vertippte Adresse:** Der Vorgang erscheint beim Inhaber der falschen Adresse, wie heute schon die Mail. Das Team
  korrigiert die Adresse am Vorgang, dann wechselt er das Konto.
- **Gemeinsame Postfächer** (etwa `info@` einer Firma): Alle mit Zugriff auf das Postfach sehen dieselben Vorgänge. Der Hinweis
  gehört auf die Anmeldeseite.
- **Neue Adresse:** erst Stufe 2, mit Bestätigung an beide Adressen. Bis dahin ändert das Team auf Anfrage.

## 9 · Löschung und Auskunft (Entwurf, anwaltlich prüfen, R10)

| Fall | Ablauf |
|---|---|
| Kunde löscht das Konto | Konto, Links und Sitzungen sofort weg. Vorgänge bleiben, soweit Aufbewahrungspflichten gelten; das sagt die Seite vor dem Löschen. |
| Konto ungenutzt | nach festzulegender Frist Erinnerung per Mail, dann Löschung im täglichen Lauf |
| Auskunft | Stufe 1: das Team beantwortet Anfragen aus dem Backend. Stufe 3: Kunde lädt seine Daten als Datei. |
| Vorgänge ohne Auftrag | Löschung heute von Hand durch den Inhaber. Das Konto ändert daran nichts, macht die offene Frist aber sichtbar. |

Zu ergänzen sind ein Eintrag „Kundenkonto“ in `src/lib/rechtliches/verarbeitungen.ts` und der Zweck des Cookies unter
„Notwendig“ auf der Seite Cookie-Einstellungen. Das Konto bleibt freiwillig und ist von der Einwilligung in die Statistik getrennt.

## 10 · Ausbaustufen mit Prüfliste

### Stufe 0 · Vorbereitung (ohne sichtbare Änderung)

- [ ] `Benutzer.ts`: Lesen und Ändern nur für Konten der Sammlung `benutzer`.
- Tests: Ein Nutzer mit gleicher Nummer aus einer anderen Sammlung bekommt `false`; Inhaber und Mitarbeiter wie bisher.

### Stufe 1 · Anmelden und Übersicht

- [ ] Drei Sammlungen, Feld am Vorgang, additive Migration mit Befüllung, Aufräumen im täglichen Lauf.
- [ ] Seiten Anmelden, Einlösen, Übersicht, Vorgang; Abmelden, Konto löschen; Mailvorlage im gemeinsamen Mail-Design.
- Tests Link: gültig genau einmal; abgelaufen, verbraucht, ersetzt und verändert werden gleich abgelehnt; Aufruf ohne Knopf
  verbraucht nichts; zwei gleichzeitige Einlösungen ergeben eine Sitzung.
- Tests Zugriff: Kunde A sieht keinen Vorgang von B, auch nicht über Adresse, Nummer oder Datei; Groß- und Kleinschreibung der
  Adresse egal, `a_b@` trifft nicht `axb@`; ausgegebene Felder gegen eine feste Liste; Payload-Schnittstelle ohne Team-Konto gesperrt.
- Tests Preisgabe: gleiche Antwort mit und ohne Vorgang; Grenzen je Adresse und Anschluss; kein Schlüssel in Protokoll,
  Mail-Protokoll oder Statistik.
- Tests Sitzung: Abmelden, überall abmelden, Sperre und Löschung wirken beim nächsten Aufruf; Cookie mit allen Schutzmerkmalen;
  Team-Anmeldung im selben Browser bleibt bestehen.
- Bedienung: Tastatur, Screenreader, 390 px; ohne Datenbank eine klare Meldung.

### Stufe 2 · Mehr aus dem Konto

- [ ] Belege und Vorgangsblatt laden, Adresse ändern mit doppelter Bestätigung, frühere Bestellung als neue Zusammenstellung öffnen.
- Tests: jede Datei nur mit passender Sitzung; Wiederholung rechnet mit heutigen Preisen und verlangt jeden Nachweis neu.

### Stufe 3 · Zwischenstand und Auskunft

- [ ] Zusammenstellungen auf Wunsch im Konto sichern (REQ-35), Daten als Datei laden.
- Tests: Zwischenstand nur nach ausdrücklichem Speichern, ohne hochgeladene Dateien, mit Löschfrist; der neuere Stand gewinnt
  nie still.

**Abschalten:** Ein Schalter blendet `/konto` aus. Links in Mails und die Statusabfrage laufen unverändert weiter.

## 11 · Was der Inhaber entscheidet

1. **Weg B freigeben,** mit Stufe 1 als erstem Schritt? Stufe 0 ist unabhängig davon sinnvoll.
2. **Umfang der Übersicht:** Reichen die Angaben aus Abschnitt 6, oder sollen Belege von Anfang an dabei sein?
3. **Dauer der Anmeldung:** 14 Tage oder kürzer?
4. **Löschfrist** für ungenutzte Konten und für Anfragen, aus denen kein Auftrag wurde.
5. **Anwalt:** Rechtsgrundlage, Eintrag in der Datenschutzerklärung und Text zur Kontolöschung.
6. **Mailversand:** Ohne zuverlässige Zustellung funktioniert keine Anmeldung per Link. Punkt 20 in `OFFEN-FUER-INHABER.md`
   (Postfach) vorher abschließen.
