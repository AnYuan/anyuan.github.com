---
title: "Wenn AI zehnmal schneller programmiert als ein Mensch, werden „visuelle Qualitätskontrolle“ und „Anti-Scheinbeschäftigung“ zum echten Engpass"
date: 2026-12-28T10:00:00+08:00
description: "Ein-Monats-Rückblick nach „Ein Entwickler + ein AI-Agenten-Team“: Wenn Implementierung und Unit-Tests nicht mehr der Flaschenhals sind, wie unabhängige modellübergreifende visuelle Blind-Reviews Fehler abfangen, die kein Compiler sieht, wie eine dreistufige Rechen-Aufteilung Quotas und Lüfter schont – und wie harte WIP-Limits gegen Scheinbeschäftigung im Kaltstart helfen."
category: "随笔"
tags: ["AI Agent", "Software-Engineering", "Indie-Entwicklung"]
lang: de
translationKey: solo-dev-ai-agents-visual-qa-and-anti-busywork
draft: false
---

Als ich Anfang Dezember den Rückblick „Ein Entwickler + ein AI-Agenten-Team“ schrieb, faszinierte mich vor allem der reine Durchsatz: Dank sauber getrennter Rollen und isolierter Git-Worktrees konnte ich als Einzelperson innerhalb von gut zehn Tagen ein plattformübergreifendes 3D-Werkzeug von null bis zur Live-Auslieferung bringen.

Gut zwei intensive Wochen später laufen bei mir parallel eine Multi-Plattform-3D-Bauanleitung und eine codegestützte `4K 60fps`-Videoproduktion. Nachdem der erste Reiz verflogen ist und ich täglich echte Live-Nutzer und fertige Video-Exports prüfe, zeigt sich ein deutlicher Kontrast:

**AI schreibt Feature-Code, ergänzt Unit-Tests und passiert statische Typprüfungen tatsächlich mehr als zehnmal schneller als ich von Hand. Aber fast jeder Beinahe-Unfall der letzten zwei Wochen passierte dort, wo der Compiler komplett blind ist.**

## 1. Wenn der Compiler grün zeigt, lauern die Fehler in den Pixeln

Früher, wenn man Oberflächen selbst von Hand programmiert hat, zog man das Browserfenster oder den Simulator automatisch kurz größer und kleiner, um einen schnellen Blick darauf zu werfen. Heute schickt man die Spezifikation an einen Coding-Agenten und bekommt nach fünfzehn Minuten ein makelloses Zeugnis zurück: null TypeScript-Fehler, Swift Strict Concurrency komplett grün, zweihundert Unit-Tests bestanden.

Genau dann wird man unvorsichtig. Doch sobald man sich das gerenderte Ergebnis wirklich ansieht, tauchten in den letzten zwei Wochen immer wieder dieselben vier Fehlerklassen auf:

- **Unsichtbare Verdrängung auf mobilen Startbildschirmen**: Eine auf dem breiten Desktop luftige Seite schiebt auf einem `375px` schmalen Smartphone-Hochformat – erst recht mit längeren deutschen oder niederländischen Wörtern – durch zwei Zeilen Einleitungstext den zentralen 3D-Button unter den Fold. Alle DOM-Knoten sind da, automatisierte Klicktests laufen durch, aber echte Besucher sehen zunächst nur eine halbe Seite Text.
- **Verdeckungen und Ebenen-Konflikte in bestimmten Render-Zuständen**: In einem einzelnen 3D-Schritt überlappt eine Infokarte ausgerechnet die Farbkapseln für die Rohrlängen; oder in einer Ecke eines iPad-Screenshots bleibt ein winziger System-Resize-Griff hängen. Die Programmlogik ist tadellos, kein Unit-Test merkt etwas.
- **Subpixel-Flimmern bei 60fps und verdeckte Thumbnails**: Ein langes Video rendert sauber durch, die Lautheit stimmt – doch im Vollbild flimmern chinesische Schriftzeichen leicht über das Pixelraster, weil sie sich minimal mit der Kamera mitbewegen; oder die sorgfältig gestaltete Kurvenspitze oben rechts auf dem Cover wird auf der Videoplattform exakt vom Plattform-Badge verdeckt.
- **Unsaubere Kanten bei generierten Requisiten**: Freigestellte Objekte sehen in der Vorschau schick aus, zeigen bei `1:1`-Vergrößerung aber einen grauen Saum oder zwei verstümmelte Pseudo-Buchstaben in der Ecke.

