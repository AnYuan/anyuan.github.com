---
title: "Een halve maand internationaal als indie-maker: stoppen met functies stapelen en snoeien op het eerste mobiele scherm"
date: 2026-12-29T10:00:00+08:00
description: "Een eerlijke terugblik op de eerste twee weken koude start in het buitenland: hoe ik uit de reflex stapte om bij rustige grafieken nóg meer functies te bouwen, naar het 3-secondenperspectief van een mobiele bezoeker keek en met direct proefbouwen van stap 1, omgekeerde toolpagina's en Europese vertrouwensdetails de wrijving wegsneed."
category: "随笔"
tags: ["QFrame 3D", "Internationaal", "Productontwerp", "Indie-ontwikkeling"]
lang: nl
translationKey: indie-cold-start-first-screen-subtraction
draft: false
---

Het is nu ongeveer ruim twee weken geleden dat QFrame 3D officieel de internationale markt op ging, met meertalige ingangen en een lancering in de App Store.

Een eigen product bouwen verschilt op één belangrijk punt van werken aan een gevestigde app bij een groot techbedrijf: er is geen bestaand merk dat vanzelf verkeer opvangt. Zodra de opwinding van de lanceringsdag wegebt en je elke ochtend naar rustige grafieken staart, trap je als ingenieur heel makkelijk in een bekende valkuil — **je denkt al snel dat de respons nog uitblijft omdat je functies nog niet krachtig genoeg zijn of nog niet elk geavanceerd scenario afdekken.**

Voor je het weet zitten je handen weer op het toetsenbord voor een extra slimme parameter, nog een paar filterknoppen of twee nieuwe highlight-kaarten op de homepage. Code schrijven is nu eenmaal de veiligste comfortzone van een programmeur: als de logica klopt, compileert het en krijg je direct een gevoel van vooruitgang. Recht in de ogen kijken waarom een onbekende bezoeker je pagina na drie seconden weer wegklikt, is een stuk taaier en confronterender.

De grootste omslag van deze halve maand kwam toen ik mezelf dwong mijn 27-inch bureaumonitor uit te zetten, mijn telefoon op gewoon mobiel netwerk te pakken en mijn eigen product heel eerlijk te bekijken als een buitenlandse bezoeker die nog nooit van mij heeft gehoord.

## 1. De echte eerste drie seconden van een mobiele bezoeker

Als je dagenlang op een groot scherm ontwikkelt, ga je onbewust denken dat bezoekers ook rustig achter een breed beeldscherm zitten om elke zorgvuldig opgestelde alinea te lezen.

In werkelijkheid komt het merendeel van het organische zoekverkeer en socialverkeer binnen op een **smal, staand telefoonscherm**. Stel je een jonge ouder in Duitsland, Nederland of de VS voor: op het woonkamerkleed ligt een berg pas uitgepakte (of net via Marktplaats opgehaalde) rode, gele, blauwe en groene kunststof buizen, een kind staat te trappelen om van de glijbaan te gaan en het papieren boekje zorgt alleen maar voor verwarring. Op de telefoon tikt die ouder op een onbekende link naar een indie-tool — met de duim al zwevend boven de terugknop.

Wat kreeg die bezoeker in de eerste drie seconden te zien op onze eerste versie vol "programmeurstrots"?
- Een vol scherm dat haastig uitlegde hoeveel geometrische controles we ondersteunden en hoe nauwkeurig onze coördinatenparser was;
- Op de toolpagina "wat kan ik bouwen met mijn sets?" verscheen bovenaan eerst een lange lijst aankruisvakjes en losse onderdelentellers — je moest eerst een heel invulformulier doorwerken voordat je omlaag kon scrollen om überhaupt één bouwwerk te zien;
- En als iemand eindelijk een mooi betaald model aantikte, kon hij wel stap 0 (het statische eindresultaat) ronddraaien, maar zodra hij stap 1 wilde proberen om te zien hoe de echte stapsgewijze uitleg werkt, botste hij direct op een kille betaalmuur.

