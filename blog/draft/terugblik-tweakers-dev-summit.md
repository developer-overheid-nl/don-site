---
authors: [tom-ootes]
tags: [ai, open-source, community, llm, digitale-soevereiniteit]
image: ../2026/10/img/tweakers-dev-summit-featured.jpg
description: |

draft: true
---

<!-- Idea: write a blogpost which functions as a retrospective on the event, but also as a writeup for what the bottomline of my presentation was back then -->

# Terugblik op mijn praatje @ Tweakers Developers Summit: standaardiseren == samenwerken

<!-- truncate -->

![Tom Ootes op het podium tijdens zijn talk op de Tweakers Developers Summit](./img/tom-ootes-on-stage.jpg)
_Tom Ootes tijdens zijn talk op de Tweakers Developers Summit. Foto: Joni
Israeli._

![Tom Ootes legt zijn verhaal uit aan het publiek](./img/tom-ootes-presenting-1.jpg)
_Tom Ootes tijdens zijn presentatie, gezien vanuit het publiek. Foto: Joni
Israeli._

![Tom Ootes gebaart tijdens zijn presentatie](./img/tom-ootes-presenting-2.jpg)
_Nog een blik op Tom Ootes tijdens zijn talk. Foto: Joni Israeli._

![Het publiek bij de talk van Tom Ootes](./img/tom-ootes-presenting-wide.jpg)
_Het publiek bij de talk, met op de achtergrond het scherm met een QR-code.
Foto: Joni Israeli._

