---
content_type: standaard
tags:
  - "informatiebeveiliging"
title: "Content Security Policy (CSP)"
---

Content Security Policy (CSP) is een webstandaard waarmee een website aan de
browser kenbaar maakt welke inhoud geladen, uitgevoerd en weergegeven mag
worden, en met welke externe diensten een pagina mag communiceren.

Waar HTTPS en HTTP Strict Transport Security (HSTS) de verbinding tussen de
browser en de webserver beschermen, richt CSP zich op wat er vervolgens binnen
de browser gebeurt. CSP vormt onder andere een aanvullende bescherming tegen
*Cross-Site Scripting* (XSS), ongewenste afhankelijkheden, clickjacking en
bepaalde vormen van gegevenslekkage.

CSP is een vorm van *defence in depth*. Het vervangt geen veilige verwerking van
gebruikersinvoer, contextafhankelijke output-escaping, toegangscontrole of het
onderhouden van softwareafhankelijkheden. Een goed ingestelde CSP kan wel
voorkomen dat een andere kwetsbaarheid direct leidt tot het uitvoeren van
ongewenste code in de browser van een bezoeker.

## Actieve en passieve inhoud

Een moderne webpagina bestaat meestal uit meerdere bestanden. Naast het
HTML-document worden bijvoorbeeld JavaScript, afbeeldingen, stylesheets,
lettertypen, video's en gegevens uit API's geladen. Deze bestanden hebben niet
allemaal dezelfde mogelijkheden en veiligheidsrisico's.

Het onderscheid tussen actieve en passieve inhoud hangt niet alleen af van het
bestandstype, maar vooral van de manier waarop de browser het bestand verwerkt.

### Actieve inhoud

Actieve inhoud kan gedrag binnen een webpagina bepalen. Het belangrijkste
voorbeeld is JavaScript. Een script dat vanuit een externe website met een
`<script src="...">`-element wordt geladen, wordt uitgevoerd in de context van
de website die het script opneemt, niet in een geïsoleerde context van de
leverancier van het script.

Zo'n script kan onder andere:

* De inhoud van de pagina lezen en wijzigen.
* Ingevulde formuliergegevens uitlezen, ook voordat het formulier is verstuurd.
* Gegevens uit browseropslag en niet-HttpOnly-cookies lezen.
* Verzoeken uitvoeren namens de ingelogde gebruiker, binnen de geldende
  browserbeperkingen.
* Andere inhoud laden, voor zover de CSP en overige browserregels dat toestaan.
* De werking en presentatie van de applicatie wijzigen.

Het opnemen van extern JavaScript is daarom in feite het toelaten van externe
software tot de beveiligingscontext van de eigen applicatie. HTTPS verandert
niets aan de bevoegdheden die dit script krijgt.

Ook SVG kan actieve inhoud bevatten. Een SVG-bestand is een XML-document dat
onder andere scripts, event handlers en links kan bevatten. Bij inline SVG
(`<svg>` in HTML) of bij het laden als zelfstandig document, bijvoorbeeld via
`<object>` of `<iframe>`, kan dergelijke functionaliteit beschikbaar zijn,
afhankelijk van de context, origin, sandbox en geldende CSP.

Een SVG van een andere origin in een iframe krijgt niet automatisch toegang tot
de bovenliggende pagina: de same-origin policy blijft van toepassing. Dit is
wezenlijk anders dan het opnemen van extern JavaScript met een script-element.

### Passieve inhoud

Afbeeldingen die met `<img>` worden geladen, worden normaal gesproken uitsluitend
als afbeelding verwerkt. Dit geldt ook voor SVG in deze context: browsers
schakelen onder andere scriptuitvoering en het laden van externe bronnen in de
SVG-afbeelding uit. Een JPEG of PNG wordt evenmin als JavaScript uitgevoerd.

Daarom kan het verantwoord zijn om voor afbeeldingen een andere allowlist te
hanteren dan voor scripts. Dit betekent echter niet dat afbeeldingen of andere
passieve inhoud zonder risico zijn.

### Waarom passieve inhoud toch gevaarlijk kan zijn

* **Tracking en privacy:** zodra de browser een externe afbeelding opvraagt,
  kan de externe partij onder andere het IP-adres, het tijdstip, browsergegevens
  en mogelijk verwijzerinformatie ontvangen. Een unieke URL kan een bezoeker
  identificeren, ook zonder cookies. Cookies kunnen worden meegestuurd wanneer
  het browserbeleid dat toestaat.
* **Gegevenslekkage:** wanneer gevoelige gegevens in een URL terechtkomen,
  kunnen deze via een afbeeldingsverzoek naar een externe partij worden gestuurd.
  CSP kan dergelijke uitgaande verzoeken beperken, maar inspecteert de inhoud
  van toegestane URL's niet op persoonsgegevens.
* **Manipulatie:** een externe afbeelding kan zonder wijziging van de eigen
  applicatie worden vervangen door misleidende informatie, een andere QR-code
  of ongewenst beeldmateriaal.
* **Beschikbaarheid:** de externe dienst kan uitvallen, bestanden verwijderen
  of zeer grote bestanden aanbieden, waardoor de pagina slechter functioneert.
* **Kwetsbaarheden in browsers:** ook afbeeldingsdecoders, videodecoders en
  lettertypeparsers kunnen kwetsbaarheden bevatten. Passieve verwerking is geen
  garantie dat een bestand technisch onschadelijk is.
