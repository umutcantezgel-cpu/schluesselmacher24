"""Drehbücher: je Satz (Sprecher, Text, gesprochen?, Kopfzeile, Bilder, Zusatz). Bilder: f:<Foto>:<Fahrt> · 3:<Szene>:<ab s>:<Tempo> · w:<Seite> · g:<Grafik>
Kopf: Zeilen mit |, o:=orange b:=blau je Wort. Zusatz: nr=Schrittzahl, li=[Listenpunkte], fx=Klang. """
J, L, S, M, F, T = 'jonas', 'lena', 'sabine', 'mila', 'finn', 'thomas'
D = 'Schlüsselmacher vierundzwanzig, Punkt, D, E.'
def z(wer, text, kopf='', bild=(), s=None, **k): return dict(wer=wer, text=text, sag=s or text, kopf=kopf, bild=[bild] if isinstance(bild, str) else list(bild), **k)
R = {}
R['01-autoschluessel-verloren'] = dict(titel='Autoschlüssel weg?|Diese 3 Schritte.', stil=0, cta='Kostenlos anfragen', saetze=[
 z(M, 'Autoschlüssel weg. Und jetzt?', 'Autoschlüssel|o:weg?', 'f:autoschluessel-stahlbart-verloren:rein'),
 z(J, 'Erstens: in Ruhe suchen. Ein wiedergefundener Schlüssel ist immer die günstigste Lösung.', 'In Ruhe|suchen.', ['f:autoschluessel-nasse-autotuer-fahrzeugoeffnung:links', 'f:motorradschluessel-schwarzer-kopf-ledersitz:rein'], nr=1),
 z(J, 'Zweitens: Gibt es noch einen zweiten Schlüssel? Dann wird der Ersatz deutlich einfacher.', 'Zweiter Schlüssel|b:vorhanden?', ['f:autoschluessel-klappschluessel-zwei-haende:rein', 'f:anlernen-zwei-funkschluessel-holz:rechts'], nr=2),
 z(J, 'Drittens: Marke, Modell, Baujahr und den Fahrzeugschein bereitlegen.', 'Daten|bereitlegen.', '3:s07:0.4:1', nr=3, li=['Marke und Modell', 'Baujahr', 'Fahrzeugschein']),
 z(J, 'Dann fragen Sie kostenlos bei uns an. Erst der Preis, dann der Termin.', 'Erst Preis,|dann b:Termin.', 'w:auto')])
R['02-kopie-startet-nicht'] = dict(titel='Der neue Schlüssel passt.|Das Auto startet nicht?', stil=1, cta='Autoschlüssel anfragen', saetze=[
 z(J, 'Der nachgemachte Schlüssel öffnet die Tür. Aber der Motor bleibt aus. Warum?', 'Tür auf.|o:Motor o:aus.', ['f:klappschluessel-kopie-ohne-tasten:rein', 'f:autoschluessel-kunststoffkopf-zweitschluessel:links']),
 z(J, 'Im Autoschlüssel sitzt ein kleiner Chip: der Transponder.', 'Der b:Chip|im Schlüssel', 'f:funkschluessel-gehaeuse-platine-tasten:rein'),
 z(J, 'Beim Starten fragt das Auto ihn ab. Fehlt die richtige Antwort, greift die Wegfahrsperre.', 'Wegfahrsperre|o:aktiv.', 'f:fahrzeug-steuergeraet-mehrfachstecker:rechts'),
 z(J, 'Deshalb fräsen wir nicht nur den Bart. Wir lernen den neuen Schlüssel an Ihrem Fahrzeug an.', 'Fräsen b:und|b:anlernen.', ['3:s08b:1.0:1', 'f:anlernen-zwei-funkschluessel-holz:rein']),
 z(J, 'Mit Termin, in unserer Werkstatt in Wetzlar.', 'Werkstatt|in b:Wetzlar', 'f:schluesselfraesmaschine-leere-spannbacken:links')])
