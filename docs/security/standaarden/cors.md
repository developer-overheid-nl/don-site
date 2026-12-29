---
content_type: standaard
tags:
  - "informatiebeveiliging"
title: "Cross-Origin Resource Sharing (CORS)"
---

Cross-Origin Resource Sharing (CORS) is een mechanisme waarmee een webserver
aan de browser kenbaar maakt welke andere webapplicaties toegang mogen krijgen
tot de antwoorden die de server terugstuurt. Daarnaast kan de server aangeven
welke HTTP-methoden en requestheaders deze applicaties bij bepaalde
cross-origin verzoeken mogen gebruiken.

CORS wordt vaak beschouwd als een beveiligingsmaatregel die moet worden
ingeschakeld. In werkelijkheid is de beveiliging er al: browsers passen
standaard de *same-origin policy* toe. Met CORS kan een server weloverwogen
uitzonderingen op die beveiliging maken.

Een ontbrekende CORS-header is daarom niet noodzakelijk een tekortkoming.
Een te ruime CORS-configuratie kan dat wel zijn.
Vanwege deze 'atijd aan' situatie grijpen ontwikkelaars helaas vaker dan eens 
naar te ruime oplossingen als zij zich op productie geconfronteerd zien met een
foutmelding die er op ontwikkeling niet was.

## De same-origin policy

Een browser kan meerdere webapplicaties tegelijkertijd uitvoeren. Een gebruiker
kan bijvoorbeeld bij een overheidsdienst ingelogd zijn, terwijl in een ander
tabblad een willekeurige website is geopend.

JavaScript dat op die willekeurige website wordt uitgevoerd, mag niet zomaar
gegevens uit de overheidsdienst uitlezen. Zonder deze beperking zou het bezoeken
van een website voldoende kunnen zijn om gegevens uit andere, reeds geopende
of ingelogde applicaties op te vragen.

De *same-origin policy* is een van de fundamentele beveiligingsmechanismen
van het webplatform. De browser scheidt de beveiligingscontexten van
verschillende origins, in sommige browsers zelfs in losse sandboxes.

### Wat is een origin?

Een origin bestaat in het normale HTTP(S)-geval uit een combinatie van:

* Het schema, bijvoorbeeld `https` of `http`.
* De hostnaam.
* De poort, waarbij de standaardpoort van het schema impliciet mag zijn.

Een pad of queryparameter maakt geen deel uit van de origin.

Vanuit een webpagina op `https://www.example.org` gezien:

| URL | Zelfde origin? | Toelichting |
| --- | --- | --- |
| `https://www.example.org/api/data` | Ja | Alleen het pad verschilt. |
| `https://www.example.org:443/api/data` | Ja | 443 is de standaardpoort voor HTTPS. |
| `https://api.example.org/data` | Nee | Andere hostnaam. |
| `https://www.example.org:8443/data` | Nee | Andere poort. |
| `http://www.example.org/api/data` | Nee | Ander schema. |
| `https://example.org` | Nee | Andere hostnaam. |

Of de hostnamen verwijzen naar hetzelfde IP-adres, dezelfde server of dezelfde
organisatie doet er voor deze vergelijking niet toe.

Ook *same-site* is niet hetzelfde als *same-origin*. Twee HTTPS-hostnamen onder
hetzelfde registreerbare domein, zoals `www.example.org` en `api.example.org`,
zijn doorgaans same-site, maar niet same-origin. Dit onderscheid is onder meer
van belang voor de `SameSite`-eigenschap van cookies: een cookie kan bij een
same-site cross-origin verzoek worden meegestuurd, terwijl JavaScript het
antwoord zonder passende CORS-toestemming niet mag lezen.

## Verzoeken uitvoeren en antwoorden lezen

De same-origin policy voorkomt niet dat een browser in alle gevallen een
verzoek naar een andere origin uitvoert. Het web is van oudsher gebaseerd op
het kunnen verwijzen naar en laden van bronnen op andere websites.

Een webpagina kan bijvoorbeeld:

* Een afbeelding van een andere website laden.
* Een formulier naar een andere website versturen.
* De gebruiker naar een andere website laten navigeren.
* Onder bepaalde voorwaarden externe scripts en stylesheets opnemen.
* Met JavaScript een cross-origin verzoek initiëren.

De browser beperkt vervolgens wat de aanroepende pagina met het antwoord kan
doen. Een afbeelding kan bijvoorbeeld worden weergegeven zonder dat de pixels
zomaar via een canvas uitgelezen mogen worden. Een cross-origin iframe kan
zichtbaar zijn zonder dat de bovenliggende pagina zijn DOM mag uitlezen.

CORS biedt een gestandaardiseerde manier om bepaalde vormen van toegang tot
cross-origin antwoorden expliciet mogelijk te maken, bijvoorbeeld via
`fetch()` en `XMLHttpRequest`.

Voor bepaalde cross-origin verzoeken moet de browser bovendien vooraf
toestemming vragen voordat hij het daadwerkelijke verzoek uitvoert. Dit heet
een *preflight request* en leggen we verder op uit.

### Een CORS-fout betekent niet dat het verzoek niet is uitgevoerd

In veel gevallen voert de browser het HTTP-verzoek gewoon uit. De webserver
ontvangt en verwerkt het verzoek en stuurt een antwoord terug. Pas bij het
verwerken van dat antwoord stelt de browser vast dat de aanroepende pagina
het antwoord niet mag lezen.

De JavaScript-code krijgt dan bijvoorbeeld een netwerkfout en de
ontwikkelaarstools tonen een CORS-melding, ook wanneer de server feitelijk met
`200 OK` heeft geantwoord.

Als het verzoek een wijziging in de database heeft veroorzaakt, wordt die
wijziging niet teruggedraaid door de browser. 
(Dit soort aanvallen noemen we doorgaans Cross side request forgery kortweg 
XSRF of CSRF, welke hun eigen oplossing kennen)

Bij een verzoek waarvoor een preflight vereist is, kan het juist zo zijn
dat de browser alleen het voorafgaande OPTIONS-verzoek heeft verstuurd,
en het daadwerkelijke verzoek achterwege laat.

Het onderscheid tussen **een verzoek mogen versturen** en **een antwoord
mogen uitlezen** is essentieel bij het begrijpen van CORS.

