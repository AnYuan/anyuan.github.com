---
title: "Van alleen iPad naar universele iPhone-app: een 3D-werkbank op een compact scherm en offline handgebaren met Apple Vision"
date: 2026-12-27T10:00:00+08:00
description: "De client-engineering achter de universele iPhone- en iPad-versie van QFrame 3D: drie gerichte ingrepen voor een 6-inch staand scherm met dynamische lay-out, offline handgebaren via Apple Vision met foutpreventie, en incrementele offline caching voor 530+ modellen."
category: "技术"
tags: ["QFrame 3D", "iOS", "Swift", "Vision", "Indie-ontwikkeling"]
lang: nl
translationKey: qframe-3d-09-universal-ios-and-vision-hand-gestures
draft: false
---

Toen midden december de eerste puur native iPadOS-versie in de App Store stond, dacht ik even op adem te kunnen komen aan de clientkant. Maar na een paar dagen echte gebruikersfeedback — en nadat ik zelf in het weekend op het woonkamerkleed én bij het ophalen van een tweedehands set even snel iets wilde nakijken — was het besluit snel genomen: **gelijk doorpakken naar een universele iPhone- en iPad-versie (Universal Purchase).**

De reden is heel praktisch: niet elk gezin heeft tijdens het bouwen een opgeladen iPad naast zich staan. Als je bij een verkoper aan de deur snel wilt controleren of er geen cruciaal koppelstuk ontbreekt in een tweedehands set, of als je 's avonds even de richting van de glijbaan wilt omdraaien, is het apparaat dat je altijd bij de hand hebt je telefoon.

De overstap naar een universele app (nog steeds 100% puur Swift + UIKit + SceneKit, zonder webwrapper) gaf er nog een mooie bonus bij: **Apple Silicon Macs** kunnen de app direct installeren en draaien. We hebben speciaal voor desktop de trackpad- en muiswielzoom, slepen om te pannen, vrij schaalbare vensters en pijltjestoetsen om tussen stappen te schakelen netjes afgewerkt, zodat één ontgrendeling naadloos werkt op telefoon, tablet en Mac.

Maar een uitgebreide 3D-stappenwerkbank die voor een breed iPad-scherm is bedacht terugbrengen naar een staand 6-inch telefoonscherm — én bedienbaar houden voor een ouder met twee handen vol buizen — is bepaald niet een kwestie van een extra vinkje aanzetten in Xcode. Dit zijn de drie belangrijkste engineering-uitdagingen van deze release.

## 1. Drie ingrepen om een zware 3D-werkbank in een 6-inch scherm te laten passen

Als je op een compact scherm gemakzuchtig de tweekoloms iPad-indeling schaalt, gaat het meteen mis: een bovenbalk van ruim vierhonderd punten loopt op een `393pt` breed telefoonscherm direct over; tel daar het zijpaneel met onderdelen en de microscoop-inzet bij op en er blijft voor het 3D-klimrek zelf nog een postzegel over, waar elke veegbeweging per ongeluk een knop raakt.

Om op een staand telefoonscherm ruim zeventig procent van het scherm vrij te houden voor het interactieve 3D-canvas, hebben we de interface in drie stappen verbouwd.

### 1. Bovenbalk terug naar één regel, onderdelenlijst naar een halfscherm-lade zonder vergrendeling

De eerste ingreep was het opruimen van vaste balken die het zicht blokkeren. Bij compacte breedte krimpt de bovenste navigatie naar één enkele rij met twee lichte glaseilanden: links alleen de terugknop, een korte modelnaam en de stapindicator; rechts verdwijnen kleurmodus, aluminium X-Ray-weergave, 180° onderstel-kanteling en de 1:1-schaalshowroom netjes in een native `UIMenu`, wat direct `60pt` extra verticale ruimte oplevert voor het 3D-beeld. Het detailvergrootglas werd verkleind tot een compact, inklapbaar beeld-in-beeldkaartje.

De stapuitleg en onderdelenlijst (BOM) verhuisden naar een native `UISheetPresentationController` met halve en volledige hoogte (`.medium()` / `.large()`), met expliciet `largestUndimmedDetentIdentifier = .medium`. Als een ouder de lade half omhoog schuift om te checken of er "4 groene buizen van 35 cm" nodig zijn, **wordt de bovenste helft met het 3D-model niet vergrendeld door een grijze waas**: je kunt het model gewoon met één vinger blijven draaien om de aansluiting te controleren. De actuele hoogte van de lade wordt bovendien live doorgegeven aan `viewportInsets.bottom` van de renderer, waardoor het klimrek soepel meeschuift naar het midden van de bovenste schermhelft.