R['03-zweitschluessel'] = dict(titel='Nur noch ein|Autoschlüssel?', stil=2, cta='Zweitschlüssel anfragen', saetze=[
 z(L, 'Sie haben nur noch einen Autoschlüssel?', 'Nur noch|o:einer?', 'f:autoschluessel-kunststoffkopf-zweitschluessel:rein'),
 z(L, 'Dann ist jetzt der beste Moment für einen zweiten.', 'b:Jetzt den|b:zweiten.', '3:s07:0.2:1.2'),
 z(L, 'Solange noch einer funktioniert, ist ein neuer am günstigsten. Ist der letzte weg, wird es aufwendig.', 'Der letzte weg?|o:Aufwendig.', ['f:autoschluessel-klappschluessel-zwei-haende:links', 'f:autoschluessel-stahlbart-verloren:rein']),
 z(L, 'Für den Anfang genügen drei Fotos und der Fahrzeugschein.', '3 Fotos.|1 Fahrzeugschein.', 'f:schluessel-fotografieren-heller-untergrund:rein', li=['Vorderseite', 'Rückseite', 'Spitze von vorn']),
 z(L, 'Den Preis kennen Sie, bevor Sie einen Termin machen.', 'Erst Preis,|dann b:Termin.', 'w:auto')])
R['04-gehaeuse-kaputt'] = dict(titel='Gehäuse kaputt?|Nicht wegwerfen!', stil=3, cta='Gehäuse prüfen lassen', saetze=[
 z(F, 'Tasten gerissen, Gehäuse gebrochen? Das muss noch kein neuer Autoschlüssel sein.', 'Kaputt?|o:Nicht o:wegwerfen.', ['f:autoschluessel-gehaeuse-defekt-ersatz:rein', 'f:autoschluessel-gehaeuse-vergleich:rechts']),
 z(F, 'Oft reicht ein neues Gehäuse. Die Technik zieht einfach um.', 'Neues b:Gehäuse.|Alte Technik.', 'f:gehaeuseumbau-platine-schluesselgehaeuse:rein'),
 z(F, 'Platine, Chip und Bart, wenn alles zusammenpasst.', 'Was mit|b:umzieht', 'f:funkschluessel-gehaeuse-platine-tasten:links', li=['Platine', 'Chip', 'Bart']),
 z(F, 'Ist die Platine zerbrochen oder durchkorrodiert, sagen wir Ihnen das ehrlich.', 'Ehrlich|b:geprüft.', 'f:funkschluessel-knopfzelle-gehaeuse-offen:rein'),
 z(F, 'Schicken Sie uns drei Fotos. Wir prüfen, was geht.', '3 Fotos|b:genügen.', 'f:autoschluessel-gehaeuse-leer-customizing:rechts')])
R['05-notschluessel'] = dict(titel='In Ihrem Smart Key|steckt ein Geheimnis.', stil=1, cta='Mehr Tipps ansehen', saetze=[
 z(M, 'In vielen Smart Keys ist ein zweiter Schlüssel versteckt. Kennen Sie Ihren?', 'Ihr Schlüssel hat|o:ein o:Geheimnis.', 'f:smart-key-notschluessel:rein', s='In vielen Smart Kies ist ein zweiter Schlüssel versteckt. Kennen Sie Ihren?'),
 z(J, 'Er sitzt im Gehäuse: der Notschlüssel.', 'Der|b:Notschlüssel', 'f:smart-key-notschluessel:rechts'),
 z(J, 'Ist die Batterie leer, öffnen Sie damit die Tür.', 'Batterie leer?|b:Tür b:auf.', ['f:funkschluessel-knopfzelle-gehaeuse-offen:rein', 'f:autoschluessel-nasse-autotuer-fahrzeugoeffnung:links']),
 z(J, 'Zum Starten haben viele Autos eine Ersatzposition. Wo sie ist, steht in der Bedienungsanleitung.', 'Und o:starten?', '3:s07:1.6:1'),
 z(J, 'Suchen Sie beides am besten heute. Nicht erst nachts auf dem Parkplatz.', 'Am besten|b:heute b:suchen.', 'f:autoschluessel-nasse-autotuer-fahrzeugoeffnung:rein')])
