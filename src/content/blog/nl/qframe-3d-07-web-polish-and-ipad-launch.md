---
title: "QFrame 3D voortgang: de webversie verfijnd en de native iPad-app live in de App Store"
date: 2026-12-11T13:30:00+08:00
description: "Twee concrete mijlpalen voor QFrame 3D: een grondige opschoonronde voor de webversie rond eerste scherm, filters, leeftijdsindicaties en 3D-geometrie, plus de directe goedkeuring van de native iPadOS-app in de App Store gevolgd door een forse snelheidswinst en halvering van de codebase."
category: "技术"
tags: ["QFrame 3D", "WebGL", "iPadOS", "App Store", "Indie-ontwikkeling"]
lang: nl
translationKey: qframe-3d-07-web-polish-and-ipad-launch
draft: false
---

In de eerste zes delen van *Van 0 naar 1 met QFrame 3D* kwamen de engine, backend, SEO, native port en multi-agent aanpak uitgebreid aan bod. De afgelopen dagen bleven we niet hangen bij "het werkt wel", maar rondden we twee tastbare zaken af: **een grondige verfijningsronde voor de website én de officiële lancering van de puur native iPadOS-app in de App Store.**

Hier een nuchter tussentijds verslag met alleen aanpassingen die al live staan en geverifieerd zijn.

## 1. De webversie verfijnen: schrappen, details rechtzetten en versnellen

Vlak na een lancering sluipt er ongemerkt te veel ruis een site in. Pas als je dagenlang zelf op telefoon en laptop door je eigen product bladert, wil je meestal geen extra knoppen toevoegen, maar juist overbodige rommel weghalen en naar voren halen wat ouders echt zoeken.

### 1. Rust op het eerste scherm en strakkere opbouw van de eerste vier schermen
- **Alle focus op het 3D-model op het eerste scherm**: de maximale hoogte op desktop werd strakker gezet en de zwevende knoppen rechtsboven compacter gemaakt. Op basis van echte iPhone-screenshots kreeg de smalle mobiele weergave (`<= 767px`) direct een hotfix: zowel het statische beeld als het live 3D-canvas van het vlaggenschipkasteel `B0098` kregen ruim baan, zodat het scherm bij binnenkomst niet langer leeg oogt.
- **De populairste tool direct naar scherm 2**: we herordenden schermen 2 tot en met 4 zodat de onderdelenmatcher ("wat kan ik bouwen met mijn sets?") meteen op scherm 2 staat, gevolgd door drie echte interactieve kernkaarten en een rustigere galerij met **9 blijvend gratis 3D-modellen** (verdeeld over klein, middel en groot).

### 2. Van 5 naar 2 filterlagen in de bibliotheek en echte leeftijdsindicaties
- **De filterbalk op dieet**: bovenaan de modelbibliotheek hadden zich ongemerkt vijf lagen met knoppen opgestapeld, inclusief een lelijke horizontale schuifbalk. Dat hele blok is teruggebracht tot **2 strakke lagen**, zonder schuifbalk en zonder dubbele tellers — bladeren door ruim vierhonderd modellen voelt nu veel rustiger.
- **Leeftijdsindicaties en automatische maateenheden**: uit de officiële catalogusdata haalden we voor 469 modellen de aanbevolen leeftijd op, netjes ingedeeld in 6 stappen (`6m / 1y / 1.5y / 2y / 3y / 4y`). Voor de 25 meubelmodellen zonder officiële opgave laten we het veld netjes weg in plaats van te gokken. Gecombineerd met standaard metrische maten (`cm · m²`) op de Chinese en Duitse pagina's en Amerikaanse maten (`in · sq ft`) op de Engelse site kies je veel makkelijker op leeftijd én beschikbare ruimte in de woonkamer.

### 3. Geometrie-opschoning, lekvrije betaalpoort en snellere CI
- **Zwevende witte puntjes in 36 modellen opgelost**: bij een volledige controle doken in 36 modellen losse zwevende bolletjes of 0-poortknooppunten op vanuit bepaalde hoeken. Die zijn in de parser en renderer volledig opgeschoond.
- **Lekvrije matglaspoort voor vergrendelde modellen**: de toegangsgrens is naar voren gehaald — van visuele overlay naar blokkade vóór het renderen. De 2D-miniaturen in de bibliotheek blijven helder zichtbaar, maar een vergrendeld model wordt al vóór de 3D-renderer afgevangen met een matglas-prompt, zonder ooit de 3D-scèneboom te parsen of in het geheugen te laden. Veiliger én zuiniger.
- **Snellere site en snellere CI**: de eerste ronde frontend- en assetoptimalisaties ging live, en ondertussen snoeiden we de PR-CI van de repository terug van ruim honderd minuten naar **ongeveer 5 minuten**, wat hotfixes en releases enorm versnelt.