### 2. Duimzone onderaan en volledig dynamische containerlay-out

De tweede ingreep volgde de ergonomie van bediening met één hand. De meest gebruikte knoppen — vorige stap, afspelen, herhalen, volgende stap en de stappencapsule — zakten naar de onderste duimzone. De drie brede snelheidsknoppen zijn samengebracht in één `36pt` cirkelende knop, zodat de voortgangsbalk weer ademruimte kreeg. Elke knop behoudt strikt de minimale Apple HIG-raakzone van **`≥ 44 × 44 pt`**, en met `preferredScreenEdgesDeferringSystemGestures` voorkomen we dat een duim op de voortgangsbalk per ongeluk de app wegveegt.

Onder de motorkap hielden we één harde regel aan: **nergens in de hele codebase wordt `userInterfaceIdiom` gecontroleerd en nergens wordt `UIScreen.main` uitgelezen**. Alle posities worden 100% berekend als pure functie van de actuele containerafmetingen, `traitCollection`, safe areas en `reservedRegions`. Of het nu een smalle telefoon is, liggend beeld, iPad Split View of een uitgevouwen scherm: de onderbalk en het hoofdvenster passen zich vloeiend aan zonder ooit tussen één en twee regels heen en weer te springen wanneer een stap meer onderdelen bevat.

### 3. Vanaf stap 1 standaard een halftransparant totaalsilhouet

De derde ingreep kwam rechtstreeks uit het bouwen in de woonkamer: als je op een 6-inch scherm bij stap 1 alleen vier liggende basisbuizen ziet en inzoomt op een koppelstuk, raak je snel kwijt of die rij uiteindelijk richting de bank of tegen de muur komt te liggen.

Daarom tonen we vanaf stap 1 standaard een subtiel **halftransparant silhouet van het volledige eindresultaat** rond de actieve buizen. Zonder steeds terug te moeten zoomen naar het overzicht zie je meteen waar straks de glijbaan en het bovenplatform uitkomen.

![De compacte staande iPhone-weergave met enkelvoudige bovenbalk, totaalsilhouet en 2,2× microscoopdetail van de aluminium kern](/images/posts/qframe3d-ep09-iphone-compact-workbench.png)

## 2. Offline handgebaren met Apple Vision: sober kiezen en woonkamer-fouten afvangen

Zodra de interface op een klein scherm paste, bleef er op de vloer één klassiek ongemak over: met links houd je net een buis op zijn plek in een T-stuk en met rechts heb je de sleutel vast voor een schroef, en precies dan twijfel je hoe de dubbele klem aan de zijkant moet draaien. Laat je los om op het scherm te tikken, dan schiet de boel uit elkaar — en je vingers laten stof op het glas achter.

Met iOS' ingebouwde **`Vision`-framework voor handskeletdetectie (`VNDetectHumanHandPoseRequest`)** bouwden we volledig offline handgebaren op het apparaat zelf: elk frame van de frontcamera wordt alleen in het geheugen verwerkt en direct weggegooid — niets op schijf, niets naar een server. Maar het verschil tussen "het herkent een hand" en "je durft het in de woonkamer aan te laten staan" zit volledig in soberheid en foutpreventie.

### 1. Geen fijne knijpbewegingen of drukke gebarenset: terug naar vijf duidelijke houdingen

In het begin dachten we natuurlijk aan bekende gebaren zoals "duim en wijsvinger samenknijpen (pinch)" of "zwaaien om naar de volgende stap te gaan". Twee praktijktests met een telefoon op ruim een meter schuin op de vloer maakten korte metten met dat idee: als je onderdelen vasthoudt en schuin van afstand naar de camera staat, schermt je eigen hand een fijne knijpbeweging vaak af en schiet de betrouwbaarheid alle kanten op. En bij "zwaaien" sprong de app al drie stappen vooruit zodra je naast je een nieuwe buis uit de doos pakte.

Daarom schrapten we alle kleine vingerbewegingen en hielden we **5 grote, op afstand maximaal onderscheidbare gebaren** over, gelijk aan de webversie:
- **Eén vuist slepen**: vloeiend het 3D-model draaien; hand openen is direct stoppen;
- **V-teken met twee vingers (✌️) slepen**: wijs- en middelvinger gestrekt, rest dicht, om het model te verschuiven;
- **Twee vuisten uit elkaar / naar elkaar**: uit elkaar trekken om in te zoomen, naar elkaar toe voor overzicht;
- **Duim naar links of rechts**: vier vingers dicht en duim even duidelijk horizontaal naar links of rechts houden voor de vorige of volgende stap;
- **Eén wijsvinger stilhouden**: zodra de voortgangsring vol is, pauzeer of herhaal je de huidige stapanimatie.

