---
title: "Ein Entwickler + ein AI-Agenten-Team: Ehrlicher Rückblick auf zwei Wochen Web, iPad und internationales Wachstum"
date: 2026-12-11T13:00:00+08:00
description: "Abschluss der Reihe „QFrame 3D von 0 auf 1“: Wie ich als Einzelperson mehrere spezialisierte AI-Agenten wie ein echtes Entwicklungsteam mit klaren Rollen, Vier-Phasen-Workflow und angepasster Denk-Tiefe koordiniere – plus vier echte Fehler, die lehrreicher waren als jeder Erfolg."
category: "随笔"
tags: ["QFrame 3D", "AI Agent", "Software-Engineering", "Indie-Entwicklung"]
lang: de
translationKey: qframe-3d-06-multi-agent-retrospective
draft: false
---

Das ist der sechste und letzte Teil der Reihe *QFrame 3D von 0 auf 1*. In den ersten fünf Teilen ging es darum, wie QFrame 3D selbst entstanden ist. Zum Abschluss trete ich einen halben Schritt zurück und schaue darauf, wie man als Einzelperson in gut zwei Wochen das Pensum eines kleinen Teams schafft: **Was steuert der Mensch, was macht die AI wirklich – und wo bin ich krachend gegen die Wand gelaufen?**

## 1. Kein Märchen vom „Ein-Prompt-Fullstack-Wunder“

Im Netz wird AI-Coding oft erzählt wie ein Werbespot: einen Kaffee holen, einen Satz eintippen, und fertig ist die komplette Web-App in Produktion. Wer schon einmal echtes Geld und echte Nutzer auf ein Produkt losgelassen hat, weiß, dass die Realität anders aussieht.

Sobald ein Projekt gleichzeitig eine WebGL-Geometrie-Engine, ein abgesichertes SQLite-Backend, hunderte mehrsprachige SEO-Seiten, eine native Swift-UIKit-App und Wachstumskanäle umfasst, fliegt einem das „Alles in einen einzigen langen Chat werfen und loslegen“ nach zwei Tagen um die Ohren: Das Frontend bricht die API, auf englischen Seiten tauchen chinesische Begriffe auf, und aus Bequemlichkeit werden Prüfskripte aufgeweicht.

Dass Web, iPad und internationale Basis in gut zwei Wochen produktionsreif standen, lag nicht an irgendeinem Wunder-Modell – sondern daran, **dass ich Einzel-Prompting durch eine Multi-Agenten-Disziplin ersetzt habe, die stark an ein kleines, gut organisiertes Software-Unternehmen erinnert.**

## 2. Eine Person, aufgeteilt in ein Spezialistenteam: Rollen-Grenzen zählen mehr als Prompts

Für dieses Projekt habe ich eine Gruppe strikt getrennter AI-Rollen aufgebaut – jede mit eigenem Arbeitskontext, begrenzten Werkzeugrechten und klaren Abnahmekriterien:

| Rolle | Kernaufgaben & Rechtegrenzen | Warum die Trennung nötig ist |
|---|---|---|
| **Web Engineering Lead** | Kernalgorithmen, Backend-Architektur, Task-Schnitt, Merges und atomare Live-Deployments | Hält die Hauptlinie sauber seriell, damit sich parallele Features nicht zerlegen |
| **iPadOS Lead** | Reine Swift + UIKit + SceneKit + StoreKit-2-Portierung | Liest Web-Logik nur zum Abgleich, ohne dass sich beide Codebasen vermischen |
| **Growth & Content** | Internationale SEO/GEO-Strategie, kostenlose Einstiegswerkzeuge, Video- & Social-Pakete | Arbeitet an Wachstums-Assets und Read-only-Analysen, fasst keinen Kerncode an |
| **UI/UX Design Review** | Visuelles System, Apple-HIG-Abgleich, Reduktion und Ästhetik-Prüfung | Stoppt „funktioniert, sieht aber nach Entwickler-Bastelbude aus“ frühzeitig |
| **Unabhängiges QA-Gate** | Unit-Tests, visuelle Snapshots, E2E und saubere Live-Verifikation nach dem Release | Verhindert, dass Entwickler sich selbst weichgespülte Prüfskripte schreiben |
| **Read-only Security Audit** | Schwachstellen- und Konfigurationsprüfung über das gesamte Repo vor dem Launch | Nur Leserechte – sucht mit Angreiferblick gezielt nach übersehenen Lücken |
| **Personal Site & Blog** | Pflege von Blog und Entwickler-Profilen, Aufbereitung realer Praxiserfahrungen | Verwandelt Nebenprodukte der Entwicklung in dauerhaftes Vertrauen |