Seit Syntax und Schnittstellenverträge von der Toolchain abgesichert werden, **hat sich die schwächste Stelle über Nacht vollständig in die Pixelqualität und die erlebbare Stimmigkeit verlagert.**

## 2. Warum „Screenshot-Selbstkontrolle durch den Coding-Agenten“ nicht reicht: Modellübergreifendes visuelles Blind-Review

Nach zwei solchen Ausrutschern war mein erster Reflex eine strenge Vorgabe im Task: „Nach jeder UI-Änderung muss der Coding-Agent selbst einen Headless-Browser oder Simulator starten, Screenshots machen und sie prüfen.“

Nach drei Tagen war klar, dass das kaum hilft. Es liegt nicht an mangelnder Sehfähigkeit multimodaler Modelle, sondern an **Bestätigungsfehlern aus dem eigenen Kontext (Confirmation Bias)**. Ein Agent, der gerade selbst `paddingBottom: 24` und „Hauptbutton im ersten Viewport“ geschrieben hat, trägt im Kontextfenster seine gesamte Entwurfsabsicht mit sich herum. Schaut er danach auf seinen eigenen Screenshot, ergänzt er im Kopf unbewusst das gewünschte Bild und übersieht direkt vor der Nase liegende Umbrüche, kontrastarme graue Schrift oder doppelte Rahmen.

Danach haben wir das Qualitäts-Gate komplett auf **modellübergreifendes unabhängiges visuelles Blind-Review (Cross-Model Visual QA)** umgestellt:

1. **Echte Screenshots über alle Viewports, Sprachen und Zustände**: In einer isolierten Umgebung werden alle realen Ansichten in einem Rutsch erfasst – im Web `1440px` Desktop und `375px` Smartphone-Hochformat, ausgeloggt und eingeloggt mit langen Status-Badges, über alle vier Sprachen (Chinesisch, Englisch, Deutsch, Niederländisch). Für Videos und Cover entstehen automatisch eine `16`-Frame-Kontaktkopie, eine `1:1`-Kantenprüfung für transparente Requisiten sowie eine **`200px` breite Thumbnail-Vorschau**, die den mobilen Feed simuliert.
2. **Blind-Review durch eine andere Modellfamilie ohne Code-Kontext**: Die fertigen Bilder gehen zusammen mit einer reinen Nutzer-Checkliste an einen **unabhängigen Read-only-Review-Agenten aus einer anderen Modellfamilie**, der keine Zeile Code dazu gesehen hat. Ihm ist egal, wie mühsam die Umsetzung war – sein einziger Auftrag lautet: hineinzoomen und Abschneidungen, Überlappungen, fehlerhafte Zeichen, überflüssige Rahmen und verlorene Blickführung gnadenlos melden.
3. **Vetorecht vor dem Einchecken von Assets**: Generierte transparente Requisiten und Videoclips durchlaufen dieselbe strenge Einzelbild-Prüfung. Unsaubere Freisteller, verzerrte Proportionen oder eingeschmuggelte Pseudo-Zeichen bekommen maximal eine gezielte Korrekturrunde; passt es dann noch nicht, fliegt das Asset raus und wird als reiner Vektor-Code neu gebaut.