In deze blogpost wil ik graag terugblikken op mijn talk bij de Tweakers Developers Summit 2026. Ik schreef eerder een korte recap over [de talks ik daar zelf bijwoonde](https://developer.overheid.nl/blog/2026/10/29/tweakers-dev-summit-recap). Dit artikel is dus een uitgeschreven versie van de presentatie die ik daar deed.

### Agenda

1. developer.overheid.nl & mijn verhaal bij VWS
2. Het overheidslandschap: eilandjes, maar dezelfde taken
3. Het antwoord: extreem bruikbare tooling
4. Pijler 1, open source: publiccode.yml & een skill
5. Pijler 2, open standaarden: API Design Rules & OAS-Checker
6. Pijler 3, Overheidsbrede services: code.overheid.nl
7. Oproep

## Mijn tijd bij als front-ender bij min-vws
Tijdens de covid-pandemie werkt ik als front-end developer bij het ministerie voor Volksgezondheid. Ik genoot erg van m'n werk; het was van maatschappelijke waarde en technisch uitdagend. Ook was het spannend als we onder grote druk beleidswijzigingen moest doorvoeren. Ook hadden we een aardig front-end team en kon ik makkelijk sparren met collega's.

Het was een mooie tijd. Echter was er wel iets wat me verbaasde en me na verloop van tijd een beetje begon tegen te staan: we documenteerde intern weinig. Per project hadden we natuurlijk wel een README en installatie-details, maar we hadden nergens bijvoorbeeld een interne wiki waar we keuzes maakten over welke back-end talen we kozen, of welke front-endstack.

Deze vraag bleef me bezighouden:

![alt text](./img/niks_centraals.png)

Dus: waarom hebben we als overheid **geen centrale plek** waar je het antwoord krijgt op dat soort vragen? Dat hoeft toch niet elke organisatie in de publieke sector zelf uit te vinden?

### Juist goed: VWS ging zelf ontwikkelen

En niks ten nadele van het ministerie voor Volksgezondheid. In die periode stond het ministerie voor de keuze: aanbesteden en wachten of het heft in eigen hand nemen en zelf gaan samenwerken met professionals die hun vak verstaan: UX'ers, devs en architecten. Dat ze kozen voor dat laatste vind ik een moedige beslissing, en droeg ook bij aan het feit dat er heel snel bruikbare producten konden worden opgeleverd.

## Kwam developer.overheid.nl tegen

Na mijn tijd bij het ministerie ging ik op zoek naar een nieuwe klus. Via de Slack van Code for NL kwam ik developer.overheid.nl tegen. Ik zag hier de oplossing voor voorgaande probleem in; dit zou een full-blown developer portaal moeten worden! Op dat moment was developer.overheid.nl niet meer dan een API-catalogus en een tool om te checken of je voldeed aan de API Design Rules. Ik werd er aangenomen als front-ender. 

![alt text](./img/dev-overheid.png)

### De million dollar question

Hoe maken we de overheid beter op digitaal vlak? Sinds ik bij developer.overheid.nl ben gestart is dit een vraag waarop ik aan het kauwen ben. Ik stuitte op een aantal problemen:

### Het overheidslandschap: eilandjes > 1 ecosysteem

Tijdens mijn werk kwam ik erachter dat overheidsorganisaties eerder functioneren als aparte eilandjes dan als een ecosysteem. Elke organisatie waarmee ik praatte had een andere tech-stack. Ik vond dit niet per se opzienbarend 

### 👥 Dezelfde uitvoeringstaken!

- Woo: openbaarmaking & Woo-verzoeken
- Formulieren & aanvragen
- Inloggen met DigiD / eHerkenning
- Security (HTTPS, etc.)
- Toegankelijke websites (WCAG)

> Echter! Veel taken die organisaties hebben zijn hetzelfde. Neem bijvoorbeeld
> de Woo: dat geldt voor ministeries, gemeentes, provincies, waterschappen en
> ZBO's (UWV, DUO, RDW).
>
> Dus zou het logisch zijn om de software die je bouwt voor deze taken te delen
> met elkaar, en er samen aan te ontwikkelen.
>
> ZOU JE DENKEN!

### Pas toe of leg uit

- Lijst met ~40 open standaarden (Forum Standaardisatie)
- Verplicht bij ICT-inkoop vanaf €50k
- Niet toepassen? Uitleggen in je jaarverslag
- HTTPS/HSTS, DNSSEC, WCAG

> Er ís wel een manier waarop de overheid standaarden afdwingt: de "pas toe of
> leg uit"-lijst van het Forum Standaardisatie. Een lijst van zo'n 40 open
> standaarden. Koop je als overheidsorganisatie ICT in boven de 50.000 euro, dan
> moet je die standaarden toepassen. Doe je dat niet, dan moet je uitleggen
> waarom, in je jaarverslag.
>
> Op de lijst staan dingen die jullie kennen: HTTPS en HSTS, DNSSEC, WCAG voor
> toegankelijkheid, OpenAPI, en de REST API Design Rules, waar ik het straks
> uitgebreid over ga hebben.
>
> Maar: een lijst maakt nog niet dat het ook gebeurt.

### Gedecentraliseerde overheid

- Macht is verdeeld
- Uitvoering bij kleinste organisatie
- Techniek niet op te leggen

> Onze overheid heeft haar macht heel goed verdeeld. De ene uitvoerende
> organisatie heeft in feite weinig te zeggen over de andere. Dit is heel nuttig
> want het zorgt voor stabiliteit, alleen kan je dus geen technische werkwijze
> afdwingen!

### Conclusie: iedereen heeft een eigen strategie

### Het antwoord: **extreem bruikbare** tooling bouwen!

Die echt nuttig is in de praktijk

> [Finn Sword][finn-sword] door normal|studio · [CC BY 4.0][cc-by]
>
> - Dit is de strategie die we sindsdien gevolgd hebben
> - We kunnen niemand echt iets opleggen
> - Daarom tooling bouwen die nuttig is voor developers
> - Een bepaalde use-case goed ondersteunen
> - Dit is ook echt de kern van de filosofie van developer.overheid.nl

[finn-sword]:
  https://sketchfab.com/3d-models/adventure-time-finns-finn-sword-05c32304f93b4287a94d0e4983dc8ddd
[cc-by]: https://creativecommons.org/licenses/by/4.0/

### Pijlers

- 1: Open source samenwerken `NL Design System` `Haven (k8s)`
- 2: Open standaarden `API Design Rules` `HTTPS` `Digitoegankelijk`
- 3: Gedeelde services `code.overheid.nl` `developer.overheid.nl`

### Pijler 1: Open Source samenwerken

- Cultuurverandering
- Vanzelfsprekend voor developers
- Vaak geen ruimte

### Vind het wiel niet opnieuw uit

### 🪄 publiccode.yml

- Metadata-standaard voor open source van de overheid
- In 2018 ontstaan in Italië
- Eén YAML-bestand in de root van je repo
- Makkelijk migreren van git-platform
- Gebruikt door catalogi in 🇮🇹 🇫🇷 🇩🇪 🇳🇱

> Dit is de bron van de Open Source Catalogus die je net zag. Het bestand werkt
> als een vlag: "dit is overheidssoftware, en je mag het hergebruiken". Het is
> machineleesbaar, dus catalogi kunnen het automatisch oppikken.

### Voorbeeld publiccode.yml

```yml
publiccodeYmlVersion: "0.7"
name: don-checker
url: "https://github.com/developer-overheid-nl/don-checker"
softwareType: standalone/other
developmentStatus: stable
platforms: [web, linux]

organisation:
  uri: "https://developer.overheid.nl"
  name: developer.overheid.nl

supports:
  - id: https://gitdocumentatie.logius.nl/publicatie/api/adr/

description:
  nl:
    shortDescription: Controleer je API tegen de API Design Rules
    longDescription: >
      ...
    features:
      - Linter voor OpenAPI-specificaties
      - Te draaien in CI

legal:
  license: EUPL-1.2

maintenance:
  type: internal
  contacts:
    - name: Team developer.overheid.nl

localisation:
  localisationReady: false
  availableLanguages: [nl]
```

> Naam, URL, status, licentie, onderhoud: dat is eigenlijk alles. De
> longDescription is ingekort voor de slide.
>
> Nieuw sinds 0.5: `organisation` (wie publiceert de software, met een URI).
> Nieuw in 0.7: `supports`, welke standaarden/regelgeving de software
> ondersteunt (hier de API Design Rules). Vervangt de landspecifieke secties.

### Repo open source klaarmaken, met een agent skill

```console
tom@developer.overheid.nl:~/mijn-project$ claude plugin marketplace add developer-overheid-nl/skills-marketplace
tom@developer.overheid.nl:~/mijn-project$ claude plugin install developer-overheid-open-source-repo@overheid-plugins
✔ Installed developer-overheid-open-source-repo

tom@developer.overheid.nl:~/mijn-project$ claude
❯ voeg een correcte licentie toe :)

● Skill(developer-overheid-open-source-repo:open-source-repo)
  ⎿ Successfully loaded skill · 16 tools allowed

● Ran 4 shell commands

● Nu de licentie op zijn plek zetten en de repository REUSE-compliant maken.

● Created LICENSE.md (+311 -0)
  ⎿ # Licence
     Copyright © developer.overheid.nl.
     Licensed under the EUPL.
     This project follows the REUSE specification.
```

### Pijler 2: Open Standaarden & tooling

### API Design Rules

- Open Source, iedereen kan meedoen
- HTTP/REST
- OpenAPI Spec
- **Duidelijke instructies** voor LLM's
- Architectuur-standaard
- Voorkomt discussies
- Ook nuttig voor bedrijven!

### Voorbeeld OpenAPI Spec (Swagger)

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "OSS-register API v1",
    "version": "1.0.0",
    "contact": {
      "email": "developer.overheid@geonovum.nl",
      "name": "Team developer.overheid.nl",
      "url": "https://github.com/developer-overheid-nl/don-oss-register/issues"
    },
    "description": "API to access the OSS register of developer.overheid.nl..."
  },
  "servers": [
    {
      "description": "Production",
      "url": "https://api.developer.overheid.nl/oss-register/v1"
    },
    ...
  ],
  "tags": [
    {
      "name": "Repositories",
      "description": "Endpoints for listing and managing repositories."
    },
    ...
  ],
  "paths": {
    "/git-organisations": {...},
    "/repositories/filters": {...},
    "/repositories": {...},
    "/repositories/_search": {...},
    "/repositories/{id}": {...},
    "/organisations": {...},
  }
}
```

### OAS-Checker

### OAS-Checker in je terminal (ook CI/CD)

```console
tom@developer.overheid.nl:~/oss-register$ npx @developer-overheid-nl/don-checker validate \
    --standard adr --input ./openapi.json