R['06-zylinder-messen'] = dict(titel='Zylinder messen|in 20 Sekunden', stil=2, cta='Zylinder zusammenstellen', saetze=[
 z(J, 'Falsch gemessen, falsch bestellt. So messen Sie Ihren Zylinder richtig.', 'Zylinder|b:richtig messen', ['f:profilzylinder-messing-laenge-messen:rein', 'f:doppelprofilzylinder-messen-schraube:links']),
 z(J, 'Tür auf. In der schmalen Türkante sitzt eine Schraube. Ihre Mitte ist der Nullpunkt.', 'Die Schraube ist|o:der o:Nullpunkt', ['f:mehrfachverriegelung-tuerkante-treppenhaus:rein', 'f:stulpschraube-profilzylinder-gewinde:rein'], nr=1),
 z(J, 'Von dort nach außen: Maß A.', 'Außen:|b:Maß b:A', 'g:mass:a', nr=2, s='Von dort nach außen: Maß A.'),
 z(J, 'Von dort nach innen: Maß B.', 'Innen:|o:Maß o:B', 'g:mass:b', nr=3, s='Von dort nach innen: Maß B.'),
 z(J, 'Beide Maße einzeln notieren, nie nur die Gesamtlänge. Dann stellen Sie Ihren Zylinder online zusammen.', 'Beide Maße|b:einzeln.', ['g:mass:ab', 'w:zylinder'])])
R['07-ein-schluessel'] = dict(titel='Ein Schlüssel.|Alle Türen.', stil=0, cta='Jetzt zusammenstellen', saetze=[
 z(L, 'Haustür, Keller, Garage, Nebentür. Und für jede ein eigener Schlüssel?', 'Vier Türen.|o:Vier o:Schlüssel?', ['f:gleichschliessung-schluesselring-haende:rein', 'f:schliessanlagenschluessel-verloren-schluesselbund:links']),
 z(J, 'Das geht einfacher. Mit gleichschließenden Zylindern passt ein Schlüssel an allen Türen.', 'Ein Schlüssel.|b:Alle b:Türen.', ['3:s06:0.1:1', 'f:gleichschliessende-zylinder-ein-schluessel:rein']),
 z(J, 'Bis zu zwanzig Zylinder, jeder in seiner eigenen Länge.', 'Bis b:20|b:Zylinder.', ['3:s06:2.2:1', 'f:gleichschliessend-zylinder-unterschiedliche-laengen:rechts'], s='Bis zu zwanzig Zylinder, jeder in seiner eigenen Länge.'),
 z(J, 'Sie messen, Sie stellen online zusammen, wir fertigen und liefern.', 'So einfach|b:geht’s.', 'w:zylinder', li=['Messen', 'Zusammenstellen', 'Geliefert bekommen'])])
R['08-schluessel-steckt-innen'] = dict(titel='Der Schlüssel steckt innen.|Und Sie stehen draußen.', stil=1, cta='Zylinder ansehen', saetze=[
 z(L, 'Innen steckt der Schlüssel. Und Sie stehen draußen.', 'Innen steckt|o:der o:Schlüssel.', ['f:profilzylinder-pflegen-rosette-schluessel:rein', 'f:eingangstuer-stangengriff-mehrfamilienhaus:raus']),
 z(J, 'Bei einem einfachen Zylinder geht jetzt nichts mehr.', 'Von außen?|o:Geht o:nicht.', 'f:tuer-profilzylinder-langschild-edelstahl:rein'),
 z(J, 'Mit beidseitiger Not- und Gefahrenfunktion schon. Ihr Schlüssel dreht von außen trotzdem.', 'Von außen|b:trotzdem b:auf.', '3:s05:0.6:1', s='Mit beidseitiger Not und Gefahrenfunktion schon. Ihr Schlüssel dreht von außen trotzdem.'),
 z(J, 'Gut für Familien, für die Pflege, für alle, die im Ernstfall schnell hineinmüssen.', 'Wenn es|o:schnell o:gehen o:muss.', ['f:pflegeheim-flur-tuerschliesser:rein', 'f:doppelzylinder-stahl-not-gefahrenfunktion:rein']),
 z(J, 'Beim BKS PZ88 ist sie immer dabei.', 'BKS PZ88:|b:immer b:dabei.', 'w:bks', s='Beim B K S P Z achtundachtzig ist sie immer dabei.')])