| Prüfbereich | Selbstprüfung durch den Coding-Agenten | Unabhängiges modellübergreifendes Blind-Review |
|---|---|---|
| **Kontextzustand** | Trägt die volle Änderungshistorie mit und neigt zur Selbstbestätigung | Null Code-Kontext, prüft nur fertige Pixel gegen eine Nutzer-Checkliste |
| **Mehrsprachige Umbrüche** | Testet oft nur Chinesisch oder Englisch und übersieht lange deutsche/niederländische Wörter | Vergleicht `375px`-Screenshots aller Sprachen nebeneinander und findet sofort Überläufe |
| **Visuelle Reduktion** | Neigt dazu, für neue Felder einfach noch einen Rahmen oder eine Pill drumzulegen | Prüft gezielt gegen Reduktionsregeln: keine Box-in-Box-Stapel, kein kontrastarmes Grau |
| **Video- & Asset-Mängel** | Hakt ab, sobald Datei existiert und Auflösung stimmt | Prüft gezielt `200px`-Lesbarkeit, `1:1`-Alpha-Ränder und sichere Zonen vor Plattform-Badges |

Seit dieses Blind-Review aktiv ist, wurden mehrfach Änderungen zurückgewiesen, die sich in der Entwicklungsphase eigentlich gut anfühlten. Nach der Korrektur war dieses typische „zusammengestöpselte Entwickler-UI“ sichtbar verschwunden.

## 3. Dreistufige Rechen-Aufteilung für ein Ein-Mann-Team: Quotas schonen und Lüfter ruhig halten

Als parallele Code-Reviews, häufige visuelle Prüfungen und `4K60`-Videorendering gleichzeitig anliefen, meldete sich schnell das nächste reale Problem: **Modell-Quotas und lokale Hardware-Grenzen**.

Wenn man das Zusammenfassen mehrtausendzeiliger Build-Logs oder das Prüfen von Übersetzungs-Keys an große Cloud-Reasoning-Modelle schickt, ist das Wochenkontingent nach zwei Tagen leer. Schiebt man umgekehrt über dreißigtausend `4K60`-Frames samt Raytracing auf das alltägliche Arbeits-Notebook, läuft der Lüfter auf Anschlag und selbst das Tippen von zwei Zeilen Swift ruckelt.

Nach zwei Wochen Feintuning läuft jetzt eine saubere **dreistufige Aufteilung**:

| Rechenstufe | Rolle & typische Aufgaben | Praktischer Nutzen |
|---|---|---|
| **L1 Lokal, null Grenzkosten** | Kompakte Open-Source-Modelle im lokalen Unified Memory: Vor-Komprimierung großer Logs, Format-Checks, Read-only-Code-Erkundung und erste Screenshot-Vorsortierung | `$0` Grenzkosten, sehr schnell, fängt mechanische Fleißarbeit lokal ab |
| **L2 Cloud-Hauptmodelle & heterogenes Blind-Review** | Reguläre Einzelmodul-Arbeit mit dem Standard-Coding-Modell; modulübergreifende Architektur, knifflige Geometrie-/Concurrency-Bugs sowie finale Sicherheits- und visuelle Blind-Reviews gezielt mit starken Reasoning- und Fremdmodellen | Kostbare High-Reasoning-Quotas gehen zu 100 % in die harten Nüsse und unabhängige Abnahmen |
| **L3 On-Demand-Cloud-GPU-Batch** | Paralleles `4K60`-Compositing, Blender-Cycles-Hardware-Raytracing, Alpha-Verarbeitung und Lautheits-Normalisierung: nach lokaler Freigabe per Skript auf eine kurzzeitig gestartete Cloud-GPU geschickt, verifiziert zurückgeholt und sofort abgeschaltet | Hält das lokale Notebook kühl und leise; gezahlt wird nur für die tatsächlichen Render-Minuten |

Seit leichte Routineprüfungen, tiefe Denkarbeit und schweres Pixel-Rendering auf drei getrennten Spuren laufen, fühlt sich der Arbeitsalltag erstmals entspannt an: Tagsüber arbeite ich leise am Kerncode und prüfe Entwürfe, die Schwerstarbeit läuft sauber in der Cloud ab, und am Wochenende ist immer noch genügend Haupt-Quota übrig.

