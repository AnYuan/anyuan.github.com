---
title: "Minimale Produktions-Architektur für ein Indie-Produkt: SQLite, 1-Schritt-Checkout und ein Security-Audit vor dem Start"
date: 2026-12-10T10:00:00+08:00
description: "Wie QFrame 3D vom reinen Frontend-Prototyp zu einem verkaufsfähigen Online-Dienst wurde: schlanke Single-Node-Architektur mit Node und SQLite WAL, reibungsloser 1-Schritt-Checkout ohne Vorab-Login und ein unabhängiges Read-only-Sicherheitsaudit vor dem Marketing-Start."
category: "技术"
tags: ["QFrame 3D", "Architektur", "SQLite", "Indie-Entwicklung"]
lang: de
translationKey: qframe-3d-02-lean-backend-checkout
draft: false
---

Das ist der zweite Teil der Reihe *QFrame 3D von 0 auf 1*. Im ersten Teil liefen Ende November bereits der lokale `.qdf`-Parser und die deadlock-freie 3D-Werkbank im Browser. Zwischen einer netten Demo und einem seriösen Online-Produkt, dem echte Kunden ihre Zahlungsdaten anvertrauen, liegt jedoch noch eine komplette Schicht aus Produktions-Infrastruktur, Zahlungsfluss und Sicherheitsgrenzen.

## 1. Vom lokalen Prototyp zum echten Dienst: Zuerst weglassen

Am Anfang eines Indie-Projekts lauert ein klassischer Fehler: Man rüstet die Infrastruktur schon für Millionen gleichzeitige Nutzer auf – Message-Queues, eigene Auth-Microservices, Container-Orchestrierung, gemanagte Cluster-Datenbanken. Das Ergebnis: Noch bevor das Produkt validiert ist, frisst die Konfiguration die halbe Energie und die Monatsrechnung wächst munter mit.

Für die erste Produktionsversion von QFrame 3D habe ich bewusst das Gegenteil getan: Das Frontend bleibt ein leichtgewichtiges statisches Build, und im Backend läuft auf einer einzigen Cloud-Instanz **Nginx + ein nativer Node.js-HTTP-Server + SQLite im WAL-Modus**.

Die Entscheidung für ein einzelnes **SQLite mit WAL (Write-Ahead Logging)** statt eines separaten PostgreSQL-Clusters hat drei bodenständige Gründe:

1. **Glasklares Lese-/Schreibprofil**: 99 % aller Zugriffe lesen statische Seiten, den Modellkatalog und knappe Berechtigungsdaten. Geschrieben wird nur bei Login-Codes, Bestell-Freischaltungen und Gerätebindungen – minimale Schreiblast, und im WAL-Modus blockieren Lesezugriffe keine Schreibtransaktionen.
2. **Kein zusätzlicher Betriebsaufwand, planbare Kosten**: Keine instabilen Connection-Pools, keine Cross-AZ-Netzwerklatenz, keine Extra-Datenbankrechnung. Die Grenzen des gesamten Systems passen in einen Kopf.
3. **Backups und Recovery gegen echte Prozesse testen**: Single-Node heißt nicht nachlässig. Ein tägliches Online-WAL-Backup-Skript rotiert nach UTC-Datum, und unsere Integrationstests führen Hot-Backups sowie sauberes Herunterfahren per `SIGTERM` direkt gegen den laufenden Serverprozess aus, damit die Datenbank im Ernstfall garantiert intakt bleibt.

## 2. Schlankes Konto & Gerätebindung: Passwortlos, reibungsarm, Fail-Closed

Der Alltag von Eltern mit diesem Werkzeug ist eindeutig: Vielleicht stöbert man erst am Laptop oder Handy nach einem Modell, kauft es und stellt später das Tablet neben den Teppich im Wohnzimmer. Wer hier erst eine Registrierung mit starkem Passwort und Benutzernamen erzwingt, verliert die Hälfte der Nutzer noch vor Schritt eins.

Deshalb ist das Kontosystem so dünn wie möglich: **passwortlose 6-stellige E-Mail-Einmalcodes (OTP)**, kombiniert mit streng gesetzten `HttpOnly`-, `Secure`- und `SameSite`-Session-Cookies sowie einem Geräte-Cookie. Ein Konto lässt sich auf bis zu **3 Geräten** nutzen – genau richtig für Smartphone, Tablet und Laptop im Haushalt.

