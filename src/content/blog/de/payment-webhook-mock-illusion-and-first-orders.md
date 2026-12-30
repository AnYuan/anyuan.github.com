---
title: "1.300 Unit-Tests grün – und die erste Web-Zahlung ging trotzdem verloren: Ein Nacht-Hotfix und die „Mock-Illusion“ im AI-Coding"
date: 2026-12-30T09:30:00+08:00
description: "Bei der allerersten echten Web-Bestellung blieb die Freischaltung still hängen – wegen eines falschen Modus-Enums im Produktions-Webhook und eines vertauschten Signatur-Keys beim Redirect. Nach dem Hotfix um halb sechs morgens lief drei Stunden später die nächste Bestellung vollautomatisch durch. Ein Rückblick auf die heimtückischste Falle der AI-Programmierung."
category: "随笔"
tags: ["Software-Engineering", "Indie-Entwicklung", "AI Agent"]
lang: de
translationKey: payment-webhook-mock-illusion-and-first-orders
draft: false
---

Gestern habe ich auf X noch gefeiert, dass auf iOS der erste fremde Nutzer bezahlt hat – und heute in den frühen Morgenstunden haben mir meine eigenen über tausenddreihundert „komplett grünen Unit-Tests“ eine ordentliche Lektion erteilt.

In den letzten vierundzwanzig Stunden sind bei QFrame 3D sowohl im Web als auch auf iOS mehrere echte Bestellungen eingegangen. Eigentlich ein Grund zur Freude: Endlich läuft der Zahlungsfluss auf beiden Plattformen. Doch ausgerechnet bei der allerersten externen Echtbestellung im Web riss die Kette ab: **Das Geld wurde dem Kunden abgebucht, aber die Freischaltung im Web blieb aus – die Bestellung hing in der Datenbank hartnäckig im Status „ausstehend“ fest.**

Nach der nächtlichen Fehleranalyse, dem Hotfix-Deployment und der manuellen Nachlieferung für den ersten Web-Kunden war es bereits nach 5:40 Uhr morgens.

Fast schon filmreif: **Keine drei Stunden nach dem Hotfix ging die zweite echte Web-Bestellung ein** – diesmal liefen Webhook-Callback, Freischaltung und Statusübergang reibungslos durch, der Nutzer bekam seinen Zugang direkt nach der Zahlung, ganz ohne manuelles Eingreifen.

Solange alles noch präsent ist, halte ich diesen Beinahe-Fehlstart bei der ersten Web-Bestellung fest. Der technische Fehler war winzig, aber extrem typisch – gerade heute, wo wir so viel Code und Tests gemeinsam mit AI-Agenten schreiben.

## 1. Warum beide Sicherungsnetze gleichzeitig versagten

Bei der Zahlungsintegration hatten wir eigentlich nach Lehrbuch **zwei Sicherungsnetze** eingezogen:

1. **Hauptpfad (asynchroner Webhook)**: Nach erfolgreicher Abbuchung sendet der Zahlungsdienstleister einen signierten Callback an unseren Server; nach erfolgreicher Signaturprüfung werden die Rechte freigeschaltet.
2. **Auffangpfad (Rücksprung-Verifikation nach dem Checkout)**: Wird der Nutzer nach der Zahlung zurück auf unsere Seite geleitet, stößt das Frontend mit den Rücksprung-Parametern eine aktive Serverprüfung an – falls der Webhook einmal verzögert ankommt.

Eigentlich hätte es gereicht, wenn auch nur eine der beiden Türen funktioniert. Als der erste echte Produktions-Traffic ankam, sperrten jedoch beide Türen die vollkommen reguläre Bestellung aus.

Ein Blick in die Logs und die offizielle Dokumentation machte zwei Ursachen sichtbar, bei denen man zwischen Lachen und Kopfschütteln schwankt:

- **Falle Nummer 1 (Enum-Abweichung bei Webhook und Abfrage)**: In der Testumgebung liefert das Modus-Feld im Callback den Wert `"test"`. Beim Schreiben des Codes sind wir aus Gewohnheit selbstverständlich davon ausgegangen, dass der Produktionswert `"live"` lauten muss, und haben serverseitig streng validiert: Alles, was weder `"test"` noch `"live"` ist, wird als ungültiger Modus verworfen. In der realen Produktionsumgebung sendet der Zahlungsanbieter jedoch **`"prod"`**. Eine Sicherheitsprüfung, die eigentlich das Vermischen von Umgebungen verhindern sollte, blockte damit 100 % aller echten Produktions-Webhooks.
- **Falle Nummer 2 (Falscher Schlüssel bei der Rücksprung-Signatur)**: Laut Doku wird der asynchrone Webhook mit dem Webhook Secret verifiziert, die Signatur der Browser-Rücksprung-Parameter hingegen mit dem API Key berechnet. Beim Implementieren landete aus Versehen der Webhook Secret in der Rücksprung-Prüfung – womit auch der Auffangpfad in Produktion zu hundert Prozent scheiterte.

Beide Fehler zusammen waren kaum ein paar Dutzend Zeilen Änderung. Die wirklich unbequeme Frage lautet aber nicht „Wie konnte man diese zwei Zeilen falsch schreiben?“, sondern: **Im Repository laufen über 1.300 Unit-Tests und mehr als 150 API-Verifikationstests vor jedem Commit komplett grün durch – warum hat kein einziger Test diese beiden simplen Fehler abgefangen?**

## 2. Die heimtückischste Falle im AI-Coding: die selbstgebaute Mock-Illusion

Beim Nachdenken wurde mir klar: In der Ära des reinen Handschreibens wäre mir das vermutlich seltener passiert. Früher hat man sich bei einer Zahlungsanbindung zwangsläufig Zeile für Zeile durch die Doku gekämpft und jeden Schritt gegen echte Logs geprüft.

Heute schreibt ein AI-Agent eine komplette Integration in atemberaubendem Tempo. Man gibt die Anforderung rüber, und fünfzehn Minuten später stehen Client-Wrapper, Signaturprüfung, idempotente Zustandsmaschine und hundert passende Tests sauber im Branch – hohe Testabdeckung, alles in der CI strahlend grün.

Genau darin liegt die Falle: **Wenn sowohl der Produktionscode als auch die Mock-Payloads in den Tests aus derselben ungeprüften Annahme stammen, beweisen grüne Tests nur, dass dein Code konsistent zu deiner eigenen Illusion ist – aber nicht, dass er zur realen Außenwelt passt.**

Schaut man sich unsere alten Tests an, waren sie geradezu vorbildlich konsistent:

- Im Code stand `mode === "live"`;
- im Test wurde kurzerhand ein gefälschter Produktions-Callback mit `mode: "live"` zusammengebaut;
- im Code wurde die Rücksprung-Signatur mit dem Webhook Secret geprüft;
- im Test wurde die Signatur nach derselben Logik mit dem Webhook Secret erzeugt.

Das ist, als würde man sich vor einer Prüfung selbst die Probeklausur schreiben, gleich noch die Musterlösung dazu verfassen, volle Punktzahl abräumen – und dann in der echten Prüfung schon bei Frage eins an der Aufgabenstellung scheitern.

In der Sandbox-Phase lief alles butterweich, weil das Feld im Testmodus tatsächlich `"test"` hieß. Genau das erzeugte die trügerische Sicherheit, die Zahlungsstrecke sei „komplett durchgetestet“. Erst als der erste zahlende Fremde für uns den Fuß in die Produktionsumgebung setzte, platzte diese Seifenblase aus selbstgeschriebenen Mocks sofort.

## 3. Vier feste Regeln aus diesem Vorfall

Nachdem der Hotfix am frühen Morgen live war, der erste Kunde seinen Zugang hatte und die zweite Bestellung drei Stunden später problemlos automatisch durchlief, habe ich sämtliche Drittanbieter-Schnittstellen im Web und auf Mobilgeräten noch einmal komplett durchgeprüft und vier verbindliche Engineering-Regeln festgelegt:

1. **Keine externen Protokolle nach Bauchgefühl oder Konvention raten.**
   Bei Zahlungs-Gateways, Webhooks, OAuth/OIDC, App-Store-Quittungen und Server-Benachrichtigungen gilt **ausschließlich das Original-Schema aus der aktuellen offiziellen Dokumentation – inklusive exakter Enum-Werte und Signaturformeln**. Selbst wenn neben `"test"` das Wort `"live"` noch so selbstverständlich wirkt: Solange dieser String nicht schwarz auf weiß in der Doku steht, hat er im Code nichts verloren.
2. **Mocks stammen nur aus offiziellen Beispielen oder anonymisierten Echt-Payloads.**
   In Unit-Tests werden keine Drittanbieter-JSONs mehr aus dem Gedächtnis zusammengeschrieben. Bei jeder neuen Integration kommen zuerst offizielle Beispiel-Payloads oder per CLI ausgelöste Testevents zum Einsatz; sobald der erste echte, anonymisierte Produktions-Request eingeht, wandert er direkt als Regressions-Fixture in die Testsuite und ersetzt alle handgefertigten Dummies.
3. **Kritische Zahlungspfade brauchen aktive Alarme für „stille Fehler“.**
   Dass wir das Problem innerhalb weniger Stunden bemerken und beheben konnten, lag allein an unserem Monitoring für Bestellanomalien und hängenbleibende offene Orders. Das Gefährlichste in einer Zahlungsstrecke ist kein 500er-Fehler, sondern eine still geschluckte Validierung, bei der bezahltes Geld irgendwo auf halber Strecke stecken bleibt. Jede fehlgeschlagene Signaturprüfung, jeder unbekannte Modus und jede zu lange offene Bestellung muss sofort Alarm schlagen – nicht erst, wenn der Kunde eine E-Mail schreibt.
4. **Unabhängiges Review mit Vetorecht vor dem Merge.**
   Bei jeder Änderung an Zahlung, Authentifizierung oder Callbacks prüft das Review zwingend zwei Punkte: Ist zu jedem Enum und jedem Schlüssel die exakte Dokumentationsquelle verlinkt? Und decken die Test-Fixtures die realen Produktionsvarianten ab? Fehlt auch nur eins davon, geht der PR sofort zurück – egal wie viele Tests grün leuchten.

## 4. Zum Schluss

In der Kaltstart-Phase folgt auf fast jeden kleinen Erfolg ein Eimer kaltes Wasser.

Gestern noch erleichtert über die erste fremde Zahlung, heute um fünf Uhr morgens vom Produktionsfehler an den Rechner geholt – zum Glück schnell genug behoben, sodass noch vor dem eigentlichen Sonnenaufgang eine neue echte Bestellung den Fix direkt in der Praxis bestätigt hat. Inzwischen laufen die Zahlungsstrecken im Web wie auf iOS komplett rund, und vereinzelt trudeln echte Käufe ein.

Auch nach mehr als zehn Jahren Softwareentwicklung stolpert man noch über vier Buchstaben wie `"live"` und `"prod"`. Gut, dass es früh passiert ist – bei der allerersten Web-Bestellung und nicht erst bei großem Traffic. Ich schreibe das hier auf, als Erinnerung für mich selbst und als Warnung für alle Solo-Entwickler, die gerade mit AI-Tempo eine internationale Zahlungsanbindung bauen: **Grüne Tests fühlen sich großartig an, aber in Produktion zählen am Ende nur die offizielle Dokumentation und echte Datenpakete.**

---

> *Weitere Erfahrungen aus dem internationalen Produktaufbau und der Indie-Entwicklung teile ich auf [X (@DongAnyuan)](https://x.com/DongAnyuan). Welche schrägen Stolperfallen sind dir bei Zahlungs-Webhooks schon untergekommen?*