Drie seconden verplaatsen in die ouder maakte alles helder: op een volledig onbekende site hadden we **nog nul vertrouwen opgebouwd, maar vroegen we al veel te veel leesgeduld, klikwerk en een koopbeslissing**. Dat iemand direct terugveegde naar Google was volkomen logisch.

Toen dat kwartje viel, zette ik in de tweede helft van december bijna alle nieuwe snufjes stil en ging ik op de live pagina's drie keer rigoureus snoeien op het eerste scherm.

## 2. Drie keer snoeien op het eerste scherm

### 1. Van "handleiding lezen" naar in seconde één zonder inloggen stap 1 bouwen

De eerste ingreep richtte zich op de homepage en de grens van de gratis ervaring.

We haalden alle drukke feature-badges, herhalende verkooppraatjes en overbodige kaders van het eerste scherm af. Op de warmwitte linnen achtergrond bleven alleen één heldere belofte en een ruim, levendig 3D-podium over, met onderaan een rijtje direct aanklikbare modellen (van een kleine winterslee en een ijssalon tot een kasteel met dubbele glijbaan) die je meteen 360° kunt ronddraaien.

Nog belangrijker was het naar voren halen van het echte bewijs van waarde: naast het uitbreiden van de volledig gratis modellen naar **13 complete bouwwerken** schoven we de grens zonder inloggen voor de hele bibliotheek van **530+ modellen** (en eigen lokale `.qdf`-bestanden) op — van alleen het statische eindplaatje in stap 0 naar **direct interactief proefbouwen van stap 1 in 3D**, inclusief een halftransparant silhouet van het hele bouwwerk ter oriëntatie.

De gedachte erachter is simpel: geen enkele pakkende tekst overtuigt beter dan zelf op je telefoon op "Start stap 1" tikken en met eigen ogen zien hoe dat ene lastige koppelstuk moet zitten of waar de aluminium kern doorheen loopt. Pas wanneer iemand bij stap 1 denkt "hé, zo zet ik het inderdaad in één keer goed in elkaar", heeft een ontgrendelknop recht van spreken.

![Het opgeschoonde warmwitte eerste scherm met directe 3D-weergave en toegang tot stap 1 zonder inloggen](/images/posts/qframe3d-first-screen-direct-3d.png)

### 2. Toolpagina's omdraaien: resultaten eerst, formulieren inklappen

De tweede ingreep was voor de veelbezochte pagina waar ouders op basis van hun eigen sets en onderdelen passende bouwwerken zoeken.

Als programmeur deel je zo'n pagina vanzelf in volgens de logica van code: eerst invoer (Input), daarna uitvoer (Output). Maar bij een koude start op mobiel werkt een formulier als een afhaakmuur.

We draaiden de volgorde volledig om: **op het eerste scherm staat de meest voorkomende basisset standaard al aangevinkt, zodat je direct drie kant-en-klare 3D-modellen ziet die je meteen kunt bouwen**, compleet met afmetingen, geschatte bouwtijd en een knop "Gratis stap 1 in 3D proberen". Bovenaan staat alleen een lichte rij snelkeuzeknoppen (met één tik wissel je van set of combineer je twee sets). De uitgebreide tellers voor gevorderden die elke losse buis willen aanpassen, zitten netjes ingeklapt in een uitklapmenu eronder.

Als je de pagina nu op je telefoon opent, voelt het niet langer als een configuratiescherm dat je eerst moet invullen, maar sta je direct voor een schap met kant-en-klare voorbeelden.

### 3. Lokalisatie gaat niet over letterlijk vertalen, maar over het wegnemen van argwaan

De derde ingreep draaide om de subtiele vertrouwensdrempels die ontwikkelaars bij internationaal gaan vaak onderschatten.

Eind december breidden we naast Chinees, Engels en Duits ook voorzichtig uit naar het **Nederlandse taalgebied (`nl`)**, waar modulaire klimrekken eveneens veel in woonkamers staan. Pas toen we per taalgebied op de details gingen letten, merkte ik echt hoe ver lokalisatie verder gaat dan knoppen goed vertalen: **in de kern gaat het erom dat een lokale bezoeker niet het gevoel krijgt op een schimmige buitenlandse site te zijn beland.**