Bei der Rechteprüfung gilt eine kompromisslose **Fail-Closed-Regel**: **Dem lokalen Browser-`localStorage` wird für bezahlte Bauschritte niemals vertraut.** Erst eine eindeutige Bestätigung vom Server schaltet den Frontend-Zustand frei; bei Netzwerkfehlern oder abgelaufenen Sitzungen fällt die App konservativ zurück. Manipulationsschutz und saubere Zustände gehen immer vor.

Auch die Stufen bleiben übersichtlich: 6 dauerhaft kostenlose Komplettanleitungen und Step-0-Vorschau für alle `.qdf`-Dateien; bezahlt werden können Einzelmodelle, ein Jahrespass (ohne automatische Verlängerung) oder die lebenslange Familienlizenz – inklusive 48-Stunden-Upgrade-Anrechnung beim Einzelkauf, damit niemand Angst vor einem Fehlkauf haben muss.

## 3. Drei Ausbaustufen des Checkouts

Von „überhaupt Geld annehmen können“ bis zu einem möglichst reibungsfreien Kaufabschluss durchlief der Zahlungsfluss drei Iterationen:

```text
Version 1 (MVP): Manueller Code → HMAC-Aktivierungscode kopieren → auf der Website einlösen
Version 2 (Global): Tarif wählen → E-Mail-OTP-Login → Weiterleitung zu Creem → Rücksprung & Freischaltung
Version 3 (1 Schritt): Tarif wählen → direkt zur Creem-Kasse mit E-Mail zahlen → Rücksprung legt Konto an & schaltet sofort frei
```

**Version 1 war ein Offline-MVP mit HMAC-SHA256-Aktivierungscodes.** Zum schnellen Prüfen der Zahlungsbereitschaft reichte das aus, doch lange Codes auf dem Handy zu kopieren fühlte sich umständlich an und skalierte nicht für internationale Währungen.

**Version 2 band Creem als Merchant of Record ein** – mit einheitlichen globalen USD-Basispreisen (Early-Bird Einzelmodell `$9.99` / Jahrespass `$29.99` / Lifetime `$49.99`, regulär geplant `$12.99` / `$39.99` / `$59.99`). Ohne eigene Auslandsgesellschaft ließen sich so direkt Kreditkarten, Alipay, Apple Pay und Google Pay abdecken; die chinesische Seite zeigte per täglich gecachtem Wechselkurs zusätzlich transparente RMB-Richtwerte an, ganz ohne Abo-Fallen oder doppelte Code-Eingaben.

Nach einer Woche im Live-Betrieb zeigte der Funnel jedoch eine klare Hürde: **Vor dem Bezahlen musste man erst „E-Mail eingeben → Code abwarten → einloggen → erneut auf Kaufen klicken“.** Viele Eltern wollen einfach in dreißig Sekunden eine Bauanleitung öffnen – jede Unterbrechung dazwischen kostet Abschlüsse.

Daraus entstand – inspiriert vom ShipFast-Ansatz – **Version 3 als 1-Schritt-Checkout**: Ein Klick auf Kaufen führt direkt zur gehosteten Creem-Kasse, wo E-Mail und Zahlungsart (Karte, Alipay, Apple Pay / Google Pay) in einem Zug erledigt werden. Beim Rücksprung auf unsere Seite verbuchen Webhook und aktive Server-Gegenprüfung die Bestellung atomar; handelt es sich um eine neue E-Mail-Adresse, erstellt ein einmaliger `HttpOnly`-Claim-Token sofort das Konto und schaltet den Zugang ohne Wartezeit frei.

![QFrame 3D Modellkatalog und schlanker Zugang zu den Freischaltungen](/images/posts/qframe3d-ep02-library-entitlement.png)

Darin steckt ein entscheidendes Sicherheitsdetail: **Eine neue E-Mail darf automatisch ein Konto anlegen und direkt eingeloggt werden – eine bereits registrierte Bestands-E-Mail hingegen niemals ohne Verifikation.** Würde das Eintippen einer fremden Bestands-Adresse im Checkout automatisch ein Login-Cookie ausstellen, wäre das eine klassische Kontoübernahme-Lücke. Unsere atomare Transaktion trennt das strikt: Nur die allererste Einrichtung einer neuen Adresse erhält eine kurzlebige Einmal-Session ohne OTP; gehört die Adresse schon zu einem bestehenden Konto, wird der Kauf zwar sauber gutgeschrieben, aber der Browser muss sich wie gewohnt per E-Mail-Code authentifizieren. Zwischen Komfort und Zugriffsschutz darf diese Grenze keinen Millimeter verrutschen.

