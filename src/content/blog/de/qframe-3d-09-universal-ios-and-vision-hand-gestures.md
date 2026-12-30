---
title: "Vom iPad-Only-Release zur Universal-App für iPhone & iPad: Kompakte 3D-Bedienung und Offline-Luftgesten mit Apple Vision"
date: 2026-12-27T10:00:00+08:00
description: "Client-Engineering-Praxisbericht zur Universal-Version von QFrame 3D für iPhone und iPad: Drei gezielte UI-Schnitte für das 6-Zoll-Hochformat, eine fehlbedienungssichere Zustandsmaschine für Offline-Handgesten via Apple Vision und eine inkrementelle Offline-Caching-Architektur für 530+ Modelle."
category: "技术"
tags: ["QFrame 3D", "iOS", "Swift", "Vision", "Indie-Entwicklung"]
lang: de
translationKey: qframe-3d-09-universal-ios-and-vision-hand-gestures
draft: false
---

Nachdem die rein native iPadOS-Erstversion Mitte Dezember im App Store gelandet war, dachte ich eigentlich, der Client könne kurz durchatmen. Doch nach ein paar Tagen mit echtem Nutzerfeedback – und nachdem ich selbst am Wochenende auf der Spielmatte im Wohnzimmer sowie bei einer Second-Hand-Abholung getestet hatte – fiel schnell die Entscheidung: **Solange der Code noch warm ist, machen wir direkt eine echte Universal-App (Universal Purchase) für iPhone und iPad daraus.**

Der Grund ist denkbar banal: Nicht jede Familie hat beim Aufbau ein frisch geladenes iPad griffbereit neben sich stehen. Wenn man beim Gebrauchtkauf vor Ort kurz prüfen will, ob wichtige Verbinder fehlen, oder abends nach Feierabend noch schnell die Rutsche für das Kind umbaut, ist das Gerät in der Hosentasche fast immer das Smartphone.

Der Ausbau zur Universal-App (weiterhin 100 % natives Swift + UIKit + SceneKit, null WebView-Wrapper) brachte noch ein schönes Extra mit: **Apple-Silicon-Macs** können die App ebenfalls direkt installieren und nutzen. Für den Desktop haben wir Trackpad- und Mausrad-Zoom, Panning per Drag, freie Fenstergrößen und Pfeiltasten zum Schrittwechsel sauber ergänzt – einmal freigeschaltet, läuft die App nahtlos auf iPhone, iPad und Mac.

Eine vollwertige 3D-Schritt-für-Schritt-Werkbank, die ursprünglich für breite Tablets entworfen wurde, in ein gut 6 Zoll großes Smartphone-Hochformat zu packen – und sie sogar dann bedienbar zu machen, wenn beide Hände voller Kunststoffrohre sind – erledigt sich allerdings nicht mit einem Häkchen in den Xcode-Projektoptionen. Hier sind die drei wichtigsten Client-Engineering-Baustellen dieser Version.

## 1. Drei gezielte Schnitte, um eine 3D-Werkbank ins 6-Zoll-Hochformat zu bringen

Wer auf kompakten Bildschirmen einfach ein zweispaltiges iPad-Layout herunterskaliert, landet sofort im Chaos: Eine gut 400 Punkte breite Top-Toolbar läuft auf einem `393pt` breiten iPhone-Hochformat schlicht über; legt man dann noch Teileliste und Makrolupe darüber, schrumpft die sichtbare 3D-Fläche auf Briefmarkengröße und jeder Drehversuch tippt versehentlich irgendeinen Button an.

Damit die frei bedienbare 3D-Bühne auch im Smartphone-Hochformat stabil rund siebzig Prozent der Fläche behält, haben wir das Interface an drei Stellen radikal umgebaut.

### 1. Einzeilige Kopfleiste und halbhohe Teileliste ohne Viewport-Sperre

