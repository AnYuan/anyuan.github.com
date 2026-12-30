---
title: "Een 3D-bouwtool tillen van 'zichtbaar' naar 'echt fijn in gebruik': van microscoopvergrootglas tot warmwitte tentoonstellingsruimte"
date: 2026-12-11T10:00:00+08:00
description: "De interactie- en stijlverbeteringen van QFrame 3D: drie ruimtelijke hulpmiddelen op basis van echte knelpunten in de woonkamer, een rustige warmwitte architectuurstijl en lokalisatie voor Chinees, Engels en Duits."
category: "技术"
tags: ["QFrame 3D", "WebGL", "Interactieontwerp", "Indie-ontwikkeling"]
lang: nl
translationKey: qframe-3d-03-3d-ux-visual-overhaul
draft: false
---

Dit is het derde deel van de reeks *Van 0 naar 1 met QFrame 3D*. Nadat de WebGL-kern en de lichte backend uit de eerste twee delen stonden, botste ik al snel op een nuchtere waarheid: **wat een programmeur "alle 3D-functies zijn af" noemt, en wat een ouder op het woonkamerkleed "lekker werkbaar" vindt, zijn twee compleet verschillende werelden.**

## 1. "Je kunt het ronddraaien" is nog lang niet "je bouwt het in één keer goed op"

Zodra je echt een tablet naast het speelkleed zet en zelf twee klimrekken opbouwt, merk je meteen drie hardnekkige pijnpunten in de eerste versie van de werkbank:

1. **Kleine, foutgevoelige koppelstukken verdwijnen in het grote frame**: tussen honderden buizen zitten juist de onderdelen die je het snelst verkeerd om monteert — een rode dubbele buisklem, een 45°-schuine koppeling of een aluminium vergrendelclip — verstopt in een hoekje. Om de richting goed te zien moest je telkens ver inzoomen, lang draaien en daarna weer uitzoomen om te zien waar je ook alweer was. Dat haalt je steeds uit je ritme.
2. **Wieltjes en bodemklemmen moet je "ondersteboven" voorstellen**: bij modellen met zwenkwielen of verstevigde bodems schroef je de wielen in stap 1 aan de onderkant vast. In het echt leg je het onderstel op zijn kop, schroef je de wielen erop en draai je hem weer om. Als het 3D-model stug rechtop op het vloerraster blijft plakken, moet de gebruiker onder de vloer kruipen en omhoog turen.
3. **Op een scherm heb je nul gevoel voor echte grootte**: aan een 3D-perspectief zie je niet intuïtief hoe hoog een bouwwerk echt is. Past een platform van twee lagen bij een dreumes van anderhalf die net leert klimmen, en oogt het niet veel te lomp naast de salontafel? Eén droge regel zoals `102 × 85 × 96 cm` zegt daarvoor te weinig.

Uit die drie knelpunten ontstonden onze drie ruimtelijke interactiehulpmiddelen (L2) én een volledige visuele herziening.

## 2. Drie ruimtelijke hulpmiddelen: microscoopvergrootglas, 180° onderstel-kanteling en 1:1-schaalshowroom

Om te voorkomen dat nieuwe functies de interface zwaar of stroperig maken, gold één duidelijke regel: **elke extra weergave staat in dienst van de huidige bouwstap, voegt geen visuele ruis toe aan het hoofdbeeld en start geen onnodige renderlussen op de achtergrond.**

### 1. Microscoopvergrootglas voor kritieke onderdelen (Macro Loupe)

Links van de werkbalk opent een rond beeld-in-beeldvenster (PiP): zodra een bouwstap foutgevoelige onderdelen bevat, kiest een deterministische TypeScript-detector op basis van prioriteit het focuspunt (rode dubbele buisklem > wielenset > 45°-hoekstuk > buismof > 80 cm aluminium buis) en tekent een heldere pijl langs de exacte insteekrichting.

Technisch kozen we voor een **lui geïnitialiseerde, losse lichte ronde WebGL-subrenderer**: die rendert uitsluitend de lokale bounding sphere wanneer het vergrootglas aan staat, verbruikt nul `requestAnimationFrame`-ticks in rust en geeft bij sluiten of wisselen van model lokale buffers netjes vrij zonder gedeelde geometrie aan te raken. Belangrijk detail: de toegangscontrole voor vergrendelde stappen zit vóór detectie en rendering, zodat het vergrootglas nooit vervolgstappen kan lekken.

### 2. 180° onderstel-kanteling (Base Flip Pose)

Wanneer een stap draait om zwenkwielen of bodemvergrendelingen, kantelt het model met één tik soepel 180° om de X-as. De onderkant met wiellagers en aansluitingen ligt dan gewoon naar boven gericht. Tijdens de animatie wordt het draaipunt dynamisch omhoog getild, zodat het model tussen `0°` en `180°` in geen enkel tussenframe door het vloerraster zakt. Zodra je doorgaat naar de staanders erboven, draait het beeld vanzelf weer rechtop — precies zoals je het met je eigen handen doet.