R['09-schluessel-nach-code'] = dict(titel='Diese kleine Nummer|ersetzt Ihren Schlüssel.', stil=3, cta='Code eingeben', saetze=[
 z(F, 'Briefkasten, Spind, Schreibtisch. Auf vielen Schlössern steht eine kleine Nummer.', 'Sehen Sie|o:die o:Nummer?', ['f:briefkasten-rundschloss-codelinie:rein', 'f:moebelschluessel-zylinder-metall:rein', 'f:schluesselcode-metallschrank-flur:links']),
 z(F, 'Das ist der Schlüsselcode. Er steht auf dem Schloss, auf dem Schlüsselkopf oder am Schaft.', 'Der|b:Schlüsselcode', '3:s08:0.3:0.9'),
 z(F, 'Sie nennen uns Hersteller, Code und Stückzahl. Wir prüfen und fertigen.', 'Sie nennen.|b:Wir b:fertigen.', '3:s08b:0.6:1', li=['Hersteller', 'Code', 'Stückzahl']),
 z(F, 'Ihr Original bleibt bei Ihnen.', 'Original bleibt|b:bei b:Ihnen.', 'f:haende-halten-schluessel-nach-code:rein'),
 z(F, 'Und wir prüfen Ihre Berechtigung. Damit nur Sie Ihren Schlüssel bekommen.', 'Nur für|b:Berechtigte.', 'f:berechtigungsnachweis-karte-schluessel:rechts')])
R['10-schluessel-einschicken'] = dict(titel='Schlüssel einschicken?|So kommt er heil an.', stil=2, cta='Einsendung anmelden', saetze=[
 z(L, 'Sie möchten uns einen Schlüssel schicken? So kommt er heil an.', 'Schlüssel|b:einschicken', 'f:schluessel-einschicken-ohne-schluesselring:rein'),
 z(L, 'Erstens: online anmelden und den Begleitschein herunterladen.', 'Online|b:anmelden.', 'w:einsenden', nr=1),
 z(L, 'Zweitens: Schlüsselring und Anhänger abmachen.', 'Ring|o:abmachen.', 'f:schluessel-ohne-ring-einschicken:rein', nr=2),
 z(L, 'Drittens: gepolstert verpacken. Nie lose in den Briefumschlag.', 'Gepolstert|b:verpacken.', 'f:schluessel-einschicken-tuch-verpacken:rein', nr=3),
 z(L, 'Viertens: Begleitschein dazulegen und abschicken.', 'Begleitschein|b:dazu.', 'f:schliessanlage-schliessplan-blatt:links', nr=4),
 z(L, 'Zurück bekommen Sie Ihr Original und die Kopien.', 'Zurück kommt|b:beides.', 'f:gleichschliessende-messingschluessel-leinen:rein')])
R['11-schluessel-fotografieren'] = dict(titel='3 Fotos reichen.|So geht es richtig.', stil=0, cta='Fotos hochladen', saetze=[
 z(M, 'Schlüssel nachmachen lassen, ohne ihn herzugeben? Für den Anfang reichen drei Fotos.', '3 Fotos|b:reichen.', ['f:schluessel-nach-vorlage-leinentuch:rein', 'f:schluessel-fotografieren-heller-untergrund:rein']),
 z(M, 'Heller Untergrund, direkt von oben, kein Blitz.', 'So wird es|b:scharf.', 'f:schluessel-fotografieren-heller-untergrund:raus', li=['Heller Untergrund', 'Direkt von oben', 'Kein Blitz']),
 z(M, 'Foto eins: die Vorderseite.', 'Vorderseite', 'f:schluessel-vorlage-goldfarben-holz:rein', nr=1, fx='foto'),
 z(M, 'Foto zwei: die Rückseite. Dort stehen oft Nummern.', 'Rückseite', 'f:geschuetztes-profil-schluessel-holz:rein', nr=2, fx='foto'),
 z(M, 'Foto drei: die Spitze, genau von vorn.', 'Spitze', 'f:schluesselprofil-schluessel-filz:rein', nr=3, fx='foto'),
 z(M, 'Und ein Tipp: Posten Sie nie ein Foto Ihres Schlüssels öffentlich im Netz.', 'Nie öffentlich|o:posten!', 'f:schluesselkopie-schluessel-metallspaene:rechts')])