* **Onbedoelde verzoeken:** een afbeelding kan een HTTP GET-verzoek veroorzaken
  naar een endpoint dat ten onrechte een wijziging uitvoert bij een GET-verzoek.
  CSP vervangt daarom geen CSRF-bescherming of correct HTTP-methodengebruik.

Stylesheets bevinden zich tussen deze categorieën. CSS is geen algemeen
uitvoerbare programmeertaal zoals JavaScript, maar kan wel de gebruikersinterface
manipuleren, externe bronnen laden en onder bepaalde omstandigheden informatie
uit een document afleiden en via netwerkverzoeken laten uitlekken.

Bij het beoordelen van een bron moet dus zowel naar de bevoegdheden van het
bestand als naar de gevolgen van het netwerkverzoek worden gekeken.

## Configuratie

CSP wordt bij voorkeur geconfigureerd door het meesturen van een HTTP-header:

```http
Content-Security-Policy: default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none';
```

De header bevat verschillende directives, gescheiden door puntkomma's. Elke
directive beschrijft een afzonderlijk onderdeel van het browserbeleid. Binnen
een bronlijst worden toegestane bronnen door spaties gescheiden.

Bovenstaand voorbeeld staat standaard bronnen van de eigen origin toe, blokkeert
objecten, voorkomt het wijzigen van de basis-URL via `<base>` en voorkomt dat
andere pagina's de applicatie in een frame opnemen. Inline JavaScript en
JavaScript-evaluatie zijn daarbij standaard niet toegestaan.

Dit is een illustratief uitgangspunt, geen universele productieconfiguratie.
Ook de eigen origin kan bijvoorbeeld onbetrouwbare uploads bevatten.

### Directives

| Directive | Functie |
| --- | --- |
| `default-src` | Terugvalwaarde voor fetch-directives waarvoor geen specifiek beleid is ingesteld. |
| `script-src` | JavaScript en scriptuitvoering. |
| `script-src-elem` | Script-elementen. |
| `script-src-attr` | Inline event handlers, zoals `onclick`. |
| `style-src` | Stylesheets en inline CSS. |
| `style-src-elem` | Style- en stylesheet-elementen. |
| `style-src-attr` | Inline style-attributen. |
| `img-src` | Afbeeldingen. |
| `font-src` | Lettertypen. |
| `media-src` | Audio en video. |
| `connect-src` | Onder andere Fetch, XMLHttpRequest, WebSocket, EventSource en sendBeacon. |
| `frame-src` | Documenten die de pagina zelf in frames mag laden. |
| `frame-ancestors` | Welke andere documenten deze pagina in een frame mogen opnemen. |
| `object-src` | Inhoud geladen via object- en embed-elementen. |
| `worker-src` | Bronnen voor webworkers, shared workers en serviceworkers. |
| `manifest-src` | Webapp-manifesten. |
| `base-uri` | Toegestane basis-URL's via het HTML-element `base`. |
| `form-action` | Bestemmingen waarnaar HTML-formulieren mogen worden verstuurd. |
| `upgrade-insecure-requests` | Laat de browser onveilige resource-URL's waar mogelijk als HTTPS opvragen. |
| `report-uri` / `report-to` | Bestemmingen voor meldingen over overtredingen van het beleid. |

Niet alle directives vallen terug op `default-src`. Met name `base-uri`,
`form-action` en `frame-ancestors` moeten afzonderlijk worden ingesteld. Voor
sommige fetch-directives bestaan tussenliggende terugvalregels, bijvoorbeeld
`script-src-elem` naar `script-src` en vervolgens `default-src`.

Een expliciete directive vervangt de terugvalwaarde; de bronlijsten worden
niet bij elkaar opgeteld.

### Bronexpressies

* `'none'`: geen bronnen toegestaan; gebruik dit als enige waarde.
* `'self'`: bronnen van de eigen origin (in het normale HTTPS-geval dezelfde
  combinatie van schema, hostnaam en poort).
* `https://static.example.org`: bronnen op de specifiek genoemde host.
* `https://*.example.org`: alle passende subdomeinen, niet het hoofddomein zelf.
* `https:`: iedere HTTPS-bron, ongeacht wie deze beheert.
* `data:`: inhoud die rechtstreeks in een URL is opgenomen.
* `blob:`: inhoud waarnaar via een lokaal aangemaakte blob-URL wordt verwezen.
* `'nonce-...'`: expliciet toegestane script- of style-elementen.
* `'sha256-...'`, `'sha384-...'`, `'sha512-...'`: expliciet toegestane inhoud
  op basis van een cryptografische hash, waar ondersteund.

Gebruik brede schema's, wildcards, `data:` en `blob:` alleen voor specifieke
directives waarvoor de noodzaak is vastgesteld. Met name bij scripts zijn deze
uitzonderingen onwenselijk.

## Allowlisting van externe bronnen

Het doel van een allowlist is niet om alle bronnen die op dit moment geladen
worden automatisch goed te keuren, maar om uitsluitend de bronnen toe te staan
die noodzakelijk zijn en waarvoor het risico aanvaardbaar is.

### Sta een zo klein mogelijke verzameling bronnen toe

Hanteer het principe van minimale bevoegdheden (*least privilege*):

