---
title: "1.300 unittests op groen, maar de eerste webbetaling bleef hangen: een nachtelijke hotfix en de 'mock-illusie' van AI-programmeren"
date: 2026-12-30T09:30:00+08:00
description: "De eerste echte weborder van QFrame 3D werd stilletjes gemist door een verkeerde enum-waarde in de productie-webhook en een verwisselde geheime sleutel bij de retourcontrole. Na een hotfix om kwart voor zes werd de volgende order binnen drie uur automatisch afgehandeld — een terugblik op zelfgeschreven mock-illusies en vier harde regels voor externe API's."
category: "随笔"
tags: ["Engineering", "Indie-ontwikkeling", "AI Agent"]
lang: nl
translationKey: payment-webhook-mock-illusion-and-first-orders
draft: false
---

Gisteren schreef ik op X nog opgelucht over de eerste betalende onbekende op iOS, en vannacht kreeg ik meteen een stevige les van mijn eigen dertienhonderd "volledig groene" unittests.

In de afgelopen vierentwintig uur kwamen er voor QFrame 3D zowel via de webversie als mobiel meerdere echte betalingen binnen. Op zichzelf prachtig nieuws: de volledige betaalketen op beide platformen draait. Alleen ging het bij de allereerste echte externe bestelling op het web direct mis: **het bedrag was van de gebruiker afgeschreven, maar de betaalde toegang op de site werd niet vrijgegeven en de order bleef in de database op 'in afwachting van betaling' staan.**

Vannacht ontdekte ik de afwijking, zocht de oorzaak uit, zette een hotfix live en activeerde alsnog de toegang voor die eerste webklant. Toen alles achter de rug was, was het ruim kwart voor zes in de ochtend.

Het mooie was: **nog geen drie uur nadat de hotfix op productie stond, kwam de tweede echte webbestelling binnen** — en dit keer liepen de webhook, het bijschrijven van de rechten en de statusovergang vlekkeloos op groen, met directe automatische ontgrendeling zonder enige handmatige ingreep.

Nu de details nog vers zijn, leg ik deze bijna-uitglijder bij onze allereerste weborder volledig vast. De fout zelf was piepklein, maar pijnlijk typerend voor hoe we tegenwoordig met AI code en tests schrijven.

## 1. Twee vangnetten — waarom faalden ze allebei tegelijk?

Bij de betaalintegratie hadden we netjes volgens het boekje **twee vangnetten** ingebouwd:

1. **Het hoofdpad (asynchrone webhook)**: na een geslaagde afschrijving stuurt de betaalgateway actief een ondertekende callback naar onze server, die na handtekeningcontrole de rechten vrijgeeft.
2. **Het vangnet (verificatie bij terugkeer naar de site)**: zodra de gebruiker na betaling wordt teruggestuurd, start de frontend met de retourparameters actief een servercontrole om eventuele webhook-vertraging op te vangen.

In theorie hoefde maar één van de twee te werken om de eerste order probleemloos te verwerken. Toch weigerden in productie allebei de poorten tegelijk een volkomen geldige bestelling.

Na het lezen van de logs en de officiële documentatie bleken de twee oorzaken bijna lachwekkend simpel:

- **Valkuil 1 (verkeerde enum-waarde bij webhook en orderopvraging)**: in de testomgeving gaf het modusveld in de callback van de betaalgateway `"test"` terug. Tijdens het coderen gingen we op de automatische piloot ervan uit dat de productiewaarde vast `"live"` zou heten, en bouwden we een strenge controle in die alles behalve `"test"` en `"live"` als ongeldig weigerde. In echte productie stuurt de gateway echter **`"prod"`**. Een strenge beveiliging tegen het door elkaar halen van omgevingen hield zo 100% van alle echte productiecallbacks buiten de deur.
- **Valkuil 2 (verkeerde sleutel bij retourverificatie)**: volgens de documentatie verifieer je de asynchrone webhook met de Webhook Secret, maar wordt de handtekening van de browser-retourparameters berekend met de API Key. In de code was per ongeluk óók de Webhook Secret aan de retourcontrole meegegeven, waardoor het vangnet in productie eveneens 100% faalde.

Samen ging het om hooguit enkele tientallen regels code. De echte vraag is dan ook niet hoe je twee regels fout kunt schrijven, maar: **in de repository draaien ruim 1.300 unittests en meer dan 150 API-verificatietests die bij elke commit allemaal op groen staan — waarom hield geen enkele test deze twee beginnersfouten tegen?**

## 2. De sluipendste valkuil van AI-programmeren: de zelfgeschreven mock-illusie

Bij het terugkijken besefte ik dat dit vroeger, toen je alles met de hand schreef, minder snel fout liep — als je een betaalprovider aansloot, spelde je noodgedwongen de documentatie door en testte je regel voor regel met echte logs erbij.

Met AI-agents gaat het schrijven van integratiecode razendsnel. Je geeft de opdracht door, en een kwartier later liggen de client-wrapper, handtekeningverificatie, idempotente toestandsmachine én honderden keurige tests klaar. De dekking is hoog en het CI-dashboard kleurt volledig groen.