R['12-sicherungskarte'] = dict(titel='Wissen Sie, wo|diese Karte liegt?', stil=1, cta='Mehr dazu lesen', saetze=[
 z(J, 'Diese Karte ist fast so wichtig wie Ihr Schlüssel.', 'Kennen Sie|o:diese o:Karte?', 'f:sicherungskarte-nachschluessel:rein'),
 z(J, 'Es ist die Sicherungskarte. Nur wer sie vorlegt, bekommt Nachschlüssel.', 'Die|b:Sicherungskarte', 'f:sicherungskarte-schliessanlage-nachbestellung:links'),
 z(J, 'So bestellt niemand ohne Ihre Zustimmung einen Schlüssel zu Ihrer Tür.', 'Schutz vor|b:fremden b:Kopien', ['f:tuer-profilzylinder-langschild-edelstahl:rein', 'f:geschuetztes-profil-schluessel-holz:rechts']),
 z(J, 'Bewahren Sie die Karte getrennt von den Schlüsseln auf.', 'Getrennt|b:aufbewahren.', 'f:schublade-schluessel-faecher-schliessanlage:rein'),
 z(J, 'Denn ohne Karte ist eine Nachbestellung in der Regel nicht möglich. Wissen Sie, wo Ihre liegt?', 'Wo liegt|o:Ihre?', ['f:codekarte-schluessel-holztisch:rein', 'f:berechtigungsnachweis-karte-schluessel:rein'])])
R['13-wohnungsschluessel-verloren'] = dict(titel='Wohnungsschlüssel weg.|Schloss tauschen?', stil=3, cta='Zylinder ansehen', saetze=[
 z(M, 'Wohnungsschlüssel verloren. Schloss tauschen oder nicht?', 'Schlüssel weg.|o:Schloss o:tauschen?', 'f:schliessanlagenschluessel-verloren-schluesselbund:rein'),
 z(J, 'Entscheidend ist: Kann ein Finder den Schlüssel Ihrer Tür zuordnen?', 'Weiß der Finder,|o:wo o:Sie o:wohnen?', 'f:eingangstuer-stangengriff-mehrfamilienhaus:rein'),
 z(J, 'Hing eine Adresse am Bund, sollten Sie handeln.', 'Adresse dran?|o:Handeln!', 'f:gleichschliessung-schluesselring-haende:links'),
 z(J, 'Gehört er zu einer Schließanlage, sagen Sie der Hausverwaltung Bescheid.', 'Schließanlage?|b:Bescheid b:sagen.', '3:s09:2.0:1'),
 z(J, 'Oft genügt es, nur den Zylinder zu tauschen. Das Schloss bleibt in der Tür.', 'Oft reicht der|b:Zylinder.', ['f:profilzylinder-tausch-nach-schluesselverlust:rein', 'f:profilzylinder-einsetzen-tuerrosette:rein'])])
R['14-schliessanlage'] = dict(titel='Wer darf durch|welche Tür?', stil=2, cta='Schließanlage planen', saetze=[
 z(S, 'Ein Schlüssel für die Leitung. Einer für die Werkstatt. Einer für das Büro.', 'Drei Schlüssel.|b:Ein b:System.', ['f:drei-messingschluessel-schliessanlage:rein', 'f:generalhauptschluesselanlage-drei-messingschluessel:links']),
 z(S, 'Das ist eine Schließanlage. Der Hauptschlüssel öffnet alles.', 'o:Hauptschlüssel|öffnet alles.', '3:s09:1.7:1'),
 z(S, 'Die anderen öffnen nur, was sie sollen.', 'Die anderen|b:nur b:ihre b:Türen.', '3:s09:4.4:1'),
 z(S, 'Wer wohin darf, steht im Schließplan. Tür für Tür, Schlüssel für Schlüssel.', 'Der|b:Schließplan', 'g:plan'),
 z(S, 'Den planen wir mit Ihnen, bevor der erste Schlüssel gefräst wird.', 'Erst planen,|dann b:fräsen.', ['f:schliessplan-schluessel-zylinder-papier:rein', 'f:schluesselbart-fraesen-metallschluessel:rein'])])
