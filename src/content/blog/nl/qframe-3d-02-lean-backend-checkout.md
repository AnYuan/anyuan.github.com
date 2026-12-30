---
title: "Een minimale productiearchitectuur voor een indie-product: SQLite, directe kassa en een security-audit vóór livegang"
date: 2026-12-10T10:00:00+08:00
description: "Hoe QFrame 3D uitgroeide van een puur frontend-prototype naar een verkoopbare online dienst: één Node-server met SQLite WAL, een 1-staps kassa zonder vooraf inloggen mét strakke beveiligingsgrenzen, en een onafhankelijke alleen-lezen security-audit vóór de lancering."
category: "技术"
tags: ["QFrame 3D", "Architectuur", "SQLite", "Indie-ontwikkeling"]
lang: nl
translationKey: qframe-3d-02-lean-backend-checkout
draft: false
---

Dit is het tweede deel van de reeks *Van 0 naar 1 met QFrame 3D*. In het eerste deel draaiden lokale `.qdf`-parsing en de 3D-werkbank al in de browser, maar tussen een leuke demo en een online product waar echte mensen met vertrouwen voor betalen, ligt nog een hele laag aan infrastructuur, betaallogica en beveiliging.

## 1. Van lokale demo naar echte productiedienst: eerst schrappen

Bij een nieuw indie-project is de grootste valkuil om vooraf alvast te bouwen voor miljoenen gelijktijdige gebruikers: message queues, losse auth-microservices, containerorkestratie en een beheerd databasecluster. Voordat je überhaupt weet of iemand wil betalen, ben je de helft van je tijd kwijt aan configuratie en maandfacturen.

Voor de eerste productieomgeving van QFrame 3D draaide ik dat bewust om: de frontend bleef een lichte statische build, en de backend bestaat uit één enkele cloudserver met **Nginx + een native Node.js HTTP-server + SQLite WAL**.

De keuze voor **SQLite in WAL-modus (Write-Ahead Logging)** op één machine in plaats van direct een los PostgreSQL-cluster was heel nuchter:

1. **Helder lees- en schrijfpatroon**: 99% van het verkeer leest statische pagina's, modelgegevens en compacte toegangsrechten. Alleen inlogcodes, afgeronde bestellingen en apparaatkoppelingen schrijven naar schijf. Met WAL blokkeren leesacties schrijfacties niet.
2. **Minimale beheerlast en voorspelbare kosten**: geen connection-pool-gedoe, geen netwerklatentie tussen datacenters en geen losse databasefactuur. Je overziet de hele server in één oogopslag.
3. **Back-ups en herstel echt testen op een draaiend proces**: één server betekent niet slordig werken. We schreven een dagelijks roterend online WAL-back-upscript (op UTC-dag) en testen in onze integratietests direct warme back-ups en nette `SIGTERM`-afsluiting op een echt draaiend proces, zodat een herstel of verhuizing gegarandeerd heel blijft.

## 2. Lichtgewicht accounts en rechten over meerdere apparaten: geen wachtwoorden, conservatieve controle

Hoe ouders de tool gebruiken is helder: vaak eerst even browsen en kiezen op laptop of telefoon, en na aankoop de tablet naast het speelkleed zetten om te bouwen. Als je eerst een account met sterk wachtwoord en gebruikersnaam eist, verlies je de helft van je bezoekers al bij stap één.

Daarom hield ik de accountlaag zo dun mogelijk: **wachtwoordloos inloggen met een 6-cijferige eenmalige e-mailcode (OTP)**, gekoppeld aan strikte `HttpOnly`, `Secure` en `SameSite` sessie- en apparaatcookies. Eén account mag tot **3 apparaten** koppelen — precies genoeg voor telefoon, tablet en laptop in huis.

Voor toegangscontrole geldt één harde fail-closed regel: **vertrouw nooit op een lokale `localStorage`-vlag in de browser om betaalde stappen vrij te geven**. Alleen wanneer de server de rechten bevestigt gaat de deur open; bij netwerkfouten of een verlopen sessie valt de client conservatief terug.

Ook de pakketten bleven overzichtelijk: 6 blijvend gratis complete handleidingen plus stap-0-preview voor alle `.qdf`-bestanden; daarnaast losse ontgrendeling, een jaarpas zonder automatische verlenging en een levenslange gezinsversie, inclusief 48 uur volledige verrekening als iemand van een los model wil upgraden.

## 3. Drie iteraties aan de betaal- en afrekenstroom

Om zoveel mogelijk drempels bij het afrekenen weg te nemen, ging de betaalketen door drie versies heen:

```text
Versie 1 (MVP): handmatig code sturen → HMAC-activatiecode plakken → ontgrendelen
Versie 2 (wereldwijd): pakket kiezen → e-mail-OTP → naar Creem-kassa → terugkeren en ontgrendelen
Versie 3 (1-staps): pakket kiezen → direct naar Creem-kassa met e-mail & betaling → automatisch account en direct open
```

**Versie 1 was een offline MVP met HMAC-SHA256-activatiecodes.** Prima om snel te toetsen of gebruikers überhaupt wilden betalen, maar op mobiel was lange codes kopiëren en plakken onhandig en voor internationale valuta's schaalde het niet.