* Gebruik waar mogelijk `default-src 'none'` en sta per type inhoud alleen
  noodzakelijke bronnen toe.
* Gebruik specifieke hostnamen in plaats van wildcards en volledige domeinbomen.
* Sta een afbeeldingsdienst alleen toe onder `img-src`, niet onder `script-src`
  of `default-src` als daar geen functionele noodzaak voor is.
* Vermijd externe bronnen waar lokale hosting een bruikbaar alternatief is.
* Documenteer per uitzondering het doel, de beheerder en de eigenaar binnen
  de eigen organisatie.
* Verwijder uitzonderingen zodra de afhankelijkheid niet meer gebruikt wordt.

### Vermijd publiek beschrijfbare domeinen

Een domeinnaam op een allowlist is geen bewijs dat alle inhoud op dat domein
betrouwbaar is. Sommige diensten stellen willekeurige gebruikers in staat zelf
bestanden, websites of softwarepakketten te publiceren.

Voorbeelden zijn GitHub Pages (`*.github.io`), publieke package registries zoals
npm (`npmjs.com` en `registry.npmjs.org`), publieke opslagdiensten en CDN's die
willekeurige npm-pakketten of Git-repositories beschikbaar stellen, zoals
`cdn.jsdelivr.net` en `unpkg.com`.

De exacte risico's verschillen per host: een registry biedt niet noodzakelijk
zelf rechtstreeks uitvoerbare JavaScript-bestanden aan, terwijl een CDN dat
wel doet. Het uitgangspunt blijft dat de beheerder van de infrastructuur niet
noodzakelijk de auteur of beheerder van de aangeboden inhoud is.

Een beleid als:

```http
Content-Security-Policy: script-src 'self' https://*.github.io https://cdn.jsdelivr.net;
```

vertrouwt veel meer partijen dan alleen de leveranciers waarvan de applicatie
gebruikmaakt. Wanneer een aanvaller HTML kan injecteren, kan een toegestane
publieke hostingdienst mogelijk worden gebruikt om eigen scripts te laden.

Bij npmjs.com worden vrijwel alle paketten die bekend zijn in het NPM ecosysteem
beschikbaar. Aanvallers kunnen dus via deze route malafide bestanden toch
toegestaan krijgen.

Sta dergelijke gedeelde, publiek beschrijfbare hosts niet generiek toe voor
actieve inhoud. Gebruik bij voorkeur lokaal gehoste bestanden, of expliciete
hashes voor gecontroleerde externe scripts. Beoordeel ook bij passieve inhoud
of externe publicatie, tracking en manipulatie aanvaardbaar zijn.

Dit geldt eveneens voor eigen domeinen waarop gebruikers bestanden kunnen
uploaden. Plaats onbetrouwbare uploads bij voorkeur op een afzonderlijke,
geïsoleerde domeinnaam (en dus origin) zonder toegang tot gevoelige cookies of 
applicatiegegevens.

### Beperkingen van allowlisting op URL-niveau

CSP ondersteunt ook bronnen met een pad, bijvoorbeeld
`https://static.example.org/library/app.js`. Een pad dat eindigt op een slash
kan een hele directory toestaan. Queryparameters vormen geen mechanisme om
versies veilig vast te pinnen. Bovendien wordt de padcomponent bij het volgen
van redirects niet meer op dezelfde manier afgedwongen: het CSP-algoritme
negeert deze bij vervolgverzoeken na een redirect.

Een URL of versienummer bewijst niet welke bytes de server daadwerkelijk
terugstuurt. Een toegestane server kan bovendien kwetsbare scripts, JSONP of
andere ongewenste functionaliteit aanbieden. Een allowlist is daarom nuttig,
maar voor scripts verdient een beleid op basis van expliciet vertrouwde
inhoud of elementen de voorkeur.

## Hashes en Subresource Integrity (SRI)

Cryptografische hashes kunnen worden gebruikt om de toegestane inhoud nauwkeurig
vast te leggen. CSP ondersteunt hiervoor SHA-256, SHA-384 en SHA-512. Deze
algoritmen verschillen onder andere in de lengte van de hash; geen ervan geeft
op zichzelf een oordeel over de veiligheid van de inhoud.

### Hashes voor inline scripts en stylesheets

Een CSP-hash legt de exacte inhoud van een toegestaan inline script of
style-element vast. De browser berekent de hash van de inhoud en vergelijkt
deze met de waarde in de CSP-header.

Bijvoorbeeld voor een script met exact de volgende inhoud:

```html
<script>console.log('hello');</script>
```

kan de hash als volgt worden berekend:

```shell
printf '%s' "console.log('hello');" | openssl dgst -sha256 -binary | openssl base64 -A
```

De uitvoer wordt opgenomen als `'sha256-BASE64WAARDE'` in `script-src`. De
HTML-tags zelf worden niet meegenomen; witruimte en regeleinden in de
scriptinhoud zijn wel relevant. Voor inline CSS geldt een vergelijkbaar
mechanisme via `style-src`.

Hashes zijn met name geschikt voor statische inhoud en kunnen tijdens de build
worden berekend. Normale hashes staan niet automatisch inline event handlers
of style-attributen toe. Daarvoor bestaat de uitzondering `'unsafe-hashes'`,
maar deze kan dezelfde goedgekeurde code ook in een ongewenste context toelaten.
Verplaats dergelijke code daarom bij voorkeur naar reguliere scripts of CSS.