R['15-karte-verloren'] = dict(titel='Karte verloren.|Alle Schlösser neu?', stil=0, cta='Zutritt planen', saetze=[
 z(L, 'Zutrittskarte verloren. Muss jetzt das ganze Haus neue Schlösser bekommen?', 'Karte weg.|o:Alles o:tauschen?', ['f:zutrittskarte-schluesselanhaenger-holz:rein', 'f:hotelflur-notausgang-druckstange:rein']),
 z(S, 'Nein. Sie sperren einfach die Karte.', 'b:Nein.|Karte sperren.', 'f:zutrittskarte-wandleser-hand:rein', fx='sperre'),
 z(S, 'Die Zylinder bleiben, wo sie sind. Der Ersatz bekommt dieselben Rechte wie vorher.', 'Zylinder|b:bleiben.', ['f:elektronischer-profilzylinder-schluesselanhaenger:rein', 'f:benutzergruppen-transponder-leser:links']),
 z(S, 'Das passt überall, wo Menschen oft wechseln: im Hotel, in der Pflege, in der Verwaltung, im Betrieb.', 'Für Orte, an denen|b:viel b:wechselt.', ['f:hotelflur-notausgang-druckstange:links', 'f:pflegeheim-flur-tuerschliesser:rein', 'f:behoerden-flur-wartebereich:rechts'], li=['Hotel', 'Pflege', 'Verwaltung', 'Betrieb'])])
R['16-mechanisch-oder-elektronisch'] = dict(titel='Schlüssel oder Karte?|Eine Frage entscheidet.', stil=1, cta='Beratung anfragen', saetze=[
 z(S, 'Schlüssel oder Karte? Eine einzige Frage entscheidet.', 'Schlüssel|oder o:Karte?', 'f:mechanik-oder-elektronik-zylinder-karte:rein'),
 z(S, 'Wie oft ändert sich bei Ihnen, wer hineindarf?', 'Wie oft|b:ändert b:sich b:etwas?', 'f:behoerden-flur-wartebereich:rein'),
 z(S, 'Bleiben die Personen gleich, ist Mechanik robust und wartungsarm.', 'Selten:|o:Mechanik', ['f:profilzylinder-schiefer-schluessel:rein', 'f:zentralschloss-drei-schluessel-messing:links']),
 z(S, 'Wechseln sie oft, spielt Elektronik ihre Stärke aus.', 'Oft:|b:Elektronik', ['f:elektronischer-tuerbeschlag-leser:rein', 'f:transponder-schluesselanhaenger-metall:rechts']),
 z(S, 'Und häufig ist die Mischung aus beidem die beste Lösung.', 'Oder b:beides.', 'f:zylinder-karte-mechanisch-elektronisch:rein')])
R['17-panikschloss'] = dict(titel='Abgeschlossen.|Und trotzdem offen.', stil=3, cta='Panikschloss anfragen', saetze=[
 z(J, 'Außen abgeschlossen. Innen mit einem Griff offen. Wie geht das?', 'Zu. Und|b:trotzdem b:offen?', ['f:fluchttuer-querstange-stahl:rein', 'f:hotelflur-notausgang-druckstange:rein']),
 z(J, 'Das ist ein Panikschloss. Ein Druck auf die Stange, und Falle und Riegel ziehen sich gemeinsam zurück.', 'Ein b:Druck|genügt.', ['f:fluchttuer-querstange-stahl:links', 'f:tuerfalle-stulp-schraubendreher-reparatur:rein', 'f:mehrfachverriegelung-tuerkante-treppenhaus:hoch']),
 z(J, 'Ohne Schlüssel und auch dann, wenn die Tür verschlossen ist.', 'Ohne|b:Schlüssel.', 'f:fluchttueranlage-metallstange-steuergehaeuse:rein'),
 z(J, 'Was außen passiert, bestimmt die Funktion: E, B, D oder C.', 'Außen zählt|die b:Funktion.', 'g:panik', s='Was außen passiert, bestimmt die Funktion: E, B, D oder C.'),
 z(J, 'Welche zu Ihrer Tür passt, klären wir mit Ihnen.', 'Wir finden|b:Ihre.', 'f:elektromechanisches-einsteckschloss-schliessblech:rein')])
