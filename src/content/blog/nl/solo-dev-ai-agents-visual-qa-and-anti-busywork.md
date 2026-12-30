---
title: "Als AI tien keer sneller code schrijft, worden visuele kwaliteitscontrole en schijndrukte de echte flessenhals"
date: 2026-12-28T10:00:00+08:00
description: "Een maand na 'Eén persoon + een team AI-agents': nu functies bouwen en unittests schrijven niet langer de bottleneck zijn, kijk ik naar onafhankelijke visuele review over modelgrenzen heen, een drielagige rekenverdeling die zowel budget als ventilatoren spaart, en een harde WIP-limiet tegen schijndrukte."
category: "随笔"
tags: ["AI Agent", "Engineering", "Indie-ontwikkeling"]
lang: nl
translationKey: solo-dev-ai-agents-visual-qa-and-anti-busywork
draft: false
---

Toen ik begin december mijn stuk over "Eén persoon + een team AI-agents" schreef, ging mijn enthousiasme vooral uit naar snelheid en doorvoer: met scherp gescheiden rollen en geïsoleerde Git-worktrees kreeg ik in mijn eentje binnen twee weken een cross-platform 3D-tool van nul naar productie.

Inmiddels zijn we weer ruim twee intensieve weken verder, waarin ik tegelijk een multi-platform 3D-bouwtool én een `4K 60fps` code-gestuurde videopijplijn draaiende houd. Zodra de eerste nieuwigheid eraf is en je elke dag naar echte bezoekers en afgeronde video's kijkt, valt één scherp contrast op:

**AI schrijft functies, vult unittests aan en haalt typechecks inderdaad meer dan tien keer zo snel als met de hand; maar bijna elke bijna-misser van de afgelopen twee weken gebeurde precies op plekken die geen enkele compiler ooit ziet.**

## 1. Alles op groen bij de compiler, maar de fouten zaten in de pixels

Vroeger, als je zelf een interface bouwde, trok je het browservenster of de simulator vanzelf even breder en smaller om te kijken of alles netjes bleef staan. Nu stuur je een specificatie naar een codeer-agent, en een kwartier later komt er een prachtig rapport terug: nul TypeScript-fouten, Swift strict concurrency op groen en tweehonderd geslaagde unittests.

Dat is precies het moment waarop je waakzaamheid verslapt. Maar zodra je het resultaat echt met eigen ogen bekijkt, doken de afgelopen twee weken steeds weer dit soort missers op:

- **Onzichtbare verdringing op het eerste mobiele scherm**: een pagina die op desktop heerlijk ruim oogde, schoof op een smal telefoonscherm van `375px` met langere Duitse of Nederlandse woorden de centrale 3D-knop onder de vouw door twee regels uitleg erboven. De DOM klopte en de geautomatiseerde kliktest slaagde, maar een echte telefoonbezoeker zag eerst alleen maar een half scherm tekst.
- **Overlappende lagen en restantjes in specifieke 3D-staten**: in één bepaalde stap schoof een zwevende kaart net over de kleurlegenda van de buislengtes heen, of bleef er in een hoek van een iPad-screenshot een miniem systeemhoekje voor vensterschaling achter. De logica was vlekkeloos — geen enkele unittest die dat ooit vangt.
- **Subpixel-trillingen en afgedekte thumbnails in 60fps-video**: de export slaagde en het geluidsniveau klopte, maar op volledig scherm trilden bepaalde tekens subtiel tegen het pixelraster omdat ze met een camerabeweging meebewogen. Of de piek van een grafiek in de rechterbovenhoek van een thumbnail verdween op het videoplatform precies achter de tijdsaanduiding.
- **Rafels bij gegenereerde beeldassets**: een transparant rekwisiet zag er als miniatuur keurig uit, maar op `1:1` zat er een lichtgrijze rand omheen of waren er in een hoek twee vervormde nepletters meegekomen.

Nu syntaxis en interfacecontracten stevig door tooling worden afgedekt, is **de zwakste schakel van de ene op de andere dag verschoven naar wat er uiteindelijk in het oog van de gebruiker belandt: pixelkwaliteit en samenhang.**

## 2. Waarom "zelf je screenshots nalopen" niet werkt: onafhankelijke visuele review over modelgrenzen heen

Na twee van zulke missers was mijn eerste reflex een harde regel in de taakbeschrijving: "De codeer-agent moet na elke UI-wijziging zelf screenshots maken in een headless browser of simulator en die nakijken."