### Subresource Integrity voor externe bestanden

SRI is een afzonderlijke webstandaard waarmee een HTML-element aangeeft welke
exacte inhoud een extern bestand moet hebben. Dit wordt onder andere ondersteund
voor scripts en stylesheets.

```html
<script src="https://static.example.org/library/1.2.3/app.js"
        integrity="sha384-BASE64WAARDE"
        crossorigin="anonymous"></script>
```

`BASE64WAARDE` is hier een placeholder en moet worden vervangen door de hash
van het gecontroleerde bestand. De hash kan bijvoorbeeld worden berekend met:

```shell
openssl dgst -sha384 -binary app.js | openssl base64 -A
```

Bij externe bestanden op een andere origin vereist SRI ook een passende
CORS-configuratie van de leverancier. `crossorigin="anonymous"` voorkomt dat
cross-origin credentials worden meegestuurd, maar maakt het verzoek niet
anoniem voor de ontvangende server.

### De combinatie van CSP en SRI

CSP Level 3 ondersteunt ook het toelaten van externe scripts op basis van een
hash in de CSP, mits het script passende `integrity`-metadata bevat. De geldige
hashwaarden in dat attribuut moeten in de CSP-bronlijst voorkomen. Controleer
browserondersteuning voor de gekozen combinatie.

Een CSP-hash voor externe scripts is dus niet hetzelfde als uitsluitend een
hash opnemen in de HTML. SRI controleert de ontvangen inhoud; CSP bepaalt of
het script überhaupt is toegestaan. Een reguliere host-allowlist naast een
hash is doorgaans een alternatieve toestemming, geen verplichting om voor elk
script op die host SRI te gebruiken.

### Wat hashes wel en niet beschermen

Hashes beschermen tegen onverwachte wijzigingen van het vastgelegde bestand,
bijvoorbeeld na een compromittering van een CDN of een ongeplande wijziging
bij de leverancier. Ze pinnen de inhoud, niet slechts een versienummer.

Hashes beschermen niet tegen:

* Kwetsbaarheden of kwaadaardige code die al aanwezig waren toen de hash werd
  berekend.
* Een gecompromitteerd buildproces dat zowel het bestand als de hash aanpast.
* Een aanvaller die de HTML en, waar nodig, het bijbehorende CSP-beleid kan
  wijzigen.
* Wijzigingen in API-antwoorden of aanvullende bestanden die het goedgekeurde
  script zelf laadt, tenzij die afzonderlijk worden gecontroleerd.
* Tracking of andere privacyrisico's die inherent zijn aan de goedgekeurde code
  of het netwerkverzoek zelf.

### Beschikbaarheid en onderhoud

Als een externe leverancier het bestand wijzigt, zal een browser die de
integriteitscontrole afdwingt het gewijzigde bestand niet uitvoeren of
weergeven. Dat is het bedoelde beveiligingsgedrag (*fail closed*), maar kan
tegelijkertijd leiden tot een gedeeltelijk of volledig onbruikbare website.

Een hash van een URL als `latest.js` is daarom een slechte operationele
combinatie. Gebruik bij voorkeur onveranderlijke, versiegebonden URL's of host
de gecontroleerde bestanden zelf.

Neem wijzigingen van bestanden en hashes gezamenlijk op in het releaseproces.
Controleer nieuwe versies vóór goedkeuring, test de belangrijkste
gebruikersprocessen en bewaak CSP- en SRI-fouten. Een SRI-fout leidt niet
noodzakelijk tot een CSP-melding; aanvullende browsertests en monitoring zijn
nodig. Vernieuw nooit automatisch een hash uitsluitend omdat de externe bron
is gewijzigd: daarmee verdwijnt de controle die de hash juist moest bieden.

## Inline code en dynamische evaluatie

### Waarom `unsafe-inline` onwenselijk is

HTML maakt het mogelijk code rechtstreeks in een document op te nemen, zowel
in script-elementen als in event handlers zoals:

```html
<button onclick="saveForm()">Opslaan</button>
```

Wanneer gebruikersinvoer door een kwetsbaarheid als HTML in de pagina terechtkomt,
kan een aanvaller op dezelfde manier eigen JavaScript proberen toe te voegen.
Met `'unsafe-inline'` onder `script-src` wordt in een beleid zonder effectieve
nonce- of hashbeperking het onderscheid tussen bedoelde en geïnjecteerde inline
code opgeheven.

Verplaats event handlers naar JavaScript-bestanden of expliciet goedgekeurde
script-elementen en registreer ze met `addEventListener`. Geef gegevens door
als gegevens, bijvoorbeeld via correct ge-escapete `data-*`-attributen of een
API, in plaats van gebruikersinvoer in uitvoerbare code te interpoleren.

Voor CSS maakt `'unsafe-inline'` onder `style-src` eveneens ongecontroleerde
inline stijlwijzigingen mogelijk. De gevolgen zijn anders dan bij JavaScript,
maar ook hier verdienen externe stylesheets en expliciete uitzonderingen de
voorkeur.

### Waarom `unsafe-eval` onwenselijk is

`eval()` zet een tekenreeks om in uitvoerbare JavaScript-code. Vergelijkbare
mogelijkheden bestaan via `new Function()` en stringargumenten voor
`setTimeout()` en `setInterval()`.

