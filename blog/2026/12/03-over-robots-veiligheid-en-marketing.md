---
description:
  "Over robots, veiligheid en marketing, hoe ziet de mogelijke toekomst eruit, 
  en wordt 'het' ooit nog beter? "
authors: [jan-klopper]
tags:
  - informatiebeveiliging
  - technische-schuld
  - quality-management
  - ai
image: ./img/feverdream.png
draft: true
---

# Over security, AI-marketing en de toekomst van software

Het zal niemand in de IT, en ondertussen ook daarbuiten, ontgaan zijn: de beveiliging van computers is stuk. Heel erg stuk.

In de afgelopen maanden hebben we gezien en gemerkt wat het betekent als AI-bots, agents en robots, met schijnbaar eindeloos diepe zakken en vrijwel onbeperkte rekenkracht, het creatieve werk van miljoenen programmeurs van de afgelopen veertig jaar doorspitten op zoek naar subtiele foutjes.

![](./img/feverdream.png)
_Over de koortsdroom die AI heet._

<!-- truncate -->

Websites gaan offline, diensten worden gehackt en er is een schijnbaar niet te stoppen stroom aan CVE's. Genummerde kwetsbaarheden, veelal voorzien van een angstaanjagende score en, omdat dat tegenwoordig blijkbaar zo hoort, ook een enge naam en een mooie, gevibecodede website.