Veel van de details die bepalen of iemand blijft of afhaakt, zitten buiten de code:
- **Natuurlijke maateenheden en getalnotatie**: Amerikaanse bezoekers verwachten inches en vierkante voeten (`in · sq ft`), terwijl Duitse en Nederlandse ouders direct denken in centimeters en vierkante meters (`cm · m²`) en een komma als decimaalteken bij eurobedragen gewend zijn. Zodra er op een Europese pagina Amerikaanse maten of houterige vertalingen opduiken, verdampt de geloofwaardigheid direct.
- **Duidelijke all-in prijzen inclusief btw en heldere voorwaarden**: waar Noord-Amerikanen gewend zijn dat belasting pas bij het afrekenen wordt opgeteld, rekenen Europese gebruikers op transparante eindprijzen (`inkl. MwSt.` / `incl. btw`) en zijn ze allergisch voor verborgen kosten of stilzwijgende abonnementen. Daarom tonen we duidelijke eenmalige europrijzen inclusief btw, benadrukken we "eenmalige aankoop / geen automatisch abonnement", houden we de directe 1-staps kassa zonder vooraf registreren aan en tonen we vertrouwde lokale betaalmethoden en een heldere terugbetalingsgarantie.
- **Transparante site-identiteit in de footer**: netjes de in Europa verwachte wettelijke gegevens (`Impressum`), privacyverklaring en onafhankelijke disclaimer op orde hebben — niet doen alsof je het officiële merk bent, en niets verstoppen. Niemand stuurt je ooit een compliment voor je footer, maar als een voorzichtige bezoeker vlak voor het betalen even omlaag scrolt, geeft juist die hoek de doorslag.

## 3. Eindejaarsnotitie: in de mist op de knieën om wrijving weg te schaven

Dit is de laatste aflevering van mijn reeks aan het einde van 2026. Ik heb geen behoefte aan grootse voorspellingen — ik wil alleen eerlijk vastleggen hoe het op dit moment voelt als ingenieur die in zijn vrije tijd een eigen product bouwt.

Eerlijk is eerlijk: de mistige fase van nul naar één is nog lang niet voorbij. Ook na een strak eerste scherm en een nieuwe tweetalige video weet je vaak nog steeds niet wanneer dat ongrijpbare kantelpunt komt, en soms twijfel je gewoon of je de juiste kant op zoekt.

Toch kijk ik met veel meer rust terug op deze volle decembermaand — van de eerste regels WebGL-geometrie tot een viertalige webversie en universele iPhone/iPad-app met `530+` modellen, plus een geautomatiseerde `4K60`-videopijplijn. Ik heb langzaam geleerd mijn reflex te bedwingen om onzekerheid te bezweren met nóg meer nieuwe functies. In plaats daarvan kijk ik elke dag weer nuchter naar het eerste scherm, let ik op waar een echt mens een halve seconde aarzelt, en schaaf ik geduldig precies dat stukje wrijving weg.

Er is geen snelle sluiproute. Dus gewoon het ritme vasthouden en in 2027 de dingen die ik echt waardevol vind één voor één grondig afmaken. Bedankt aan iedereen die dit jaar meelas — tot in het nieuwe jaar.

---

> *Neem gerust een kijkje op [qframe3d.com](https://qframe3d.com/) om het vernieuwde 3D-startscherm en stap 1 zonder inloggen zelf te proberen, of volg mijn dagelijkse aantekeningen over indie-ontwikkeling op [X (@DongAnyuan)](https://x.com/DongAnyuan).*
>
> *Onafhankelijke verklaring: QFrame 3D is een onafhankelijke softwaretool die compatibel is met QUADRO® modulaire klimrekken. Er is geen band met, sponsoring door of goedkeuring van QUADRO, en er worden geen fysieke speelgoedsets of onderdelen verkocht.*