Der mit Abstand wichtigste Design-Entscheid war, **Implementierung strikt von Code-Review, Sicherheits-Audit und Live-Abnahme zu trennen**. Lässt man denselben Agenten, der gerade zweitausend Zeilen Code geschrieben hat, sofort nach Fehlern suchen, läuft er fast garantiert in dieselben blinden Flecken. Kommt stattdessen eine unabhängige Read-only-Rolle dazu, die nur Spezifikation und Diff sieht, fliegen Race Conditions und Randfälle schon vor dem Merge auf.

## 3. Vier-Phasen-Workflow und Denk-Tiefe nach Schwierigkeit

Mit dieser Rollenverteilung läuft fast jede nicht-triviale Änderung in einem eigenen isolierten Git-Worktree durch dieselben vier Phasen:

1. **Phase 1 – Read-only-Architektur & Spezifikation**: Ist-Zustand erfassen, Dateiliste und Abnahmekriterien festzurren, saubere Spezifikation schreiben – null Zeilen Produktivcode.
2. **Phase 2 – Isolierte Umsetzung & Selbsttest**: Im eigenen Branch exakt nach Spezifikation bauen, Typprüfung, Unit-Tests und E2E-Tests komplett grün fahren.
3. **Phase 3 – Unabhängiges Read-only-Review (plus Security/Design)**: Häufig landet die erste Runde mit klaren Must-Fix-Punkten wieder beim Entwickler, geht nach Korrektur in Runde zwei oder drei und wird erst nach explizitem `APPROVE` freigegeben.
4. **Phase 4 – Kontrollierter Merge & saubere Live-Prüfung**: Erst wenn lokale Gates und CI komplett grün sind, wird gemergt und deployed; anschließend prüfen Read-only-Skripte, ob Kernseiten erreichbar und Datenbanktabellen frei von Testmüll sind.

Auch bei der Modellwahl und Denk-Tiefe habe ich Lehrgeld bezahlt: Alles auf maximalem Reasoning laufen zu lassen bremst aus; alles auf das billigste Modell zu drücken erzeugt Nacharbeit. Bewährt hat sich eine schlichte **Stufen-Zuordnung nach Aufgabe**:

| Schwierigkeit | Typische Aufgaben | Reasoning-Strategie |
|---|---|---|
| **Niedrig** | Textkorrekturen, Tippfehler, einzelne Logs prüfen, simple Formatierung | Schnell und leichtgewichtig (bei rein mechanischen Jobs auch ohne tiefes Reasoning) |
| **Mittel** | Klar spezifizierte Einzelmodule, Unit-Tests oder E2E-Fälle ergänzen | Standard-Stufe mit guter Balance aus Tempo und Codequalität |
| **Hoch** | Modulübergreifende Architektur, 3D-Geometrie, harte Bugs, Security-Audit, Release-Endabnahme | Höchste Reasoning-Stufe, um komplexe Randfälle sauber durchzudenken |

Und wenn ein bestimmtes Modell oder eine Leitung gerade instabil ist, wird nicht lange diskutiert: In einem pragmatischen Team wechselt man einfach auf den zuverlässigsten Kanal – der Workflow hängt an keiner einzelnen Modell-Schiene.

## 4. Vier echte Fehler (wertvoller als jede Erfolgsgeschichte)

