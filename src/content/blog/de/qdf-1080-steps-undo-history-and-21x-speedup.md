---
title: "Eine 1,33 MB große Datei, die sich nicht öffnen ließ: 92,7 % Undo-Historie, 21× schneller und 2,5 Stunden Nachtschicht-Debugging"
date: 2026-12-30T10:30:00+08:00
description: "Um halb sechs morgens eine Nutzer-Mail aus dem Spam-Ordner gefischt und anhand einer 1,33 MB großen .qdf-Datei mit 1.080 Bearbeitungsschritten drei Ursachen freigelegt: 92,7 % unsichtbare Undo-Frames am DoS-Limit, ein 30-Sekunden-Freeze durch Web-Worker-Fallback auf den Hauptthread sowie ein 21,2× schnellerer Planer und transparente Behandlung unbekannter Bauteile – in unter 2,5 Stunden live behoben."
category: "技术"
tags: ["Software-Engineering", "Performance", "WebGL", "AI Agent"]
lang: de
translationKey: qdf-1080-steps-undo-history-and-21x-speedup
draft: false
---

Heute Morgen um 5:26 Uhr bin ich routinemäßig meine Mails durchgegangen und habe dabei aus dem Gmail-Spam-Ordner eine Rückmeldung gefischt, die dort fast für immer verschwunden wäre.