## Browsercredentials en drive-by-verzoeken

Een gebruiker hoeft niet op een kwaadaardige knop te klikken of zijn
inloggegevens aan een aanvaller te verstrekken voordat een website probeert
verzoeken namens hem uit te voeren. Het uitvoeren van JavaScript bij het
openen van een pagina kan voldoende zijn.

De browser beschikt mogelijk al over:

* Sessiecookies voor een andere applicatie.
* Eerder gebruikte HTTP-authenticatiegegevens, zoals Basic Authentication.
* Een TLS-clientcertificaat.

Afhankelijk van het type verzoek, de instellingen van de browser en het
cookie- en authenticatiebeleid kunnen dergelijke credentials bij het verzoek
naar de andere applicatie worden gebruikt.

Stel dat de gebruiker is ingelogd bij `https://portaal.example.org`, waar een
API op `/api/profiel` gegevens van de ingelogde gebruiker teruggeeft.

Een website op een andere origin kan proberen deze API via de browser van de
gebruiker aan te roepen als deze bezoeker de aanvallende site bezoekt. 
Als de browser daarbij geldige sessiegegevens meestuurt (wat normaliter zo is), 
kan de API het profiel van die gebruiker teruggeven, de gebruiker is immers 
ingelogd. De same-origin policy voorkomt standaard dat de aanvallende website 
het antwoord kan uitlezen en dus de gebruikers-informatie kan stelen.

Een te ruime CORS-configuratie kan die laatste bescherming wegnemen.

Dit geldt ook voor informatie die alleen vanuit de netwerkomgeving van de
gebruiker bereikbaar is, zoals een intranet of een lokale dienst. De browser
bevindt zich mogelijk op een plek waar de server van de aanvaller niet bij
kan. De browser kan aanvullende beperkingen op toegang tot lokale netwerken
afdwingen; die zijn geen vervanging voor toegangscontrole op de dienst zelf.

### Cookies en CORS zijn afzonderlijke mechanismen

De `credentials`-optie van Fetch bepaalt mede of de browser automatisch
credentials mag gebruiken:

| Waarde | Betekenis |
| --- | --- |
| `omit` | Geen automatisch meegestuurde credentials gebruiken. |
| `same-origin` | Alleen automatisch credentials gebruiken bij same-origin verzoeken; dit is de standaardwaarde van Fetch. |
| `include` | Ook bij cross-origin verzoeken automatisch credentials mogen gebruiken. |

Bijvoorbeeld voor een frontend die bewust gebruikmaakt van een sessie op
een afzonderlijke API-origin:

```javascript
fetch("https://api.example.org/profiel", {
    credentials: "include"
});
```

Dit is geen garantie dat er daadwerkelijk cookies worden meegestuurd.
Cookie-instellingen zoals `Domain`, `Path`, `Secure`, `SameSite` en eventuele
browserbeperkingen voor third-party cookies blijven van toepassing.

`HttpOnly` voorkomt dat JavaScript de waarde van een cookie rechtstreeks
uitleest, maar voorkomt niet dat de browser de cookie bij een HTTP-verzoek
gebruikt.

Een expliciet door JavaScript meegegeven `Authorization`-header, bijvoorbeeld
met een bearer token, is een afzonderlijk geval: deze wordt niet automatisch
uit de cookieopslag gehaald en wordt ook niet door `credentials: "omit"`
uit het verzoek verwijderd.

## Configuratie

CORS maakt gebruik van een combinatie van HTTP-requestheaders en
HTTP-responseheaders. De browser stuurt bij een CORS-verzoek onder meer de
origin van de aanroepende pagina mee.

Een verzoek vanuit `https://www.example.org` naar `https://api.example.org`
kan er vereenvoudigd als volgt uitzien:

```http
GET /api/data HTTP/1.1
Host: api.example.org
Origin: https://www.example.org
```

De API kan in het antwoord expliciet toestemming geven:

```http
HTTP/1.1 200 OK
Content-Type: application/json
Access-Control-Allow-Origin: https://www.example.org
Vary: Origin
```

De waarde van `Origin` heeft betrekking op de aanroepende webapplicatie,
niet op de bestemming van het HTTP-verzoek. De `Host`-header geeft in dit
voorbeeld juist de bestemming aan.

Wanneer het antwoord ook gedeeld mag worden bij verzoeken waarvan de
credentials-modus `include` is, is daarnaast nodig:

```http
Access-Control-Allow-Credentials: true
```

Gebruik deze header alleen wanneer deze vorm van toegang daadwerkelijk nodig
is. De header geeft geen opdracht aan de browser om cookies mee te sturen
en is geen vervanging voor authenticatie of autorisatie.

### Responseheaders

| Header | Functie |
| --- | --- |
| `Access-Control-Allow-Origin` | Welke origin het antwoord mag uitlezen. |
| `Access-Control-Allow-Credentials` | Of het antwoord ook toegankelijk mag zijn bij een verzoek met credentials-modus `include`. De geldige toestemmingswaarde is `true`; laat de header weg als deze toestemming niet nodig is. |
| `Access-Control-Allow-Methods` | Welke HTTP-methoden bij een preflight worden toegestaan. |
| `Access-Control-Allow-Headers` | Welke niet-safelisted requestheaders bij een preflight worden toegestaan. |
| `Access-Control-Expose-Headers` | Welke aanvullende responseheaders JavaScript mag uitlezen. |
| `Access-Control-Max-Age` | Hoe lang de browser preflighttoestemmingen mag cachen, in seconden. |

Zonder `Access-Control-Expose-Headers` zijn bij een geslaagd CORS-verzoek
alleen de standaard vrijgegeven responseheaders, zoals `Content-Type` en
`Cache-Control`, toegankelijk voor JavaScript. Een aanvullende header zoals
`X-Request-ID` moet afzonderlijk worden vrijgegeven als de frontend deze
nodig heeft. Een verboden responseheader zoals `Set-Cookie` wordt niet alsnog
leesbaar door deze op te nemen in `Access-Control-Expose-Headers`.

## Preflight requests (OPTIONS)

Niet alle HTTP-verzoeken hebben dezelfde mogelijkheden. Een traditioneel
HTML-formulier of een afbeelding kon al lang voordat CORS bestond een
cross-origin verzoek veroorzaken. Servers moesten dus al bestand zijn tegen
dergelijke verzoeken.

