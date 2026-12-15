---
sidebar_position: 6
---

# Regelgeving en standaarden

Deze pagina bundelt relevante wet- en regelgeving en standaarden voor MijnServices.
De toepasselijkheid en eventuele verplichtingen kunnen verschillen per dienst en organisatie.

## Relevante wet- en regelgeving

### Single Digital Gateway (SDG)

De Single Digital Gateway maakt overheidsdienstverlening in de EU toegankelijker
voor burgers en bedrijven, ook wanneer zij zaken regelen in een andere lidstaat.
Via [Your Europe](https://europa.eu/youreurope/) krijgen zij toegang tot informatie
over rechten, regels en procedures en tot hulp en ondersteuning. Een aantal
procedures moet volledig digitaal beschikbaar zijn.

De SDG is vastgelegd in de
[Single Digital Gateway-verordening (EU) 2018/1724](https://eur-lex.europa.eu/legal-content/NL/TXT/?uri=CELEX:32018R1724).
Zie ook de [toelichting van Digitale Overheid](https://www.digitaleoverheid.nl/overzicht-van-alle-onderwerpen/europa/single-digital-gateway/).

De SDG is een aandachtspunt voor alle bouwstenen.
Een organisatie die MijnServices inzet, moet voor haar dienstverlening nagaan
welke verplichtingen van toepassing zijn en bij de inrichting daarmee rekening
houden. De verordening schrijft niet voor dat elke dienst of alle informatie in
de eigen taal van de gebruiker beschikbaar moet zijn.

Voor grensoverschrijdende dienstverlening zijn onder meer de volgende bepalingen
relevant:

- **Online procedures:** artikel 6 betreft de procedures uit bijlage II, voor zover
  die in de betrokken lidstaat bestaan. Artikel 13 gaat over grensoverschrijdende
  toegang tot relevante nationale procedures die al online beschikbaar zijn.
- **Taal:** artikelen 10, lid 4, en 13, lid 2, onder a, gaan over de taal van
  respectievelijk procedure-informatie en instructies. Artikel 12 regelt de
  vertaling van bepaalde informatie en instructies naar een voor zoveel mogelijk
  grensoverschrijdende gebruikers begrijpelijke officiële EU-taal. Volgens
  [Digitale Overheid](https://www.digitaleoverheid.nl/overzicht-van-alle-onderwerpen/europa/single-digital-gateway/)
  moet de relevante online informatie in Nederland in het Nederlands en Engels
  beschikbaar zijn. Dit is geen algemene eis om zaakgegevens of besluiten in
  elke eigen taal te vertalen.
- **Bewijsstukken:** artikel 14 betreft de grensoverschrijdende uitwisseling van
  bewijs tussen bevoegde autoriteiten voor bepaalde procedures. Gebruik van het
  technische systeem is in beginsel op uitdrukkelijk verzoek van de gebruiker;
  het is geen algemene verplichting voor gebruikers om bewijs via dit systeem op
  te vragen.

Deze duiding is gebaseerd op de oorspronkelijke verordening, zoals gepubliceerd
bij [artikelen 6](https://www.legislation.gov.uk/eur/2018/1724/article/6/adopted),
[10](https://www.legislation.gov.uk/eur/2018/1724/article/10/adopted),
[12](https://www.legislation.gov.uk/eur/2018/1724/article/12/adopted),
[13](https://www.legislation.gov.uk/eur/2018/1724/article/13/adopted/data.xht) en
[14](https://www.legislation.gov.uk/eur/2018/1724/article/14/adopted). Controleer
de actuele EU-tekst en de toepasselijkheid voor de eigen dienstverlening.

## Standaardenoverzicht

### 1. Informatiemodellen en semantiek

- **[MIM - Metamodel Informatie Modellering](https://docs.geostandaarden.nl/mim/mim/)**  
  Gemeenschappelijk kader voor conceptuele en logische informatiemodellen, met afspraken over objecttypen, kenmerken, relaties en definities.
- **[NL-SBB - Standaard voor het beschrijven van begrippen](https://www.forumstandaardisatie.nl/open-standaarden/nl-sbb)**  
  Standaard voor eenduidige, herbruikbare begripsbeschrijvingen, met begrijpelijke definities en verwijzingen naar hun (juridische) grondslag.

### 2. API-ontwerp en specificaties

- **[Nederlandse API Strategie (NLGov)](https://docs.geostandaarden.nl/api/API-Strategie/)**  
  Het overkoepelende normatieve stelsel voor API's van de Nederlandse overheid, inclusief richtlijnen voor architectuur en levenscyclusbeheer.
- **[REST API Design Rules (ADR)](https://gitdocumentatie.logius.nl/publicatie/api/adr/)**  
  De verplichte ('pas-toe-of-leg-uit') standaard van Forum Standaardisatie voor uniforme, voorspelbare REST API's.
- **[OpenAPI Specification (OAS 3.0 / 3.1)](https://www.forumstandaardisatie.nl/open-standaarden/openapi-specification)**  
  De standaard voor machinaal leesbare en interactieve contractbeschrijvingen van API-endpoints, parameters en DTO's.
- **[CloudEvents (NL GOV profile)](https://logius-standaarden.github.io/NL-GOV-profile-for-CloudEvents/)**  
  Standaard envelopformaat voor het beschrijven van gebeurtenissen (events) en attenderingen bij asynchrone gegevensuitwisseling.

### 3. Beveiliging en toegangscontrole

- **[NL GOV Assurance profile for OAuth 2.0 (v1.1.0)](https://gitdocumentatie.logius.nl/publicatie/api/oauth/)**  
  Standaard voor authenticatie, autorisatie en token exchange bij overheids-API's (zowel machine-to-machine als namens ingelogde burgers/ondernemers).
- **[Digikoppeling Koppelvlakstandaard REST-API (3.0.1)](https://gitdocumentatie.logius.nl/publicatie/dk/restapi/3.0.1/)**  
  Voor betrouwbare en beveiligde gegevensuitwisseling tussen overheidsorganisaties, waar van toepassing.
- **[Federatieve Service Connectiviteit (FSC)](https://fsc-standaard.nl/standaard)**  
  Kaders en afspraken voor veilige service-to-service connectiviteit, routing en auditing tussen federatieve knooppunten (zie ook [Logius FSC documentatie](https://gitdocumentatie.logius.nl/publicatie/fsc/core/)).