**Versie 2 koppelde Creem als Merchant of Record**, met uniforme Amerikaanse dollarprijzen als basis (introductieprijzen `$9.99` los / `$29.99` jaar / `$49.99` levenslang; richtprijzen daarna `$12.99` / `$39.99` / `$59.99`). Zonder eerst een buitenlandse vennootschap op te richten werkten bankpassen, Alipay, Apple Pay en Google Pay direct, zonder automatische verlengingsvallen of omslachtige activatiecodes.

Na een week live zagen we in de funnel toch nog een duidelijke drempel: **voordat iemand kon betalen, moest hij eerst nog "e-mail invullen → code afwachten → inloggen → alsnog naar de kassa".** Veel ouders willen binnen dertig seconden een bouwtekening openen; bij één afleiding sluiten ze het tabblad.

Zo ontstond **versie 3 (directe 1-staps kassa)**, geïnspireerd op het ShipFast-patroon: één klik op kopen stuurt je rechtstreeks naar de Creem-kassa, waar je in één keer je e-mailadres en betaalmethode invult. Bij terugkeer op de site verwerkt de backend via webhook en actieve opvraging een atomaire transactie. Is het een nieuw e-mailadres, dan maakt de server direct een account aan en geeft via een eenmalig `HttpOnly` claim-token meteen toegang.

![De QFrame 3D-modelbibliotheek met lichtgewicht toegangsbeheer](/images/posts/qframe3d-ep02-library-entitlement.png)

Daarbij zit één cruciaal beveiligingsdetail: **een nieuw e-mailadres mag automatisch worden aangemaakt en ingelogd, maar een bestaand e-mailadres krijgt nooit zonder verificatie een inlogsessie.** Als iemand op de betaalpagina zomaar het e-mailadres van een bestaande gebruiker zou kunnen invullen en een sessiecookie terugkrijgt, zou dat een ernstige accountovername mogelijk maken. In de atomaire transactie scheiden we dat daarom strikt: alleen bij een splinternieuw account mag een eenmalige sessie zonder OTP worden uitgegeven; bij een bestaand account worden de nieuwe rechten netjes bijgeschreven, maar moet de browser eerst via de reguliere e-mailcode bevestigen wie er zit. Tussen gemak en veiligheid mag die grens nooit vervagen.

## 4. Een onafhankelijke alleen-lezen security-audit vóór de lancering

Voordat ik de site breder ging delen en verkeer ging aantrekken, trapte ik bewust op de rem voor een **volledige alleen-lezen security-audit op de hele repository** — met een frisse blik die niet meeschreef aan de dagelijkse features, om kwetsbaarheden lokaal te dichten in plaats van achteraf in productie.

Die ronde haalde een aantal klassieke randgevallen boven water, waarna we vier verdedigingslinies aanscherpten:

1. **Namespace-isolatie en harde limieten voor lokale `.qdf`-imports**: eerder gebruikte de frontend het model-ID als cachesleutel. Als een lokaal bestand dezelfde naam droeg als een betaald officieel model, kon dat de toegangscontrole verwarren. Nu draaien lokale imports in een eigen namespace, met harde limieten op bestandsgrootte, aantal regels, entiteiten en ongeldige floating-pointwaarden.
2. **Rate-limiting voor OTP-codes en e-mailnormalisatie**: gescheiden dagbudgetten voor bekende en onbekende e-mailadressen zodat spam nooit legitieme gebruikers blokkeert; bij snel opnieuw klikken blijft de laatst verstuurde geldige code binnen het tijdvenster werken; en e-mailaliassen worden genormaliseerd om oneindige proefaccounts te voorkomen.
3. **Modelproxy, single-flight en IPv6 `/64`-rate-limiting**: whitelisting, single-flight deduplicatie en negatieve caching voor ongeldige paden; en rate-limiting groepeert niet alleen op losse IPv4-adressen maar ook op IPv6 `/64`-subnetten zodat wisselen van adres binnen één netwerk geen zin heeft.
4. **Strakke browser-securityheaders en beheersessies**: scherpere CSP-regels voor statische en dynamische pagina's, en beheercredenties verhuisden van `sessionStorage` naar kortlopende `HttpOnly`-sessies zodat geen enkel script er ooit bij kan.

Pas toen al deze aanscherpingen én de volledige parallelle E2E-tests groen waren, gaf dat echt rust: voordat een gebruiker zijn browser en betaalkaart aan je toevertrouwt, moet de onderkant schoon en getest zijn.

## 5. Tussenbalans

Terugkijkend draait een eerste productiebackend voor een indie-product om twee simpele principes: **voeg geen enkele middleware toe die je niet echt nodig hebt, maar geef op beveiliging en dataconsistentie geen millimeter toe.**

Nu één SQLite-server, wereldwijde betaling en de beveiligingsgrenzen stevig staan, kan de aandacht weer terug naar wat het product echt onderscheidt: de 3D-bouwervaring tillen van "leuk om rond te draaien" naar iets waar een ouder op het woonkamerkleed blind op vertrouwt. Daar gaat het volgende deel over.

---

> *Opmerking: op [qframe3d.com](https://qframe3d.com/) staan 6 blijvend gratis complete handleidingen, de volledige modelbibliotheek en lokale `.qdf`-controle direct klaar om te proberen.*
>
> *Onafhankelijke verklaring: QFrame 3D is een onafhankelijke softwaretool die compatibel is met QUADRO® modulaire klimrekken. Er is geen band met, sponsoring door of goedkeuring van QUADRO, en er worden geen fysieke speelgoedsets of onderdelen verkocht.*