Wanneer JavaScript gebruik wil maken van mogelijkheden die verder gaan
dan deze historische mogelijkheden, vraagt de browser in veel gevallen eerst
toestemming aan de ontvangende server met een HTTP OPTIONS-verzoek.

Verzoeken die aan de voorwaarden van de *CORS safelist* voldoen, hebben
doorgaans geen preflight nodig. Het gaat onder andere om GET, HEAD en POST
met uitsluitend toegestane requestheaders en, indien aanwezig, een passend
contenttype:

* `application/x-www-form-urlencoded`
* `multipart/form-data`
* `text/plain`

Er gelden ook beperkingen op headerwaarden en bepaalde andere
verzoekeigenschappen. Een POST met `Content-Type: application/json`,
een DELETE-verzoek of een verzoek met een expliciete
`Authorization`-header vereist doorgaans wel een preflight bij cross-origin
gebruik.

### Voorbeeld

Een frontend wil als ingelogde gebruiker een JSON-verzoek uitvoeren naar
een API, met een afzonderlijke CSRF-header. Voordat dit verzoek wordt
uitgevoerd, vraagt de browser toestemming:

```http
OPTIONS /api/voorkeuren HTTP/1.1
Host: api.example.org
Origin: https://www.example.org
Access-Control-Request-Method: POST
Access-Control-Request-Headers: content-type, x-csrf-token
```

De API controleert of deze combinatie van endpoint, origin, methode en
headers is toegestaan. Als dat het geval is, kan de API antwoorden met:

```http
HTTP/1.1 204 No Content
Access-Control-Allow-Origin: https://www.example.org
Access-Control-Allow-Credentials: true
Access-Control-Allow-Methods: POST
Access-Control-Allow-Headers: Content-Type, X-CSRF-Token
Access-Control-Max-Age: 300
Vary: Origin, Access-Control-Request-Method, Access-Control-Request-Headers
```

De browser kan vervolgens het daadwerkelijke POST-verzoek versturen.

De server moet bij dat POST-verzoek opnieuw de geldende toegangscontroles
uitvoeren: de gebruiker authenticeren, de bevoegdheid tot de handeling
controleren, de CSRF-bescherming toepassen en de invoer valideren.
Ook het daadwerkelijke antwoord moet passende CORS-headers bevatten om door
JavaScript gelezen te mogen worden.

Een succesvolle preflight is geen bewijs dat een gebruiker is ingelogd,
dat hij toegang heeft tot de gevraagde gegevens of dat het verzoek zelf
geldig is. Het is toestemming voor de browser om een bepaald type
cross-origin verzoek te proberen.

De reguliere HTTP-header `Allow`, die eveneens bij OPTIONS kan worden
gebruikt, vervangt de CORS-headers niet.

### Preflight en Basic Authentication

Een CORS-preflight wordt volgens de Fetch-standaard uitgevoerd zonder de
credentials voor de andere origin. Bij een preflight hoort de browser dus
geen sessiecookie of HTTP Basic Authentication-gegevens mee te sturen.
Er bestaan implementatieafwijkingen rond TLS-clientcertificaten; baseer de
werking van de applicatie daar niet op.

Er ontstaat een probleem wanneer een endpoint, webserver of reverse proxy
al voor het OPTIONS-verzoek geldige gebruikerscredentials vereist.

Bijvoorbeeld:

```http
HTTP/1.1 401 Unauthorized
WWW-Authenticate: Basic realm="API"
```

De browser moet eerst toestemming krijgen om het daadwerkelijke verzoek met
credentials te versturen, maar de server verlangt diezelfde credentials al
voordat hij toestemming wil geven. De preflight mislukt, waardoor de browser
het daadwerkelijke verzoek niet uitvoert.

Ook bij een expliciet door de frontend ingestelde Basic- of
Bearer-`Authorization`-header bevat de preflight de naam van die header,
niet de waarde:

```http
Access-Control-Request-Headers: authorization
```

De oplossing is niet om de authenticatie voor de API uit te schakelen, maar
om de CORS-preflight vóór de gebruikersauthenticatie af te handelen.

* Beantwoord geldige preflightverzoeken zonder gebruikerscredentials.
* Controleer de origin, het endpoint, de aangevraagde methode en de headers
  tegen de CORS-configuratie.
* Geef geen gebruikersgegevens terug in het OPTIONS-antwoord en voer geen
  wijzigingen uit.
* Vermeld `Authorization` expliciet in `Access-Control-Allow-Headers` als
  deze header is toegestaan. De wildcard `*` volstaat hiervoor niet.
* Handhaaf Basic Authentication of andere authenticatie en autorisatie
  onverminderd op het daadwerkelijke verzoek.
* Gebruik bij benodigde browsercredentials daarnaast een expliciete
  `Access-Control-Allow-Origin` en `Access-Control-Allow-Credentials: true`.

Dit aandachtspunt geldt ook voor authenticatie die door een gateway,
authenticatiemiddleware of reverse proxy wordt afgedwongen. De preflight
moet die laag kunnen passeren of daar gecontroleerd worden afgehandeld,
zonder een generieke vrijstelling voor andere verzoeken te creëren.

Basic Authentication is dus niet principieel onverenigbaar met CORS;
authenticatie verplicht stellen voor de preflight zelf is het probleem.

### Caching van preflightverzoeken

Een preflight betekent een extra netwerkverzoek. De browser kan een eerder
verkregen toestemming hergebruiken op basis van zijn aparte preflightcache.
Met `Access-Control-Max-Age` kan de server aangeven hoe lang die toestemming
mag worden bewaard. Browsers kunnen zelf een lagere maximumduur hanteren.

Een lange cacheduur vermindert netwerkverkeer, maar kan ertoe leiden dat een
wijziging van het beleid niet onmiddellijk verhindert dat een eerder
toegestaan verzoek wordt verstuurd. De toegangscontrole op de server blijft
daarom altijd leidend.

Wanneer een tussenliggende cache OPTIONS-antwoorden opslaat, moet ook die
rekening houden met de requestheaders waarop het antwoord varieert.

## Wanneer is CORS nodig?

De eerste vraag is niet welke CORS-headers een endpoint moet hebben, maar
of een webapplicatie op een andere origin het antwoord überhaupt moet
kunnen lezen.