Het veiligheidsprobleem is dat ook een oorspronkelijk vertrouwd script hiermee
nieuwe, niet vooraf gecontroleerde code kan uitvoeren. Wanneer een aanvaller
de geëvalueerde tekenreeks kan beïnvloeden, kan een fout in de verwerking van
gegevens veranderen in uitvoering van willekeurige code.

`'unsafe-eval'` staat dergelijke evaluatie toe voor scripts in de betreffende
context. Een hash of nonce op het oorspronkelijke script voorkomt dan niet
dat dit script later andere tekenreeksen als code uitvoert. Het blokkeren van
inline code alleen is dus onvoldoende.

Gebruik `JSON.parse()` voor JSON, expliciete functies voor gedrag en
vooraf gecompileerde templates in plaats van codegeneratie tijdens runtime.
Onderzoek ook afhankelijkheden: sommige libraries gebruiken evaluatie alleen
in hun ontwikkelversie.

WebAssembly heeft een afzonderlijke, beperktere uitzondering
`'wasm-unsafe-eval'` voor compilatie van WebAssembly. Gebruik die alleen als
WebAssembly noodzakelijk is; geef niet om die reden ook toestemming voor
algemene JavaScript-evaluatie.

## Nonces

Een nonce (*number used once*) is een willekeurige waarde die de server voor
een HTML-respons genereert. De waarde wordt zowel in de CSP-header als in de
expliciet vertrouwde script- of style-elementen opgenomen.

```http
Content-Security-Policy: script-src 'nonce-WILLEKEURIGEWAARDE'; object-src 'none'; base-uri 'none';
```

```html
<script nonce="WILLEKEURIGEWAARDE" src="/static/app.js"></script>
```

De voorbeeldwaarde is uitsluitend illustratief. Genereer voor iedere nieuwe
HTML-respons een onvoorspelbare waarde met een cryptografisch veilige random
generator, met minimaal 128 bits aan willekeur. Binnen dezelfde respons mogen
meerdere vertrouwde elementen dezelfde nonce gebruiken.

Een nonce geeft toestemming aan een element, niet aan de exacte inhoud van
het bestand. Een extern script met een geldige nonce mag dus ook worden
uitgevoerd als de leverancier het bestand heeft gewijzigd, tenzij bijvoorbeeld
SRI dit verhindert. Ook een script waarin onveilig gebruikersinvoer wordt
geïnterpoleerd, blijft onveilig wanneer het een nonce krijgt.

### Gevolgen voor de backend en infrastructuur

Het genereren van een willekeurige waarde is doorgaans niet de belangrijkste
belasting. De complexiteit ontstaat doordat de CSP-header en de HTML voor
iedere respons dezelfde nieuwe waarde moeten bevatten.

Dit heeft gevolgen voor:

* Templates en middleware: alleen expliciet vertrouwde elementen mogen een
  nonce krijgen. Voeg niet achteraf automatisch een nonce toe aan alle scripts
  in een document, omdat dit ook geïnjecteerde scripts kan goedkeuren.
* Full-page caching en CDN's: een gecachte HTML-pagina met een hergebruikte
  nonce ondermijnt het uitgangspunt van een verse nonce per respons. Header en
  body moeten bovendien gesynchroniseerd blijven.
* Statische hosting: zonder dynamische verwerking is een nieuwe nonce per
  respons niet eenvoudig te realiseren. Hashes zijn hier vaak praktischer.
* Infrastructuur en prestaties: het uitschakelen van gedeelde caching kan meer
  backendverkeer en renderwerk veroorzaken. Edge-verwerking kan een alternatief
  zijn, mits deze veilig en consistent zowel header als HTML aanpast.
* Tests en onderhoud: controleer ook foutpagina's, fragmentcaches, verschillende
  templates en eventuele tussenliggende proxies.

Voor dynamisch gegenereerde applicaties kan een nonce juist eenvoudiger zijn
in het onderhoud dan het voortdurend bijwerken van hashes. Voor statische
applicaties kunnen tijdens de build gegenereerde hashes beter aansluiten bij
de bestaande infrastructuur.

## Strikte CSP en `strict-dynamic`

Een strikte CSP baseert het vertrouwen in scripts primair op nonces of hashes
in plaats van op de hostnaam waar het script vandaan komt.

Met `'strict-dynamic'` wordt het vertrouwen in een goedgekeurd script ook
uitgebreid naar scripts die het dynamisch laadt via daarvoor geschikte,
niet-parser-inserted script-elementen. Dit kan nuttig zijn voor applicaties
met een gecontroleerde scriptloader of dynamische bundels.

```http
Content-Security-Policy: script-src 'nonce-WILLEKEURIGEWAARDE' 'strict-dynamic'; object-src 'none'; base-uri 'none';
```

Browsers die `strict-dynamic` ondersteunen negeren daarbij de gebruikelijke
host- en schema-allowlists en `'self'` voor de relevante scriptcontroles.
Een loader die onbetrouwbare URL's accepteert kan hierdoor alsnog ongewenste
scripts laden. `strict-dynamic` is geen integriteitscontrole van alle geladen
bestanden. Gebruik het alleen als deze delegatie van vertrouwen past bij de
architectuur; voor een vaste verzameling scripts kan een beleid zonder
`strict-dynamic` eenvoudiger en beperkter zijn.

