---
title: "QFrame 3D – Aktueller Stand: Feinschliff im Web und offizieller Start der nativen iPad-App im App Store"
date: 2026-12-11T13:30:00+08:00
description: "Zwei konkrete Meilensteine bei QFrame 3D: eine gründliche Überarbeitung der Web-Oberfläche bei Startbildschirm, Modell-Filtern, Altersempfehlungen und 3D-Geometrie sowie der sofort genehmigte App-Store-Start der nativen iPadOS-App samt anschließendem Performance-Tuning und Halbierung des Produktionscodes."
category: "技术"
tags: ["QFrame 3D", "WebGL", "iPadOS", "App Store", "Indie-Entwicklung"]
lang: de
translationKey: qframe-3d-07-web-polish-and-ipad-launch
draft: false
---

In den ersten sechs Teilen von *QFrame 3D von 0 auf 1* ging es um Engine, Backend, SEO, native Portierung und Multi-Agenten-Zusammenarbeit. In den letzten Tagen sind wir nicht beim „funktioniert ja schon“ stehen geblieben, sondern haben zwei sehr greifbare Dinge durchgezogen: **Die Web-Version hat eine gründliche Detail-Politur bekommen, und die rein native iPadOS-App ist offiziell im App Store erschienen.**

Hier ein kompakter Zwischenbericht – ausschließlich über Änderungen, die bereits live und verifiziert sind.

## 1. Feinschliff im Web: Reduzieren, Details reparieren, Tempo erhöhen

Direkt nach dem Launch sammelt sich auf einer Seite schnell zu viel Ballast aus Funktionen und Filterebenen an. Wenn man die eigene Website dann immer wieder auf Handy und Rechner durchklickt, will man als Erstes meist keine neuen Features bauen, sondern visuellen Lärm streichen und das nach vorn ziehen, was Eltern wirklich interessiert.

### 1. Visuelle Reduktion auf den ersten vier Bildschirmabschnitten
- **Startbildschirm auf das 3D-Modell konzentrieren**: Die maximale Höhe des Desktop-Einstiegs wurde gestrafft und die schwebenden Steuerelemente oben rechts dezenter platziert. Nach Tests auf echten iPhones gab es zudem einen gezielten Fix für schmale Displays (`<= 767px`): Sowohl das statische Vorschaubild als auch die echte 3D-Ansicht des Flaggschiff-Modells `B0098` wurden deutlich größer und präsenter, damit der erste Blick nicht mehr verloren wirkt.
- **Das wichtigste Werkzeug direkt auf Abschnitt 2**: Wir haben die Reihenfolge der Abschnitte 2 bis 4 umgestellt und den meistgenutzten Teile-Matcher („Was lässt sich mit meinen vorhandenen Sets bauen?“) direkt in den zweiten Abschnitt vorgezogen – gefolgt von drei interaktiv testbaren Kernfunktionen und einer klareren Galerie aus **9 dauerhaft kostenlosen 3D-Modellen** (kuratiert nach groß, mittel und klein).

### 2. Bibliothek-Kopfzeile von „5 Ebenen auf 2“ geschrumpft + Altersempfehlungen
- **Filterleiste radikal entschlackt**: Über dem Modellkatalog hatten sich unbemerkt fünf übereinandergestapelte Filter-Zeilen samt störender nativer Quer-Scrollbar angesammelt. Das Ganze wurde auf **2 kompakte Ebenen** zusammengeführt, die horizontale Scrollbar gestrichen und doppelte Zähler entfernt – das Stöbern durch über vierhundert Modelle fühlt sich endlich leicht an.
- **Altersempfehlungen und metrisch/imperial automatisch abgestimmt**: Aus dem offiziellen Katalog haben wir für 469 Modelle die empfohlenen Altersstufen sauber aufbereitet und in 6 klare Stufen (`6m / 1y / 1.5y / 2y / 3y / 4y`) gegliedert; bei den 25 Möbel-Designs ohne offizielle Altersangabe blenden wir das Feld sauber aus, statt einfach zu raten. Zusammen mit automatischen Standard-Einheiten – metrisch (`cm · m²`) auf Deutsch und Chinesisch, imperial (`in · sq ft`) auf Englisch – lässt sich viel schneller prüfen, was zu Alter und Wohnzimmerfläche passt.

### 3. Geometrie-Hygiene, Zero-Leak-Paywall und deutlich schnellere CI
- **„Schwebende weiße Punkte“ bei 36 Modellen beseitigt**: Eine komplette Bestandsprüfung zeigte, dass bei 36 Modellen in bestimmten Blickwinkeln isolierte 0-Port-Kugeln oder verwaiste Knoten im Raum hingen. Mit einem sauberen Fix in Parser und Renderer sind diese Artefakte vollständig verschwunden.
- **Zero-Leak-Milchglas-Sperre vor dem 3D-Renderer**: Die Bezahlgrenze greift nun schon vor dem Rendering statt erst als UI-Overlay – 2D-Vorschaubilder im Katalog bleiben frei sichtbar, doch nicht freigeschaltete Modelle werden vor dem 3D-Renderer sauber abgefangen und durch einen Milchglas-Hinweis ersetzt. Der 3D-Szenenbaum wird gar nicht erst geparst oder instanziiert, was sowohl Zugriffsgrenzen schützt als auch Speicher spart.
- **Performance und CI beschleunigt**: Neben der ersten Welle an Frontend- und Asset-Optimierungen haben wir auch die PR-CI im Repository verschlankt – von früher teils über hundert Minuten auf rund **5 Minuten**. Hotfixes und Releases laufen damit ungleich flüssiger.

