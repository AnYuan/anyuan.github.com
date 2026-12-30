---
title: "Eén persoon + een team AI-agents: een eerlijke terugblik op twee weken Web, iPad en internationale groei"
date: 2026-12-11T13:00:00+08:00
description: "Het slotstuk van de reeks 'Van 0 naar 1 met QFrame 3D': hoe je als solo-ontwikkelaar meerdere AI-agents aanstuurt als een echt ontwikkelteam met vaste rollen, een vierfasen-workflow en gedoseerde denkdiepte — plus vier echte valkuilen die leerzamer zijn dan elk succesverhaal."
category: "随笔"
tags: ["QFrame 3D", "AI Agent", "Engineering", "Indie-ontwikkeling"]
lang: nl
translationKey: qframe-3d-06-multi-agent-retrospective
draft: false
---

Dit is het zesde en laatste deel van de reeks *Van 0 naar 1 met QFrame 3D*. De eerste vijf delen gingen over hoe QFrame 3D technisch is opgebouwd; in dit slotstuk doe ik een halve stap terug om te kijken naar wat er achter die twee weken werk zat: **wat stuurt de mens eigenlijk aan, wat doen de AI-agents precies, en waar ging het onderweg echt mis?**

## 1. Geen sprookje van "één prompt en een complete app staat live"

Online wordt AI-programmeren nogal eens verkocht als: kop koffie erbij, één zin intypen en je hele full-stack product draait vanzelf. Iedereen die ooit met echt geld en echte gebruikers een product heeft gedraaid, weet dat de werkelijkheid anders werkt.

Zodra je codebase tegelijk een WebGL-geometrie-engine, een SQLite-backend met beveiliging, honderden meertalige SEO-pagina's, een native Swift + UIKit-app en groeicontent beslaat, loopt één lange chat waarin je alles door elkaar aanpast binnen twee dagen volledig uit de hand: je past de frontend aan en breekt de API, er lekt Chinees naar een Engelse pagina, of er wordt voor de snelheid een validatiecheck weggehaald.

Dat web, iPad en internationale basis binnen twee weken op leverbaar niveau stonden, lag niet aan één magisch model, maar aan het **inruilen van losse prompt-trucs voor een multi-agent werkdiscipline die lijkt op een klein echt softwarebedrijf.**

## 2. Eén ontwikkelaar opsplitsen in gespecialiseerde rollen: grenzen zijn belangrijker dan prompts

Voor dit project zette ik een ploeg gespecialiseerde AI-medewerkers op met strikt gescheiden taken, eigen geheugen, eigen toolrechten en duidelijke oplevereisen:

| Rol | Kerntaken en bevoegdheden | Waarom isolatie nodig is |
|---|---|---|
| **Web Engineering Manager** | Kernalgoritmen, backendarchitectuur, taakopdeling, merges en atomaire deploys | Houdt één strakke hoofdlijn vast zodat features elkaar niet stukmaken |
| **iPadOS Lead** | Puur Swift + UIKit + SceneKit + StoreKit 2 native client | Leest alleen mee met web, zonder dat beide codebases elkaar vervuilen |
| **Growth & Distributie** | Internationale SEO/GEO, gratis hulptools, video- en socialmateriaal | Bouwt groeimiddelen en leest cijfers uit, raakt geen kerncode aan |
| **UI/UX Design Review** | Visuele stijl, Apple HIG, versimpeling en esthetische bewaking | Houdt "werkt wel, maar oogt rommelig"-schermen tegen met een frisse blik |
| **Onafhankelijke QA** | Unittests, visuele snapshots, E2E en schone controles na livegang | Voorkomt dat de bouwer zijn eigen controles te soepel maakt |
| **Alleen-lezen Security Audit** | Volledige broncode- en configuratiecheck vóór lancering | Schrijft niets, maar zoekt met aanvallersogen naar blinde vlekken |
| **Blog & Auteursprofiel** | Persoonlijke blog en socialkanalen om het bouwproces vast te leggen | Zet technische bijproducten om in blijvend vertrouwen |

Het belangrijkste principe hierin is **het volledig scheiden van bouwen en beoordelen (codereview, security-audit en acceptatie)**. Een agent die net tweeduizend regels heeft geschreven en daarna zelf op bugs moet jagen, kijkt bijna altijd over dezelfde blinde vlek heen. Zet je daar een onafhankelijke alleen-lezen reviewer tegenover die alleen de specificatie en de diff ziet, dan komen verborgen raceconditions en randgevallen er al vóór de merge uit.

## 3. Vierfasen-workflow en denkdiepte op maat

Met die rolverdeling doorliep vrijwel elke serieuze wijziging een vaste vierfasen-pijplijn in een eigen geïsoleerde Git worktree:

1. **Fase 1 — Alleen-lezen ontwerp en specificatie**: eerst de huidige staat begrijpen, de toegestane bestanden en acceptatiecriteria vastleggen in een duidelijke spec, zonder een regel productiecode te schrijven.
2. **Fase 2 — Geïsoleerd bouwen en zelftesten**: op een eigen branch volgens de spec implementeren en alle typechecks, unittests en E2E-tests op groen krijgen.
3. **Fase 3 — Onafhankelijke alleen-lezen review (plus security/design)**: vaak komen daar meerdere verplichte herstelpunten (Must-Fix) uit, gevolgd door een tweede of derde ronde tot er een expliciete `APPROVE` ligt.
4. **Fase 4 — Gecontroleerd mergen en schone live-verificatie**: pas na groene lokale én CI-poorten mergen en deployen, gevolgd door een alleen-lezen check op de live pagina's en tabellen.

Ook bij het doseren van denkdiepte en modellen leerde ik door schade en schande: alles op maximale redeneerstand is veel te traag, terwijl alles op het goedkoopste model leidt tot herstelwerk. Deze eenvoudige verdeling werkte in de praktijk het best:

| Moeilijkheid | Typische taken | Denkdiepte-strategie |
|---|---|---|
| **Laag** | Teksten aanpassen, typefouten, enkele logregel opzoeken, simpele opmaak | Licht en snel (voor puur mechanisch werk nauwelijks diep redeneren nodig) |
| **Middel** | Goed gespecificeerde losse module, unittests of E2E-gevallen aanvullen | Standaard midden-hoog voor goede balans tussen tempo en kwaliteit |
| **Hoog** | Architectuur over modules heen, 3D-geometrie, lastige foutopsporing, security-audit, eindreview | Maximale redeneerdiepte om lastige randgevallen in één keer goed te zien |

En als een bepaalde modelkoppeling even hapert, blijf je er niet tegen vechten — in een pragmatisch team schakel je gewoon over naar wat op dat moment stabiel draait. De workflow zit niet vastgebakken aan één leverancier.

## 4. Vier echte valkuilen (leerzamer dan de successen)

Op papier klinkt zo'n proces soepel, maar wat me het meest is bijgebleven zijn vier momenten waarop het bijna of echt fout ging:

1. **Lokale werkmap mijlenver uit de pas met remote**: vroeg in het project had ik in mijn hoofdwerkmap meerdere fases achter elkaar doorgewerkt — ruim negenduizend niet-gecommitte regels, terwijl `origin/master` nog dagen achterliep. Gelukkig draaide ik eerst een alleen-lezen audit op de werkmap, anders had ik nieuwe taken op een verouderde basis uitgezet. **Les: altijd eerst synchroniseren, dan pas taken verdelen.**
2. **Eén schuine streep die bijna productiedata wegvaagde**: in een uitsluitingsregel van een sync-script voor productie ontbrak bijna de verankering aan het rootpad. Had dat gedraaid, dan was een gelijknamige statische datamap in de broncode stilzwijgend overgeslagen en had productie data gemist. Nu is elk pad strikt vanaf de root verankerd met een verplichte voorcontrole.
3. **AI schrijft bugvrije code, maar heeft geen smaak**: zelfs met alle tests en linters op groen bouwt een agent vanzelf pagina's vol randen, te felle kleuren en te krappe knoppen. Pas toen ik een aparte designreview invoerde en zelf naast goede voorbeelden alle overbodige kaders en teksten wegsneed, kreeg het product rust en uitstraling. **Smaak en terughoudendheid kun je nog steeds niet uitbesteden.**
4. **Vertrouw nooit op geheugen — zet elke rode lijn in een script**: geen privéwoorden lekken, geen merknamen van derden in titels, geen blogartikelen laten aanraken door geautomatiseerde agents — als je dat alleen in chatprompts noemt, vergeet je het geheid een keer. Pas wanneer het in `verify-dist` en een CI-padbewaker staat, ben je er echt vanaf.

## 5. Slot: hoe groot de hefboom ook is, het draait om de mens

Als ik nu teruglees naar het begin van deze reeks, doet het me toch wel wat.

Ruim twee weken geleden was dit niet meer dan een geërgerde gedachte laat op de avond op het woonkamerkleed. Nu staat er een compleet product met een 3D-browserwerkbank, bijna vijfhonderd modellen, meertalige hulptools en een native iPadOS-app. AI-agents hebben mijn individuele doorvoer makkelijk vertienvoudigd, maar wat bepaalt waarom het product bestaat, hoe het aanvoelt en waar de grenzen liggen, blijft nog altijd die ene persoon die 's avonds op de vloer schroeven zat aan te draaien en de moeite neemt om elk detail glad te strijken.

Voor nu sluit ik deze reeks hier af; bij nieuwe stappen schrijf ik weer verder. Bedankt voor het meelezen.

---

> *Probeer de online 3D-gids en gratis browsertools op [qframe3d.com](https://qframe3d.com/), of download de offline iPad-app [QFrame 3D](https://apps.apple.com/us/app/qframe-3d/id6845544758) in de App Store. Ideeën over indie-producten of werken met meerdere agents hoor ik graag via [X (@DongAnyuan)](https://x.com/DongAnyuan).*
>
> *Onafhankelijke verklaring: QFrame 3D is een onafhankelijke softwaretool die compatibel is met QUADRO® modulaire klimrekken. Er is geen band met, sponsoring door of goedkeuring van QUADRO, en er worden geen fysieke speelgoedsets of onderdelen verkocht.*
