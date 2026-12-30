---
title: "Een .qdf-bestand van 1,33 MB dat niet wilde openen: 92,7% onzichtbare undo-geschiedenis, 21× sneller en een nachtelijke foutopsporing van 2,5 uur"
date: 2026-12-30T10:30:00+08:00
description: "Om half zes 's ochtends viste ik een gebruikersmelding uit de spammap. Achter een 1,33 MB groot .qdf-bestand met 1.080 bewerkingsstappen scholen drie oorzaken: 92,7% onzichtbare undo-frames die de DoS-limiet raakten, een Web Worker-timeout die synchroon terugviel op de hoofdthread en de browser 30 seconden bevroor, plus hoe een 21,2× snellere planner en transparante afhandeling van onbekende onderdelen in krap 2,5 uur live gingen."
category: "技术"
tags: ["Engineering", "Prestaties", "WebGL", "AI Agent"]
lang: nl
translationKey: qdf-1080-steps-undo-history-and-21x-speedup
draft: false
---

Vanmorgen om 05:26 uur liep ik routinematig mijn e-mail door en viste ik een bericht uit de spammap van Gmail dat anders voorgoed was verdwenen.

De mail zag er inderdaad verdacht veel uit als spam: een ultrakorte onderwerpregel, nul tekst in het bericht zelf en helemaal onderaan een eenzame bijlage van `1,33 MB` met een onbekende extensie (`.qdf`). Een kersverse gebruiker van [QFrame 3D](https://qframe3d.com) stuurde een groot samengesteld kasteelontwerp op dat in de webversie simpelweg niet wilde openen.

Aanvankelijk dacht ik aan een klein formaat- of compatibiliteitsfoutje. Maar toen ik dit echte bestand van `13.710` regels begon uit te pluizen, kwamen er achter elkaar drie onverwachte oorzaken boven water. Met behulp van mijn AI-engineeringteam voor parallelle diagnose, onafhankelijke blinde review en geautomatiseerde regressietests verliep het hele traject — van de spammap tot twee atomaire productie-hotfixes op onze Hongkong-node en live verificatie met het oorspronkelijke bestand — in minder dan tweeënhalf uur.

Nu alle meetgegevens nog vers op tafel liggen, schrijf ik deze drie valkuilen en ontwerpkeuzes volledig uit.

## 1. De eerste laag: 92,7% van die 13.710 regels was onzichtbare undo-geschiedenis

Toen ik dat bestand van `1,33 MB` en `13.710` regels zag, was mijn eerste reflex vrij logisch: iemand heeft een kolossaal bouwwerk van meer dan dertienduizend onderdelen ontworpen, en onze parser weigert het bestand terecht omdat de DoS-limiet op `10.000` entiteiten staat om het geheugen te beschermen.

Toen ik de ruwe structuur ontleedde en ging tellen, bleek het compleet anders te zitten.

Het bestand was niet beschadigd en bevatte helemaal geen dertienduizend onderdelen. Het had trouw de volledige terugdraaigeschiedenis van maar liefst **`1.080` bewerkingsstappen** uit de officiële desktopontwerpsoftware opgeslagen:

- In totaal bevatte het bestand `13.691` entiteitsrecords;
- Daarvan waren **`12.691` records (`92,7%`)** historische verwijderde frames met een vervalstempel (`deathStep`) — buizen die tijdens het herontwerpen waren weggehaald en koppelstukken die waren verplaatst, allemaal netjes achtergebleven in het bestand;
- Het aantal daadwerkelijk actieve onderdelen in het eindontwerp was precies **`1.000` stuks**, goed voor een groot samengesteld kasteel van `290 × 245 × 241 cm`.

De fout was in één oogopslag duidelijk: onze oude parser telde elk ingelezen record al mee voor de limiet vóórdat de historische verwijderde frames werden uitgefilterd. Daardoor werd een volkomen geldig kasteel van duizend onderdelen al bij de voordeur tegengehouden door twaalfduizend "spookonderdelen" uit het verleden.

Klinkt als een kwestie van filteren en tellen omdraaien, vijf regels aanpassen en klaar? De echt venijnige valkuil zat pas verstopt achter die opgeheven limiet.

## 2. De tweede valkuil: na het opheffen van de limiet bevroor de hoofdthread 30 seconden lang

Zodra we het filteren naar voren haalden en die `1.000` actieve onderdelen (waarvan `993` bekende standaardonderdelen) doorstuurden naar de bouwvolgordeplanner, verdween de foutmelding — maar de hele webpagina sloeg direct vast als een stilstaand plaatje.

Met een CPU-profile en een flamegraph kwamen twee opgestapelde prestatieproblemen tegelijk aan het licht.

**De eerste valkuil zat in de hete lus van de planner.** Bij `993` actieve onderdelen schoot een enkele planningsrun omhoog naar **`44,2` seconden** (en **`30,4` seconden** gemeten in de browser). Uit de profielanalyse bleek dat **93% van de CPU-tijd** opging aan twee opvallend eenvoudige dingen: de binnenste lus van de breedte-eerstzoektocht (BFS) voerde bij elke stap een volledige lineaire `O(T × C)`-scan uit over alle koppelstukken, en bij elke iteratie riep de code en passant `queue.shift()` aan op een array, waardoor het geheugen continu werd verschoven. Bij gangbare modellen van twee- of driehonderd onderdelen merk je daar weinig van, maar zodra het aantal richting de duizend gaat, slaat die kwadratische curve genadeloos toe.

**De tweede valkuil was nog erger dan het trage algoritme: na een Web Worker-timeout viel de code synchroon terug op de hoofdthread.** Om de interface soepel te houden draaide de planner keurig in een achtergrond-Web Worker, voorzien van een nette timeoutbeveiliging van `8` seconden. Alleen zat de fallback precies verkeerd om: als de Worker na `8` seconden nog geen resultaat had, beëindigde de hoofdthread de Worker en **draaide vervolgens exact dezelfde zware berekening synchroon op de hoofdthread opnieuw**. Wat alleen een achtergrond-timeout had moeten zijn, werd door deze "goedbedoelde vangnetcode" opgeblazen tot een UI-bevriezing van **`30.399 ms`** — ruim dertig seconden waarin klikken noch scrollen reageerde.

Zodra de oorzaak vaststond, was de eerste refactorronde (prestaties en concurrency) helder en doelgericht:

1. **Datastructuren vernieuwen**: een vooraf opgebouwde statische adjacency-lijst in plaats van de binnenste `O(T × C)`-scan, een wachtrij met cursorindex in plaats van `queue.shift()`, plus een incrementele prefixcache om dubbel rekenwerk te schrappen;
2. **Synchrone fallback op de hoofdthread volledig schrappen**: loopt de Web Worker tegen een timeout aan, dan stopt hij netjes met een duidelijke melding — geen enkel noodpad mag ooit nog zwaar rekenwerk terugduwen naar de UI-thread;
3. **Previewpagina isoleren**: de berekeningen voor de statische previewpagina zijn eveneens verplaatst naar een aparte lichte Worker, zodat ze niet langer concurreren met de interactieve weergave.

Na het uitrollen van deze eerste golf leverde een directe meting op hetzelfde kasteel van duizend onderdelen het volgende verschil op:

| Meetwaarde | Voor optimalisatie (oude versie) | Na optimalisatie (live gemeten) | Verschil |
|---|---|---|---|
| Planningstijd 993 onderdelen (kernengine) | `44,2 s` | `2,09 s` | **`21,2×` sneller** |
| End-to-end openingstijd in productie | Timeout / vastgelopen | `2,76 s` | **Binnen enkele seconden open** |
| Maximale frametijd hoofdthread browser | `30.399 ms` (30 s bevroren) | `100 ms` | **99,7% lager** |

## 3. De derde laag: bij 3 onbekende uitbreidingsonderdelen nooit nepgeometrie tekenen of stilzwijgend weglaten

Het kasteel draaide en stapte nu binnen drie seconden vloeiend door, maar in de parserlogs bleef nog één harde noot over: dit gebruikersbestand bevatte 3 soorten uitbreidingsonderdelen (`lattice2`, `open-connector2`, `bearing-connector4`), goed voor in totaal `7` exemplaren. In de hele bibliotheek van `496` officiële standaardmodellen komen deze drie typen exact `0` keer voor.

Als je onbekende onderdelen tegenkomt die nog geen 3D-model hebben, zijn er technisch gezien twee makkelijke sluiproutes — maar in een bouwhulpmiddel dat ouders in de woonkamer echt gebruiken, zijn ze allebei schadelijk:

- **Sluiproute A: een standaardblokje als "nepgeometrie" tekenen.** Het plaatje oogt compleet, maar de gaten en aansluitrichtingen zijn puur gegokt. Als een ouder op basis van het scherm buizen probeert te monteren en halverwege merkt dat niets past — of erger, een dragend punt verkeerd opbouwt — is dat honderd keer erger dan een eerlijke melding.
- **Sluiproute B: de onderdelen bij het parsen stilzwijgend negeren.** De 3D-weergave ziet er keurig schoon uit, maar op de geëxporteerde onderdelenlijst (BOM) ontbreken ongemerkt `7` stukken. Een ouder die met die lijst tweedehands onderdelen bij elkaar zoekt, komt er pas bij het bouwen achter dat er spullen missen.

Onze grens is keihard: **liever expliciet onvolledig dan fout — nooit nepgeometrie verzinnen, en nooit stilzwijgend een onderdeel laten verdwijnen.**

| Aanpak | Weergave in 3D | Onderdelenlijst (BOM) | Veiligheidscheckpagina | Praktisch risico |
|---|---|---|---|---|
| Nepblokje als plaatsvervanger | Toont geforceerd een foute vorm | Verdwijnt in het totaal | Foute geometrie vertekent controle | Misleidt bij fysieke montage; hoogste risico |
| Stilzwijgend negeren | Lijkt op het oog normaal | Telt ongemerkt 7 stukken te weinig | Mist knooppunten | Ouders kopen te weinig onderdelen in |
| **Conservatief & transparant (gekozen)** | **Viertalige melding bovenaan, geen nepgeometrie** | **Aparte groep met expliciet `993 + 7`** | **Conservatieve terugval + preview behouden** | **Volledig transparant, nul misleiding, nul ontbrekende aantallen** |

Voordat we live gingen, hebben we het nieuwe tweetrapsfilter voor historische frames blind laten draaien op alle `497` echte `.qdf`-bestanden in onze set: **100,00% behoud van actieve onderdelen (0 ten onrechte verwijderd)** en **99,86% recall op historische frames**, zodat geen enkel bestaand model geraakt wordt. Daarna ging de tweede golf live met transparantie op vier plekken:

1. **Niet-blokkerende viertalige melding bovenaan**: boven de 3D-weergave verschijnt een subtiele melding in het Chinees, Engels, Duits of Nederlands met de niet-ondersteunde uitbreidingsonderdelen; zodra het om structurele koppelstukken gaat, vraagt de melding extra aandacht om dat knooppunt handmatig te controleren vóór montage;
2. **Aparte groep in de BOM met expliciet totaal**: onderaan de onderdelenlijst staat een eigen sectie voor nog niet opgenomen uitbreidingsonderdelen, met het totaal duidelijk weergegeven als **`993 + 7`**, zodat in één oogopslag helder is wat in 3D wordt getoond en wat je op de lijst extra moet nalopen;
3. **Conservatieve terugval bij de veiligheidscheck**: de fysieke veiligheidscheck bestempelt geldige uitbreidingsonderdelen niet langer onterecht als "beschadigde bestandssyntaxis", maar behoudt de volledige 3D-preview met een duidelijke conservatieve waarschuwing;
4. **Anonieme telling zonder PII**: de server logt uitsluitend `{ commandName, liveCount }` — puur het commando en aantal, zonder gebruikersbestanden op te slaan of persoonsgegevens aan te raken. Zo zien we vanzelf welke uitbreidingsonderdelen in de praktijk het vaakst voorkomen en welke we als eerste modelleren.

## 4. Van 05:26 tot 08:00: een solo-ontwikkelaar + AI-engineeringteam in 2,5 uur

Na het afhandelen van alle drie de lagen keek ik even naar de timestamps van de commits:

- `05:26` de mail uit de spammap gevist, het originele bestand geanonimiseerd en lokaal gereproduceerd;
- Achtereenvolgens de 92,7% undo-geschiedenis, de `O(T × C)`-hotspot in de planner en de synchrone Worker-fallback blootgelegd;
- Beide hotfix-golven (prestatie-refactor + afhandeling onbekende onderdelen) door onafhankelijke blinde review, volledige unittests en prestatieregressiepoorten gehaald, atomair gedeployed op de Hongkong-productieserver en met het originele bestand live geverifieerd;
- Toen de hele lus dicht was, was het nog geen acht uur 's ochtends — in totaal minder dan **2,5 uur**.

Een paar dagen geleden schreef ik hier nog dat het grootste gevaar van versnellen met AI blind vertrouwen en het overslaan van reviews is. Deze ochtendsessie bewees het omgekeerde: als de grenzen scherp zijn, de meetcijfers objectief zijn en elke merge door onafhankelijke review en regressiepoorten gaat, kun je in je eentje met een AI-engineeringteam een probleem dat vroeger een of twee dagen kostte nog vóór het ontbijt volledig oplossen.

## 5. Drie engineering-lessen om te onthouden

1. **Leg DoS-limieten op de effectieve payload, niet op historische bestandsrommel.** Veel professionele ontwerpbestanden bewaren de complete bewerkings- of undo-geschiedenis, waardoor het ruwe aantal regels makkelijk tien keer zo groot is als het actieve model. Als je beveiligingsgrens geen onderscheid maakt tussen ruwe records en actieve objecten, straf je precies je meest toegewijde gebruikers het eerst.
2. **Laat een fallback nooit uitgroeien tot een sneeuwbaleffect.** Een verlopen achtergrond-Worker synchroon opnieuw laten draaien op de hoofdthread is een schoolvoorbeeld van code die tijdens het schrijven "veilig" oogt maar in productie de hele boel platlegt. Een noodpad moet altijd lichter zijn en sneller falen dan het hoofdpad: liever een eerlijke foutmelding dan een bevroren interface.
3. **Voor software die de fysieke wereld raakt is eerlijk "ik weet het niet" zeggen veel beter dan gokken.** Voor een ouder die achter het scherm echt met een schroevendraaier een klimrek voor een kind in elkaar zet, is een bouwtekening die eerlijk `993 + 7` vermeldt en om een extra check vraagt vele malen betrouwbaarder dan een scherm dat geforceerd `1.000` nepstukken tekent.

---

> *Dagelijkse 3D-foutopsporing en notities over indie-ontwikkeling deel ik ook op [X (@DongAnyuan)](https://x.com/DongAnyuan). Mocht je zelf ooit tegen een "goedbedoelde fallback die de hoofdthread bevroor" zijn aangelopen, hoor ik het graag.*