R['18-einbruchschutz'] = dict(titel='Kamera zuerst?|Lieber hier anfangen.', stil=1, cta='Zum Sicherheitscheck', saetze=[
 z(F, 'Einbruchschutz fängt nicht mit der Kamera an. Sondern hier.', 'Nicht mit der|o:Kamera.', ['f:smart-home-schaltmodul-wand:raus', 'f:tuer-profilzylinder-langschild-edelstahl:rein']),
 z(J, 'Mechanik hält auf und kostet Einbrecher Zeit. Ohne Strom, auch wenn niemand zu Hause ist.', 'Erst b:Mechanik.', ['f:schutzbeschlag-langschild-tuer:rein', 'f:mehrfachverriegelung-tuerkante-treppenhaus:rein']),
 z(J, 'Schutzbeschlag. Guter Zylinder. Bolzen auf der Bandseite. Zusatzschloss.', 'Vier starke|b:Helfer', ['f:schutzbeschlag-langschild-tuer:links', 'f:doppelzylinder-stahl-not-gefahrenfunktion:rein', 'f:wohnungstuer-bandseitensicherung-bolzen:rein', 'f:kastenzusatzschloss-tuer-messingzylinder:rein'], li=['Schutzbeschlag', 'Guter Zylinder', 'Bandseitensicherung', 'Zusatzschloss']),
 z(J, 'Danach kommt die Alarmtechnik. Und erst zum Schluss die Kamera.', 'Dann b:Alarm.|Dann b:Kamera.', 'f:smart-home-schaltmodul-wand:rein'),
 z(J, 'Wo Sie anfangen sollten, zeigt unser Sicherheitscheck.', 'Wo anfangen?|b:Hier.', 'w:check')])
R['19-schluessel-geht-schwer'] = dict(titel='Schlüssel geht schwer?|Bitte kein Öl.', stil=2, cta='Rat holen', saetze=[
 z(M, 'Ihr Schlüssel geht schwer? Lassen Sie das Öl stehen.', 'Bitte|o:kein o:Öl!', 'f:schluessel-oelschale-zylinderpflege:rein'),
 z(J, 'Öl und Fett halten den Staub im Schloss fest.', 'Öl bindet|o:Staub.', ['f:schliesszylinder-messing-schluessel-feile:rein', '3:s01:0.6:0.8']),
 z(J, 'Nehmen Sie das Pflegemittel, das der Hersteller für Ihren Zylinder nennt.', 'Besser:|b:Pflegemittel', 'f:profilzylinder-pflegen-rosette-schluessel:rein'),
 z(J, 'Hilft das nicht, ist vielleicht der Schlüssel abgenutzt oder verbogen.', 'Schlüssel|o:abgenutzt?', 'f:schluesselkopie-schluessel-metallspaene:rein'),
 z(J, 'Dann bitte keine Kopie davon machen. Sie hätte denselben Fehler. Fragen Sie lieber uns.', 'Fehler nicht|b:mitkopieren.', ['f:schluesselbart-fraesen-metallschluessel:links', 'f:schluessel-nach-code-messing-stahltisch:rein'])])
R['20-so-entsteht-ein-schluessel'] = dict(titel='So entsteht|Ihr Schlüssel.', stil=0, cta='Schlüssel anfragen', saetze=[
 z(T, 'Hören Sie mal genau hin.', 'Hinhören.', '3:s08b:0.2:1', nach=1.6, fx='fraesen'),
 z(T, 'Aus einem Rohling wird Ihr Schlüssel.', 'Aus einem|b:Rohling', 'f:schluesselfraesmaschine-leere-spannbacken:rein', nach=.3),
 z(T, 'Jeder Einschnitt sitzt genau dort, wo er hingehört.', 'Einschnitt für|o:Einschnitt', ['3:s08b:3.2:1', 'f:schluesselbart-fraesen-metallschluessel:rein'], nach=.3),
 z(T, 'Fünf Stifte, eine Linie.', 'Fünf Stifte.|o:Eine o:Linie.', '3:s01:1.5:1', nach=.2),
 z(T, 'Und es dreht.', 'Es b:dreht.', '3:s02:0:1', nach=.4),
 z(T, 'Gefertigt in Wetzlar. Geliefert in ganz Deutschland.', 'Gefertigt in|b:Wetzlar.', ['f:messingschluessel-hand-bestellung-lieferung:rein', 'f:haende-halten-schluessel-nach-code:rein'])])