### Openbare informatie en statische bestanden

Denk aan een gepubliceerde dataset, een openbaar lettertype, een logo of
een statisch JavaScript-bestand dat voor alle gebruikers identiek is en
zonder authenticatie vanaf het internet kan worden opgehaald.

Een aanvaller kan deze informatie al rechtstreeks opvragen. De browser
van een slachtoffer biedt hem geen aanvullende toegang tot de inhoud.

Voor de vertrouwelijkheid van die informatie is een beperking van
cross-origin uitlezen daarom niet noodzakelijk. Wanneer de bestanden bedoeld
zijn voor hergebruik in andere webapplicaties, kan een open CORS-beleid
passend zijn:

```http
Access-Control-Allow-Origin: *
```

Een openbare data-API kan zo bijvoorbeeld rechtstreeks vanuit een
webapplicatie van een andere organisatie worden gebruikt. Ook het laden
van externe lettertypen, JavaScript-modules en het gebruik van Subresource
Integrity bij cross-origin bronnen kan een passende CORS-configuratie vereisen.

Wanneer dergelijk gebruik niet nodig is, is het ook voor deze bestanden
prima om geen CORS-headers te sturen. Niet iedere vorm van weergeven of
laden van een statisch bestand vereist CORS-toestemming.

Openbaarheid van de inhoud betekent overigens niet automatisch dat een
dienst onbeperkt belast mag worden, of dat alle gevolgen van een verzoek
onbelangrijk zijn. Rate limiting, privacy, cachebeleid en beschikbaarheid
zijn afzonderlijke aandachtspunten.

### Informatie die openbaar lijkt

Een URL die zonder inloggen een openbaar antwoord geeft, hoeft niet
uitsluitend openbare informatie te bevatten.

Stel dat een endpoint altijd dezelfde openbare dataset teruggeeft, maar:

* Alleen ingelogde gebruikers krijgen een aanvullende responseheader.
* Een niet-ingelogde gebruiker krijgt een generieke afbeelding, terwijl
  een ingelogde gebruiker een persoonlijke afbeelding krijgt.
* De server geeft afhankelijk van de gebruiker een andere HTTP-statuscode
  of redirect terug.
* De server controleert rechten of raadpleegt een persoonlijke database
  wanneer een gebruiker is ingelogd, waardoor de verwerking langer duurt.
* Dezelfde URL is vanaf een intern netwerk rijker of anders beschikbaar
  dan vanaf het openbare internet.

In dergelijke gevallen bevat niet alleen de body van het antwoord
informatie. Ook het bestaan van een antwoord, de status, headers,
grootte, inhoudstype, verwerkingstijd of het gedrag bij het laden kunnen
informatiedragers zijn.

Zelfs de wetenschap dát een bepaalde gebruiker is ingelogd bij een
specifieke dienst kan privacygevoelig zijn.

Een endpoint is pas een goede kandidaat voor generieke CORS-toestemming
als ook is onderzocht of het gedrag afhankelijk is van credentials,
rechten, netwerkpositie of andere gebruikersgebonden toestand.

### Side-channel attacks en XS-Leaks

De familie van *Cross-Site Leaks* (XS-Leaks) omvat aanvallen waarbij een
website informatie over een gebruiker of diens toestand in een andere
webapplicatie afleidt zonder noodzakelijkerwijs de inhoud van het antwoord
te kunnen lezen.

Een browser kan bijvoorbeeld vaststellen dat het laden van een afbeelding
is gelukt of mislukt. Ook verschillen in de tijd die een verzoek in beslag
neemt kunnen onder bepaalde omstandigheden waarneembaar zijn. Een
zoekendpoint dat bij een gevonden resultaat ander gedrag vertoont dan bij
een ontbrekend resultaat kan daardoor indirect informatie prijsgeven.

De uitvoerbaarheid hangt af van de browser, cookies, beschikbare
waarnemingsmogelijkheden en het betreffende endpoint.

Een ruim CORS-beleid kan het waarnemen van verschillen eenvoudiger maken,
doordat de andere webapplicatie ook statuscodes, toegestane responseheaders
en de body rechtstreeks kan lezen. Maar alleen het ontbreken van
CORS-toestemming voorkomt XS-Leaks niet: sommige verschillen zijn
waarneembaar via mechanismen die geen leesbare CORS-response vereisen.

De header `Timing-Allow-Origin` staat los van CORS. Deze kan aanvullende
detailmetingen van de Resource Timing API vrijgeven aan andere origins.
Ook zonder deze header kunnen grovere tijdmetingen mogelijk blijven.
Gebruik dus ook hiervoor geen generieke wildcard op gevoelige endpoints.

Aanvullende maatregelen kunnen bestaan uit:

* Publieke endpoints daadwerkelijk onafhankelijk maken van de identiteit,
  sessie en rechten van de aanroeper.
* Persoonlijke gegevens scheiden van statische en openbare bronnen.
* Gevoelige cross-site verzoeken op de server beperken met onder andere
  Fetch Metadata-headers, zoals `Sec-Fetch-Site`, met expliciete
  uitzonderingen voor bedoelde integraties.
* Cookies waar mogelijk passende `SameSite`-instellingen en een zo beperkt
  mogelijk domein geven.
* Onnodige verschillen in foutgedrag, redirects en verwerkingstijd van
  gevoelige handelingen beperken.
* Ongewenst cross-origin laden beperken met bijvoorbeeld
  `Cross-Origin-Resource-Policy` (CORP) en voor documenten waar nodig
  framebeperkingen toepassen.

Geen van deze maatregelen voorkomt alle mogelijke side channels. Beoordeel
ook het feitelijke gedrag van de applicatie, niet uitsluitend zijn headers.

## Veelvoorkomende onveilige of onjuiste configuraties

### Een wildcard op alle antwoorden

```http
Access-Control-Allow-Origin: *
```

Deze waarde staat iedere origin toe om het antwoord te lezen als het
verzoek niet met credentials-modus `include` wordt uitgevoerd en ook aan
de overige CORS-voorwaarden voldoet.

Dit is een bruikbare configuratie voor werkelijk openbare bronnen die
bedoeld zijn voor generiek hergebruik. Het is geen bruikbare standaard
voor alle endpoints van een applicatie.