## Meldingen en monitoring

CSP heeft naast het afdwingen van een beleid ook de mogelijkheid overtredingen
te melden. Dit maakt het mogelijk een beleid te introduceren zonder direct de
werking van de applicatie te veranderen.

### Report-Only

Met de volgende header controleert de browser een voorgenomen beleid zonder
bronnen uitsluitend vanwege dat beleid te blokkeren:

```http
Content-Security-Policy-Report-Only: default-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; report-uri /csp-reports;
```

Report-Only biedt op zichzelf geen bescherming tegen de geconstateerde
CSP-overtredingen. Andere browserbeveiliging en eventueel reeds afgedwongen
CSP-beleid blijven wel van toepassing.

Een afgedwongen beleid en een aanvullend Report-Only-beleid kunnen naast
elkaar bestaan. Zo kan een organisatie een bestaand beveiligingsniveau
behouden terwijl een strengere configuratie wordt getest.

### `report-uri` en `report-to`

`report-uri` bevat de URL waarnaar de browser een melding kan sturen bij een
CSP-overtreding. De browser verstuurt hiervoor een HTTP POST met doorgaans het
contenttype `application/csp-report` en een JSON-object.

`report-uri` is in CSP Level 3 vervangen door `report-to`, dat gebruikmaakt
van de Reporting API. Voor dit mechanisme wordt eerst een benoemd endpoint
vastgelegd in de HTTP-header `Reporting-Endpoints`:

```http
Reporting-Endpoints: csp="https://www.example.org/csp-reports"
Content-Security-Policy-Report-Only: default-src 'none'; report-uri /csp-reports; report-to csp;
```

`report-to csp` verwijst naar de naam `csp` in `Reporting-Endpoints`, niet naar
een URL. Browsers die deze directive ondersteunen gebruiken deze in plaats
van `report-uri`. Neem beide directives op zolang ondersteuning van oudere
browsers relevant is. De moderne Reporting API kan meldingen bundelen en
verstuurt JSON met het contenttype `application/reports+json`.

Een melding kan onder andere bevatten:

* De URL van het document waarop de overtreding plaatsvond.
* De geblokkeerde URL of een aanduiding zoals `inline` of `eval`.
* De directive die overtreden werd.
* Het oorspronkelijke beleid en de aanduiding of het werd afgedwongen.
* Indien beschikbaar, het bronbestand en regelnummer.

Het endpoint is een verzamelpunt voor browsermeldingen, niet een dienst die
op afstand besluit of een script uitgevoerd mag worden. De browser beslist
lokaal op basis van het ontvangen beleid; een ontbrekende of onbereikbare
rapportagedienst maakt de afgedwongen CSP niet ongedaan.

### Inrichting van een rapportagedienst

CSP-meldingen zijn onbetrouwbare invoer. Iedereen kan een melding nabootsen,
en browsers kunnen meldingen beperken, uitstellen of helemaal niet versturen.
Het ontbreken van meldingen is daarom geen bewijs dat alle functionaliteit
werkt of dat er geen aanvallen plaatsvinden.

Richt een rapportagedienst als volgt in:

* Ondersteun beide JSON-formaten en valideer structuur en maximale omvang.
* Gebruik rate limiting, deduplicatie en aggregatie om overbelasting te
  voorkomen. Geef bijvoorbeeld HTTP 204 terug bij succesvolle verwerking.
* Behandel alle ontvangen waarden als gegevens en escape deze bij weergave
  in dashboards. Haal gerapporteerde URL's niet automatisch op.
* Houd rekening met browserextensies, verouderde pagina's, scanners en
  daadwerkelijke aanvallen als mogelijke bronnen van meldingen.
* Leg vast wie meldingen opvolgt en hoe regressies en incidenten worden
  onderscheiden.
* Monitor ook de werking en bereikbaarheid van de rapportagedienst zelf.

### Privacy bij rapportage

Meldingen kunnen informatie over bezochte pagina's, interne URL's en
applicatiestructuren bevatten. Browsers beperken sommige gegevens, onder andere
bij cross-origin bronnen, maar dit is geen garantie dat de melding geen
persoonsgegevens bevat.

De optionele bronexpressie `'report-sample'` kan bij bepaalde overtredingen
ook een fragment van de betrokken inline code in de melding opnemen. Gebruik
dit alleen na afweging van de mogelijke gegevenslekkage.

Host rapportage bij voorkeur binnen de eigen beheeromgeving. Minimaliseer
opgeslagen gegevens, verwijder gevoelige URL-parameters waar mogelijk en
hanteer een passende bewaartermijn en toegangscontrole. Beoordeel bij externe
rapportagediensten ook de privacy- en verwerkingsafspraken.

## Stapsgewijze introductie

CSP kan het beste vroeg in het ontwerp worden meegenomen. Bij bestaande
applicaties kan de introductie stapsgewijs plaatsvinden.

### Stap 1: inventariseer de applicatie

Breng in kaart welke scripts, stylesheets, afbeeldingen, fonts, frames,
workers en netwerkverbindingen nodig zijn. Besteed aandacht aan verschillende
gebruikersrollen, authenticatie, foutpagina's, zelden gebruikte functionaliteit
en integraties met andere diensten.

Gebruik de Network- en Console-tabbladen van browserontwikkeltools, maar
combineer deze met broncodeonderzoek. Niet alle functionaliteit wordt tijdens
één bezoek gebruikt.