En precies daar schuilt het gevaar: **wanneer de implementatie én de mocks in de tests uit dezelfde vooropgezette aanname voortkomen, bewijst een groene testsuite alleen dat je code consistent is met je eigen illusie — niet dat ze klopt met de echte buitenwereld.**

Kijk maar naar onze oorspronkelijke tests — ze zagen er voorbeeldig uit:

- De implementatie controleerde `mode === "live"`;
- De test bouwde netjes een nep-productiecallback met `mode: "live"`;
- De implementatie berekende de retourhandtekening met de Webhook Secret;
- De test genereerde de verwachte handtekening op precies dezelfde manier met de Webhook Secret.

Het is alsof je vóór een examen je eigen oefentoets maakt, zelf het antwoordenboekje schrijft, een tien scoort en vol zelfvertrouwen de examenzaal binnenstapt — om vervolgens bij vraag één te ontdekken dat je de opdracht verkeerd had gelezen.

In de sandbox-omgeving heette het veld ook daadwerkelijk `"test"`, dus de hele testcyclus liep als een zonnetje. Dat gaf een vals gevoel van zekerheid dat de betaling volledig was geverifieerd. Pas toen de eerste echte betalende vreemde de productieomgeving binnenstapte, prikte hij in één klap door dat vlies van zelfbedachte mocks heen.

## 3. Vier harde regels die ik uit dit incident meeneem

Nadat de hotfix vannacht live stond, de eerste klant alsnog was geholpen en drie uur later de tweede weborder automatisch en geruisloos werd afgehandeld, heb ik direct alle externe koppelingen aan zowel de web- als mobiele kant nagelopen en vier blijvende engineering-regels vastgelegd:

1. **Nooit externe protocollen raden op gevoel of gewoonte**
   Voor elke externe betaalgateway, webhook, OAuth/OIDC-koppeling, App Store-bon of servernotificatie **gelden uitsluitend het actuele officiële schema, de exacte enum-waarden en de officiële handtekeningformule**. Ook al lijkt `"live"` naast `"test"` nog zo vanzelfsprekend: zolang die string niet letterlijk in de documentatie staat, komt hij de code niet in.
2. **Mocks mogen alleen uit officiële voorbeelden of geanonimiseerde echte data komen**
   In unittests wordt geen callback-JSON meer uit het hoofd in elkaar geknutseld. Bij een nieuwe integratie gebruiken we eerst de officiële voorbeeldpayloads of CLI-triggers; zodra de eerste echte productieaanvraag binnen is, leggen we die geanonimiseerd vast als regressiefixture en gooien we alle handgemaakte nepdata weg.
3. **Actieve alarmering op 'stille fouten' in elke betaalketen**
   Dat we dit binnen enkele uren konden opmerken en herstellen, kwam puur doordat we vooraf monitoring hadden ingericht op afwijkende orders en blijvend openstaande betalingen. Het gevaarlijkste in een betaalketen is geen 500-fout, maar een stilletjes weggeslikte validatiefout waardoor een betalende klant halverwege blijft hangen. Elke mislukte handtekening, afwijkende modus of langdurig openstaande order moet direct een alarm geven — nooit wachten tot een gebruiker mailt.
4. **Onafhankelijke review met vetorecht vóór het mergen**
   Bij elke codewijziging die betalingen, authenticatie of callbacks raakt, controleert de review verplicht twee dingen: staat bij elke enum en sleutel de exacte bron in de officiële documentatie, en dekken de testfixtures echte productievarianten af? Ontbreekt er één, dan gaat de PR direct terug, ongeacht hoeveel groene vinkjes CI toont.

## 4. Tot slot

In de opstartfase gaat bijna elke kleine overwinning gepaard met een koude douche.

Gisteren haalde ik nog opgelucht adem om de eerste betalende onbekende, vannacht zat ik midden in de nacht een productiefout weg te werken. Gelukkig waren we er snel genoeg bij: nog voordat de zon goed op was, had een nieuwe echte bestelling de fix al live bevestigd. Inmiddels werkt de volledige betaalketen op zowel web als mobiel en druppelen de eerste verspreide, maar echte betalingen binnen.

Na meer dan tien jaar programmeren kan ik dus nog steeds struikelen over vier letters: `"live"` versus `"prod"`. Gelukkig gebeurde het vroeg — bij de eerste weborder in plaats van tijdens een piek aan verkeer. Ik leg het hier vast als herinnering voor mezelf én als waarschuwing voor andere indie-ontwikkelaars die met AI versnellen en betalingen aansluiten: **een volledig groene testsuite voelt geweldig, maar in productie tellen uiteindelijk alleen de officiële specificatie en echte datapakketten.**

---

> *Dagelijkse lessen uit indie-ontwikkeling en internationaal bouwen deel ik ook op [X (@DongAnyuan)](https://x.com/DongAnyuan). Deel gerust de vreemdste valkuil die jij bij betalingen of webhooks bent tegengekomen.*