## 4. Schwieriger als Tempo: Disziplin gegen „Scheinbeschäftigung“

Zum Schluss noch eine ehrliche Beobachtung über die wohl gefährlichste psychologische Falle dieser zwei Wochen.

Wenn die Hürde für ein neues Experiment praktisch auf null sinkt, entsteht für Solo-Entwickler eine ungeheure Versuchung: **Man nutzt die Scheinbeschäftigung, fünf oder sechs neue Ideen gleichzeitig voranzutreiben, um die Einsamkeit und Unsicherheit der Kaltstart-Phase zu übertönen.**

Die Zahlen im Dashboard bewegen sich noch kaum? Kein Problem – heute beauftragen wir schnell ein neues Unter-Werkzeug, ziehen nebenbei zwei weitere Plattformen hoch und starten abends noch ein Automatisierungs-Repo. Mit Dutzenden Commits am Tag und hübschen Fortschrittsberichten entsteht das befriedigende Gefühl, extrem produktiv zu sein. Aber die nüchterne Gegenfrage lautet: **Interessiert es den Smartphone-Besucher von gestern wirklich, dass du heute weitere dreitausend Zeilen Code geschrieben hast?** Vielleicht hat er nur drei Sekunden auf dem Startbildschirm gezögert, weil nicht klar war, wie man loslegt, und ist wieder abgesprungen. Unwichtige Nebenfeatures mit zehnfacher Geschwindigkeit zu bauen ist letztlich nur Prokrastination in Hightech-Verpackung.

Deshalb habe ich mir Ende Dezember drei feste Hausregeln gegen Scheinbeschäftigung gesetzt:

1. **Hartes WIP-Limit (Work in Progress)**: Gleichzeitig werden maximal ein bis zwei Themen durchgezogen, die direkt das Kernerlebnis oder die Zuschauerbindung verbessern. Selbst wenn ein Prototyp für eine weitere Plattform nebenbei schon läuft, wird er konsequent geparkt, solange das Hauptprodukt noch nicht rundgeschliffen ist.
2. **Erst alte Reibung abbauen, dann neue Features genehmigen**: Vor jedem neuen Feature-Auftrag gehe ich die Live-Seite einmal auf dem Handy wie ein völlig neuer Besucher durch. Solange beim Laden des ersten Bildschirms, beim kostenlosen Einstieg oder in den ersten 30 Sekunden eines Videos noch etwas hakt, wird zuerst reduziert und geglättet – niemals ein neues Feature auf ein altes Problem draufgeklebt.
3. **Jede rote Linie als automatisches Skript festschreiben**: Bei Nacht-Edits ist das menschliche Gedächtnis unzuverlässig. Datenschutz-Begriffe, defekte Links, Sprachabgleich, schwarzer Schlussframe und Lautheitsprüfung wandern nach dem ersten Fehler sofort in ein unbestechliches Prüfskript.

Vor einem Monat fand ich an Multi-Agenten-Workflows am faszinierendsten, dass eine einzelne Person die Arbeit eines ganzen Teams schaffen kann. Nach einem vollen Monat zeigt sich: Was langfristig wirklich zählt, ist nicht die zehnfache Produktionskraft allein – sondern die Ruhe, **zu achtzig Prozent der verlockenden neuen Ideen „Nein“ zu sagen und in die Hocke zu gehen, bis die verbleibenden zwanzig Prozent auch für das bloße Auge makellos sind.**

---

> *Dies ist der Ein-Monats-Rückblick auf meine Multi-Agenten-Praxis (den Vorgänger findest du hier: [Ein Entwickler + ein AI-Agenten-Team](/de/blog/qframe-3d-06-multi-agent-retrospective/)). Wenn du selbst an Solo-Workflows oder visueller Qualitätskontrolle tüftelst, melde dich gern auf [X (@DongAnyuan)](https://x.com/DongAnyuan).*