## 2. De native iPadOS-app live in de App Store

Vergeleken met het web, waar je elk moment kunt uitrollen, blijft het mooiste moment bij een native app toch dat groene vinkje in App Store Connect.

### 1. v1.0.0 in één keer goedgekeurd, beschikbaar in 174 landen en regio's
De volledig native offline app **QFrame 3D** in puur Swift + UIKit + SceneKit werd bij de allereerste inzending direct goedgekeurd door Apple App Review. Alle **3 native StoreKit 2-aankopen** (enkel model, jaarpas en levenslange versie met Delen met gezin) kwamen er in één keer doorheen en de app staat nu live in 174 landen en regio's.

De complete `.app`-bundel blijft rond de **4,6 MB**, inclusief de volledige offline modelbibliotheek en zonder verplicht account — handig voor in de woonkamer of buiten zonder wifi.

### 2. Testen op een echte iPad in de woonkamer en Apple HIG-details
Wat in de simulator "best netjes" leek, viel op een echte iPad in je handen direct door de mand:
- Aan de hand van Apple's Human Interface Guidelines (HIG) werkten we knoppen langs de rand, staande afsnijdingen, niet-gecentreerde pop-ups, te kleine raakzones en slecht herkenbare miniaturen op de hoofdpagina weg.
- Ook liepen we tegen een geniepig **SceneKit-probleem** aan: op recente iPadOS-versies verwerkt een `.physicallyBased`-materiaal een lagere `transparency` niet goed met alpha-blending, waardoor de transparante weergave van 80 cm aluminium buizen grauw en troebel werd. Door bij de röntgenstand over te schakelen op `.blinn` met `writesToDepthBuffer = false` — en bij uitschakelen weer terug naar PBR met dieptebuffer — kwam de helderheid meteen terug.

### 3. Doorpakken na goedkeuring: diepe optimalisatie en de codebase gehalveerd
Na goedkeuring van `v1.0.0` bleven we niet stilzitten en pakten we twee grote klussen op voor de iPad-app:
- **Diep profilen met Instruments**: frame voor frame de hoofdfeed en 3D-werkbank doorgemeten op een echte iPad om overbodig rekenwerk en haperingen op de hoofdthread bij scrollen en stapwissels weg te halen.
- **Productiecode gehalveerd zonder enige regressie**: door het hoge tempo aan het begin was de pure UIKit-code uitgegroeid tot **49.589 regels** vol lay-outboilerplate en dubbele weergavelogica. Met een gerichte refactor — een lichte eigen declaratieve UIKit-lay-out-DSL, gecentraliseerde paywall en gedeelde componenten, en debugcode strikt achter `#if DEBUG` — kromp de productiecode naar **22.890 regels** (93 bestanden), met 100% groene resultaten op alle 494 Golden JSON-checks, visuele snapshots en geautomatiseerde tests.

Die afgeslankte `v1.0.1` ligt inmiddels klaar bij Apple ter beoordeling, compleet met herschreven App Store-teksten in 7 talen en 24 nieuwe screenshots.

## 3. Tot slot

Van het bijschaven van het eerste webscherm, het indikken van de filters en die 36 zwevende puntjes tot een eerste-keer-goed iPad-lancering en het terugbrengen van vijftigduizend regels naar ruim twintigduizend: ik merk dat **een werkend product zo strak polijsten dat je het zelf elke dag met plezier opent, vaak nog meer voldoening geeft dan de allereerste versie bouwen.**

---

> *Neem gerust een kijkje op [qframe3d.com](https://qframe3d.com/) voor de webversie en gratis tools, of download de offline iPad-app [QFrame 3D](https://apps.apple.com/us/app/qframe-3d/id6845544758) in de App Store. Meepraten kan altijd op [X (@DongAnyuan)](https://x.com/DongAnyuan).*
>
> *Onafhankelijke verklaring: QFrame 3D is een onafhankelijke softwaretool die compatibel is met QUADRO® modulaire klimrekken. Er is geen band met, sponsoring door of goedkeuring van QUADRO, en er worden geen fysieke speelgoedsets of onderdelen verkocht.*