Die Mail sah tatsächlich aus wie klassischer Spam: winziger Betreff, keine einzige Zeile Text im Body und unten einsam ein `1,33 MB` großer Anhang mit unbekannter Dateiendung (`.qdf`). Ein frischer Nutzer von [QFrame 3D](https://qframe3d.com) hatte die Projektdatei einer großen kombinierten Kletterburg geschickt, die sich im Web schlicht nicht öffnen ließ.

Zuerst dachte ich an eine banale Format-Inkompatibilität. Doch als ich diese reale Datei mit `13.710` Zeilen Schritt für Schritt zerlegte, kamen nacheinander drei unerwartete Ursachen zum Vorschein. Mit Unterstützung meines AI-Engineering-Teams für parallele Eingrenzung, unabhängige Blind-Reviews und automatisierte Regressionstests dauerte der gesamte Ablauf – vom Herausfischen der Mail über zwei atomare Produktions-Deployments auf den Knoten in Hongkong bis zur Live-Verifikation mit der Originaldatei – weniger als zweieinhalb Stunden.

Solange alle Messwerte noch frisch auf dem Tisch liegen, halte ich diese drei Stolperfallen und die getroffenen Abwägungen hier vollständig fest.

## 1. Erste Ebene: 92,7 % der 13.000 Zeilen sind „unsichtbare Undo-Frames“

Als ich die `1,33 MB` große Datei mit ihren `13.710` Zeilen sah, war mein erster Reflex naheliegend: Da hat jemand ein Monstrum aus über dreizehntausend Einzelteilen gebaut, und unser Parser hat die Datei zu Recht abgewiesen – schließlich hatten wir zum Schutz gegen DoS-Angriffe durch bösartig aufgeblähte Dateien eine Obergrenze von `10.000` Entitäten eingezogen.

Ein Blick in die Rohstruktur zeigte ein völlig anderes Bild.

Die Datei war weder beschädigt noch enthielt sie dreizehntausend Bauteile. Sie protokollierte schlicht die komplette Rückgängig-Historie aus **`1.080` Bearbeitungsschritten** der offiziellen Desktop-Planungssoftware:

- Insgesamt steckten `13.691` Entitätseinträge in der Datei;
- davon waren **`12.691` Einträge (`92,7 %`)** historische Lösch-Frames mit einer entsprechenden Verfalls-Schrittnummer (`deathStep`) – Rohre, die beim Umbauen wieder gelöscht wurden, oder Verbinder, die verschoben wurden, blieben einfach als Altlast in der Datei stehen;
- in der finalen Bauversion lebten am Ende exakt **`1.000` Bauteile** – eine große, `290 × 245 × 241 cm` messende Kletterburg.

Der Fehler war sofort klar: Unser alter Parser zählte jeden einzelnen Entitätseintrag gegen das Gesamtlimit, noch bevor die historischen Lösch-Frames herausgefiltert wurden. So prallte eine völlig reguläre Burg mit tausend aktiven Teilen schon an der Eingangstür gegen das DoS-Limit, weil zehntausend „Geister aus der Bearbeitungshistorie“ mitgezählt wurden.

Klingt nach fünf, sechs Zeilen Code – erst filtern, dann zählen, fertig? Die wirklich gefährliche Mine lag genau hinter diesem geöffneten Tor.

## 2. Zweite Ebene: Nach dem Aufheben des Limits friert der Hauptthread 30 Sekunden ein

Sobald die Filterung der Historien-Frames vorgezogen war und die `1.000` aktiven Bauteile (davon `993` bekannte Standardteile) im Montage-Reihenfolgeplaner ankamen, verschwand zwar die Fehlermeldung – dafür erstarrte die komplette Webseite augenblicklich zu einem Standbild.

Ein kurzer CPU-Profile mit Flamegraph legte zwei übereinanderliegende Performance-Minen frei.

**Die erste Falle steckte in der heißen Schleife des Planers.** Bei `993` aktiven Bauteilen schoss die Planungszeit auf **`44,2` Sekunden** hoch (im Browser real gemessen **`30,4` Sekunden**). **93 % der gesamten CPU-Zeit** versickerten an zwei denkbar simplen Stellen: Die innere Schleife der Breitensuche (BFS) führte für jede Suche nach Verbindern einen vollständigen linearen `O(T × C)`-Scan durch, und zusätzlich rief jede Iteration beiläufig `queue.shift()` auf einem Array auf, was den Speicher der Warteschlange permanent umschichtete. Bei typischen Modellen mit zwei- bis dreihundert Teilen merkt man davon nichts – kaum nähert sich die Teilezahl dem vierstelligen Bereich, schlägt die quadratische Kurve gnadenlos zu.

**Die zweite Falle war noch fataler als der langsame Algorithmus: ein synchroner Fallback vom Web Worker zurück auf den Hauptthread.** Um die Oberfläche nicht zu blockieren, lief der Planer eigentlich brav in einem Hintergrund-Web-Worker mit einem großzügigen `8`-Sekunden-Timeout. Nur war die Fallback-Logik im alten Code genau falsch herum gebaut: Wenn der Worker nach `8` Sekunden kein Ergebnis lieferte, beendete der Hauptthread den Worker zwangsweise – und **rechnete genau dieselbe schwere Aufgabe anschließend synchron noch einmal im Hauptthread durch**. Aus einem harmlosen Hintergrund-Timeout machte dieser „gut gemeinte Fallback“ einen handfesten UI-Freeze von **`30.399 ms`** – über dreißig Sekunden lang ließ sich weder klicken noch scrollen.

Mit der Diagnose in der Hand fiel die erste Umbauwelle (Performance und Nebenläufigkeit) entsprechend klar aus:

1. **Datenstrukturen ausgetauscht**: Eine vorab aufgebaute statische Adjazenzliste ersetzt den inneren `O(T × C)`-Vollscan, eine Cursor-Index-Queue ersetzt `queue.shift()`, und ein inkrementeller Präfix-Cache beseitigt redundante Berechnungen;
2. **Synchronen Hauptthread-Fallback ersatzlos gestrichen**: Läuft ein Web Worker ins Timeout, wird sauber abgebrochen und eine klare Meldung ausgegeben – keine Fallback-Route darf jemals wieder schwere Rechenlast auf den UI-Thread schieben;
3. **Vorschauseite isoliert**: Die Berechnung für statische Vorschauseiten wanderte in einen eigenen schlanken Worker, damit sie der interaktiven Darstellung keine Rechenzeit im Hauptthread wegnimmt.

Nach dem Livegang der ersten Welle ergab der Test mit exakt derselben 1.000-Teile-Burg folgende Werte:

| Messwert | Vorher (Altversion) | Nachher (Produktion) | Veränderung |
|---|---|---|---|
| Planungszeit für 993 Teile (Kern-Engine) | `44,2 s` | `2,09 s` | **`21,2×` schneller** |
| End-to-End-Ladezeit live im Browser | Timeout / Freeze | `2,76 s` | **In unter 3 s offen** |
| Maximale Frame-Pause im Hauptthread | `30.399 ms` (30 s Freeze) | `100 ms` | **−99,7 %** |

## 3. Dritte Ebene: Drei unbekannte Erweiterungsteile – keine Fake-Geometrie, kein stilles Weglassen

Die Burg ließ sich nun in unter drei Sekunden flüssig drehen und Schritt für Schritt zerlegen, doch im Parser-Log blieb ein letzter harter Brocken: Die Nutzerdatei enthielt 3 Erweiterungsteile (`lattice2`, `open-connector2`, `bearing-connector4`) mit insgesamt `7` Instanzen. In unserer gesamten Bibliothek aus `496` offiziellen Standardmodellen tauchte keines dieser drei Teile auch nur ein einziges Mal auf (`0` Treffer).

Für noch nicht modellierte Erweiterungsteile gibt es technisch zwei bequeme Abkürzungen – doch in einem Werkzeug, nach dem Eltern im Wohnzimmer reale Klettergerüste aufbauen, ist jede davon gefährlich:

- **Abkürzung A: Einen generischen Platzhalter-Quader als „Fake-Geometrie“ zeichnen.** Auf dem Bildschirm sieht alles vollständig aus, aber Bohrungen und Anschlussrichtungen sind geraten. Wenn Eltern danach echte Rohre zusammenstecken, passt in der Mitte plötzlich nichts mehr – oder schlimmer noch, ein tragender Knoten wird falsch montiert. Das ist hundertmal schlimmer als eine ehrliche Meldung.
- **Abkürzung B: Die Teile beim Parsen stillschweigend ignorieren.** Die 3D-Ansicht wirkt sauber, aber in der exportierten Stückliste (BOM) fehlen heimlich `7` Teile. Wer damit Second-Hand-Bauteile zusammensucht, steht beim Aufbau plötzlich mit unvollständigem Material da.

Unsere rote Linie steht fest: **Lieber ehrlich unvollständig als geraten – niemals Fake-Geometrie erfinden und niemals auch nur ein einzelnes Bauteil still unterschlagen.**

| Strategie | 3D-Ansicht | Stückliste (BOM) | Sicherheits-Check-Seite | Praktisches Risiko |
|---|---|---|---|---|
| Platzhalter-Quader zeichnen | Falsche Form wird angezeigt | In Gesamtanzahl vermischt | Verzerrte Geometrieprüfung | Irreführung beim echten Aufbau, höchstes Risiko |
| Stillschweigend verwerfen | Wirkt fehlerfrei | 7 Teile fehlen unbemerkt | Knoten fehlen komplett | Eltern kaufen nach unvollständiger Liste ein |
| **Konservativ & transparent (umgesetzt)** | **Viersprachiger Hinweis oben, keine Fake-Teile** | **Eigene Gruppe mit klarer Angabe `993 + 7`** | **Konservative Herabstufung + volle Vorschau** | **Volle Transparenz, null Irreführung, null Verlust** |

Vor dem Ausrollen haben wir den neuen zweistufigen Filter für Historien-Frames gegen alle `497` realen `.qdf`-Dateien im Bestand im Blindtest laufen lassen: **100,00 % Erhalt aller aktiven Bauteile (0 falsch gelöschte Teile)** und **99,86 % Recall bei den Historien-Frames**. Erst als sicher war, dass kein einziges bestehendes Modell leidet, ging die zweite Welle zur Behandlung unbekannter Bauteile an vier Stellen live:

1. **Viersprachiger, nicht-blockierender Hinweis oben**: Direkt über der 3D-Ansicht erscheint ein kompakter Hinweis auf Chinesisch, Englisch, Deutsch und Niederländisch mit den noch nicht modellierten Erweiterungsteilen; bei tragenden Verbindern zusätzlich der Hinweis, den jeweiligen Knoten vor der Montage manuell zu prüfen.
2. **Eigene BOM-Gruppe mit ehrlicher Summe**: Am Ende der Stückliste werden diese Teile separat unter „Noch nicht unterstützte Erweiterungsteile“ ausgewiesen, und die Gesamtzahl steht klar als **`993 + 7`** da – auf einen Blick sichtbar, was in 3D dargestellt wird und was zusätzlich abzugleichen ist.
3. **Konservative Herabstufung im Sicherheits-Check**: Die physische Sicherheitsprüfung stuft gültige Erweiterungsteile nicht länger fälschlich als „Syntaxfehler in der Datei“ ein, sondern behält die volle 3D-Vorschau bei und gibt eine klare konservative Warnung aus.
4. **Anonyme Zählung ohne personenbezogene Daten (Zero PII)**: Der Server protokolliert ausschließlich `{ commandName, liveCount }` – keine Nutzerdateien, keine personenbezogenen Daten. Welche Erweiterungsteile in der Praxis am häufigsten auftauchen, rücken wir dann gezielt in der Modellierungs-Priorität nach oben.

## 4. Von 05:26 bis 08:00: Ein Entwickler + AI-Engineering-Team im 2,5-Stunden-Zyklus

Beim Rückblick auf diese drei Ebenen habe ich kurz auf die Commit-Zeitstempel geschaut:

- `05:26` die Mail aus dem Spam gefischt, die Originaldatei sauber anonymisiert und das Problem reproduziert;
- nacheinander die 92,7 % Undo-Historie, den `O(T × C)`-Hotspot im Planer und den synchronen Worker-Fallback freigelegt;
- beide Fix-Wellen (Performance-Umbau + Umgang mit unbekannten Bauteilen) jeweils durch unabhängiges Blind-Review, komplette Unit-Tests und Performance-Regressions-Gates gejagt, atomar auf die Produktion in Hongkong deployed und mit der Originaldatei live verifiziert;
- als der gesamte Kreis geschlossen war, war es noch nicht einmal acht Uhr morgens – insgesamt unter **2,5 Stunden**.

Erst vor zwei Tagen habe ich hier im Blog geschrieben, dass die größte Gefahr bei AI-gestütztem Entwicklungstempo darin liegt, vor lauter Selbstvertrauen Reviews zu überspringen. Diese Nachtschicht hat umgekehrt gezeigt, wann dieser Workflow wirklich trägt: Wenn Zuständigkeiten klar getrennt sind, Lastmessungen harte Zahlen liefern und jeder Merge durch unabhängige Blind-Reviews sowie Regressions-Gates abgesichert ist, lässt sich eine modulübergreifende Performance-Fehleranalyse, die früher ein bis zwei Tage verschlungen hätte, tatsächlich vor dem Frühstück sauber lösen.

## 5. Drei Engineering-Erinnerungen für mich selbst

1. **DoS-Limits gehören auf die Nutzlast, nicht auf Format-Altlasten.** Viele professionelle Planungsformate speichern komplette Bearbeitungsverläufe oder Undo-Logs mit; die rohe Zeilenzahl ist oft zehnmal höher als die tatsächlich aktiven Objekte. Wer bei Sicherheitsgrenzen nicht zwischen Rohdatensätzen und lebenden Objekten trennt, sperrt ausgerechnet seine engagiertesten Power-User aus.
2. **Ein Fallback darf niemals zum Lawinenverstärker werden.** Einen Web Worker nach Timeout abzuschießen und dieselbe Rechenarbeit synchron auf dem Hauptthread neu zu starten, ist das Lehrbuchbeispiel für ein Anti-Pattern, das im Code „sicher“ wirkt und in Produktion alles einfriert. Ein Fallback muss leichter sein und schneller scheitern als der Hauptpfad – lieber ehrlich abbrechen, als die Oberfläche festzufrieren.
3. **Bei Software für die physische Welt ist ein ehrliches „Ich weiß es nicht“ tausendmal seriöser als ein geratenes Ergebnis.** Für Eltern, die hinter dem Bildschirm wirklich zum Schraubenschlüssel greifen, um ihren Kindern ein Klettergerüst zu bauen, ist eine Bauanleitung mit ehrlichem `993 + 7` und Prüfhinweis weitaus vertrauenswürdiger als eine geschönte `1.000` voller ausgedachter Platzhalter.

---

> *Laufende 3D-Engineering-Berichte und Indie-Entwicklungs-Updates teile ich auch auf [X (@DongAnyuan)](https://x.com/DongAnyuan). Falls du selbst schon einmal über einen „gut gemeinten Fallback“ gestolpert bist, der am Ende den Hauptthread eingefroren hat, schreib mir gern.*