Ruleset: adr@2.2.0
Applied rulesets: https://gitdocumentatie.logius.nl/publicatie/api/adr/2.2.0
Diagnostics: 3 (errors 3, warnings 0, info 0, hints 0)

Errors (3)
  1. nlgov:include-major-version-in-uri
     message: Include the major version number in the URI.
     path:    ["servers","0","url"]
     docs:    https://developer.overheid.nl/kennisbank/apis/api-design-rules/hoe-te-voldoen/uri-version
  2. nlgov:paths-kebab-case
     message: /waterKeringen is not kebab-case.
     path:    ["paths","/waterKeringen"]
  3. nlgov:missing-header
     message: Return the full version number in a response header.
     path:    ["paths","/waterKeringen","get","responses","200"]
     docs:    https://developer.overheid.nl/kennisbank/apis/api-design-rules/hoe-te-voldoen/version-header
```

> Dezelfde checker draait ook gewoon in je terminal, zonder installatie: npx en
> gaan. Je geeft aan tegen welke standaard je wil checken, hier de API Design
> Rules, en je OAS-bestand of een URL.
>
> Je krijgt per overtreding de regel, waar in je spec het zit, en een link naar
> de kennisbank met uitleg hoe je eraan voldoet.
>
> En belangrijk: bij errors is de exit code 1. Dus je hangt hem zo in je
> pipeline en je merge request wordt rood. Met --fail-on kun je zelf kiezen of
> warnings ook al falen.

### API Design Rules als skill voor je coding agent

```console
tom@developer.overheid.nl:~/waterkeringen-api$ claude plugin install standaarden@overheid-plugins
✔ Installed standaarden

