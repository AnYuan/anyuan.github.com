---
title: "4K60-wetenschapsvideo's maken met code: van Python Cairo naar Remotion en Blender-raytracing"
date: 2026-12-26T10:00:00+08:00
description: "De evolutie van de videopijplijn achter mijn tweetalige visuele uitlegkanaal Visual Equations: waarom ik traditionele montage en Python Cairo achter me liet, overstapte op Remotion 60fps met deterministische live simulaties, en dit combineerde met transparante rekwisieten en Blender Cycles 4K60-raytracing op on-demand cloud-GPU's."
category: "技术"
tags: ["Remotion", "TypeScript", "Blender", "Indie-ontwikkeling"]
lang: nl
translationKey: visual-equations-programmatic-4k60-video-pipeline
draft: false
---

Toen midden december de webversie en de eerste iPad-versie van QFrame 3D netjes liepen, startte ik een tweetalig visueel uitlegkanaal genaamd **Visual Equations**. Op Bilibili en YouTube publiceer ik daar twee reeksen — *De psychologie van geld* en *AI-frontlinies* — met afleveringen van acht tot tien minuten op `4K 60fps`.

Vrienden vragen me soms of ik in Final Cut of After Effects monteer. Het antwoord is geen van beide: van de camerabeweging in seconde één, tweehonderd marktdeelnemers in een Monte Carlo-simulatie en tweetalige ondertiteling tot de volledig zwarte eindfade en geluidsnormalisatie wordt werkelijk alles door code gegenereerd.

Dat een ontwikkelaar met meer dan tien jaar client- en web-ervaring voor lange video's vasthoudt aan code in plaats van een klassieke tijdlijn, is vooral een onderhoudsrekensom. Het pijnlijkste aan tweetalige uitlegvideo's is niet de eerste keer keyframes zetten, maar het herschrijven en synchroon houden van talen. Eenzelfde scène over de Kelly-formule of het missen van de tien beste beursdagen duurt in het Chinees 14 seconden, maar in natuurlijk gesproken Engels zomaar 17,5 seconden — en alle aslabels en getalnotaties veranderen mee. In een klassiek montageprogramma tweehonderd lagen met de hand verschuiven breekt je na drie afleveringen op. Als de hele video daarentegen een deterministisch, geparametriseerd programma is, sturen audiotimestamps, camerazoom en curvesnelheid zichzelf aan en staat zelfs elke esthetische verfijning als een nette diff in Git.

Alleen lag er tussen "met code een animatie genereren" en "een vloeiende 4K60-aflevering van tien minuten zonder trillingen of PowerPoint-gevoel" een flinke weg: ik heb de pijplijn twee keer volledig opnieuw opgebouwd.

## 1. De eerste generatie (Python + Cairo): waar hij schittert en waar het plafond zit

Voor het allereerste prototype koos ik de lichtste aanpak: **Python + PyCairo / Pillow om frame voor frame PNG-bytestreams te tekenen en via een pipe direct aan `ffmpeg` te voeren**.

Voor losse geometrische uitleg onder de minuut werkt dat heerlijk: geen browser-overhead, en met een paar honderd regels pure functies teken je een vlijmscherpe vertakkende rente-op-rentegrafiek of kansverdeling. Maar zodra een aflevering 8 tot 10 minuten lang wordt en ruim tien verhalende scènes omvat, loop je tegen drie harde plafonds aan:

1. **Handmatige toestandsmachines tussen scènes worden loodzwaar**: een lange video is geen stapel van vijftien losse dia's. Als je in de ene scène dertig jaar S&P 500 tekent en in de volgende scène diezelfde as wilt vastpinnen terwijl je de tien beste beursdagen wegtrekt om het rendement te zien instorten, moet je in een procedureel teken-script zelf een gigantische interpolatiemachine onderhouden vol hardcoded tijdvakken zoals `if 142.4 <= t < 158.0`. Eén ritmewijziging trekt de hele rest scheef.
2. **Tweetalige typografie en rijke opmaak worden broos**: uitlegvideo's zitten vol gemarkeerde citaten, verspringende tabelcijfers en directe labels met achtergrond-halo. In een low-level 2D-API zelf Chinese en Latijnse basislijnen en automatische regelafbreking uitrekenen levert alleen maar kwetsbare lijmcode op.
3. **Subpixel-trillingen op tekst**: zodra je in een langzame 60fps-camerabeweging een tekstlaag vloeiende floating-point verplaatsingen geeft, rondt de raster-fontengine per frame op het pixelraster af en gaan lijnranden subtiel flikkeren — op een groot scherm direct storend.

Na twee proefafleveringen was het duidelijk: voor volwassen typografie en herbruikbare componenten moest de renderbasis terug naar een moderne browserengine. Vanaf aflevering drie verhuisde de hele pijplijn naar **Remotion (React + TypeScript)**.