## 4. Ein unabhängiges Read-only-Sicherheitsaudit vor dem Start

Bevor wir Traffic auf die Seite lenkten und aktiv warben, trat ich bewusst kurz auf die Bremse und schaltete ein **vollständiges Read-only-Sicherheitsaudit über das gesamte Repository** dazwischen – aus einer unabhängigen Perspektive, die nicht im täglichen Feature-Code steckte. Lieber potenzielle Lücken lokal schließen, als live unter Druck flicken zu müssen.

Das Audit fing tatsächlich etliche Randfälle ab, die man im schnellen Aufbau leicht übersieht, und härtete vier Bereiche gezielt nach:

1. **Namensraum-Trennung und Parser-Grenzen für lokale `.qdf`-Imports**: Anfangs diente die Modell-ID direkt als Cache-Schlüssel – hätte jemand eine eigene Datei mit dem Namen eines bezahlten Katalogmodells importiert, wären Zustände kollidiert. Nach dem Fix landen lokale Dateien strikt in einem eigenen Namensraum, und Dateigröße, Zeilenzahl, Primitiven-Limit sowie ungültige Fließkommazahlen werden hart gekappt.
2. **OTP-Rate-Limiting und E-Mail-Normalisierung**: Tageskontingente für bekannte und unbekannte Adressen wurden getrennt, damit fremde Anfragen nicht das globale Mail-Budget für echte Nutzer leerlaufen lassen. Bei schnellem erneutem Anfordern bleibt der jüngste gültige Code im Zeitfenster aktiv, statt den gerade zugestellten Code sofort zu entwerten; zudem werden E-Mail-Aliase normalisiert, um Endlos-Testschleifen über eine einzige Mailbox zu unterbinden.
3. **Modell-Proxy, Single-Flight und IPv6-`/64`-Rate-Limiting**: Abruf- und Einlöse-Endpunkte bekamen Whitelists, Single-Flight-Deduplizierung bei parallelen Anfragen und Negativ-Caching für ungültige Pfade. Das Rate-Limiting zählt neben einzelnen IPv4-Adressen auch komplette IPv6-`/64`-Netze zusammen, damit Angreifer Limits nicht durch Adresswechsel im selben Subnetz umgehen können.
4. **Strikte Browser-Security-Header und saubere Admin-Sessions**: Die CSP-Regeln für statische wie dynamische Seiten wurden deutlich enger gezogen, und Admin-Zugangsdaten wanderten aus dem Frontend-`sessionStorage` in kurzlebige `HttpOnly`-Sessions, sodass kein Skript sie je auslesen kann.

Erst als alle Härtungen plus parallele End-to-End-Tests komplett grün durchliefen, fühlte sich der Launch wirklich sauber an – zumindest die technische Untergrenze im Backend stand auf festem Boden, bevor Nutzer Browser und Karte zückten.

## 5. Zwischenfazit

Rückblickend lässt sich die erste Backend- und Checkout-Phase eines Indie-Produkts in zwei Sätzen zusammenfassen: **Keine einzige unnötige Middleware einführen – aber bei Sicherheit und Datenkonsistenz keinen Millimeter nachgeben.**

Als Single-Node-SQLite, globaler Direkt-Checkout und Sicherheits-Fundament standen, konnte der volle Fokus endlich dorthin zurückwandern, wo der eigentliche Unterschied für Nutzer entsteht: eine 3D-Bauanleitung, die sich nicht bloß drehen lässt, sondern mit der Eltern auf dem Wohnzimmerboden wirklich im ersten Anlauf richtig bauen. Genau darum geht es im nächsten Teil.

---

> *Hinweis: Auf [qframe3d.com](https://qframe3d.com/) stehen dauerhaft kostenlose Komplettanleitungen, die komplette Katalog-Vorschau und der lokale `.qdf`-Check frei zum Ausprobieren bereit.*
>
> *Hinweis als unabhängiger Drittanbieter: QFrame 3D ist ein unabhängiges Software-Werkzeug, das mit modularen QUADRO®-Klettergerüsten kompatibel ist. Es besteht keine Verbindung, kein Sponsoring und keine offizielle Unterstützung durch QUADRO, und es werden keine physischen Spielzeuge oder Bauteile verkauft.*