Der erste Schnitt räumte alle dauerhaft im Weg liegenden Bedienelemente ab. Bei kompakter Breite schrumpft die obere Leiste auf eine einzige Zeile mit zwei schlanken Glas-Inseln: links nur Zurück, Kurzname des Modells und aktuelle Schritt-Kapsel; rechts wandern Farbmodus, Alu-Kern-Röntgenansicht, 180°-Boden-Flip und 1:1-Größenvergleich gemeinsam in ein natives `UIMenu`. Das allein schenkt der 3D-Ansicht 60pt vertikale Höhe. Auch die Makrolupe schrumpft zu einer jederzeit einklappbaren Bild-in-Bild-Karte.

Schritt-Hinweise und Stückliste (BOM) ziehen in einen nativen `UISheetPresentationController` mit zwei Höhenstufen (`.medium()` / `.large()`) – inklusive explizitem `largestUndimmedDetentIdentifier = .medium`. Wenn Eltern die halbhohe Schublade hochziehen, um kurz nachzuschauen („für diesen Schritt 4 grüne 35-cm-Rohre“), **wird die obere 3D-Szene nicht ausgegraut oder gesperrt**: Man kann das Modell weiterhin frei mit einem Finger drehen und die Stecköffnungen vergleichen. Die aktuelle Höhe der Schublade fließt in Echtzeit in `viewportInsets.bottom` des Renderers ein, sodass das gesamte Klettergerüst sanft in die Mitte der oberen Bildschirmhälfte hochrutscht.

### 2. Einhand-Daumenzone und rein dynamisches Container-Layout

Der zweite Schnitt folgte der Einhand-Ergonomie. Die häufigsten Aktionen – Schritt zurück, Abspielen, Wiederholen, Schritt vor und Fortschritts-Kapsel – sitzen unten in der natürlichen Daumenzone; die früher breite dreiteilige Geschwindigkeitsauswahl wurde zu einer kompakten `36pt`-Zyklus-Taste verdichtet, damit der Fortschrittsbalken genug Platz behält. Alle interaktiven Bedienelemente erfüllen weiterhin strikt das Apple-HIG-Minimum von **`≥ 44 × 44 pt`**, und `preferredScreenEdgesDeferringSystemGestures` verzögert die Home-Indikator-Geste am unteren Rand, damit man beim Ziehen des Sliders nicht versehentlich auf den Homescreen wischt.

Im Layout-Kern gilt eine eiserne Regel: **Keine einzige Abfrage auf `userInterfaceIdiom`, kein einziges `UIScreen.main` im gesamten Projekt.** Jede Position wird rein funktional aus der aktuellen Containergröße, der `traitCollection`, den Safe Areas und den `reservedRegions` berechnet. Ob schmales Hochformat, Querformat, iPad-Split-View oder aufgeklappte Falt-Displays – untere Leiste und 3D-Viewport passen sich ruckelfrei an, ohne dass Zeilen springen, wenn ein Bauschritt mehr Teile enthält.

### 3. Halbtransparente Geister-Silhouette standardmäßig ab Schritt 1

Der dritte Schnitt kam direkt aus dem Praxistest auf dem Teppich: Wenn man auf einem 6-Zoll-Display in Schritt 1 nur vier Bodenrohre sieht und nah an einen Verbinder heranzoomt, verliert man schnell das Gefühl dafür, in welche Richtung später die Rutsche zeigt – zum Sofa oder zur Wand.

Ab Schritt 1 blenden wir deshalb standardmäßig eine dezente, **halbtransparente Silhouette des fertigen Gesamtmodells** um die aktuellen Bauteile herum ein. Man muss nicht ständig in die Totale herauszoomen und behält Ausrichtung von Rutsche und Podest jederzeit im Blick.

![Kompakte iPhone-Hochformat-Ansicht mit einzeiliger Kopfleiste, halbtransparenter Gesamtsilhouette und 2,2× Makrolupe auf dem Aluminiumkern](/images/posts/qframe3d-ep09-iphone-compact-workbench.png)

## 2. Offline-Luftgesten mit Apple Vision: Bewusste Beschränkung gegen Fehltrigger im Wohnzimmer