### Stap 2: bepaal het gewenste beleid

Begin met een minimale configuratie, bijvoorbeeld `default-src 'none'`, en
stel per type inhoud vast welke uitzonderingen noodzakelijk zijn. Stel ook
`base-uri`, `form-action`, `frame-ancestors` en `object-src` expliciet in.

Maak onderscheid tussen noodzakelijke functionaliteit en historische of
ongewenste afhankelijkheden. Kies bewust tussen lokaal gehoste bronnen,
hashes, nonces en specifieke externe bronnen.

### Stap 3: richt rapportage in en activeer Report-Only

Configureer de rapportagedienst en controleer met een bewust veroorzaakte
overtreding of meldingen aankomen. Verstuur vervolgens het gewenste beleid
via `Content-Security-Policy-Report-Only`.

Controleer overtredingen in browsers en in de rapportagedienst. Voeg niet
zonder beoordeling iedere gemelde bron toe aan de allowlist: een melding kan
juist het gevolg zijn van een aanval of ongewenste afhankelijkheid.

### Stap 4: pas de applicatie aan

Verwijder onnodige externe afhankelijkheden, verplaats inline event handlers,
vervang dynamische evaluatie en voorkom brede uitzonderingen. Integreer hashes
in het buildproces of nonces in het renderproces. Onderzoek waar mogelijk
alternatieven voor externe hosting van scripts, fonts en andere bestanden.

### Stap 5: test de functionaliteit en de bescherming

Test niet alleen of de pagina zichtbaar is, maar ook of de belangrijkste
gebruikersprocessen functioneren. Test met representatieve browsers en rollen.
Controleer daarnaast in een testomgeving of ongeautoriseerde inline scripts,
evaluatie, externe bronnen, formulierbestemmingen en framing daadwerkelijk
worden geblokkeerd zodra het beleid wordt afgedwongen.

Een opzettelijk gewijzigde testresource kan worden gebruikt om te controleren
of SRI een integriteitsfout daadwerkelijk afvangt.

### Stap 6: activeer het beleid

Verplaats het geteste beleid naar de `Content-Security-Policy`-header. Begin
zo nodig met een gecontroleerde uitrol, bijvoorbeeld in een testomgeving en
vervolgens voor een beperkt deel van de productieomgeving.

Behoud rapportage, monitor functionele fouten en zorg voor een gecontroleerde
rollback naar een eerder werkend beleid. Een terugval naar volledig uitgeschakelde
CSP of generieke `unsafe-inline`- en `unsafe-eval`-uitzonderingen is onwenselijk.

### Stap 7: onderhoud en verbeter het beleid

Maak CSP onderdeel van het reguliere ontwikkel-, test- en releaseproces.
Gebruik eventueel Report-Only om een volgende aanscherping te testen naast
het reeds afgedwongen beleid. Verwijder verouderde uitzonderingen en beoordeel
nieuwe afhankelijkheden voordat deze in productie worden genomen.

## Voorbeeldconfiguratie

Voor een applicatie waarvan alle bronnen lokaal worden gehost en die geen
inline scripts, inline CSS, frames of workers nodig heeft, kan een beleid er
als volgt uitzien:

```http
Content-Security-Policy: default-src 'none'; script-src 'self'; script-src-attr 'none'; style-src 'self'; style-src-attr 'none'; img-src 'self'; font-src 'self'; connect-src 'self'; frame-src 'none'; worker-src 'none'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; report-uri /csp-reports; report-to csp;
Reporting-Endpoints: csp="https://www.example.org/csp-reports"
```

Dit voorbeeld gaat ervan uit dat alle scripts op de eigen origin betrouwbaar
zijn en dat de genoemde rapportagedienst daadwerkelijk is ingericht. Voor een
strikter beleid kan `script-src 'self'` worden vervangen door expliciete hashes
of een per-respons gegenereerde nonce. Voeg `strict-dynamic` alleen toe wanneer
de applicatie die delegatie nodig heeft.

De HTTP-headers staan hier elk op één regel. In configuratiebestanden kan het
beleid voor leesbaarheid over meerdere regels worden opgebouwd, zolang de
uiteindelijke HTTP-header geldig blijft.

## Toepasbaarheid op websites en API's

CSP is vooral van toepassing op documenten en andere browsercontexten waarin
inhoud wordt verwerkt of uitgevoerd. Een zuivere JSON-API die uitsluitend
gegevens levert, heeft doorgaans minder direct voordeel van een eigen CSP.
Het beleid van de webpagina die de API aanroept bepaalt onder andere via
`connect-src` welke API's deze pagina mag benaderen.

CSP is geen server-side toegangscontrole en vervangt CORS niet. CORS bepaalt
onder welke voorwaarden een browser een cross-origin antwoord beschikbaar
maakt aan JavaScript; CSP beperkt welke bronnen een browsercontext mag
gebruiken. Niet-browserclients hoeven CSP niet af te dwingen.

Voor API's blijven onder andere een correct `Content-Type`,
`X-Content-Type-Options: nosniff`, authenticatie, autorisatie en HTTPS belangrijk.
Wanneer een API ook HTML-documenten levert, bijvoorbeeld documentatie of een
beheerinterface, is een passend CSP-beleid voor die documenten wel relevant.

## Aandachtspunten bij hosting en infrastructuur