tom@developer.overheid.nl:~/waterkeringen-api$ claude
❯ ontwerp een API voor waterkeringen, volgens de API Design Rules

● Skill(standaarden:ls-api)
  ⎿ Successfully loaded skill

● Created openapi.yaml (+142 -0)
  ⎿ servers: [{ url: https://api.example.nl/waterkeringen/v1 }]
     paths: /water-keringen/{id}
     headers: API-Version: $ref: static.developer.overheid.nl/adr/components.yaml

● Bash(npx @developer-overheid-nl/don-checker validate --standard adr)
  ⎿ Diagnostics: 0 (errors 0, warnings 0, info 0, hints 0)
```

> En dan de volgende stap: dezelfde regels, maar dan vóórdat je code schrijft.
> In onze skills-marketplace zit een plugin met skills voor de
> Logius-standaarden, waaronder de API Design Rules.
>
> Vraag je coding agent om een API te ontwerpen, en de skill laadt vanzelf. De
> agent kent dan de regels: major versie in de URI, kebab-case paden, de
> API-Version header. En hij hergebruikt de standaardcomponenten via een $ref,
> in plaats van ze zelf te verzinnen.
>
> Daarna draait hij de don-checker zelf, dus hij controleert zijn eigen werk.
> Precies de drie fouten van de vorige slide, maar nu voorkomen in plaats van
> gevonden.
>
> Standaarden als instructies voor je LLM: zo vliegt je agent niet uit de bocht.

### Pijler 3: Overheidsbrede services

- Code.overheid.nl
- Gestandaardiseerde K8s clusters
- Templates/ Golden paths per programmeertaal

> En dan pijler 3: gedeelde services. Het mooiste voorbeeld: code.overheid.nl,
> sinds april 2026 live als soft launch.
>
> Een eigen forge voor de hele overheid, gebouwd op Forgejo: de community-fork
> van Gitea, GPLv3+, beheerd door de non-profit Codeberg e.V. Geen
> enterprise-tier, geen upsell, geen vendor lock-in.
>
> Het draait op eigen overheidsinfrastructuur bij SSC-ICT en is gratis voor elke
> overheidsorganisatie. Een initiatief van het OSPO van BZK, samen met SSC-ICT,
> Opensourcewerken en developer.overheid.nl.
>
> Voor jou als developer voelt het gewoon als GitHub: git push, pull requests,
> issues, code review. De Kiesraad zet er al code op, zoals Abacus.
>
> Toegang is nog beperkt: aanmelden via codeplatform@rijksoverheid.nl.

### code.overheid.nl

Eén git forge voor de hele overheid

```console
$ git push code.overheid.nl:kiesraad/abacus main
✓
```

- **Forgejo** Open source (GPLv3+), geen vendor lock-in
- **Soeverein** Draait op eigen overheidsinfra
- **Eén plek** Issues, PR's en reviews, voor iedereen
- **Netwerkeffect!** Vind, fork en hergebruik elkaars code

### Would you kindly?

- Hang onze tools in je CI (of in je terminal)
- Installeer onze skills in je coding agent
- Draag bij: issues & PR's op GitHub
- Schrijf een gastblog, gebruik de kennisbank
- Kom naar onze meetup op 12 december

> Voor de BioShock-fans onder ons: dit is geen verzoek. … Nee hoor, grapje. Wij
> kunnen niks afdwingen, en daarom bouwen we tooling die je wílt gebruiken.

### Bedankt!

Vragen?

- Slides op https://ootes.io/talks
- 🐘 [@tomootes](https://social.codefor.nl/@tomootes)
- 📬 tom@ootes.io

> Scan de QR-code om je in te schrijven voor de developer.overheid.nl meetup:
> https://opensourcewerken.nl/events/view/8dfe1365-3742-4832-8359-f2efed31126a/developeroverheidnl-meetup-samenbeterbouwen
