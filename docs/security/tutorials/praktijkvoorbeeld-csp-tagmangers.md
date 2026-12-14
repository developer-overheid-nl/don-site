---
content_type: tutorial
tags:
  - "informatiebeveiliging"
title: "Stappenplan voor het inrichten van CSP headers in combinatie van Tag managers"
---

## Doel: CSP en Tag managers

Tag managers en CSP zijn een complexe combinatie. Een tag manager is vaak bedoeld om gemakkelijk nieuwe functionaliteit (met name aan de frontend) toe te voegen aan een website.

Denk hierbij aan Cookie banners, Analytics scripts, en AB-testing tools. Deze flexibiliteit kent niet alleen een weerslag op de CSP headers die nodig zijn, maar ook op het doel van het toevoegen van CSP headers.

# CSP en Google Tag Manager: wie bepaalt welke code jouw website uitvoert?

Content Security Policy (CSP) is een belangrijke beveiligingsstandaard waarmee de beheerder van een webapplicatie kan bepalen welke inhoud binnen die applicatie geladen en uitgevoerd mag worden. Het uitgangspunt is relatief eenvoudig: wat niet expliciet is toegestaan, wordt niet uitgevoerd.

In de praktijk blijkt het afbakenen van dit vertrouwensgebied echter niet altijd eenvoudig. Veel websites maken gebruik van externe diensten voor bezoekersstatistieken, marketing, consentmanagement en andere aanvullende functionaliteit.

Een bijzonder interessant voorbeeld hiervan is Google Tag Manager (GTM). Vergelijkbare risico's bestaan bij andere diensten waarmee op afstand scripts aan een website kunnen worden toegevoegd.

Hoewel deze diensten technisch gezien ondersteuning bieden voor CSP, betekent dit niet dat de oorspronkelijke beveiligingsdoelstellingen van CSP behouden blijven.

## Gedeelde en publiek beschrijfbare domeinen

Google Tag Manager biedt gebruikers de mogelijkheid om zelf containers met uitvoerbare inhoud samen te stellen en te publiceren. Deze containers worden aangeboden vanaf hetzelfde domein: `www.googletagmanager.com`.

Wanneer dit domein als toegestane bron wordt opgenomen in een CSP:

```http
script-src 'self' https://www.googletagmanager.com;
```

maakt de browser geen onderscheid tussen de eigen container en containers die door andere gebruikers van het platform zijn gepubliceerd.

Ook het beperken van de toegestane bron tot het pad `/gtm.js` biedt hiervoor geen afdoende oplossing. CSP biedt geen mogelijkheid om de toegestane bron te beperken tot een specifieke waarde van een queryparameter, zoals de identificatie van de eigen GTM-container.

Het vertrouwen in een dergelijke dienst is daarmee aanzienlijk breder dan uitsluitend het vertrouwen in Google als leverancier. Er wordt ook vertrouwen gesteld in de inhoud die andere gebruikers via deze infrastructuur beschikbaar kunnen stellen.

Dit is vergelijkbaar met het toestaan van uitvoerbare inhoud afkomstig van generieke package repositories, publieke hostingplatformen en gedeelde CDN's.

Een domein kan een uitstekende reputatie hebben, door een professionele organisatie worden beheerd en voorzien zijn van een uitstekend beveiligde infrastructuur, terwijl de inhoud die via datzelfde domein wordt aangeboden niet noodzakelijkerwijs betrouwbaar is.

Het vertrouwen van een domein is niet hetzelfde als het vertrouwen van de inhoud op dat domein.

## Aangetoond misbruik van Google Tag Manager

Het risico van het toestaan van publiek beschrijfbare platformen binnen een Content Security Policy is niet uitsluitend theoretisch.

Sinds ten minste 2021 hebben verschillende beveiligingsonderzoekers campagnes gedocumenteerd waarbij Google Tag Manager daadwerkelijk werd gebruikt voor de distributie van kwaadaardige JavaScript-code. Hierbij werd onder andere betaalinformatie en persoonsgegevens van bezoekers van webwinkels onderschept.