Selbst auf einem optimal genutzten Smartphone-Display gibt es auf dem Wohnzimmerboden eine typische Zwickmühle: Mit der linken Hand hält man das frisch eingesteckte Rohr im T-Verbinder fest, in der rechten klemmt der Schlüssel für die Schraubverbindung – und plötzlich ist unklar, in welche Richtung die doppelte Rohrklemme seitlich zeigen muss. Lässt man los, um aufs Display zu tippen, rutscht das Gestänge wieder auseinander – und staubige Finger hinterlassen Spuren auf dem Glas.

Mit Apples nativem **`Vision`-Framework zur Hand-Skelett-Erkennung (`VNDetectHumanHandPoseRequest`)** haben wir eine zu 100 % lokal und offline laufende Gestensteuerung gebaut: Jeder Frame der Frontkamera wird ausschließlich im Arbeitsspeicher ausgewertet und sofort verworfen – nichts wird gespeichert, nichts hochgeladen. Der eigentliche Unterschied zwischen „es erkennt irgendwie Hände“ und „man kann es im Wohnzimmer dauerhaft aktiviert lassen, ohne dass es nervt“, liegt jedoch in strikter Beschränkung und Fehlerschutz.

### 1. Weg mit feinen Pinch-Gesten: Fünf klar unterscheidbare Großgesten

Am Anfang lagen naheliegende Spatial-UI-Gesten auf der Hand, etwa ein Daumen-Zeigefinger-Pinch zum Schrittwechsel oder ein Wischen durch die Luft. Zwei Probeläufe mit dem Smartphone, das gut einen Meter entfernt schräg neben der Spielmatte lehnte, entlarvten die Schwächen sofort: Hält man Bauteile in der Hand, verdeckt die eigene Handfläche aus schrägem Winkel einen feinen Pinch und die Konfidenz springt wild hin und her; und beim Luft-Wischen reicht ein Griff in die Teilekiste, um versehentlich drei Schritte weiterzuspringen.

Also strichen wir jede feine Fingerakrobatik und beschränkten uns auf **5 kontrastreiche Großgesten**, die auch aus größerer Entfernung eindeutig bleiben und konsistent zur Desktop-Web-Version sind:
- **Eine Faust schließen und ziehen**: 3D-Ansicht flüssig drehen, beim Öffnen sofort stoppen;
- **Zwei Finger (✌️) und ziehen**: Zeige- und Mittelfinger gestreckt, Rest geschlossen – verschiebt das Modell;
- **Beide Fäuste auseinander / zusammen**: Auseinanderziehen zoomt hinein, Zusammenführen zoomt zurück in die Übersicht;
- **Daumen klar nach links oder rechts**: Vier Finger geschlossen, Daumen kurz deutlich waagerecht zur Seite halten – vorheriger oder nächster Bauschritt;
- **Einzelner Zeigefinger ruhig gehalten**: Sobald sich der Fortschrittsring füllt, wird die aktuelle Schritt-Animation wiederholt oder pausiert.

Eine **natürlich geöffnete Hand mit fünf gespreizten Fingern** ist strikt als neutraler Ruhezustand definiert – beim ganz normalen Greifen und Ablegen von Rohren bewegt sich die Szene keinen Millimeter.

![Natives Offline-Übersichtspanel für Apple-Vision-Luftgesten mit Live-Erkennungsstatus und Empfindlichkeitsregler](/images/posts/qframe3d-ep09-vision-air-gestures.png)

### 2. Mehr-Frame-Konfidenzfenster, Cooldown-Sperre und Framerate-Drosselung

Damit vorbeilaufende Kinder nichts auslösen und das iPhone beim einstündigen Aufbau nicht heiß läuft, sitzen hinter der Erkennung drei Schutzmechanismen:

1. **Kontinuierliches Mehr-Frame-Konfidenzfenster**: Ein einzelner Treffer-Frame löst niemals etwas aus. Erst wenn die relevanten Gelenkpunkte über mehrere aufeinanderfolgende Frames stabil über dem Schwellenwert liegen und die Geste die volle Bestätigungszeit gehalten wird, feuert die Aktion – vorbeihuschende Kinder werden sauber weggefiltert.
2. **Strikte Zustands-Trennung und Cooldown**: Kontinuierliche Zieh-Zustände (Drehen / Verschieben / Zoomen) und diskrete Aktionen (Schrittwechsel / Wiederholung) schließen sich gegenseitig aus; beim Drehen kann man nie versehentlich einen Schritt überspringen. Nach jedem Schrittwechsel greift eine feste Abkühlzeit, sodass das Modell nie unkontrolliert mehrere Schritte weiterläuft.
3. **Kamera-Drosselung und Hintergrund-Pause**: Damit die Frontkamera mit 60fps nicht gegen das hochfrequente SceneKit-Rendering anrechnet, laufen Luftgesten nur auf ausdrücklichen Wunsch, mit gedrosselter Abtastrate und Drop-Frame-Schutz bei Auslastung. Sobald die Vollbild-Teileliste geöffnet wird oder die App in den Hintergrund geht, pausiert die Kamera sofort – das Gerät bleibt auch nach einer Stunde Aufbau angenehm kühl.

## 3. Balance zwischen 530+ Modellen per Cloud-Sync und 4,5 MB Offline-Paket

Durch wöchentlich neue eigene Konstruktionen ist die Bibliothek von anfangs gut vierhundert auf **530+ Modelle** gewachsen. Würden wir alles nur noch online nachladen, ginge der größte Vorteil der nativen App verloren: sofortiger Start auch ohne Netz. Würden wir dagegen für jedes neue Modell ein App-Store-Release einreichen, bremst uns der Review-Zyklus aus.

Die Lösung heißt **„kompletter Kern eingebaut + statisches inkrementelles Sync + Offline-Fallback-Cache“**: Fast fünfhundert Basis-Baupläne passen zusammen mit dem rein nativen Binary in eine nur rund **`4,5 MB`** große `.ipa`-Datei und starten selbst im Flugmodus ohne jede Verzögerung. Wöchentlich neu hinzukommende Erweiterungsmodelle zieht die App bei bestehender Verbindung still über eine schlanke statische Manifest-Datei (`catalog.json`), prüft sie per **`SHA-256`-Hash** und schreibt sie atomar in den lokalen Cache. Bei schlechtem Netz fällt sie lautlos auf den zuletzt verifizierten Stand zurück – ohne den laufenden Aufbau je mit einem Fehlerdialog zu unterbrechen.

## 4. Fazit

Der Weg von der ersten iPad-Version zur `v1.3`-Universal-App für iPhone, iPad und Apple-Silicon-Mac hat mir eines besonders deutlich gezeigt: **Gute native Software über mehrere Geräte hinweg zwängt nicht dasselbe Layout auf jedes Display, sondern respektiert, wo das jeweilige Gerät in der realen Welt liegt.**

Das iPad steht ruhig auf dem Tisch für entspanntes Stöbern mit beiden Händen, das iPhone steckt in der Tasche und muss mit einem Daumen in einer Sekunde bedienbar sein – und wenn beide Hände voller Rohre und Schraubenschlüssel stecken, hilft die sparsam gedrosselte Frontkamera neben der Spielmatte weiter. Genau dieses geduldige Glätten kleiner physischer Reibungspunkte macht native Client-Entwicklung für mich so reizvoll.

---

> *Teste die browserbasierte 3D-Bauanleitung direkt ohne Installation auf [qframe3d.com](https://qframe3d.com/) (mit 13 dauerhaft kostenlosen Komplettmodellen und anmeldefreiem Schritt-1-Test für alle 530+ Modelle) oder lade **QFrame 3D** als Universal-App für iPhone und iPad im App Store herunter. Für Austausch zu Client- und 3D-Engineering findest du mich auch auf [X (@DongAnyuan)](https://x.com/DongAnyuan).*
>
> *Hinweis als unabhängiger Drittanbieter: QFrame 3D ist ein unabhängiges Software-Werkzeug, das mit modularen QUADRO®-Klettergerüsten kompatibel ist. Es besteht keine Verbindung, kein Sponsoring und keine offizielle Unterstützung durch QUADRO, und es werden keine physischen Spielzeuge oder Bauteile verkauft.*