Een veelvoorkomende misvatting is dat de combinatie:

```http
Access-Control-Allow-Origin: *
Access-Control-Allow-Credentials: true
```

alle websites toegang geeft tot alle ingelogde gebruikers. Browsers die de
Fetch-standaard volgen laten deze combinatie juist niet toe voor het
uitlezen van antwoorden op verzoeken met credentials-modus `include`.
Dat geldt zelfs als er bij zo'n verzoek feitelijk geen cookie wordt
meegestuurd.

De combinatie voorkomt echter niet noodzakelijk dat een eenvoudig
verzoek met cookies de server heeft bereikt. Ook kan de wildcard nog
steeds te ruim zijn voor verzoeken zonder automatisch meegestuurde
credentials, bijvoorbeeld bij interne gegevens die op netwerkbereikbaarheid
vertrouwen. Een expliciete `Authorization`-header kan ook bij een andere
credentials-modus aanwezig zijn als JavaScript deze zelf bezit en de
preflight deze header toestaat.

De overige CORS-wildcards hebben eveneens beperkingen: bij
credentials-modus `include` worden wildcards voor toegestane methoden,
requestheaders en vrij te geven responseheaders niet als algemene
toestemming geïnterpreteerd. `Authorization` moet altijd afzonderlijk
worden toegestaan.

### De Origin-header zonder controle terugsturen

Omdat de browser een wildcard in combinatie met credentials niet accepteert,
wordt deze soms vervangen door een dynamische configuratie die de waarde
uit de `Origin`-header simpelweg terugstuurt.

Bijvoorbeeld, wanneer het verzoek bevat:

```http
Origin: https://onvertrouwd.example.net
```

en het antwoord vervolgens bevat:

```http
Access-Control-Allow-Origin: https://onvertrouwd.example.net
Access-Control-Allow-Credentials: true
```

Hiermee heeft de server de beveiliging tegen het combineren van willekeurige
origins en browsercredentials feitelijk omzeild.

Wanneer ook de overige voorwaarden zijn vervuld en de browser geldige
credentials kan gebruiken, kan iedere website de antwoorden op verzoeken
namens de ingelogde gebruiker uitlezen.

Het feit dat een browser de `Origin`-header zelf invult en JavaScript die
niet naar believen kan wijzigen, maakt de origin niet betrouwbaar. Een
aanvaller kan immers zelf een website op een eigen origin beheren.

Het dynamisch terugsturen van een origin is uitsluitend passend nadat deze
tegen een expliciete allowlist is gecontroleerd.

### Vertrouwen op een gedeeltelijke vergelijking van hostnamen

Vergelijk de volledige origin met de toegestane waarden, niet slechts een
gedeelte van de hostnaam.

Een controle die alleen kijkt of de tekst `example.org` ergens in de
aangeboden waarde voorkomt, kan ook een origin zoals
`https://example.org.onvertrouwd.example.net` goedkeuren.

Ook een vergelijking die het schema of de poort negeert, vertrouwt
potentieel meer applicaties dan was bedoeld. Een HTTP-origin heeft bovendien
niet dezelfde bescherming tegen manipulatie onderweg als een HTTPS-origin.

CORS ondersteunt in `Access-Control-Allow-Origin` geen door de browser
geïnterpreteerde wildcard voor subdomeinen zoals `https://*.example.org`.
Meerdere toegestane origins kunnen evenmin als kommagescheiden lijst in
deze header worden teruggegeven.

Een server die meerdere origins ondersteunt, kiest voor elk verzoek ten
hoogste één toegestane origin die overeenkomt met de aangevraagde origin.

### Alle subdomeinen van een organisatie vertrouwen

Ook een technisch correcte domeinvergelijking kan een onwenselijk beleid
opleveren.

Op andere subdomeinen kunnen verouderde applicaties, testomgevingen,
extern beheerde software of door gebruikers gepubliceerde inhoud aanwezig
zijn. Een vergeten DNS-verwijzing kan onder omstandigheden zelfs leiden
tot overname van een subdomein door een andere partij.

Een CORS-allowlist is een verzameling vertrouwde beveiligingscontexten.
Een XSS-kwetsbaarheid op een toegestane frontend kan daardoor ook gevolgen
hebben voor alle APIs die die frontend vertrouwen.

Sta daarom bij voorkeur individuele, beheerde origins toe, met een
aantoonbare functionele noodzaak. Beoordeel daarbij de volledige
beveiligingscontext, niet alleen het eigendom van de domeinnaam.

### De waarde null toestaan

```http
Access-Control-Allow-Origin: null
```

De waarde `null` betekent niet dat geen enkele origin is toegestaan.
Sommige documentcontexten hebben een zogenaamde *opaque origin*, die in
een Origin-header als `null` wordt weergegeven. Denk bijvoorbeeld aan
bepaalde sandboxed iframes en documenten met een data-URL.

Ook een onbetrouwbare website kan dergelijke contexten creëren.
Beschouw `null` daarom niet als een veilige uitzondering voor lokale
bestanden of een bijzondere frontend.

### Dezelfde CORS-headers op ieder endpoint

Een openbare API, een persoonlijke API, een loginpagina, een
administratieomgeving en een map met statische bestanden hoeven niet
dezelfde CORS-configuratie te hebben.

Een dienst die op een endpoint publieke gegevens aanbiedt, geeft daarmee
niet impliciet toestemming om alle andere endpoints vanaf iedere website
uit te lezen.

Definieer het beleid waar mogelijk per endpoint of per logisch samenhangende
groep endpoints. Sta alleen de origins, methoden en headers toe die de
betreffende integratie nodig heeft.

## CORS in ontwikkel- en productieomgevingen

Problemen met CORS ontstaan vaak niet tijdens het implementeren van een
applicatie, maar pas bij het uitrollen ervan.

Tijdens ontwikkeling wordt een frontend bijvoorbeeld vanaf dezelfde origin
aangeboden als de backend:

```text
https://app.example.org/
https://app.example.org/api/
```

De frontend en backend kunnen een afzonderlijk proces of afzonderlijke
container zijn, maar de browser ziet één origin. Er is geen CORS-toestemming
nodig.

Na uitrol wordt de applicatie mogelijk verdeeld over twee hostnamen:

```text
https://www.example.org/
https://api.example.org/
```

Dezelfde JavaScript-code doet nu een cross-origin verzoek. De browser past
beperkingen toe die in de ontwikkelomgeving niet nodig waren.

Dit kan ook andersom voorkomen: een lokale frontend op
`http://localhost:3000` en backend op `http://localhost:8000` vormen
verschillende origins, terwijl productie één origin gebruikt.

### Een CORS-fout oplossen is niet hetzelfde als een veilig beleid ontwerpen

Onder tijdsdruk wordt een CORS-fout soms opgelost door een
frontendontwikkelaar, backendontwikkelaar of beheerder die niet de volledige
architectuur overziet.

Veelvoorkomende oplossingen zijn het toestaan van iedere origin, het
terugsturen van de Origin-header, het toestaan van alle methoden en headers
of het op de reverse proxy toevoegen van een generieke CORS-configuratie.

De website werkt daarna wellicht weer. De uitzondering die is gemaakt op
de beveiliging van de browser geldt echter mogelijk ook voor andere
websites en andere endpoints.

Leg daarom bij het ontwerp van de applicatie vast:

* Vanaf welke origins de verschillende gebruikersinterfaces worden aangeboden.
* Welke API-endpoints zij daadwerkelijk moeten kunnen aanroepen.
* Welke requests credentials nodig hebben.
* Welke HTTP-methoden en request- en responseheaders noodzakelijk zijn.
* Welke component verantwoordelijk is voor het CORS-beleid en de handhaving
  van server-side toegangscontrole.

Zorg dat de ontwikkel- en acceptatieomgeving dezelfde beveiligingsgrenzen
testen als productie. Ontwikkeluitzonderingen horen niet automatisch mee
te gaan naar productie.

### Een reverse proxy als onderdeel van de architectuur

Het is vaak mogelijk de frontend en API onder dezelfde publieke origin
aan te bieden, bijvoorbeeld door `/api/` via een gecontroleerde reverse proxy
door te sturen naar de backend.

De onderliggende diensten kunnen nog steeds apart worden ontwikkeld,
gehost, geschaald en beheerd. Vanuit het perspectief van de browser is
er geen cross-origin grens tussen de frontend en de API.

Daarmee vervalt de noodzaak voor een CORS-uitzondering tussen deze twee
onderdelen. Toegangscontrole, bescherming tegen CSRF en de beveiliging
van de samenvoegende origin blijven uiteraard noodzakelijk.

Dit is een ontwerpkeuze, geen verplichting om alle diensten onder één
origin te plaatsen. Soms is het juist wenselijk beveiligingscontexten te
scheiden, bijvoorbeeld voor niet-vertrouwde uploads of een API die
door meerdere organisaties wordt gebruikt.

Wanneer CORS-headers op een reverse proxy worden geconfigureerd, moet
de proxy het bedoelde beleid van de applicatie kennen. Voorkom ook dat
backend en proxy elk afzonderlijk `Access-Control-Allow-Origin` toevoegen,
waardoor ongeldige of onbedoelde antwoorden ontstaan.

## CORS en niet-browserclients

CORS is onderdeel van het beveiligingsmodel van de browser.
Een HTTP-client zoals curl, een Python-script of een backendservice
hoeft deze regels niet toe te passen.

Zo kan een beheerder rechtstreeks een verzoek doen naar:

```shell
curl -i https://api.example.org/api/data
```

Of ervoor kiezen zelf een Origin-header mee te sturen. De client kan het
ontvangen HTTP-antwoord lezen, ongeacht of de server CORS-headers meestuurt.

Dit maakt CORS niet zinloos. Een reguliere HTTP-client beschikt niet
automatisch over de sessiecookies, HTTP-authenticatiegegevens en
beveiligingscontext van de browser van een willekeurig slachtoffer.
Hij kan de browser niet alleen door het bezoeken van zijn website een
eigen cookieopslag laten overdragen.

Als een aanvaller credentials al bezit, bijvoorbeeld door diefstal of een
andere kwetsbaarheid, kan hij wel met een eigen client verzoeken uitvoeren.
CORS beschermt daar niet tegen.

Een server mag een aangeboden Origin-header dan ook nooit gebruiken als
zelfstandig bewijs van identiteit of bevoegdheid. Een niet-browserclient
kan deze header zelf kiezen.

## CORS-proxy's

Wanneer een browser een externe bron niet via CORS mag uitlezen, wordt
soms gebruikgemaakt van een zogenaamde CORS-proxy.

In plaats van rechtstreeks vanuit de browser naar de externe server te
communiceren, wordt het verzoek via een tussenliggende server uitgevoerd:

```text
Browser
   |
   v
CORS-proxy
   |
   v
Externe gegevensbron
```

De proxy doet een regulier server-side HTTP-verzoek en hoeft de CORS-regels
van de externe server niet toe te passen. Vervolgens stuurt hij het antwoord
terug, bijvoorbeeld vanaf dezelfde origin als de frontend of met eigen
CORS-headers. Daarbij kan hij bestaande CORS-headers verwijderen of
vervangen.

Alleen het verwijderen van CORS-headers uit een nog steeds cross-origin
antwoord zou niet genoeg zijn: de browser verwacht in dat geval juist
expliciete toestemming van de proxy.

Voor het verwerken van werkelijk openbare gegevens kan een zelf beheerde,
beperkte proxy een functionele oplossing zijn, bijvoorbeeld om openbare
datasets van verschillende leveranciers te combineren.

De proxy heeft echter normaal gesproken geen toegang tot de browsercookies
die bij de externe origin horen. De browser stuurt cookies voor die
externe origin niet zomaar mee naar de proxy. Daardoor kan een proxy niet
zonder meer ingelogde gegevens van een gebruiker op een willekeurige andere
website ophalen.

### Laat generieke CORS-proxy's geen logins afhandelen

Het is onwenselijk een publieke of generieke CORS-proxy te gebruiken voor
inloggen bij andere diensten, het doorsturen van wachtwoorden, sessiecookies,
HTTP-authenticatiegegevens of bearer tokens.

De proxy wordt dan een extra partij die de verzoeken en antwoorden kan
inzien. HTTPS beschermt het verkeer onderweg, maar niet tegen de proxy
die zelf beide HTTP-transacties afhandelt. Een proxy kan credentials
opslaan, loggen, hergebruiken of antwoorden aanpassen.