Na drie dagen bleek dat verrassend weinig op te leveren. Niet omdat de modellen slecht kunnen kijken, maar door **bevestigingsbias (confirmation bias)**. Een agent die net zelf `paddingBottom: 24` en "houd de hoofdknop op het eerste scherm" heeft geschreven, heeft zijn hele context vol zitten met zijn eigen bedoeling. Kijkt hij daarna naar zijn eigen screenshot, dan vult hij onbewust in dat het beeld klopt en kijkt hij straal langs weggedrukte regels, te lichtgrijs contrast of dubbele randen heen.

Toen dat duidelijk werd, bouwden we de kwaliteitspoort om naar **onafhankelijke visuele review door een ander model (Cross-Model Visual QA)**:

1. **Echte screenshots over meerdere schermformaten, talen en toestanden**: in een geïsoleerde omgeving worden in één keer alle echte weergaven vastgelegd — voor het web zowel `1440px` desktop als `375px` mobiel, uitgelogd én ingelogd met lange labels, in het Chinees, Engels, Duits en Nederlands. Voor video en thumbnails genereren we verplicht een tijdlijnraster van `16` frames, een `1:1`-randcontrole voor transparante objecten én een **thumbnail-preview op `200px` breedte** zoals in een mobiele feed.
2. **Blinde review zonder codecontext door een andere modelfamilie**: de screenshots gaan samen met een nuchtere checklist vanuit gebruikersperspectief naar een **alleen-lezen review-agent uit een andere modelfamilie die geen regel van de code heeft gezien**. Die weet niet hoeveel werk er in de code zat en heeft maar één opdracht: inzoomen en zoeken naar afgesneden tekst, overlap, vreemde tekens, dubbele kaders en een eerste scherm zonder duidelijk focuspunt.
3. **Hard vetorecht vóór assets de repo in gaan**: gegenereerde transparante objecten en videobeelden doorlopen dezelfde strenge controle. Blijft er na één gerichte herstelpoging nog steeds een rafelrand, scheve verhouding of neptekst achter, dan gaat het bestand de prullenbak in en tekenen we het puur in vectorcode.

| Controlepunt | Codeer-agent kijkt eigen screenshot na | Onafhankelijke alleen-lezen visuele review (ander model) |
|---|---|---|
| **Context** | Volledige codehistorie in beeld; vatbaar voor "dat heb ik net toch goed gezet" | Nul codehistorie; kijkt puur naar pixels en gebruikerschecklist |
| **Lange woorden & afbreking** | Test vaak alleen Chinees of Engels en mist lange Duitse/Nederlandse woorden | Vergelijkt verplicht `375px`-screenshots in alle talen naast elkaar |
| **Visuele rust & kaderstapeling** | Neigt ernaar voor elk nieuw veld nog een randje of badge toe te voegen | Zoekt gericht naar "kader-in-kader", laag contrast en versnipperde focus |
| **Video & beeldassets** | Ziet "bestand bestaat met juiste resolutie" vaak al als geslaagd | Controleert verplicht leesbaarheid op `200px`, `1:1`-randen en veilige hoeken |

Sinds deze blinde review meedraait, zijn wijzigingen waar de codeerfase zelf heel tevreden over was meermaals direct teruggefloten. Na het herstellen zie je dat typische "in elkaar geknutselde ontwikkelaarsgevoel" merkbaar verdwijnen.

## 3. Drielagige rekenverdeling voor een eenmansbedrijf: budget én ventilatoren sparen

Zodra parallelle codereviews, veelvuldige visuele controles en `4K60`-videorenders tegelijk gingen draaien, meldde het volgende praktische probleem zich: **modelquota en de fysieke grenzen van mijn eigen laptop**.

Gooi je het samenvatten van duizenden regels buildlogs of het nalopen van vertaalsleutels op een zwaar cloudmodel, dan is je weekbudget binnen twee dagen op. Laat je daarentegen ruim dertigduizend `4K60`-frames met raytracing op je werklaptop draaien, dan loeien de ventilatoren en hapert zelfs het schakelen tussen vensters om twee regels Swift aan te passen.

Na twee weken bijsturen draait er nu een heldere **drielagige rekenverdeling**:

| Laag | Rol en typische taken | Belangrijkste voordeel |
|---|---|---|
| **L1 Lokaal, licht en kosteloos** | Klein open-source model op lokaal gedeeld geheugen: grote logs comprimeren, opmaak van teksten checken, alleen-lezen codeverkenning en eerste screenshot-selectie | `$0` marginale kosten, snelle respons en al het mechanische voorwerk blijft lokaal |
| **L2 Cloud-werkpaard & onafhankelijke review** | Reguliere single-module taken op het hoofdmodel voor code; architectuur over modules heen, lastige geometrie/concurrency-bugs en visuele/beveiligingsreviews op een zwaarder redeneermodel of ander modeltype | Kostbare hoge-redeneercapaciteit gaat voor 100% naar lastige knopen en onafhankelijke controle |
| **L3 On-demand cloud-GPU voor batchwerk** | Parallelle `4K60`-videocompositie, Blender Cycles hardware-raytracing, alfakanaal-verwerking en loudness-normalisatie: na lokaal akkoord opsturen, verifiëren, terughalen en direct uitschakelen | Laptop blijft stil en koel; je betaalt alleen voor de tientallen minuten waarin echt gerenderd wordt |

Door lichte controles, diep denkwerk en zware pixelberekeningen over drie sporen te verdelen, keerde er voor het eerst rust terug in het werkritme: overdag stil code schrijven en proefbeelden bekijken, terwijl zwaar renderwerk in de cloud klaar is en zichzelf weer afsluit.

## 4. Het moeilijkste is niet sneller gaan, maar schijndrukte tegenhouden

Tot slot wil ik eerlijk stilstaan bij de mentale valkuil waar je in deze fase het makkelijkst intrapt.

Wanneer de drempel om een nieuw experiment op te zetten bijna nul wordt, ontstaat er voor een indie-ontwikkelaar een gevaarlijke verleiding: **de eenzaamheid en onzekerheid van een koude start dempen met schijndrukte door elke dag vijf of zes nieuwe ideeën tegelijk aan te zwengelen.**

Blijven de cijfers nog wat stil? Geen probleem, vandaag start ik een extra hulptool op, zet ik alvast twee nieuwe platformen in de steigers en bouw ik vanavond nog een automatiseringsrepo. Met tientallen commits per dag en een stapel keurige rapporten voelt het alsof je als een speer gaat. Maar stel jezelf eens nuchter de vraag: **kan het de buitenlandse telefoonbezoeker van gisteren iets schelen dat je weer drieduizend regels nieuwe code hebt geschreven?** Waarschijnlijk bleef hij gewoon drie seconden hangen op het eerste scherm omdat hij niet direct zag hoe hij kon testen, en klikte hij weg. Op tienvoudige snelheid bijzaken produceren is uiteindelijk gewoon uitstelgedrag in een high-tech jasje.

Toen ik dat bij mezelf herkende, legde ik eind december drie huisregels tegen schijndrukte vast:

1. **Een harde limiet op lopend werk (WIP)**: focus op maximaal één of twee zaken tegelijk die direct de kernervaring of retentie raken. Zelfs als een prototype voor een nieuw platform al bijna werkt, gaat de pauzeknop erop zolang het hoofdproduct nog niet scherp staat.
2. **Eerst oude wrijving weghalen, dan pas iets nieuws goedkeuren**: loop vóór elke nieuwe opdracht op je telefoon als nieuwe bezoeker door de live flow. Zolang het laden van het eerste scherm, het proefbouwen of de eerste 30 seconden van een video nog ergens schuurt, lossen we dat op door te schrappen — nooit door een nieuwe functie over een oud knelpunt heen te plakken.
3. **Elke harde les vastleggen in een onbemand script**: midden in de nacht is het menselijk geheugen het minst betrouwbaar. Privacywoorden, kapotte links, meertalige afstemming, een volledig zwart eindframe en geluidsniveau horen na één misser direct in een geautomatiseerde poort te staan.

Een maand geleden vond ik het mooiste aan multi-agent werken dat je in je eentje het werk van een heel team aankunt. Een maand later weet ik dat het echte verschil wordt gemaakt nadat je die tienvoudige productiekracht hebt: **de discipline houden om tegen tachtig procent van de glimmende nieuwe ideeën "nee" te zeggen, en op je knieën te gaan om de overige twintig procent met het blote oog vlekkeloos af te werken.**

---

> *Dit is het vervolg na één maand op mijn eerdere terugblik ([Eén persoon + een team AI-agents](/nl/blog/qframe-3d-06-multi-agent-retrospective/)). Werk jij ook aan een solo-workflow met agents of visuele kwaliteitscontrole? Laat gerust van je horen op [X (@DongAnyuan)](https://x.com/DongAnyuan).*