## 2. Over naar Remotion 60fps: vrije camera, live simulaties en drie regels tegen trillende tekst

Ook in Remotion maakte ik eerst een kleine omweg: in het begin waren de hoofdstukken losse, opeenvolgende `<Sequence>`-blokken met harde overgangen ertussen, wat na vijf minuten alsnog aanvoelde als een bewegende presentatie.

De echte omslag kwam met een **drielagig podium**: onderop een achtergronddoek waarvan de kleurtemperatuur continu met de globale tijdlijn meebeweegt (nooit een witte flits tussen scènes), in het midden het podium met virtuele camera en blijvende objecten over scènes heen, en bovenop op het scherm vastgezette ondertitels en subtiele hoofdstuklabels. Op dat skelet bouwden we drie kernoplossingen.

### 1. Exponentiële zoom in `<CameraRig>` en doorlopende assen

Om het beeld los te weken van het "vastgeschroefd op een statief"-gevoel, bouwden we `<CameraRig>` en `<ParallaxLayer>` in React Context voor vloeiende bewegingen en subtiele dieptewerking.

Daarbij trapten we in een klassieke wiskundige valkuil: **zoom mag je nooit lineair interpoleren**. Als `zoom` lineair van `1×` naar `10×` loopt, verdubbelt het beeld tussen `1` en `2` in één klap, terwijl het tussen `9` en `10` nog maar ongeveer `11%` groeit. Voor het oog schiet de camera eerst naar voren om daarna bijna stil te vallen. Met exponentiële zoom — `startZoom * Math.pow(endZoom / startZoom, ease(p))` — blijft de logaritmische vergroting per frame exact constant. Zoom je dan uit van één crashweek in 2008 naar dertig jaar beurshistorie, dan voelt die schaalverandering volkomen natuurlijk.

Verder beperkten we volledige fades tot hooguit drie keer per aflevering. De rest lossen we op met **doorlopende assen (`<SharedAxisTransition>`)** en **SVG-vormtransformaties**: dezelfde grafiek verandert vloeiend van een lineaire naar een logaritmische y-as, en een toegangskaartje uit de vorige scène vervormt direct naar de instapcurve van de volgende. De visuele draad breekt nergens.

### 2. Deterministische 60fps-simulaties in `<LiveSimulationCanvas>`

Als je kansrekening of beursbubbels uitlegt, overtuigt één vooraf berekende statische lijn maar matig. Laat je tweehonderd deelnemers met verschillende stoploss-grenzen en beleggingshorizonten live tegen elkaar opbieden, dan zie je in één oogopslag hoe een bubbel ontstaat.

Voor deeltjessimulaties in Remotion gelden twee keiharde regels: boven de tachtig bewegende elementen per frame nooit honderden DOM-`<div>`-nodes gebruiken (anders zakt headless Chromium in elkaar onder stijlberekeningen), en **`Math.random()` is overal verboden**. Bij parallelle rendering springen tien of meer workers kriskras naar willekeurige frames; elke niet-deterministische toevalsgenerator zorgt voor een onkijkbaar knipperfestijn.

Onze oplossing is een puur deterministische `<LiveSimulationCanvas>`: een ingebouwde `Mulberry32`-PRNG met vaste seed rekent bij het mounten in één keer via `precompute()` duizenden tijdstappen vooruit in een array met snapshots. Elk willekeurig frame `f` tekenen kost daarna `O(1)` opzoeken en direct op een 2D `<canvas>` zetten. Meerdere CPU-kernen leveren 100% identieke frames op, en je kunt vrij spelen met tijdsverloop: vijftien seconden langzaam de spelregels uitleggen, daarna op tienvoudige snelheid door twintig jaar heen, en op het omslagpunt van een crash automatisch terug naar `0,15×` slow motion.

### 3. Drie vaste regels tegen trillende tekst op 60fps

Zelfs in Chromium vertoonden vroege proefrenders nog lichte trillingen in tekens. Frame-voor-frame inzoomen wees de schuldige aan: **zet nooit tekstnodes in een cameracontainer met continue micro-drift (`microDrift`) of subpixel-rotatie**. Doordat Chromium per frame opnieuw op het pixelraster uitlijnt, verspringt de lijndikte licht. Dat kijkt onrustig én laat de H.264-encoder denken dat er overal hoogfrequente ruis zit, waardoor de bestandsgrootte verdubbelt.

Met drie vaste regels staat de typografie sindsdien zo strak als drukwerk:
- **Camera en tekst ontkoppelen**: alleen grafieken, Canvas-simulaties en achtergronden doen mee aan subtiele beweging; uitlegtekst en schermtitels staan strikt op `0°` op hele pixels verankerd;
- **Vaste cijferbreedte voor lopende getallen**: bedragen, factoren en jaartallen krijgen verplicht `font-variant-numeric: tabular-nums` en een vaste ankerbreedte, zodat getallen niet horizontaal heen en weer schokken;
- **Geen verende overshoot bij binnenkomst**: tekst en aanwijslijnen komen binnen met een strakke cubic ease-out of kritische demping, zonder springerige vering.