Bovendien kan een generieke proxy die willekeurige bestemmingen accepteert
misbruikt worden om vanuit het netwerk van de proxy interne diensten te
benaderen (*Server-Side Request Forgery*, SSRF).

Een proxy voor openbare gegevens moet daarom bij voorkeur:

* Alleen expliciet goedgekeurde publieke bestemmingen en noodzakelijke
  HTTP-methoden toestaan.
* Geen gebruikerscredentials doorsturen en geen upstream cookies aannemen
  of teruggeven aan de browser.
* Geen loginpagina's of andere gebruikersgebonden transacties afhandelen.
* Redirects en de daadwerkelijke bestemmingsadressen controleren, zodat
  ook langs indirecte weg geen toegang tot interne of gereserveerde
  netwerkadressen ontstaat.
* Verkeer, antwoordgrootte, caching en timeouts begrenzen.
* Geen onbetrouwbare actieve inhoud onder de vertrouwde applicatie-origin
  aanbieden. Gebruik passende contenttypes of een geïsoleerde origin.
* Geen gevoelige gegevens in logs opnemen.

Een bewust ontworpen authenticatiegateway, API-gateway of
backend-for-frontend valt niet automatisch in deze categorie. Daar kan het
doorsturen van credentials onderdeel zijn van een expliciete
vertrouwensrelatie en een gecontroleerde architectuur. Het gaat hier om
het onderscheid tussen een dergelijke beveiligingscomponent en een
generieke omweg rond browserbeperkingen.

## Wat CORS wel en niet kan beschermen

| Risico | Rol van CORS |
| --- | --- |
| Uitlezen van een ingelogde gebruiker via een onbetrouwbare website | Een beperkt CORS-beleid behoudt de standaardisolatie van de browser voor CORS-responses. |
| Uitlezen van alleen intern bereikbare gegevens vanuit JavaScript | Dezelfde isolatie helpt; aanvullende browser- en netwerkbeperkingen en toegangscontrole blijven nodig. |
| Cross-Site Request Forgery (CSRF) | Preflight kan bepaalde typen verzoeken beperken, maar CORS alleen voorkomt geen CSRF. |
| Cross-Site Scripting (XSS) | Geen bescherming tegen code die al binnen de vertrouwde origin draait. |
| Diefstal of misbruik van credentials | Geen bescherming tegen een client die zelf over geldige credentials beschikt. |
| Onbevoegde objecttoegang via een API | Geen vervanging voor server-side autorisatie. |
| Crawling en scraping door reguliere HTTP-clients | Geen bescherming. |
| Side-channel attacks en XS-Leaks | Voorkomt bepaalde directe leesmogelijkheden, maar niet alle indirecte waarnemingen. |
| Clickjacking en ongewenst inbedden | Gebruik passende framebeperkingen, bijvoorbeeld CSP `frame-ancestors`; CORS is hiervoor niet bedoeld. |

### CORS en CSRF

Bij CSRF wordt geprobeerd de browser een ongewenste handeling te laten
uitvoeren namens een gebruiker. De aanvallende website hoeft het antwoord
niet noodzakelijk te kunnen lezen.

Een endpoint dat zonder preflight een formulierverzoek accepteert en
vertrouwt op automatisch meegestuurde cookies, kan dus kwetsbaar zijn
ook wanneer het helemaal geen CORS-headers meestuurt.

Gebruik onder meer veilige HTTP-methodensemantiek (geen bedoelde
toestandswijzigingen via GET), passende CSRF-tokens en server-side
validatie van de verzoekcontext. Maak gebruik van cookie-instellingen
en Fetch Metadata als aanvullende bescherming waar passend.

Een API die uitsluitend verzoeken met een niet-safelisted custom header
accepteert, kan het preflightmechanisme gebruiken als onderdeel van haar
CSRF-bescherming, mits het CORS-beleid strikt is en de server alternatieve,
eenvoudige verzoekvormen daadwerkelijk weigert.

Een brede CORS-uitzondering kan zulke aanvullende beveiliging verminderen,
bijvoorbeeld wanneer de toegestane externe code ook CSRF-tokens kan uitlezen.

### CORS, CSP en CORP

Deze mechanismen hebben verschillende functies:

* **Same-origin policy:** de standaardisolatie tussen beveiligingscontexten
  in de browser.
* **CORS:** een service kan specifieke uitzonderingen op de isolatie voor
  cross-origin verzoeken toestaan.
* **Content Security Policy (CSP):** een webpagina kan onder meer beperken
  met welke origins zij zelf mag communiceren, via `connect-src`.
* **Cross-Origin-Resource-Policy (CORP):** een service kan beperken vanuit
  welke andere origins of sites zijn bronnen in de `no-cors`-modus
  geladen mogen worden, bijvoorbeeld met `same-origin`.
* **Timing-Allow-Origin:** een service kan aanvullende Resource Timing-data
  aan andere origins vrijgeven.

Een CSP op de eigen webpagina verhindert niet dat een website van een
aanvaller probeert die webapplicatie te benaderen. Het is het beleid van de
aanvallende pagina, de browser en de ontvangende applicatie dat daar een
rol speelt.

Omgekeerd geeft een permissieve CSP niet automatisch toestemming om
cross-origin antwoorden te lezen: de ontvangende server moet daarvoor
nog steeds passende CORS-toestemming geven.

## Een veilige configuratie opstellen

### 1. Begin zonder uitzonderingen

Stuur standaard geen `Access-Control-Allow-Origin`-header wanneer
cross-origin lezen niet nodig is. Same-origin verkeer naar de eigen API
heeft geen CORS-toestemming nodig.

Dit geldt ook voor endpoints waar geen browserclients worden verwacht.
Andere HTTP-clients hebben de header niet nodig.

### 2. Maak onderscheid tussen openbare en gebruikersgebonden bronnen

Sta generieke toegang alleen toe op bronnen waarvan is vastgesteld dat
de informatie publiek is en het verzoek geen extra toegang via de
browser van een gebruiker oplevert.

Scheid deze bronnen waar mogelijk van persoonlijke API-endpoints, zodat
een wijziging aan authenticatie of gebruikerscontext niet stilzwijgend
ook de openbare CORS-uitzondering uitbreidt.