[Onderzoek van Recorded Future uit september 2022](https://www.recordedfuture.com/research/threat-actors-continue-to-abuse-google-tag-manager-for-payment-card-e-skimming) beschrijft 314 webwinkeldomeinen waarbij een infectie via Google Tag Manager kon worden vastgesteld.

De onderzoekers beschrijven twee belangrijke voordelen voor aanvallers. Enerzijds kan de kwaadaardige code op afstand worden aangepast, zonder opnieuw toegang te hoeven verkrijgen tot de infrastructuur van de getroffen website. Anderzijds kunnen beveiligingsproducten zo zijn geconfigureerd dat zij inhoud afkomstig van vertrouwde domeinen, waaronder die van Google, minder grondig controleren.

Ook de Nederlandse beveiligingsonderzoekers van Sansec beschrijven expliciet hoe het opnemen van Google-domeinen in de allowlist van een Content Security Policy kan bijdragen aan het succesvol uitvoeren van dergelijke malware.

Sansec houdt een [openbare verzameling van kwaadaardige GTM-containers](https://sansec.io/malware/gtm-containers) bij. De onderzoekers troffen onder andere constructies aan waarbij meerdere GTM-containers elkaar laden, soms tot zes niveaus diep. Hierdoor wordt het voor statische analysetools aanzienlijk moeilijker om vast te stellen welke code uiteindelijk binnen een webapplicatie wordt uitgevoerd.

In dergelijke gevallen hoeft een aanvaller Google zelf niet te compromitteren. Ook hoeft de aanvaller niet noodzakelijkerwijs toegang te verkrijgen tot het Google-account van de getroffen organisatie. Een zelf aangemaakte container kan voldoende zijn, mits de aanvaller in staat is een verwijzing naar deze container in de getroffen website te introduceren.

Een CSP die het gehele domein van Google Tag Manager vertrouwt, kan de uitvoering van deze code vervolgens toestaan. Daarmee kan een dergelijke CSP juist op het moment dat deze bescherming zou moeten bieden tegen code-injectie tekortschieten.

Het probleem beperkt zich bovendien niet tot Google Tag Manager. In december 2024 publiceerde Sansec [onderzoek naar het misbruik van andere Google-diensten](https://sansec.io/research/google-services-abused-skimming-campaigns), waaronder Google Translate en YouTube, voor het distribueren van kwaadaardige code en het omzeilen van beveiligingsmaatregelen.

De gemeenschappelijke factor is niet zozeer Google als leverancier, maar het vertrouwen van gedeelde infrastructuur waarop derden invloed kunnen uitoefenen.

## Maar Google controleert deze inhoud toch?

Google past inderdaad verschillende beveiligingsmaatregelen toe.

In de [documentatie over malwaredetectie](https://support.google.com/tagmanager/answer/6328489) beschrijft Google hoe containers automatisch worden gecontroleerd op malware. Wanneer malware wordt gedetecteerd, kan Google de betreffende container markeren en voorkomen dat bepaalde tags worden uitgevoerd.

Google beschrijft daarnaast zelf hoe onveilige externe libraries en templates via een GTM-container tot infecties kunnen leiden.

Deze controles zijn nuttig, maar vormen geen garantie dat kwaadaardige inhoud tijdig wordt herkend. De eerder genoemde onderzoeken laten zien dat dergelijke maatregelen in de praktijk niet alle vormen van misbruik kunnen voorkomen.

Hierbij is het belangrijk om onderscheid te maken tussen twee onderdelen van het platform:

* De Community Template Gallery, waarin externe ontwikkelaars herbruikbare templates kunnen aanbieden, onderworpen aan publicatievoorwaarden en een eigen permissiemodel.
* De GTM-containers zelf, waarin gebruikers tags, configuraties en eigen uitvoerbare inhoud kunnen publiceren.

Om kwaadaardige inhoud via een eigen GTM-container aan te bieden hoeft een aanvaller geen template in de publieke catalogus te laten opnemen.

Het is dan ook niet noodzakelijk dat de moderatie van de Community Template Gallery tekortschiet om Google Tag Manager als distributieplatform voor malware te kunnen gebruiken.

Er is bovendien een fundamenteel verschil tussen malwaredetectie en de beveiligingsdoelstellingen van CSP. Malwaredetectie probeert vast te stellen of bepaalde inhoud kwaadaardig is. CSP probeert te bepalen of bepaalde inhoud überhaupt uitgevoerd mag worden.

Het eerste vereist dat een beveiligingssysteem kwaadaardig gedrag kan herkennen. Het tweede vereist dat de beheerder vooraf bepaalt welke inhoud wordt vertrouwd.

De reputatie van een domein, geautomatiseerde malwaredetectie en moderatie vormen geen vervanging voor bronautorisatie en integriteitscontrole.

## Het delegeren van vertrouwen

In de [documentatie voor het combineren van CSP en Google Tag Manager](https://developers.google.com/tag-platform/security/guides/csp) adviseert Google gebruik te maken van nonces.

Een nonce is een willekeurige, onvoorspelbare waarde die de webserver per response genereert. Hiermee kan de browser onderscheid maken tussen scripts die door de applicatie zijn geautoriseerd en scripts die bijvoorbeeld door middel van een injectieaanval aan de pagina zijn toegevoegd.

Google Tag Manager geeft deze nonce vervolgens door aan scripts die het zelf aan de pagina toevoegt.

Hierdoor kan een CSP op papier zeer restrictief ogen, terwijl een externe dienst alsnog bepaalt welke aanvullende scripts worden geladen en uitgevoerd.

Een vergelijkbaar effect ontstaat bij het gebruik van `strict-dynamic`, waarbij reeds vertrouwde scripts onder bepaalde voorwaarden zelf andere scripts mogen laden.

Hoewel dit technisch correct gebruik van CSP kan zijn, vindt er een fundamentele verschuiving plaats in de beveiligingsarchitectuur. Niet langer uitsluitend de beheerder van de webapplicatie, maar ook de externe dienst bepaalt welke code binnen de context van de applicatie mag worden uitgevoerd.

Een nonce bevestigt in dit geval dat de uitvoering van Tag Manager is toegestaan, maar biedt geen garantie over de integriteit of veiligheid van de code die vervolgens door Tag Manager wordt geladen.

Ook het gebruik van een hash voor het initiële inline script biedt deze garantie niet. De hash beschermt uitsluitend de inhoud waarop deze betrekking heeft, niet de veranderlijke inhoud die vervolgens door dit script wordt opgehaald.

Het daadwerkelijk vastzetten van de inhoud van externe scripts, bijvoorbeeld met Subresource Integrity (SRI), kan bescherming bieden tegen onverwachte wijzigingen. Het staat echter op gespannen voet met het doel van een tagmanager: het op afstand kunnen wijzigen van de code die binnen een website wordt uitgevoerd, zonder de website zelf opnieuw uit te brengen.

De flexibiliteit die een tagmanager biedt, is daarmee tegelijkertijd een onderdeel van het beveiligingsrisico.

## Het gebruik van `unsafe-eval` en `unsafe-inline`

Voor bepaalde functionaliteit, waaronder Custom JavaScript Variables, vereist Google Tag Manager het gebruik van `unsafe-eval`.

Deze uitzondering geldt niet uitsluitend voor Google Tag Manager, maar voor de JavaScript-uitvoeringscontext van het betreffende document als geheel. Ook andere scripts binnen deze context krijgen hierdoor de mogelijkheid om tekst dynamisch als JavaScript te evalueren, bijvoorbeeld door middel van `eval()` of de `Function()`-constructor.

Hiermee wordt een belangrijke beschermingsmaatregel tegen bepaalde vormen van code-injectie weggenomen.

Daarnaast beschrijft Google het gebruik van `unsafe-inline` als alternatief wanneer het gebruik van nonces of hashes niet mogelijk is. Wanneer deze uitzondering effectief is binnen de gebruikte CSP, vermindert ook deze de bescherming tegen het injecteren van uitvoerbare code aanzienlijk.

Google waarschuwt zelf voor deze uitzonderingen en biedt veiligere alternatieven aan. Toch kunnen functionele wensen ertoe leiden dat organisaties deze uitzonderingen alsnog opnemen in hun CSP.

Het is belangrijk om deze uitzonderingen niet te beschouwen als uitsluitend een configuratievereiste van een externe dienst, maar als een verzwakking van het beveiligingsbeleid van de gehele webpagina.

Een uitzondering die wordt gemaakt om een marketingcomponent te laten functioneren, kan daarmee ook gevolgen hebben voor de beveiliging van een inlogformulier, een aanvraagformulier of andere functionaliteit op dezelfde pagina.

## Tagmanagers als aanvullende softwareleveranciersketen

Google Tag Manager beschikt over een [Community Template Gallery](https://support.google.com/tagmanager/answer/9454109), waarin externe partijen zelf ontwikkelde templates beschikbaar kunnen stellen. Daarnaast kunnen gebruikers eigen HTML en JavaScript aan hun containers toevoegen.

Een tagmanager functioneert daarmee in zekere zin als een applicatiewinkel en een aanvullend softwaredistributieplatform binnen de webapplicatie.

Google biedt voor custom templates een afgeschermde uitvoeringsomgeving en een [eigen permissiemodel](https://developers.google.com/tag-platform/tag-manager/templates/permissions). Deze maatregelen kunnen de risico's beperken, maar vormen geen vervanging voor het beveiligingsbeleid van de webapplicatie zelf.

Bovendien ontstaat hierdoor een tweede ontwikkel- en releaseproces, dat mogelijk buiten de reguliere softwareontwikkeling valt.

Waar wijzigingen in de webapplicatie doorgaans onderworpen zijn aan code reviews, beveiligingstesten, afhankelijkhedenbeheer en acceptatieprocedures, kunnen wijzigingen via een tagmanager mogelijk rechtstreeks in productie worden gepubliceerd.

Dit introduceert aanvullende risico's:

* Compromittering van accounts met publicatierechten.
* Het toevoegen van onveilige of kwaadaardige templates.
* Het laden van niet-gecontroleerde externe afhankelijkheden.
* Het wijzigen van uitvoerbare code zonder wijziging van de webapplicatie zelf.
* Het ontbreken van afhankelijkheden in de reguliere Software Bill of Materials (SBOM).
* Het omzeilen van reguliere ontwikkel-, test- en acceptatieprocedures.

Een wijziging in een externe tagmanager kan daarmee vanuit beveiligingsperspectief vergelijkbaar zijn met het uitbrengen van een nieuwe versie van de webapplicatie, zonder dat de organisatie hiervoor noodzakelijkerwijs dezelfde controles uitvoert.

Een organisatie kan op maandag een volledige beveiligingstest uitvoeren op haar webapplicatie, terwijl op dinsdag via een externe tagmanager nieuwe uitvoerbare inhoud wordt toegevoegd. De broncode van de applicatie is niet gewijzigd, de reguliere CI/CD-pipeline is niet uitgevoerd en het eerder gegenereerde SBOM is ongewijzigd gebleven.

Toch is de software die daadwerkelijk bij de bezoeker wordt uitgevoerd veranderd.

Het is daarom raadzaam om tagmanagers niet uitsluitend te beschouwen als een marketinginstrument, maar als onderdeel van de softwareleveranciersketen van een webapplicatie.

## Het verruimen van overige CSP-directives

Naast het toestaan van uitvoerbare inhoud vereisen tagmanagers en de via deze diensten geladen componenten vaak aanvullende uitzonderingen in onder andere:

* `connect-src`
* `img-src`
* `frame-src`
* `style-src`
* `font-src`

Deze uitzonderingen zijn niet uitsluitend relevant voor de werking van de betreffende componenten, maar vergroten ook de mogelijkheden voor andere code binnen de webpagina om verbindingen met externe partijen tot stand te brengen.

Zo kan het toestaan van een extern domein binnen `img-src` of `connect-src` een aanvullend kanaal bieden waarlangs gegevens uit de applicatie naar buiten kunnen worden verstuurd.

Daarbij hoeft de externe partij niet noodzakelijkerwijs uitvoerbare inhoud terug te sturen. Ook een verzoek om een afbeelding kan worden gebruikt om informatie naar een externe partij te versturen.

Vanuit het principe van minimale rechten (*least privilege*) is het bovendien onwenselijk om externe bronnen alvast toe te staan voor functionaliteit die mogelijk in de toekomst gebruikt zal worden.

Een CSP dient uitsluitend de bronnen toe te staan die noodzakelijk zijn voor de daadwerkelijk gebruikte functionaliteit.

## De aanwezigheid van CSP is geen garantie voor veiligheid

Bij het toetsen van webapplicaties op de aanwezigheid van beveiligingsmaatregelen wordt vaak gekeken naar de aanwezigheid en configuratie van bepaalde HTTP-headers.

Voor CSP is dit maar beperkt voldoende.

Een CSP met een lange lijst van toegestane bronnen kan in sommige gevallen veiliger zijn dan een ogenschijnlijk restrictieve CSP waarin een enkele externe dienst door middel van nonces of `strict-dynamic` de bevoegdheid krijgt om andere scripts te laden.

De kwaliteit van een CSP wordt uiteindelijk bepaald door de omvang van het effectieve vertrouwensgebied, niet uitsluitend door de restrictiviteit waarmee de header op het eerste gezicht is opgesteld.

Dit maakt het automatisch toetsen van CSP ook aanzienlijk complexer dan het toetsen van bijvoorbeeld HSTS.

Bij een inhoudelijke beoordeling van een CSP zou daarom niet uitsluitend gekeken moeten worden naar de aanwezige directives, maar ook naar de eigenschappen van de toegestane bronnen:

* Kan iedereen uitvoerbare inhoud op een toegestane bron publiceren?
* Kan de inhoud van een toegestane bron veranderen zonder tussenkomst van de beheerder van de webapplicatie?
* Kunnen vertrouwde scripts zelfstandig andere scripts laden?
* Worden de daadwerkelijk geladen afhankelijkheden gecontroleerd op integriteit?
* Zijn wijzigingen in deze afhankelijkheden zichtbaar binnen het reguliere ontwikkel- en beheerproces?
* Kan worden vastgesteld welke externe partijen uiteindelijk toegang krijgen tot gegevens binnen de webapplicatie?

Een dergelijke beoordeling vereist in veel gevallen niet alleen analyse van de HTTP-headers, maar ook analyse van de applicatie en de inhoud die tijdens het gebruik ervan wordt geladen.

## Aanbevelingen bij het gebruik van tagmanagers

Wanneer het gebruik van een tagmanager noodzakelijk wordt geacht, is het raadzaam om:

* De noodzaak van de tagmanager zelf periodiek te beoordelen.
* Geen `unsafe-eval` of `unsafe-inline` toe te staan uitsluitend om aanvullende marketingfunctionaliteit mogelijk te maken.
* Uitsluitend daadwerkelijk benodigde externe bronnen toe te staan.
* Het doorgeven van nonces en het delegeren van vertrouwen expliciet mee te nemen in de risicoanalyse.
* Het gebruik van eigen HTML, JavaScript en externe templates waar mogelijk te beperken.
* De [mogelijkheden voor het beperken van tagfunctionaliteit](https://developers.google.com/tag-platform/tag-manager/restrict) te benutten.
* Wijzigingen in tagmanagercontainers onder hetzelfde wijzigings- en beveiligingsbeleid te laten vallen als wijzigingen in de webapplicatie.
* De toegangs- en publicatierechten van de tagmanager strikt te beheren.
* De via de tagmanager geladen afhankelijkheden afzonderlijk te inventariseren en te controleren.
* Het gebruik van dergelijke diensten op pagina's met gevoelige gegevens, authenticatiefunctionaliteit of administratieve functies zoveel mogelijk te vermijden.
* Waar mogelijk gebruik te maken van lokaal beheerde, versiegebonden en vooraf gecontroleerde componenten.
* Doorlopend te controleren of de daadwerkelijk geladen inhoud overeenkomt met de verwachte inhoud.

Voor overheidsorganisaties is het daarnaast relevant om af te wegen in hoeverre het wenselijk is dat externe commerciële dienstverlening invloed heeft op de uitvoerbare inhoud van publieke dienstverlening. Dit raakt niet alleen informatiebeveiliging, maar ook privacy, digitale autonomie en grip op de softwareleveranciersketen.

## Tot slot

Google Tag Manager is in dit artikel een voorbeeld van een bredere ontwikkeling, waarbij steeds meer functionaliteit van webapplicaties wordt ondergebracht bij externe diensten die op hun beurt weer afhankelijk zijn van andere diensten.

Het gebruik van dergelijke diensten hoeft niet per definitie onveilig te zijn. Wel is het belangrijk dat organisaties zich realiseren welke bevoegdheden zij hiermee aan externe partijen overdragen.

De vraag is niet uitsluitend of we Google, of een andere leverancier, vertrouwen. De vraag is ook wie deze leverancier vertrouwt, wie inhoud op diens infrastructuur kan publiceren en welke bevoegdheden deze inhoud vervolgens krijgt binnen onze eigen applicatie.

Een Content Security Policy is bedoeld om dergelijke vertrouwensrelaties expliciet te maken en te begrenzen. Wanneer we vervolgens een groot deel van die bevoegdheden delegeren aan een extern platform, moeten we ons afvragen in hoeverre de oorspronkelijke beveiligingsdoelstelling nog wordt bereikt.

Het uitgangspunt zou moeten zijn dat externe diensten zich conformeren aan het beveiligingsbeleid van de webapplicatie, en niet dat het beveiligingsbeleid van de webapplicatie wordt afgezwakt om externe diensten te faciliteren.

## Bronnen en meer informatie

### Beveiligingsonderzoek

* [Recorded Future – Threat Actors Continue to Abuse Google Tag Manager for Payment Card e-Skimming](https://www.recordedfuture.com/research/threat-actors-continue-to-abuse-google-tag-manager-for-payment-card-e-skimming) (2022)
* [Sansec – Malicious GTM containers](https://sansec.io/malware/gtm-containers)
* [Sansec – Google services abused in skimming campaigns](https://sansec.io/research/google-services-abused-skimming-campaigns) (2024)

### Documentatie van Google

* [Use Tag Manager with a Content Security Policy](https://developers.google.com/tag-platform/security/guides/csp)
* [Malware detection](https://support.google.com/tagmanager/answer/6328489)
* [Community Template Gallery](https://support.google.com/tagmanager/answer/9454109)
* [Custom template permissions](https://developers.google.com/tag-platform/tag-manager/templates/permissions)
* [Custom template policies](https://developers.google.com/tag-platform/tag-manager/templates/policies)
* [Restrict tag deployment](https://developers.google.com/tag-platform/tag-manager/restrict)

### Webstandaarden

* [W3C – Content Security Policy Level 3](https://www.w3.org/TR/CSP3/)
* [MDN – Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP)
* [MDN – Subresource Integrity](https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity)