## 3. Esthetiek door schrappen en hybride rendering: vectorcode, transparante objecten en Blender-raytracing

Zodra de techniek stond, ging de meeste aandacht in recente afleveringen naar **weglaten**. Vroege beelden hadden nog een te duidelijk "donkere lesdia"-gevoel: boven en onder vaste balken van 150 pixels en overal halftransparante afgeronde tekstvakken. In onze derde stijlgids schrapten we die vaste balken en overbodige vakken volledig: minimaal **55% rustige negatieve ruimte**, ondersteunende elementen in neutrale grijstinten en slechts één accentkleur voor de kernconclusie.

Om dataprecisie en tastbare diepte te combineren, bouwen we elke aflevering op uit drie sporen:

- **Assen, grafieken en getallen blijven `$0` pure vectorcode**: geen enkele beeldgenerator komt ooit in de buurt van statistieken of schaalverdelingen.
- **Tastbare rekwisieten via transparante RGBA-lagen met code-aanwijslijnen**: per aflevering kiezen we twee of drie concrete beeldmetaforen (zoals een stopwatchfiche of een koperen zandloper) als tekst- en schaduwloze RGBA-PNG in `<TransparentPropLayer>`. Alle bijschriften, cijfers en flinterdunne `1,75px`-aanwijslijnen komen puur uit SVG-code in de witruimte, voorzien van een subtiele achtergrond-halo — nul rafelranden en nul vervormde letters.

![Een keyframe uit Remotion waarin de achtergrond met kleurtemperatuur, transparante rekwisieten en strakke code-typografie samenkomen](/images/posts/ve-pipeline-remotion-transparent-props.png)

- **Hoogtepunten met Blender 4.2 Cycles 4K60 hardware-raytracing**: op het emotionele kantelpunt van een aflevering — bijvoorbeeld het contrast tussen een tien jaar opgebouwde eiken-en-koperen berg van samengestelde rente en een plotselinge obsidiaan-afgrond van een crash — stuurt een Python-script headless Blender aan om echte financiële reeksen om te zetten in een 3D-datasculptuur. Cycles rendert op de GPU een enkel shot van 5 seconden op `4K 60fps` met ondiepe scherptediepte als documentaire-tussenshot — bewust één keer per aflevering, nooit als drukke achtergrond achter een 2D-grafiek.

![Een 3D-datasculptuur gerenderd met Blender 4.2 Cycles in 4K60 hardware-raytracing als hoogtepunt in de video](/images/posts/ve-pipeline-blender-cycles-sculpture.png)

## 4. On-demand cloud-GPU's en op de milliseconde nauwkeurige audio-afwerking

Een aflevering van tien minuten op `4K 60fps` telt **36.000 frames**. Met zowel een Chinese als Engelse versie plus Cycles-raytracing zou mijn werklaptop de hele nacht staan blazen en overdag stroperig worden. Daarom splitsen we de eindmontage op in lokale proefcontrole en on-demand cloud-GPU's:

1. **Lokaal vooraf controleren**: voordat we tienduizenden frames renderen, spuugt de machine lokaal in een paar seconden 8 kernframes en een `200px`-telefoonthumbnail uit om lay-out en transparante randen met eigen ogen goed te keuren — nooit blind 4K renderen met foutjes erin.
2. **Audio en beeld op de milliseconde gelijk**: in `<AudioBeatSync>` compenseren we subtiele fysieke geluiden (zoals schuivend papier of krijt op een bord) voor hun piekaanloop en zo'n `43ms` AAC-opwarmvertraging. Precies `0,4 seconde` vóór een kerncijfer valt de achtergrondmuziek stil voor extra spanning.
3. **Cloud-GPU starten, renderen en direct uitschakelen**: het definitieve pakket gaat naar een on-demand cloud-GPU voor parallelle 4K60-rendering, raytracing en `-14 LUFS` loudness-normalisatie. Na automatische controle met `ffprobe` op framerate, duur en een volledig zwart eindframe komt de master terug en schakelt de server direct uit.

Achteraf gezien werkt deze videopijplijn precies zoals goede softwareontwikkeling: haal foutgevoelig handwerk weg door het vast te leggen in deterministische componenten en automatische controles, zodat alle aandacht kan gaan naar het eerlijk en helder vertellen van een lastig idee.

---

> *Benieuwd naar visuele uitleg over kansrekening, geldpsychologie en AI? Bekijk mijn tweetalige kanaal [Visual Equations (@VisualEquations)](https://www.youtube.com/@VisualEquations), of praat gerust verder over video's bouwen met code op [X (@DongAnyuan)](https://x.com/DongAnyuan).*