Auf dem Papier klingt so ein Prozess immer glatt. Wirklich geprägt haben mich aber vier handfeste Fehler aus diesen zwei Wochen:

1. **Beinahe-Desaster durch auseinandergelaufene Basis**: Relativ früh hatte ich im Haupt-Worktree mehrere Phasen am Stück durchgezogen – über neuntausend Zeilen lagen lokal uncommittet herum, während `origin/master` noch Tage zurückhing. Nur weil ein Read-only-Audit vor dem nächsten Task-Schnitt den echten Arbeitsstatus prüfte, wurde verhindert, dass neue Aufgaben auf veralteter Basis aufsetzten. **Regel: Erst Basis synchronisieren, dann Aufgaben schneiden.**
2. **Ein fehlender Schrägstrich im Deployment-Skript**: In den Exclude-Regeln unseres Sync-Skripts hätte eine nicht am Wurzelverzeichnis verankerte Ordner-Ausnahme beinahe ein gleichnamiges statisches Datenverzeichnis im Quellbaum mit ausgeschlossen – live hätten Daten gefehlt. Seitdem sind alle Pfade strikt am Root verankert und ein Pflicht-Precheck vor dem Umschalten fängt so etwas sofort ab.
3. **AI schreibt bugfreien Code, liefert aber keinen guten Geschmack**: Selbst wenn alle Tests und Linter jubeln, wirken automatisch zusammengesetzte Seiten oft überladen: zu viele Rahmen, grelle Farben, gequetschte Buttons. Erst mit einer eigenen Design-Review-Rolle und eigenhändigem Ausmisten anhand guter Referenzseiten bekam das Produkt Ruhe und Haltung. **Geschmack und Reduktion lassen sich bis heute nicht auslagern.**
4. **Menschliches Gedächtnis ist unzuverlässig – jede rote Linie gehört in ein Skript**: Ob Datenschutz-Begriffe, Marken-Grenzen in Titeln oder Schreibschutz für bestehende Blogartikel – wer so etwas nur im Chat erwähnt, vergisst es früher oder später. Erst in `verify-dist` und einem CI-Path-Guard hält es dauerhaft.

## 5. Serien-Abschluss: So groß der Hebel auch ist – am Ende zählt der Mensch

Wenn ich jetzt zum ersten Beitrag dieser Reihe zurückschaue, bin ich selbst ein wenig überrascht.

Vor gut zwei Wochen war das Ganze bloß ein genervter Gedanke spät abends auf dem Wohnzimmerteppich. Heute steht da ein komplettes Produkt mit WebGL-3D-Werkbank, knapp fünfhundert Modellen, mehrsprachigen Einstiegswerkzeugen und einer nativen iPadOS-App. AI-Agenten haben meinen persönlichen Output leicht verzehnfacht. Doch warum dieses Werkzeug existiert, welche Ruhe es ausstrahlt und welche Grenzen niemals überschritten werden dürfen, entscheidet am Ende immer noch derselbe Mensch, der nachts auf dem Teppich Schrauben festgedreht hat und bereit ist, die Details einzeln glattzuschleifen.

Damit schließe ich diese sechsteilige Serie erst einmal ab – sobald es neue Meilensteine gibt, geht es hier weiter. Danke fürs Mitlesen.

---

> *Schau gern auf [qframe3d.com](https://qframe3d.com/) vorbei oder lade die native Offline-iPad-App [QFrame 3D](https://apps.apple.com/us/app/qframe-3d/id6845544758) im App Store. Wenn du eigene Erfahrungen mit Indie-Produkten oder Multi-Agenten-Workflows teilen willst, melde dich gern auf [X (@DongAnyuan)](https://x.com/DongAnyuan).*
>
> *Hinweis als unabhängiger Drittanbieter: QFrame 3D ist ein unabhängiges Software-Werkzeug, das mit modularen QUADRO®-Klettergerüsten kompatibel ist. Es besteht keine Verbindung, kein Sponsoring und keine offizielle Unterstützung durch QUADRO, und es werden keine physischen Spielzeuge oder Bauteile verkauft.*