Een **ontspannen open hand met vijf vingers** geldt strikt als neutrale ruststand — als je onderdelen oppakt of neerlegt, beweegt er niets op het scherm.

![Het overzicht van offline Apple Vision-handgebaren, live herkenningsstatus en gevoeligheidsinstellingen](/images/posts/qframe3d-ep09-vision-air-gestures.png)

### 2. Betrouwbaarheidsvenster over meerdere frames, afkoelslot en framerate-begrenzing

Voor langsrennende kinderen en warmteontwikkeling tijdens langere bouwsessies zitten er drie beveiligingen achter de toestandsmachine:

1. **Meerframe-betrouwbaarheidsvenster**: een losse uitschieter in één frame doet niets. Pas wanneer de relevante gewrichten over meerdere opeenvolgende frames boven de drempel blijven én de houding de bevestigingstijd haalt, schakelt de actie in. Een kind dat even door beeld rent wordt daardoor volledig weggefilterd.
2. **Wederzijdse uitsluiting en cooldown**: vloeiende bewegingen (draaien, pannen, zoomen) en losse acties (stap wisselen, herhalen) sluiten elkaar strikt uit, zodat je tijdens het draaien nooit per ongeluk een stap verspringt. Na elke stapwissel gaat er direct een korte blokkade op om dubbele sprongen te voorkomen.
3. **Framerate-begrenzing en pauzeren op de achtergrond**: om te voorkomen dat de frontcamera op 60fps gaat vechten met SceneKit om rekenkracht, staat gebarenherkenning alleen op verzoek aan met gedoseerde frame-sampling en het laten vallen van frames bij drukte. Zodra de volledige onderdelenlijst opengaat of de app naar de achtergrond verdwijnt, pauzeert de camera direct — ook na een uur bouwen blijft de telefoon gewoon koel.

## 3. Incrementele synchronisatie voor 530+ modellen binnen een offline pakket van 4,5 MB

Doordat er wekelijks eigen ontwerpen bijkomen, is de bibliotheek gegroeid van ruim vierhonderd naar **530+ modellen**. Alles alleen online ophalen zou het grootste pluspunt van de native app — direct openen zonder internet — kapotmaken; voor elk nieuw model een App Store-update uitbrengen is dan weer te traag.

De oplossing werd **"volledige basis ingebouwd + statische incrementele uitbreiding + offline vangnet"**: bijna vijfhonderd basismodellen plus de puur native binary blijven samen rond de **`4,5 MB`** voor het hele `.ipa`-bestand, zodat de app direct na installatie ook in vliegtuigmodus zonder vertraging start. Wekelijkse uitbreidingen haalt de app stil op wanneer er verbinding is via een lichtgewicht statisch manifest (`catalog.json`), gecontroleerd met een **`SHA-256`-hash** en atomair opgeslagen in de lokale cache. Bij zwak bereik valt de app geruisloos terug op de laatst geverifieerde versie, zonder ooit een bouwer te onderbreken met een foutmelding.

## 4. Samenvattend

De weg van de eerste iPad-versie naar de universele `v1.3`-reeks voor iPhone, iPad en Apple Silicon Mac leerde me vooral één ding: **een goede native app perst niet dezelfde interface op elk scherm, maar respecteert de rol van elk apparaat in de echte fysieke ruimte.**

Een tablet op tafel vraagt om ruimte voor twee handen, een telefoon uit je broekzak moet met één duim direct naar de kern, en als beide handen vol zitten met buizen en een sleutel, springt die rustig afgeknepen frontcamera op de vloer precies op tijd bij. Al die kleine fysieke drempels stuk voor stuk wegschaven — dat maakt het bouwen van native apps nog altijd het leukst.

---

> *Probeer de browserwerkbank gerust zonder installatie op [qframe3d.com](https://qframe3d.com/) (met 13 blijvend gratis complete modellen en stap 1 zonder inloggen voor alle 530+ modellen), of zoek in de App Store naar **QFrame 3D** voor de universele iPhone- en iPad-versie. Praat gerust verder over client- en 3D-engineering op [X (@DongAnyuan)](https://x.com/DongAnyuan).*
>
> *Onafhankelijke verklaring: QFrame 3D is een onafhankelijke softwaretool die compatibel is met QUADRO® modulaire klimrekken. Er is geen band met, sponsoring door of goedkeuring van QUADRO, en er worden geen fysieke speelgoedsets of onderdelen verkocht.*