* Verstuur CSP als HTTP-responseheader. Een HTML-meta-element ondersteunt niet
  alle mogelijkheden, waaronder Report-Only, `frame-ancestors` en rapportage,
  en geldt pas vanaf het moment dat de browser het element verwerkt.
* Meerdere afgedwongen CSP-headers gelden tegelijkertijd. De browser moet aan
  alle afzonderlijke beleidsregels voldoen; een tweede, ruimer beleid maakt
  een bestaand strenger beleid niet ruimer.
* Controleer de daadwerkelijk ontvangen headers, ook na verwerking door een
  reverse proxy, CDN of ingress. Een header op een scriptbestand alleen legt
  niet het beleid vast voor het HTML-document dat dit script gebruikt.
* Stem CSP af op de applicatie. Een generiek beleid op een reverse proxy kan
  nuttig zijn, maar kan ook conflicteren met applicatiespecifieke nonces en
  hashes. Workers en ingesloten documenten kunnen eigen beleid nodig hebben.
* CSP voorkomt niet iedere uitgaande navigatie of iedere vorm van
  gegevenslekkage. Ook goedgekeurde scripts kunnen schadelijk gedrag vertonen.
* Overweeg Trusted Types als aanvullende bescherming tegen DOM-gebaseerde
  XSS, waar browserondersteuning en applicatiearchitectuur dit toelaten.

## Nederlandse overheid

CSP past binnen de maatregelen voor het veilig ontwikkelen en beheren van
webapplicaties zoals beschreven in de ICT-beveiligingsrichtlijnen voor
webapplicaties van het NCSC. De toepasselijke eisen kunnen verschillen per
organisatie, applicatie en normenkader. Aan deze richtlijntekst wordt geen
algemene wettelijke CSP-verplichting ontleend zoals die specifiek voor HTTPS
en HSTS is beschreven.

Bij overheidswebsites is ook het beperken van externe afhankelijkheden van
belang voor privacy, beschikbaarheid, digitale autonomie en controle over de
softwareketen. Een CSP kan helpen deze keuzes technisch af te dwingen, maar
vervangt de beoordeling van leveranciers en gegevensverwerking niet.

## Validatie

Controleer doorlopend onder andere:

* Wordt een geldig, afgedwongen CSP-beleid meegestuurd op alle relevante
  documentresponsen, inclusief foutpagina's?
* Zijn de afzonderlijke directives effectief en is de terugval via
  `default-src` begrepen?
* Zijn `unsafe-inline`, `unsafe-eval` en brede uitzonderingen voor scripts
  afwezig of aantoonbaar noodzakelijk en gedocumenteerd?
* Zijn publiek beschrijfbare hosts, gebruikersuploads en gedeelde CDN's niet
  generiek vertrouwd voor actieve inhoud?
* Zijn hashes gebaseerd op gecontroleerde bestanden en worden wijzigingen
  gezamenlijk met de applicatie uitgerold?
* Zijn nonces onvoorspelbaar, per respons vers en consistent tussen header
  en HTML, ook bij caching?
* Zijn framing, basis-URL's, formulierbestemmingen en netwerkverbindingen
  voldoende beperkt?
* Is rapportage operationeel, privacybewust ingericht en wordt deze opgevolgd?
* Werkt de applicatie nog correct en worden verboden handelingen daadwerkelijk
  geblokkeerd in representatieve browsers?

## Testen

Voor het onderzoeken en testen van CSP kunnen onder andere de volgende
hulpmiddelen worden gebruikt:

* Browser Developer Tools (Network- en Console-tabbladen).
* [CSP Evaluator](https://csp-evaluator.withgoogle.com/) voor het signaleren van
  bekende zwakheden in een beleid.
* Continue monitoring via een tool als [OpenKAT](https://openkat.nl)
* [Mozilla HTTP Observatory](https://developer.mozilla.org/en-US/observatory)
  voor een algemene beoordeling van HTTP-beveiligingsheaders.
* Geautomatiseerde browsertests in het eigen CI/CD-proces.
* `curl` voor het inspecteren van de werkelijk meegestuurde headers:

```shell
curl -sS -D - -o /dev/null https://www.example.org/
```

Een headercontrole of score alleen is onvoldoende om vast te stellen dat een
CSP effectief is. De veiligheid hangt mede af van de applicatie, de inhoud op
toegestane origins en de manier waarop scripts worden geladen en uitgevoerd.

## Meer informatie

* [W3C – Content Security Policy Level 3](https://www.w3.org/TR/CSP3/)
* [MDN – Content Security Policy (CSP)](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP)
* [MDN – Content Security Policy implementation](https://developer.mozilla.org/en-US/docs/Web/Security/Practical_implementation_guides/CSP)
* [MDN – Content-Security-Policy header](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy)
* [MDN – Subresource Integrity](https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity)
* [MDN – SVG as an image](https://developer.mozilla.org/en-US/docs/Web/SVG/Guides/SVG_as_an_image)
* [MDN – report-to](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/report-to)
* [W3C – Reporting API](https://www.w3.org/TR/reporting-1/)
* [OWASP – Content Security Policy Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html)
* [NCSC – ICT-beveiligingsrichtlijnen voor webapplicaties](https://www.ncsc.nl/webapplicaties/ict-beveiligingsrichtlijnen-webapplicaties)