### 3. Gebruik een expliciete allowlist voor andere bronnen

Bijvoorbeeld:

```text
https://www.example.org
https://beheer.example.org
```

Dit is een interne lijst van toegestane origins, niet een letterlijke
waarde voor de HTTP-header.

Controleer de ontvangen origin exact tegen deze lijst en geef alleen bij
een match die ene origin terug. Valideer ook de methode en headers bij
preflightverzoeken.

Laat bij een ontbrekende of onbekende Origin-header de CORS-toestemming
weg. Of het HTTP-verzoek zelf moet worden geweigerd, is een afzonderlijke
vraag die de server-side toegangscontrole en eventueel een expliciet
verzoekcontextbeleid moet beantwoorden.

### 4. Controleer credentials, preflight en foutantwoorden

Sta credentials alleen toe waar noodzakelijk. Zorg dat preflightverzoeken
zonder sessiegegevens kunnen worden afgehandeld en geef alleen de benodigde
methoden en headers vrij.

Geef ook op relevante foutantwoorden, zoals `401`, `403` of `422`, passende
CORS-headers voor daadwerkelijk toegestane origins. Anders kan een legitieme
frontend geen onderscheid maken tussen een authenticatieprobleem, een
validatiefout en een CORS-fout.

Geef bij die foutantwoorden niet ineens een ruimer beleid terug dan bij
succesvolle antwoorden.

### 5. Houd rekening met caches

Wanneer het antwoord per aangevraagde origin een andere
`Access-Control-Allow-Origin` bevat (of de header juist ontbreekt), gebruik
dan:

```http
Vary: Origin
```

Hiermee wordt caches kenbaar gemaakt dat zij verschillende varianten
van het antwoord moeten onderscheiden.

Voeg `Origin` toe aan bestaande `Vary`-waarden in plaats van die te vervangen.
Wanneer een cache preflightantwoorden bewaart die ook variëren op methode
of headers, moeten die eigenschappen eveneens worden onderscheiden.

`Vary: Origin` maakt persoonlijke informatie niet veilig cachebaar voor
andere gebruikers. Gebruik daarvoor passend cachebeleid, waar nodig
bijvoorbeeld `Cache-Control: no-store`.

### 6. Test zowel toegestane als niet-toegestane scenario’s

Een succesvolle frontend is geen bewijs van een veilige CORS-configuratie.

Test met een echte browser en een gecontroleerde testomgeving onder andere:

* Same-origin verzoeken zonder overbodige CORS-headers.
* Verzoeken vanaf de expliciet toegestane frontend-origin.
* Verzoeken vanaf een andere, niet-toegestane origin, ook vanuit een
  same-site subdomein.
* Verzoeken zonder login en met een gebruikerssessie.
* Preflights waarbij geen cookie of Authorization-waarde beschikbaar is.
* Geautoriseerde en niet-geautoriseerde HTTP-methoden en requestheaders.
* Foutantwoorden, redirects, caching en de werking van reverse proxies.
* Of verzoeken die geen preflight nodig hebben veilig worden afgehandeld
  wanneer de browser het antwoord niet mag uitlezen.
* Of openbare endpoints ook daadwerkelijk onafhankelijk zijn van de
  identiteit en toestand van de gebruiker.

Met curl kan de configuratie van een server worden geïnspecteerd:

```shell
curl -i 'https://api.example.org/api/data' \
  -H 'Origin: https://www.example.org'
```

En bijvoorbeeld een preflight:

```shell
curl -i -X OPTIONS 'https://api.example.org/api/data' \
  -H 'Origin: https://www.example.org' \
  -H 'Access-Control-Request-Method: POST' \
  -H 'Access-Control-Request-Headers: content-type, authorization'
```

Herhaal de test met een niet-toegestane origin. Controleer ook antwoorden
zonder Origin-header. Deze tests tonen wat de server terugstuurt, maar
simuleren niet de handhaving door een browser of de voorwaarden waaronder
browsercredentials worden meegestuurd.

## Conclusie

CORS is geen mechanisme om een API af te sluiten voor de buitenwereld,
maar een gecontroleerde manier om webapplicaties op verschillende origins
te laten samenwerken zonder de standaardisolatie van de browser onnodig
op te heffen.

Het vaststellen van een passende CORS-configuratie vereist inzicht in de
aard van de gegevens, wie de toegestane origins beheert, welke credentials
beschikbaar zijn en hoe de dienst zich daadwerkelijk gedraagt onder
verschillende gebruikers- en netwerkcontexten.

Een strikt beleid is niet noodzakelijk hetzelfde als overal dezelfde
restrictieve headers meesturen. Voor een openbare dataset kan een
wildcard de correcte configuratie zijn, terwijl voor een persoonlijke
API een nauwkeurige allowlist of het volledig ontbreken van
CORS-toestemming de juiste keuze is.

Een CORS-fout is aanleiding om die architectuur en vertrouwensrelaties
te controleren, niet om standaard alle beperkingen uit te schakelen.

## Meer informatie

* [WHATWG – Fetch Standard: CORS protocol](https://fetch.spec.whatwg.org/#http-cors-protocol)
* [WHATWG – Fetch Standard: CORS protocol and credentials](https://fetch.spec.whatwg.org/#cors-protocol-and-credentials)
* [MDN – Same-origin policy](https://developer.mozilla.org/en-US/docs/Web/Security/Same-origin_policy)
* [MDN – Cross-Origin Resource Sharing (CORS)](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS)
* [MDN – CORS configuration](https://developer.mozilla.org/en-US/docs/Web/Security/Practical_implementation_guides/CORS)
* [MDN – Access-Control-Allow-Origin](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Access-Control-Allow-Origin)
* [MDN – 401 Unauthorized](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/401)
* [MDN – Cross-Origin-Resource-Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cross-Origin-Resource-Policy)
* [MDN – Timing-Allow-Origin](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Timing-Allow-Origin)
* [OWASP – Cross-Site Request Forgery Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)
* [OWASP – Server-Side Request Forgery Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html)
* [XS-Leaks Wiki – Network Timing](https://xsleaks.dev/docs/attacks/timing-attacks/network-timing/)
* [XS-Leaks Wiki – XS-Search](https://xsleaks.dev/docs/attacks/xs-search/)