- [php2shell](https://php2shell.com/)
- [nginx2root](https://nginx2root.com/)

Het aantal gepubliceerde kwetsbaarheden stijgt in hoog tempo. In november 2026 alleen al werden er ruim 17.000 gepubliceerd, tegenover ongeveer 48.000 in heel 2025. Over de eerste elf maanden van 2026 zien we een stijging van ongeveer 151 procent ten opzichte van dezelfde periode een jaar eerder ([CVE-statistieken](https://cvetodo.com/statistics/cve-surge)).

Dat betekent overigens niet noodzakelijkerwijs dat onze bestaande software plotseling slechter is geworden. We zijn vooral veel beter geworden in het vinden van de fouten die er soms al tientallen jaren in zitten.

Regelmatig betrap ik mezelf erop dat ik me afvraag of het ooit nog beter gaat worden. Of misschien hebben we straks, dankzij diezelfde AI, eindelijk alleen nog maar veilige software? Diezelfde vragen hoor ik bij collega's, gebruikers, maar ook bij mijn niet-technische vrienden en familie.

Dat de toekomst sinds de opkomst van AI geen voorspelbare, rechte weg meer is, mag duidelijk zijn. Toch is het belangrijk om te proberen inzicht te krijgen in hoe die toekomst eruit zou kunnen zien, zeker als het gaat om onze digitale veiligheid.

Laten we beide vragen eens nader bekijken.

## Wordt het ooit nog beter?

'Het' is hier niet heel duidelijk. We kunnen er verschillende dingen mee bedoelen, die ieder hun eigen antwoord kennen.

**Wordt de software ooit nog beter?**

Ja. De software die nu wordt doorgelicht, wordt daadwerkelijk beter van de fixes die daaruit voortkomen. Natuurlijk moeten die updates nog wel tijdig worden uitgerold, maar daarna zijn deze specifieke lekken gedicht. Dat is winst.

**Wordt de stroom aan kwetsbaarheden ooit minder?**

Misschien. We hebben veertig jaar aan opgebouwde technische schuld weg te werken. Mogelijk moeten bepaalde denkwijzen, programmeertalen en architecturen volledig op de schop voordat we daadwerkelijk minder kwetsbaarheden gaan vinden, simpelweg omdat ze er niet meer zijn.

Maar ondertussen staat de ontwikkeling van nieuwe software niet stil.

## Straks hebben we alleen nog maar veilige software, toch?

Of dat daadwerkelijk gaat gebeuren, hangt wat mij betreft af van vier vragen:

- Blijven we dezelfde software gebruiken die we nu scannen en verbeteren?
- Kunnen AI-agents snel genoeg scannen en verbeteren om de toestroom van nieuwe features en code bij te houden?
- Blijft het scannen van software interessant als de digitale kroonjuwelen eenmaal bekeken zijn?
- Is de kwaliteit van nieuwe, door AI gegenereerde code op het gebied van veiligheid daadwerkelijk beter, of zelfs foutloos?

Mijn verwachting is dat we er niet op kunnen rekenen dat het antwoord op deze vragen ja is.

## De wildgroei aan software

Nieuwe programma's maken is nog nooit zo goedkoop geweest. Op basis van bestaande opensourcesoftware, of simpelweg op basis van een wens, kan vrijwel iedereen tegenwoordig in korte tijd een programma produceren dat in zijn of haar behoeften voorziet.

De traditionele route, waarbij wensen en nieuwe functionaliteit worden teruggegeven aan de makers en beheerders van bestaande software, zal blijven bestaan. Maar daarnaast verwacht ik een enorme wildgroei aan varianten, forks en kleine, zelfgemaakte programmaatjes in alle hoeken van onze digitale wereld.

## Excel als parallel

Ik trek hier graag de parallel met de opkomst van Excel. Voordat Excel voor iedere kantoormedewerker beschikbaar was, werden zaken als takenlijstjes, administraties en zelfs facturatie veelal centraal geregeld. Met de komst van Excel ontstonden er in menig organisatie tientallen, zo niet honderden eigen werkwijzen. Vaak leven die alleen op de computer van één of enkele medewerkers.

Met AI kunnen we hetzelfde doen, maar dan met vrijwel iedere denkbare vorm van software.

Waar we vroeger misschien drie grote tekstverwerkers hadden met ieder dertig procent van de markt, en later tien verschillende tekstverwerkers met ieder een paar miljoen gebruikers, verwacht ik dat we straks bij wijze van spreken honderdduizend tekstverwerkers hebben, met ieder duizend gebruikers.

Allemaal net even anders, allemaal met hun eigen code, en daarmee ook met hun eigen kwetsbaarheden en onderhoudsbehoefte.

## De economie van het maken en controleren van software

AI-agents kunnen op zichzelf natuurlijk ontzettend snel code scannen. Maar het maken van nieuwe code of functionaliteit is iets anders dan het volledig doorgronden en valideren daarvan.

Een programma hoeft maar één keer succesvol te werken om aan de directe wens van een gebruiker te voldoen. Om vast te stellen dat het veilig is, moeten we juist ook kijken naar alle situaties waarin het programma zich anders gedraagt dan verwacht.

Het genereren van code kan daarmee aanzienlijk goedkoper zijn dan het vervolgens grondig en herhaaldelijk controleren ervan.

Daarnaast heeft niet iedereen toegang tot dezelfde middelen. De krachtigste modellen voor cybersecurity zijn niet zonder meer publiek beschikbaar. Zo is de toegang tot GPT-6 Cyber van OpenAI beperkt tot een selecte groep geverifieerde partijen, met aanvullende organisatorische en technische veiligheidseisen ([GPT-6 Cyber System Card](https://deploymentsafety.openai.com/gpt-6-cyber)).

Het is dus maar de vraag of onze capaciteit om software te controleren in hetzelfde tempo groeit als onze capaciteit om software te produceren.

## Security als marketinginstrument

En dan misschien wel de belangrijkste vraag: is het scannen van software die door slechts duizend mensen gebruikt wordt voor deze partijen überhaupt interessant?

De code die jij hebt gemaakt om je Excel-sheet eindelijk eens slim te maken, is waarschijnlijk geen marketingwaardig verhaal. De Linux-kernel is dat wel. De publiciteit is de reden dat deze bedrijven op zoek gaan naar CVE's, en er graag mee naar buiten treden. Het liefst met een website die er extreem tech-savvy uitziet. Het levert je veel clicks op, en vervolgens schiet de beurswaarde van je bedrijf omhoog en is het makkelijker om bij de volgende investeringsronde geld op te halen.

Het motief dat wordt gepresenteerd is het veiliger maken van het internet, je kunt je dus afvragen of dat daadwerkelijk het motief is.


## OpenAI: A thousand fewer paths to root
Op 4 november 2026 publiceerde OpenAI het artikel [A thousand fewer paths to root](https://openai.com/index/a-thousand-fewer-paths-to-root/), waarin het bedrijf uitgebreid verslag doet van een grotendeels geautomatiseerd beveiligingsonderzoek naar de Linux-kernel.

Het bedrijf selecteerde ongeveer 2,8 miljoen regels code, oftewel zeven procent van de gehele kernel. Die selectie was niet willekeurig: de onderzoekers richtten zich op code die vanuit een account met beperkte rechten bereikbaar was en vanuit veiligheidsperspectief relevant werd geacht.

Het onderzoek leverde 948 werkende methoden voor lokale privilege-escalatie op, waarbij ook kandidaat-patches werden gegenereerd.

De gerapporteerde API-kosten van deze onderzoeksronde bedroegen ruim 1,2 miljoen dollar.

Als we die kosten voor de onderzochte zeven procent van de kernel simpelweg lineair extrapoleren naar honderd procent, komen we uit op ruim 17 miljoen dollar aan API-kosten. Voor alleen de initiële inhoudelijke codeanalyse zou diezelfde extrapolatie uitkomen op ongeveer 4,5 miljoen dollar.

Dat is nadrukkelijk geen voorspelling van de werkelijke kosten. De resterende code is mogelijk minder relevant vanuit veiligheidsperspectief, waardoor er minder kwetsbaarheden gevalideerd hoeven te worden. Ook zijn API-prijzen niet noodzakelijkerwijs gelijk aan de interne kosten van OpenAI. Daar staat tegenover dat de inzet van menselijke experts, infrastructuur en het uiteindelijke verwerken en uitrollen van patches ook geld kosten.

En dan hebben we het nog steeds over slechts één onderzoeksronde van één softwareproject.

OpenAI deed in juli al een vergelijkbaar onderzoek naar de Linux-kernel. Ook in de eigen publicatie benadrukt het bedrijf dat dergelijke onderzoeken met iedere nieuwe generatie AI-modellen idealiter herhaald worden.

## De CVE-jacht wordt minder interessant

De vraag is vervolgens wie bereid is die investeringen te blijven doen, en of die volgende investering nog dezelfde technische én commerciële waarde oplevert.

Mijn vermoeden is dat die waarde afneemt, om drie redenen.

### 1. De interessantste code is als eerste onderzocht

De volgende zeven procent van de kernel is mogelijk minder interessant dan de eerste zeven procent. Juist omdat bij de eerste selectie bewust gezocht is naar code die vanuit veiligheidsperspectief relevant is.

### 2. Gewenning

Na de zoveelste ernstige kwetsbaarheid treedt er een zekere gewenning op: ook de gemiddelde IT'er is niet meer onder de indruk. De marketingwaarde neemt dus af, want de scoop is niet zo opzienbarend meer.

*We weten het ondertussen wel. Je AI-doosje kan indrukwekkende dingen.*

### 3. Andere terreinen om AI te demonstreren

Er zijn steeds nieuwe terreinen waarop AI-bedrijven kunnen laten zien waartoe hun modellen in staat zijn. Denk bijvoorbeeld aan het oplossen van ingewikkelde wiskundige problemen. Dat biedt weer nieuwe mogelijkheden om het onderscheidend vermogen van hun producten te demonstreren.

Ook concurrentie speelt hierin een rol. Bij nginx2root werd dezelfde kwetsbaarheid onafhankelijk door verschillende partijen gevonden. De betrokken partijen hadden ieder geïnvesteerd in het vinden en onderzoeken ervan, maar moesten de erkenning vervolgens delen.

In hun artikel [Disclosing an Internet Breaker](https://xint.io/blog/nginx2root-disclosure) beschrijven de onderzoekers van Xint niet alleen het verloop van dat onderzoek, maar benoemen ze ook expliciet het belang van naamsbekendheid, investeerders en het aantrekken van klanten.

Een vergelijkbare situatie zagen we eerder bij PHP2Shell, waar volgens [The PHP Foundation](https://thephp.foundation/blog/2026/10/21/todays-php-security-release-and-how-were-strengthening-php-security/) drie partijen onafhankelijk van elkaar dezelfde onderliggende kwetsbaarheid rapporteerden: Calif, Wiz en OpenAI.

Vanuit het perspectief van de individuele onderzoeker zijn dit natuurlijk mooie resultaten. Vanuit het perspectief van onze gezamenlijke digitale veiligheid is het interessant dat er meerdere keren middelen worden ingezet om dezelfde kwetsbaarheid te vinden, terwijl andere software mogelijk helemaal niet onderzocht wordt.

In november kwamen daarnaast verschillende kwetsbaarheden aan het licht in de CGI-module voor Perl. Als ik kijk naar de aard van een aantal van die kwetsbaarheden, valt op dat het gaat om categorieën problemen waarvan we al tientallen jaren weten dat we er rekening mee moeten houden, zoals [HTTP-headerinjectie](https://www.cve.org/CVERecord?id=CVE-2026-120639) en [HTML-injectie](https://osv.dev/vulnerability/CVE-2026-120648).

Was deze software tot dan toe simpelweg niet genoeg een kroonjuweel om die aandacht te rechtvaardigen? We weten het niet, maar het is een interessante vraag.

Dat alles maakt het huidige beveiligingsonderzoek niet minder waardevol. Integendeel. Maar we moeten er niet automatisch van uitgaan dat commerciële partijen, die nu om uiteenlopende redenen investeren in het veiliger maken van onze software, dat ook voor de rest van ons softwarelandschap zullen blijven doen.

Een maatschappelijk relevante investering is immers niet noodzakelijkerwijs een commercieel interessante investering.

## Werkende software is nog geen veilige software

Tot slot wordt de aanwas van nieuwe code vooral gedreven door de vaak heel specifieke functionele wensen van gebruikers.

Gebruikers vragen zelden expliciet om veilige code. Ze willen vooral dat hun probleem wordt opgelost. Daarbij volgen ze veelal alleen het zogenaamde *happy path*: de route waarin alles werkt zoals verwacht.

Traditionele kwaliteitsmaatregelen, zoals softwaretests, een doordachte architectuur en het hergebruik van gevalideerde en actief onderhouden dependencies, worden al snel van ondergeschikt belang als de gebruiker na enkele minuten met de gewenste functionaliteit aan de slag kan.

Daarnaast verdwijnt mogelijk een stukje van het ontwikkelproces dat moeilijk te formaliseren is: de reflectie achteraf.

### Reflectie van de developer achteraf

Ik ken weinig programmeurs die niet ook na het mergen van hun code nog nadenken over de vraag of iets mooier, slimmer of beter had gekund. Soms bedenk je tijdens het koken, of op de fiets naar huis, ineens dat je ergens toch een foutje hebt gemaakt.

Een AI-agent zal dat niet uit zichzelf doen. We kunnen natuurlijk aanvullende controles en periodieke analyses inrichten, maar ook die moeten bewust onderdeel worden gemaakt van het ontwikkelproces.

De enorme aanwas van wijzigingen aan software is ondertussen duidelijk merkbaar op platforms als GitHub. In een [blog over het opschalen van de Git-infrastructuur](https://blog.github.com/engineering/architecture-optimization/building-git-infrastructure-for-agent-scale-development/) beschrijft GitHub hoe ontwikkelaars en agents in september 2026 samen 7,38 miljard commits produceerden, meer dan vijf keer zoveel als een jaar eerder.

Het aantal commits is natuurlijk niet rechtstreeks een maat voor de hoeveelheid nieuwe code, maar het geeft wel een indruk van het tempo waarin softwareontwikkeling verandert.

Is onze capaciteit om al die wijzigingen te beoordelen, te beveiligen en te onderhouden ook met een factor vijf toegenomen?

## Betere software, maar een onveiliger softwarelandschap?

Mijn verwachting is dat we een nauwelijks beheersbare stroom aan nieuwe, beperkt gebruikte en wild verspreide software gaan zien.

Software die vaak onvoldoende gevalideerd is, niet interessant genoeg is voor de partijen die uit goodwill of marketingoverwegingen beveiligingsonderzoek doen, en waarvan we als gebruikers en organisaties niet altijd weten wat erin zit, waar die draait, of zelfs dát we die moeten onderhouden.

Daarmee ontstaat een interessante paradox: individuele softwareproducten kunnen steeds veiliger worden, terwijl het softwarelandschap als geheel juist onveiliger wordt.

## Hoe ziet onze digitale veiligheid er straks uit?

Stel dat de digitale kroonjuwelen over een aantal jaar grotendeels zijn doorgelicht. Waar staan we dan?

Allereerst moeten de gevonden kwetsbaarheden natuurlijk niet alleen worden opgelost, maar moeten de oplossingen ook daadwerkelijk overal worden uitgerold. De realiteit leert dat dit, zelfs bij zeer ernstige kwetsbaarheden, vaak lang duurt. De [PHP2Shell Exposure Tracker van Censys](https://php2shell.censys.com/) en [onderzoek naar het patchgedrag rondom PHP2Shell](https://www.bitsight.com/blog/php2shell-scanning-exploitation-patching) bieden een interessante blik op die werkelijkheid.

Bovendien bestaat het risico dat bij iedere volgende grote kwetsbaarheid de urgentie waarmee we reageren verder afneemt. Hoe vaak kun je als organisatie alle andere werkzaamheden stilleggen om met spoed software te updaten?

Daarnaast blijven de dependencies van die kroonjuwelen over. Een ogenschijnlijk overzichtelijke applicatie als WordPress steunt in de praktijk op een groot aantal onderliggende softwarecomponenten: libraries, PHP, webservers, databases, plugins en andere onderdelen van het besturingssysteem.

WordPress zelf is ongetwijfeld de moeite waard om grondig te onderzoeken, maar krijgen al die onderliggende componenten dezelfde aandacht? En worden ze allemaal nog actief onderhouden door ontwikkelaars die in staat zijn de gevonden kwetsbaarheden op te lossen?

### Duizenden forks

Ondertussen zijn er mogelijk van diezelfde kroonjuwelen alweer duizenden aangepaste varianten in omloop. Het maken van zo'n variant kost tegenwoordig immers nauwelijks tijd. Niemand heeft noodzakelijkerwijs zicht op waar al die varianten draaien, welke versie ze gebruiken en of een patch in het oorspronkelijke project ooit zijn weg vindt naar de aangepaste versies.

En als laatste: een aanvaller heeft een heel andere motivatie dan een AI-bedrijf dat zijn product wil demonstreren.

### Voor een aanvaller is specifieke software interessant 

Voor een aanvaller hoeft software geen kroonjuweel te zijn. Het hoeft niet door miljoenen mensen gebruikt te worden en het vinden van een kwetsbaarheid hoeft geen nieuwswaardig verhaal op te leveren.

Een aanvaller kan zich juist richten op de weinig opvallende, specifieke software die binnen een organisatie wordt gebruikt. Publiek beschikbare informatie, zoals vacatures en cv's van medewerkers, kan daarbij al aanwijzingen geven over de gebruikte technologie.

Waar het voor een commerciële partij nauwelijks interessant is om een programma met duizend gebruikers te onderzoeken, kan het voor een aanvaller bijzonder interessant zijn als één van die duizend gebruikers het beoogde doelwit is.

Als verdediger moeten we in principe al onze software beveiligen. Een aanvaller hoeft maar één kwetsbare applicatie te vinden.

Het goedkoper worden van beveiligingsonderzoek helpt dus beide partijen, maar niet noodzakelijkerwijs in dezelfde mate.

## Dus, wat moeten we nu?

Ik denk dat we vooral een andere richting moeten inslaan.

**Minder code. Minder features. En vooral minder wildgroei.**

Weten welke software we hebben, weten wat de kwaliteit ervan is, weten wie verantwoordelijk is voor het onderhoud en vooral weten waarom we die software überhaupt hebben draaien.

Dat betekent wat mij betreft ook:

- Vaker kiezen voor het hergebruik van bestaande, goed onderhouden software in plaats van voor een eigen variant.
- Nieuwe functionaliteit zoveel mogelijk teruggeven aan het oorspronkelijke project, in plaats van zelf een fork te blijven onderhouden.
- Inzicht hebben in de volledige softwareketen, inclusief de onderliggende dependencies, bijvoorbeeld door middel van een Software Bill of Materials (SBOM).
- Niet alleen budget reserveren voor het ontwikkelen van software, maar ook voor het gedurende de volledige levensduur ervan controleren, beveiligen en onderhouden.
- Software en functionaliteit die we niet meer nodig hebben ook daadwerkelijk verwijderen.

Maar bovenal betekent het dat we kritischer moeten kijken naar de functionaliteit die we nodig hebben en naar de complexiteit die we daarvoor bereid zijn te accepteren.

### Van Wordpress naar statische website

Een WordPress-site offline halen omdat PHP kwetsbaar is, is natuurlijk een krachtig signaal: *wij nemen dit serieus*. Wellicht wordt er zelfs tijdelijk een statische website opgetuigd om de belangrijkste informatie beschikbaar te houden. Maar misschien moeten we onszelf dan ook een andere vraag stellen: waarom was die statische website eigenlijk niet voldoende?

### Is de complexiteit het waard?
Hebben we de oorspronkelijke complexiteit daadwerkelijk nodig? Wegen de extra mogelijkheden op tegen de risico's en de structurele werklast die gepaard gaat met het onderhouden en beveiligen ervan? Of is er een aanzienlijk eenvoudigere oplossing die negentig procent van onze oorspronkelijke doelen bereikt?

Juist binnen de overheid, waar software vaak jarenlang in gebruik blijft en de continuïteit van dienstverlening belangrijk is, zouden we die afweging veel vaker moeten maken.

De opkomst van AI maakt het verleidelijk om steeds meer software te maken, steeds meer functionaliteit toe te voegen en voor ieder probleem een eigen oplossing te bouwen.

Maar dat iets goedkoop is om te maken, betekent nog niet dat het goedkoop is om te bezitten, te onderhouden of te beveiligen.

Misschien is de belangrijkste bijdrage die we de komende jaren als ontwikkelaars kunnen leveren aan onze digitale veiligheid dan ook niet het schrijven van meer of betere code, maar het bewust besluiten om bepaalde code helemaal niet te schrijven.