## 2. Die native iPadOS-App ist im App Store live

Im Vergleich zu Web-Deployments, die man jederzeit ausrollen kann, ist das grüne „Bereit für den Verkauf“ in App Store Connect ein ganz eigenes Gefühl.

### 1. v1.0.0 im ersten Anlauf durch die Apple-Prüfung, in 174 Ländern verfügbar
Unser komplett nativer Offline-Client **QFrame 3D** in reinem Swift + UIKit + SceneKit (`v1.0.0`) kam gleich bei der allerersten Einreichung ohne Rückfragen durch das Apple App Review – einschließlich aller **3 nativen StoreKit-2-In-App-Käufe** (Einzelmodell, Jahrespass und lebenslange Lizenz mit Familienfreigabe). Die App ist nun in 174 Ländern und Regionen – darunter Deutschland, die USA, Großbritannien und Japan – regulär im App Store verfügbar.

Das gesamte `.app`-Paket bleibt bei rund **4,6 MB**, enthält alle Baupläne lokal offline, verlangt kein Nutzerkonto und öffnet die 3D-Schritt-für-Schritt-Anleitung auch im Wohnzimmer oder Garten ohne WLAN sofort.

### 2. Echter Praxistest auf dem iPad und ein fieser SceneKit-Bug
Was im Simulator „ganz ordentlich“ aussieht, zeigt auf einem echten iPad in der Hand sofort jede kleine Schwäche:
- Entlang der Apple Human Interface Guidelines (HIG) haben wir randnahe Buttons, abgeschnittene Hochformat-Ansichten, nicht zentrierte Dialoge, zu kleine Tippflächen und schwer erkennbare Vorschaubilder auf der Startseite konsequent glattgezogen.
- Dabei kam auch ein tückischer **SceneKit-Render-Bug** ans Licht: Im aktuellen iPadOS mischt SceneKit bei `.physicallyBased`-Materialien ein reduziertes `transparency` nicht sauber per Alpha-Blending, sodass die halbtransparente Röntgenansicht für 80-cm-Aluminiumrohre grau und matschig wirkte. Die Lösung: Im Röntgenmodus schalten wir gezielt auf `.blinn` mit deaktiviertem Depth-Write (`writesToDepthBuffer = false`) um und stellen beim Ausschalten PBR und Depth-Write wieder her – sofort ist die Durchsicht wieder glasklar.

### 3. Nach dem Launch direkt weiter: 100×-Optimierung und Produktionscode halbiert
Statt uns nach `v1.0.0` zurückzulehnen, haben wir direkt zwei größere Baustellen auf dem iPad angepackt:
- **Tiefes Profiling mit Instruments**: Frame für Frame haben wir Feed und 3D-Werkbank auf dem echten Gerät vermessen und redundante Neuberechnungen sowie Ruckler beim Scrollen und Schrittwechsel entfernt.
- **Produktionscode ohne jede Regression halbiert**: Durch das hohe Entwicklungstempo hatten sich viel UIKit-Layout-Boilerplate und doppelte View-Logik angesammelt, sodass der produktive Swift-Code auf **49.589 Zeilen** angewachsen war. Mit einem disziplinierten Refactoring – einer schlanken deklarativen UIKit-Layout-DSL, zentralisierten Paywall- und Basis-Komponenten sowie konsequenter Trennung von Debug-Code in `#if DEBUG` – schrumpfte der Produktionscode auf **22.890 Zeilen** (93 Dateien). Sämtliche 494 Golden-JSON-Prüfungen, visuellen Snapshots und automatisierten Tests blieben dabei zu 100 % grün.

Diese entschlackte Version `v1.0.1` liegt bereits zusammen mit neu aufbereiteten Store-Metadaten in 7 Sprachen und 24 frischen Screenshots bei Apple zur Prüfung.

## 3. Zum Schluss

Von den ersten Proportionen auf dem mobilen Startbildschirm über 36 beseitigte Geometrie-Artefakte bis zur im ersten Anlauf genehmigten iPad-App und dem halbierten Swift-Code bleibt ein Gefühl besonders hängen: **Ein bereits funktionierendes Produkt so lange feinzuschleifen, bis man es selbst jeden Tag gern öffnet, macht fast noch mehr Spaß als das erste Zusammenschrauben von null.**

---

> *Probiere die Web-Anleitung und kostenlosen Werkzeuge direkt auf [qframe3d.com](https://qframe3d.com/) aus oder lade die native Offline-iPad-App [QFrame 3D](https://apps.apple.com/us/app/qframe-3d/id6845544758) im App Store. Für Austausch erreichst du mich auch auf [X (@DongAnyuan)](https://x.com/DongAnyuan).*
>
> *Hinweis als unabhängiger Drittanbieter: QFrame 3D ist ein unabhängiges Software-Werkzeug, das mit modularen QUADRO®-Klettergerüsten kompatibel ist. Es besteht keine Verbindung, kein Sponsoring und keine offizielle Unterstützung durch QUADRO, und es werden keine physischen Spielzeuge oder Bauteile verkauft.*