TR = dict(titel='Die neue Seite|ist da.', stil=9, cta='Jetzt online', saetze=[
 z(T, 'Jeden Tag drehen Sie einen Schlüssel um. Und denken nicht darüber nach.', '', ['f:profilzylinder-pflegen-rosette-schluessel:rein', 'f:eingangstuer-stangengriff-mehrfamilienhaus:rein'], nach=.3),
 z(T, 'Bis einer fehlt.', 'Bis einer|o:fehlt.', 'f:autoschluessel-nasse-autotuer-fahrzeugoeffnung:rein', nach=.9),
 z(T, 'Fünf Stifte. Eine Linie.', 'Fünf Stifte.|o:Eine o:Linie.', '3:s01:1.4:1', nach=.2),
 z(T, 'Und alles geht auf.', 'Und alles|geht b:auf.', '3:s02:0:1', nach=.7),
 z(T, 'Das ist Schlüsselmacher24.', '', 'logo', s='Das ist Schlüsselmacher vierundzwanzig.', nach=.2),
 z(T, 'Handwerk aus Wetzlar. Jetzt online, für ganz Deutschland.', 'Handwerk aus b:Wetzlar.|Für ganz Deutschland.', ['f:schluesselfraesmaschine-leere-spannbacken:rein', 'f:schluesselbart-fraesen-metallschluessel:rein', '3:s08b:1.0:1']),
 z(T, 'Zylinder nach Maß. Ein Schlüssel für alle Türen.', 'Ein Schlüssel.|b:Alle b:Türen.', ['3:s03:3.2:1.4', '3:s06:0.2:1.2']),
 z(T, 'Autoschlüssel: nachmachen, programmieren, reparieren.', 'Autoschlüssel', ['f:autoschluessel-klappschluessel-zwei-haende:rein', 'f:anlernen-zwei-funkschluessel-holz:rein', 'f:gehaeuseumbau-platine-schluesselgehaeuse:rein'], li=['Nachmachen', 'Programmieren', 'Reparieren']),
 z(T, 'Erst der Preis, dann der Termin.', 'Erst Preis.|Dann b:Termin.', '3:s07:3.6:1', nach=.2),
 z(T, 'Schlüssel nach Code. Ihr Original bleibt bei Ihnen.', 'Schlüssel nach o:Code', ['3:s08:0.6:1.2', 'f:haende-halten-schluessel-nach-code:rein'], nach=.2),
 z(T, 'Schließanlagen für Haus und Betrieb.', 'Schließanlagen', '3:s09:1.7:1.1'),
 z(T, 'Elektronischer Zutritt, wo Menschen oft wechseln.', 'Elektronischer|b:Zutritt', ['f:zutrittskarte-wandleser-hand:rein', 'f:elektronischer-tuerbeschlag-leser:rein']),
 z(T, 'Und Sicherheitstechnik, die an der Tür beginnt.', 'Sicherheit beginnt|b:an b:der b:Tür.', ['f:schutzbeschlag-langschild-tuer:rein', 'f:mehrfachverriegelung-tuerkante-treppenhaus:hoch'], nach=.3),
 z(T, 'Alles auf einer Seite. Auswählen, anfragen, bestellen.', 'Alles auf|b:einer b:Seite.', ['w:start', 'w:zylinder', 'w:auto']),
 z(T, 'Und wenn Sie nicht weiterwissen, fragen Sie den KI-Berater, direkt auf der Seite.', 'Fragen? Fragen Sie|den b:KI-Berater.', 'w:berater', s='Und wenn Sie nicht weiterwissen, fragen Sie den Ka I Berater, direkt auf der Seite.', nach=.4),
 z(T, 'Wobei können wir Ihnen helfen?', 'Wobei können wir|Ihnen b:helfen?', ['f:messingschluessel-hand-bestellung-lieferung:rein'], nach=.4)])
LT = dict(titel='Schlüssel?|Jetzt online.', stil=9, cta='Jetzt online', saetze=[
 z(T, 'Ein neuer Schlüsselmacher ist online.', 'Jetzt|b:online.', ['3:s01:2.0:1.3'], nach=.2),
 z(T, 'Zylinder. Autoschlüssel. Schließanlagen. Zutritt.', 'Alles auf|b:einer b:Seite.', ['f:gleichschliessende-zylinder-ein-schluessel:rein', 'f:autoschluessel-klappschluessel-zwei-haende:rein', 'f:drei-messingschluessel-schliessanlage:rein', 'f:zutrittskarte-wandleser-hand:rein']),
 z(T, 'Aus Wetzlar, für ganz Deutschland.', 'Aus b:Wetzlar.|Für alle.', ['f:schluesselfraesmaschine-leere-spannbacken:rein', 'w:start'], nach=.2)])