![180° onderstel-kanteling en het ronde microscoopvergrootglas voor kritieke koppelstukken](/images/posts/qframe3d-ep03-base-flip-loupe.png)

### 3. 1:1-schaalshowroom met kinder- en volwassenensilhouetten

Met één klik open je de `1:1`-showroom en zet je minimalistische silhouetten van **`95 cm` (peuter), `120 cm` (kleuter) en `175 cm` (volwassene)** direct naast het klimrek, met een vloeroppervlak-meetlat, vrije speelruimte en directe schakelaar tussen `cm` en `ft/in`. Zo zien ouders in één oogopslag hoe hoog de glijbaan en het platform uitkomen ten opzichte van hun eigen kind, zonder met een rolmaat door de lucht te zwaaien.

![1:1-schaalshowroom met peuter-, kleuter- en volwassenensilhouetten naast het klimrek](/images/posts/qframe3d-ep03-showroom-scale.png)

## 3. Visuele rust: van "programmeurspaneel" naar warmwitte tentoonstellingsruimte × speelgoedatelier

Met elke extra functie viel iets anders steeds sterker op: de vroege pagina's hadden een typische ontwikkelaarsuitstraling — felwit, harde kaders, iets te felle 3D-belichting waardoor de plastic buizen scherp glommen, en op de homepage een onnodig drukke driefoto-mockup met iets te opdringerig scrollgedrag.

Daarom trokken we de hele stijl recht naar één heldere sfeer: **de rust van een warmwitte architectuurmaquette, gecombineerd met de helderheid van een speelgoedatelier.**

- **Zachtere belichting op warmwit linnen**: de hele site kreeg een warmwitte linnen achtergrond (`#FAF8F4`) met zachte steenkleurige kaarten (`#F4F1EA`) en een ragfijn architectuurraster op de vloer. De 3D-belichting werd teruggedraaid zodat overbelichte glans verdween en de rode, gele, blauwe en groene buizen rustig en tastbaar ogen.
- **Weglaten in plaats van versieren**: de nep-mockup met drie apparaten en elke vorm van scrollkaping gingen eruit. Over bleef het echte draaibare 3D-podium met een paar ingetogen bedieningselementen. Geen overbodige meubels, kleedjes of kamerplanten in het standaardbeeld; de menselijke silhouetten verschijnen alleen op verzoek in de `1:1`-showroom.
- **Eén taal voor bibliotheek en werkbank**: de homepage, de bibliotheek van 494 modellen en de 3D-werkbank delen nu dezelfde strakke lay-outregels, met opgeloste mobiele knop-overlaps en gekoppelde onderdelenlijsten die bij aanklikken direct het juiste stuk uitlichten.

## 4. Drietalige merkvoering en lokalisatie: meer dan strings vertalen

Zodra Engelse en Duitse bezoekers binnenkwamen, bleek hoe weinig internationalisatie met een vertaalmachine te maken heeft. De echte hobbels zitten in naamgeving, maateenheden en merkgrenzen:

- **Afgestemde merkregels per taal**: de Chinese versie gebruikt het dubbele merk **QFrame 3D** met de belofte om elke stap helder te zien zonder opnieuw te hoeven bouwen; in het Engels werd dat **QFrame 3D · See every step. Build once.**; en voor het Duitse taalgebied — de bakermat van QUADRO — kozen we het directe **Jeden Schritt sehen. Ohne Rückbau.** Tegelijk blijven we strikt aan de onafhankelijke kant: nooit een merknaam van derden in onze eigen naam of ondertitel.
- **Natuurlijke eenheden en eerlijke metadata**: op de Engelse site staan Amerikaanse maten voorop (`in · sq ft`, met metrische waarden erbij in de details), op de Chinese en Duitse pagina's staan `cm · m²` voorop. De aanbevolen leeftijd haalden we voor **469 modellen** uit de officiële catalogus; voor de ruim twintig meubel- en speciale ontwerpen zonder leeftijdsopgave laten we het veld bewust weg in plaats van iets te verzinnen.

## 5. Tussenbalans

Pas na deze ronde voelde QFrame 3D niet meer als een persoonlijke WebGL-viewer, maar als een volwassen, warm en ingetogen product.

Maar hoe verfijnd een tool ook is: zolang hij verstopt zit achter client-side routes, vinden ouders wereldwijd hem niet. De volgende prioriteit was daarom om bijna vijfhonderd modellen, drie talen en gratis hulptools vindbaar te maken voor zoekmachines en AI-zoekers.

---

> *Opmerking: op [qframe3d.com](https://qframe3d.com/) staan 6 blijvend gratis complete handleidingen, de volledige modelbibliotheek en lokale `.qdf`-controle direct klaar om te proberen.*
>
> *Onafhankelijke verklaring: QFrame 3D is een onafhankelijke softwaretool die compatibel is met QUADRO® modulaire klimrekken. Er is geen band met, sponsoring door of goedkeuring van QUADRO, en er worden geen fysieke speelgoedsets of onderdelen verkocht.*
