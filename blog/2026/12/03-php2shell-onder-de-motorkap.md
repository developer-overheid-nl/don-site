---
description:
  "PHP2Shell is de verzamelnaam voor twee kritieke lekken in PHP. Esmeralda
  Tijhoff en Nick Wiegers van DICTU duiken in de techniek erachter en laten
  zien wat je nu moet doen."
authors: [esmeralda-tijhoff, nick-wiegers]
image: ./img/php2shell-shell.png
tags:
  - informatiebeveiliging
  - open-source
  - infrastructuur
  - php
  - security-by-design
---

# PHP2Shell: hoe DICTU deze PHP-crisis aanpakte plus een technische deepdive

![PHP-logo met een shell-illustratie voor PHP2Shell](./img/php2shell-shell.png)
_Afbeelding: bewerking van het
[PHP-logo](https://www.php.net/download-logos.php) door Colin Viebrock,
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.nl). De
bewerking valt onder dezelfde licentie._

> _Bij het onderzoek en fact-check voor dit artikel hebben de auteurs
> assistentie gekregen van AI._

De PHP-crisis had ook een grote impact bij [DICTU](https://www.dictu.nl/),
onderdeel van het ministerie van Economische Zaken en Klimaat. Nick Wiegers,
senior PHP developer van het zakenvolgsysteem Achilles, duikt in de techniek
achter PHP2Shell. Dat doet hij samen met Esmeralda Tijhoff, product owner voor
GovNL CMS, de generieke basiswebsite voor rijksoverheden, en het Generieke
Intranet GIDD. Beide zijn gebouwd in [Drupal](https://www.drupal.org/), een open
source PHP CMS. Sinds 1 december is Esmeralda OSPO bij DICTU.

<!-- truncate -->

## De crisis vanuit de werkvloer gezien

Op 21 oktober gaf Esmeralda als product owner de opdracht om de Drupal-websites
en -intranetten die onder haar beheer vielen offline te halen. Grote,
impactvolle projecten waar ambtenaren en burgers dagelijks op vertrouwen. Het is
een besluit dat ingaat tegen alles waar ze als PO voor stond: "Je bent er om je
afnemers verder te helpen en drempels weg te nemen, en op dat moment ben je zelf
degene die hun werk stillegt. Medewerkers bij onze afnemers konden niet meer
verder, en burgers die informatie zochten, kwamen bij een site die er niet meer
was." Dankzij het goede lifecycle management van het team konden de
Drupal-projecten dezelfde avond weer online met de
[nieuwe PHP-update van de PHP Foundation](https://thephp.foundation/blog/2026/10/21/todays-php-security-release-and-how-were-strengthening-php-security/).

### Achilles ging op zwart

Ook Achilles, een grote PHP-applicatie voor ambassadeurs wereldwijd, ging
tijdelijk op zwart. Achilles wordt door de ambassades gebruikt om de handel met
Nederland te bevorderen, en is wereldwijd een belangrijke bron van informatie.
Bij Achilles kwam in de avond van 20 oktober al het bericht over een mogelijke
kwetsbaarheid binnen PHP, wat de ochtend erop resulteerde in een crisisscenario.
Nick: "Na het bekijken van de kwetsbaarheid kwamen er een aantal 'mogelijke'
oplossingen om het lek te omzeilen. Deze oplossingen hebben wij als team bekeken
en getest, maar bleken toch niet genoeg te zijn, waardoor er rond 10:30 werd
besloten Achilles offline te zetten."

Een applicatie volledig offline halen is een ingrijpende beslissing, en niet een
beslissing die zomaar wordt gemaakt. Het team voelde de druk om snel weer live
te gaan. "Daarbij stond de [website van PHP](https://www.php.net/) centraal en
continu op verversen (F5) om als eerste het nieuwste nieuws te ontvangen en er
als de kippen bij te zijn."

De PHP Foundation had de release gepland voor 16:00 Nederlandse tijd. Nick:
"Omstreeks 15:45 kwam het bericht dat er een nieuwe versie was vrijgegeven. Dit
was geweldig nieuws, want daardoor hebben wij als team het voor elkaar weten te
krijgen om de applicatie als eerste weer online te krijgen. Dit gebeurde stipt
om 16:00."

In de dagen die volgden werden meer kwetsbaarheden bekend die een soortgelijke
oorzaak hebben. Esmeralda en Nick duiken in de techniek achter de kwetsbaarheden
en analyseren wat er misging in de engine van PHP. Omdat
[PHP open source is](https://github.com/php/php-src), kun je precies nagaan wat
er in de engine misging. Zij zien een nieuwe generatie bugs opstaan waar je snel
maatregelen tegen kunt, en moet, nemen.

## Waarom dit type kwetsbaarheden ook andere codebases bedreigt

Het patroon dat de kwetsbaarheden veroorzaakt, is niet uniek voor PHP. Je kunt
drie fasen onderscheiden, die ik hieronder in detail toelicht. In het kort: code
maakt state zichtbaar of breekt die af, doet daarna iets wat kan mislukken, en
rondt pas daarna af. Een fatale fout in die middelste stap slaat het afronden
over, en wie de state later leest, gaat ervan uit dat die klopt.

### Fase 1: state zichtbaar maken of afbreken

De code past gedeelde state aan voordat het werk klaar is. Bij CVE-2026-109618
hoogt PHP de tellers van een hashtabel op voordat het nieuwe element een sleutel
heeft. Vanaf dat moment telt de tabel een element mee dat nog niet bestaat. Het
kan ook andersom: state wordt al afgebroken of vrijgegeven, terwijl er elders
nog een verwijzing naar bestaat.

### Fase 2: iets doen wat kan mislukken

Daarna volgt een stap die kan mislukken, zoals een geheugenaanvraag. In PHP was
dat het kritieke punt. Liep een aanvraag tegen `memory_limit` aan, dan sprong de
engine weg en kwam de onderbroken functie nooit meer terug. Een aanvaller kon
dat moment van buitenaf sturen.

### Fase 3: afronden

Pas daarna maakt de code haar werk af: de sleutel en waarde invullen, of globale
state terugzetten. Wordt deze stap overgeslagen, dan blijft de state uit fase 1
half af achter. Wie die later leest, zoals de shutdown van het request of een
volgend request in dezelfde worker, gaat ervan uit dat ze klopt.

### Niet alleen in PHP

En dat kan in elke codebase gebeuren, niet alleen in C. Een teller die al is
opgehoogd, een record dat al in de cache staat, een databasevlag die al op
"bezig" staat of een statische variabele in een proces dat lang draait: het
mechanisme is steeds hetzelfde. PHP-applicaties met een worker-model, zoals
onder [FrankenPHP](https://frankenphp.dev/) of
[RoadRunner](https://roadrunner.dev/), hebben precies deze vraag over state
tussen requests. Bij een code review helpt het om bij zulke code twee dingen na
te gaan. Kan deze stap halverwege worden onderbroken, en wie leest de state als
dat gebeurt?

Ook op engine-niveau is dit niet PHP-eigen. Dat een interpreter die in C is
geschreven bij een fatale fout zijn uitweg zoekt met `setjmp()` en `longjmp()`,
is een gevolg van C zelf, dat geen exceptions kent. **Lua** lost zijn errors
bijvoorbeeld op met precies hetzelfde mechanisme (`luaD_throw()`), en **Ruby's**
`rb_protect` leunt op hetzelfde principe van non-local exits. Bij runtimes met
automatisch geheugenbeheer is de kans op dit patroon kleiner, maar nog steeds
niet nul: ook daar kan een fatale fout, zoals een geheugentekort, het mechanisme
om op te ruimen in gevaar brengen op de plekken waar de runtime zelf in de
problemen zit. Dit type bug wordt dus veroorzaakt door dit patroon.

De fix in de PHP-update wijst ook in die richting. Laat een `delayed error` een
uitkomst zijn die de code kan afhandelen, in plaats van weg te springen. Rond
eerst af en maak het resultaat daarna pas zichtbaar. Zet gedeelde state terug op
vaste momenten aan het begin en eind van elk request, hoe dat ook is afgelopen.

Vraag jezelf bij jouw projecten af: kan deze stap halverwege worden onderbroken,
en wie leest de state als dat gebeurt?

## Het technische verhaal achter de kwetsbaarheden

PHP2Shell is de verzamelnaam voor twee kritieke lekken waarmee een aanvaller
zonder in te loggen code op een server kon uitvoeren:
[CVE-2026-109618](https://github.com/php/php-src/security/advisories/GHSA-w8hw-w9fx-j79w)
en
[CVE-2026-109619](https://github.com/php/php-src/security/advisories/GHSA-6wmf-4rv5-p3rp).
[Calif](https://calif.io/php2shell) is het securitybedrijf dat de lekken samen
met onderzoekers van Wiz en OpenAI vond en bij PHP meldde. Het bedrijf meldde
dat het zonder in te loggen code kon uitvoeren op onder meer WordPress, Drupal,
Joomla, MediaWiki, Magento en Nextcloud. Het lek zit onder de applicatie, dus
een loginformulier of autorisatiecontrole in je eigen code houdt het niet tegen.
De enige bescherming was offline halen en zo snel mogelijk updaten.

Raakte een request door zijn geheugen heen, dan sprong PHP direct terug naar een
herstelpunt en sloeg de opruimcode over van de functie die op dat moment bezig
was. Daardoor bleef er soms half opgebouwde data achter, of een pointer naar
geheugen dat al was vrijgegeven, en die werd later door PHP zelf of door een
volgend request in hetzelfde proces als geldig behandeld. Wie precies kon
bepalen waar het geheugen opraakte, kon zo code uitvoeren op de server, voordat
de applicatie ook maar één regel had gedraaid.

![Hoe PHP2Shell tot code-uitvoering leidt: een aanvaller stuurt een request met een payload, het geheugen loopt vol, PHP springt midden in een functie terug naar een herstelpunt, de opruimcode wordt overgeslagen zodat de payload blijft staan, en PHP of een volgend request leest de achtergebleven data als geldig en voert de payload als code uit. Dit gebeurt allemaal voordat de applicatie één regel draait](./img/php2shell-overzicht.svg)

### Een geheugentekort is geen gewone fout

PHP is geschreven in C, en C kent geen exceptions. Om bij een fatale fout toch
snel uit een diepe reeks functieaanroepen te komen, gebruikt de Zend-engine
`setjmp()` en `longjmp()`. De macro `zend_try` legt met `setjmp()` een
herstelpunt vast. `zend_bailout()` springt daar met `longjmp()` naar terug en
slaat alles over wat ertussen op de C-stack stond. Een `finally` of een
destructor is er niet, dus de onderbroken functie krijgt geen kans om haar werk
af te maken of terug te draaien.

Tot en met PHP 8.4.26 liep elke overschrijding van
[`memory_limit`](https://www.php.net/manual/en/ini.core.php#ini.memory-limit)
via die route. In
[`Zend/zend_alloc.c`](https://github.com/php/php-src/blob/php-8.4.26/Zend/zend_alloc.c)
ziet dat er, iets ingekort, zo uit:

```c
static ZEND_COLD ZEND_NORETURN void zend_mm_safe_error(zend_mm_heap *heap,
    const char *format, size_t limit, size_t size)
{
    heap->overflow = 1;
    zend_try {
        zend_error_noreturn(E_ERROR, format, limit, size);
    } zend_catch {
    }  zend_end_try();
    heap->overflow = 0;
    zend_bailout();
    exit(1);
}
```

Na de bekende melding "Allowed memory size of … bytes exhausted" volgde dus een
sprong, en die vertrok vanuit `emalloc()`, midden in de functie die om geheugen
vroeg. Welke functie dat was, hing af van het moment waarop de limiet werd
bereikt, en dat moment bleek een aanvaller van buitenaf te kunnen sturen.

Voor elk van de twee lekken publiceerde het PHP-securityteam een
[security advisory op GitHub](https://github.com/php/php-src/security/advisories):
de officiële beschrijving van de kwetsbaarheid, met de getroffen versies, de fix
en tijdelijke maatregelen. In de rest van dit artikel heet dat kortweg de
advisory.

Volgens de security advisory van PHP is geheugen van een request soms al
bereikbaar voordat het volledig is geïnitialiseerd. Mislukt op dat moment een
allocatie, ook een die er los van staat, dan blijft dat geheugen ongeldig
achter. De shutdown van het request leest het later dus toch uit.

### Een array met een element dat niet bestaat

Bij CVE-2026-109618 is dat ook goed te zien. Verwerkt PHP een
multipart/form-data-request, dan bouwt het arrays voor de formuliervelden en
voor de metadata van uploads. Elke nieuwe sleutel gaat via
`_zend_hash_str_add_or_update_i()` in
[`Zend/zend_hash.c`](https://github.com/php/php-src/blob/php-8.4.26/Zend/zend_hash.c):

```c
add_to_hash:
    idx = ht->nNumUsed++;
    ht->nNumOfElements++;
    p = ht->arData + idx;
    p->key = key = zend_string_init(str, len, GC_FLAGS(ht) & IS_ARRAY_PERSISTENT);
    p->h = ZSTR_H(key) = h;
    /* daarna wordt de waarde gezet */
```

`nNumUsed` en `nNumOfElements` worden opgehoogd voordat de sleutel bestaat.
Meestal maakt dat niet uit, want een paar regels later is het element compleet.
Maar `zend_string_init()` vraagt geheugen aan, en als juist die aanvraag over de
limiet gaat, springt de engine weg. De hashtabel telt dan een element mee dat
nooit is ingevuld. In dat vak staat wat er toevallig nog in het geheugen stond.
Het probleem is natuurlijk dat PHP bij het opruimen die restbytes behandelt als
een geldige sleutel en waarde, met pointers en destructors erbij.

Een aanvaller moet de limiet dus wel precies op die plek laten vallen en bepalen
wat er in dat vak staat om echt iets te kunnen doen. De advisory noemt een paar
voorbeelden waarop aanvallers veel geheugen kunnen laten verbruiken zonder de
gewone grenzen te raken. Multipart-requests zonder bruikbare lengte komen langs
de eerste controle op `post_max_size` en blijven daarna gewoon data aanleveren.
Elk deel van een multipart-body mag onbeperkt veel headers hebben, en die nemen
in PHP veel meer ruimte in dan op de lijn. Lege uploadvelden tellen niet mee
voor `max_file_uploads`, maar leveren wel arrays met metadata op, zeker met diep
geneste veldnamen. Dit gebeurt allemaal tijdens het parsen van de body, ruim
voordat de applicatie aan de beurt is.

### Een pointer die het request overleeft

CVE-2026-109619 werkt anders, maar ook hier draait het om geheugen. Onder Apache
`mod_php` of PHP-FPM handelt één worker veel requests na elkaar af. Aan het eind
van een request wordt het bijbehorende geheugen in één keer vrijgegeven, maar
sommige globale variabelen van de worker blijven bestaan en moeten vóór dat
moment worden teruggezet. Gebeurt dat niet, dan wijst zo'n variabele naar
vrijgegeven geheugen dat het volgende request weer gaat gebruiken. Dat is een
use-after-free die over de grens van een request heen reikt.

De advisory spreekt van een producent en een consument. De producent laat state
achter in een globale variabele, bijvoorbeeld omdat een fatale fout de reset
overslaat. Daarvoor is geen geheugentekort nodig: een parse error, een mislukte
`require` of "Maximum execution time exceeded" kan hetzelfde doen. De consument
draait later in dezelfde worker, nog voordat het nieuwe request normaal is
opgestart, en gebruikt de oude state.

De belangrijkste producent zat in
[session upload progress](https://www.php.net/manual/en/session.upload-progress.php),
waarmee PHP de voortgang van een upload in de sessie bijhoudt. Tot de releases
van november stond die functie standaard aan. Ze draait terwijl de body wordt
geparst. Aan het begin van een bestandsupload start de callback
`php_session_rfc1867_callback()` in
[`ext/session/session.c`](https://github.com/php/php-src/blob/php-8.4.26/ext/session/session.c)
alvast de sessie en zet de sessie-id in `PS(id)`. Opgeruimd wordt er pas aan het
eind van de multipart-body. Treedt daartussen een fatale fout op, dan blijft
`PS(id)` verwijzen naar geheugen van een request dat al is afgelopen. Wiz liet
zien dat een volgend request die oude pointer als string kan uitlezen en de
inhoud in een sessiecookie terugstuurt. Zo lekt geheugen van andere requests
naar buiten, en daarmee de adresinformatie die een aanvaller nodig heeft om ASLR
te omzeilen.

Ook de consumenten zitten op plekken waar weinig ontwikkelaars aan denken. Onder
`mod_php` worden `php_value` en `php_flag` uit `.htaccess` of de
Apache-configuratie toegepast voordat het request start. Geeft zo'n instelling
een waarschuwing of deprecation, dan raakt PHP de oude foutstatus al aan, ook
als `display_errors` uit staat en er niets wordt gelogd. Onder FPM kunnen
`PHP_VALUE` en `PHP_ADMIN_VALUE` uit de webserver hetzelfde veroorzaken. PHP 8.5
voegde nog een route toe: `fatal_error_backtraces` staat daar standaard aan, en
de backtrace van een fatale fout werd niet goed opgeruimd.

### Waarom mod_php het hardst werd geraakt

Of producent en consument elkaar treffen, hangt af van hoe PHP op de server
draait. Onder `mod_php` voert PHP de shutdown van een request ook uit als het
opstarten is mislukt. Daar is volledige remote code execution via HTTP
aangetoond, met de standaard geheugenlimiet. FPM beëindigt bij een mislukte
start het child-proces, waardoor een deel van de aanvalsreeksen niet werkt. Toch
is voor CVE-2026-109619 via session upload progress ook een werkende aanval op
FPM gevalideerd, met een gewone dynamische pool en een geschikte functie in de
applicatie. Voor FrankenPHP en LSAPI baseren de advisories zich op analyse van
de broncode.

Omdat workers lang blijven draaien, beschermt een bijgewerkt bestand op schijf
een worker die al loopt niet. Na een update moeten ze allemaal opnieuw worden
gestart.

## De oplossing voor geheugenproblemen

Na de update loopt een geheugentekort niet meer via `longjmp()`. De advisory
beschrijft twee grenzen: een delayed, nette soft OOM op het eerstvolgende
veilige punt in de virtuele machine, en een directe hard OOM bij een tweede,
hogere grens.

In
[`zend_alloc.c` van PHP 8.4.27](https://github.com/php/php-src/blob/php-8.4.27/Zend/zend_alloc.c)
komt de controle uit bij `zend_mm_check_limit()`. Gaat een aanvraag over de
gewone limiet, dan legt de allocator de fout vast in `EG(delayed_oom)` en levert
het geheugen toch:

```c
/* Is the soft limit exceeded or going to be exceeded? */
if (UNEXPECTED(heap->limit < heap->real_size || add_size > heap->limit - heap->real_size)) {
    /* ... */
    if (!heap->fallible && add_size > heap->hard_limit - heap->real_size) {
        zend_mm_hard_limit_error(heap, add_size ZEND_FILE_LINE_RELAY_CC);
    }
    /* ... */
    if (!ZEND_HAS_OOM()) {
        zend_mm_delayed_error("Allowed memory size of %zu bytes exhausted (tried to allocate %zu bytes)",
            heap->limit, add_size);
    }
    return heap->fallible ? FAILURE : SUCCESS;
}
```

De functie die om geheugen vroeg, kan haar werk nu afmaken, en een element in
een hashtabel krijgt gewoon zijn sleutel. Op het volgende veilige punt handelt
`zend_handle_delayed_oom()` de fout af en stopt de uitvoering met dezelfde
melding als voorheen. Code die met een mislukte allocatie kan omgaan, gebruikt
nieuwe fallible allocators die `NULL` of `FAILURE` teruggeven. De
multipart-parser controleert zelf of er een fout openstaat, ruimt op en stopt.

Leg je de oude en de nieuwe `zend_hash.c` naast elkaar, dan zie je dat de
volgorde in `_zend_hash_str_add_or_update_i()` gelijk is gebleven. De tellers
gaan nog steeds eerst omhoog. Maar dat kan nu geen kwaad meer, omdat de
allocatie in die functie niet meer wordt onderbroken. De fix zit in de
allocator, niet op de plek waar het lek zichtbaar werd.

Een request mag nu tijdelijk boven `memory_limit` uitkomen, en daarom is er een
vangnet. Boven de harde limiet schrijft `zend_mm_hard_limit_error()` een melding
naar stderr en stopt het proces met `_exit(137)`, zonder herstelpoging.
Standaard ligt die grens op twee keer `memory_limit`, en bij een limiet boven 1
GB op `memory_limit` plus 1 GB. Je stelt dit in met de nieuwe instelling
`memory_hard_limit_percent`.

Voor CVE-2026-109619 is een bredere reset toegevoegd van fout-, sessie-, object-
en extensie-state. In de sessie-callback roept PHP bij `MULTIPART_EVENT_START`
nu eerst `php_rinit_session_globals()` aan. Het commentaar erbij legt uit
waarom: deze code draait vóór RINIT en moet dus vroeg worden opgeschoond.

Beheerders merken dus zeker iets van de gefixte code. Een request kan kort meer
geheugen gebruiken dan `memory_limit`, en een worker die de harde grens raakt,
stopt zonder de gewone opruiming. Extensies die tijdens upload progress
callbacks objecten verwachtten, krijgen die niet meer. Houd daar dus rekening
mee bij monitoring en bij de omvang van containers.

## Op zoek naar soortgelijke kwetsbaarheden

Zodra bekend is dat onderbroken operaties en achtergebleven state tot
code-uitvoering kunnen leiden, zoeken onderzoekers en het securityteam elke plek
af waar dat patroon ook voorkomt. Daardoor kwamen snel na de update nieuwe
kwetsbaarheden naar boven.

Twee dagen na de noodreleases meldde PHP een derde manier om code uit te voeren,
[CVE-2026-115560](https://github.com/php/php-src/security/advisories/GHSA-658j-r8rw-q6mx).
Die werkt alleen in een ongebruikelijke configuratie. Een applicatie zet
`session.serialize_handler` op `php_binary` of `php_serialize`, zet die met
`ini_set()` vóór `session_start()` terug naar `php`, en heeft session upload
progress aan. PHP vond die combinatie zeldzaam genoeg om de fix mee te nemen in
de gewone releasecyclus. Tot dan was het advies hetzelfde als bij
CVE-2026-109619: zet upload progress uit.

Die gewone release kwam op 19 november: PHP 8.2.36, 8.3.37, 8.4.28 en 8.5.13, en
het nieuwe PHP 8.6.0 met dezelfde fixes. Er zitten zeventien kwetsbaarheden in,
waarvan zeven kritiek, opnieuw met een CVSS 4.0-score van 9.2. Lang niet alle
hebben met PHP2Shell te maken. Zo is er ook
[request smuggling in PHP-FPM](https://github.com/php/php-src/security/advisories/GHSA-qc49-hpvq-g2w6),
als de webserver FastCGI-verbindingen hergebruikt en de applicatie de request
body niet uitleest.

Een aantal volgt wel hetzelfde patroon als in oktober. De
[changelog van 8.4.28](https://www.php.net/ChangeLog-8.php#8.4.28) noemt een
use-after-free na een onderbroken shutdown van de sessie,
[CVE-2026-129481](https://github.com/php/php-src/security/advisories/GHSA-g3vh-838c-65v7),
veroorzaakt door een fatale fout in een callback tijdens het opruimen. Bij
[CVE-2026-126714](https://github.com/php/php-src/security/advisories/GHSA-fm2m-fjf5-v3cp)
kan een half overschreven sessiebestand tot code-uitvoering leiden.
[CVE-2026-129496](https://github.com/php/php-src/security/advisories/GHSA-gr4f-wgx5-jpfv)
is een use-after-free in de tijdzonecache: waarschuwingen bij het opstarten die
naar een logbestand gaan, laten een vrijgegeven cache achter die het eerste
request weer leest. Alleen in PHP 8.5 zitten nog twee lekken in de engine zelf,
[CVE-2026-129182](https://github.com/php/php-src/security/advisories/GHSA-2fjv-p558-g82m)
en
[CVE-2026-129474](https://github.com/php/php-src/security/advisories/GHSA-8mjj-2r7p-4hg2),
waarbij de backtrace van een fatale fout oude gegevens meeneemt naar het
volgende request. Bij de tweede gaat het om de argumenten van `__call()` of
`__callStatic()`.

Eén aanpassing in verband met deze kwetsbaarheden merk je direct: sinds 8.4.28
staat `session.upload_progress.enabled` standaard uit. In
[`ext/session/session.c`](https://github.com/php/php-src/blob/php-8.4.28/ext/session/session.c)
is de standaardwaarde van 1 naar 0 gegaan, dus wie de functie nodig heeft, moet
haar zelf aanzetten.

## Wat je nu moet doen

Updaten is de enige volledige oplossing, en de release van oktober is niet meer
genoeg. Ga naar
[8.2.36, 8.3.37, 8.4.28 of 8.5.13, of naar 8.6.0](https://www.php.net/downloads.php).
Daarin zitten de fixes voor PHP2Shell en die van november. Voor 7.4, 8.0 en 8.1
kwamen in oktober alleen reparaties in broncode en in november niets meer, dus
reken er niet op dat die versies deze fixes krijgen (zie
[ondersteunde versies](https://www.php.net/supported-versions.php)). Herstart na
de update alle workers, ook de FPM-master en andere processen die lang draaien,
en bouw containers met een eigen PHP opnieuw.

Controleer daarna wat er echt draait. Distributies passen fixes vaak toe zonder
het versienummer te veranderen, dus kijk bij een afwijkend nummer in de security
tracker van je leverancier. `memory_hard_limit_percent` bestaat alleen in
versies met de fix voor PHP2Shell, maar zegt niets over de fixes van november.
Deze controle toont daarom ook de versie en de SAPI:

```bash
php -r 'echo PHP_VERSION, " ", PHP_SAPI, PHP_EOL; var_dump(ini_get("memory_hard_limit_percent") !== false);'
```

Doe dat ook met de PHP van je webserver, bijvoorbeeld met een tijdelijk script
dat je daarna verwijdert, of met `php-fpm -v`. De CLI kan een andere binary
zijn.

Kun je niet meteen updaten, dan helpen tijdelijke maatregelen, al dekt geen
ervan alles. `session.upload_progress.enabled=0` sluit de sessieroute van
CVE-2026-109619 en CVE-2026-115560 af, maar niet CVE-2026-109618. Na de update
staat die functie al uit, maar zoek in je configuratie of ze ergens expliciet
wordt aangezet. Op PHP 8.5 sluit `fatal_error_backtraces=0` de bekende
backtrace-routes af, en blokkeert `zend.exception_ignore_args=1`, de waarde in
`php.ini-production`, de route via `__call()`.

Voor CVE-2026-109618 noemt de advisory `memory_limit=-1`, met een limiet die je
buiten PHP afdwingt, bijvoorbeeld een cgroup per worker. Gebruik daarvoor geen
`RLIMIT_AS` of `RLIMIT_DATA`, want die laten `mmap()` mislukken en brengen je zo
juist op het kwetsbare pad. Neemt je applicatie geen uploads aan, blokkeer
multipart/form-data dan al bij de webserver of proxy. Zo niet, beperk het aantal
delen en headers per deel en houd `post_max_size` laag. Zet het hergebruik van
FastCGI-verbindingen uit tot FPM is bijgewerkt, en zorg dat applicaties die een
sessieopslag delen dezelfde `session.serialize_handler` gebruiken.

Ruim verouderde of ongeldige instellingen op in `.htaccess`, Apache-directives
en `PHP_VALUE`, want elke waarschuwing die daar ontstaat, kan als consument
dienen. Zet instellingen waar het kan in `php.ini` of de FPM-pool.

Kijk tot slot terug in je logs. Zoek naar multipart-requests rond
geheugenfouten, mislukte responses en workers die steeds opnieuw stoppen. Aan de
process-id's zie je of verdachte requests bij dezelfde worker terechtkwamen. Een
bijgewerkte server zegt niets over wat er vóór de update is gebeurd.

## Dankzij open source kunnen we dergelijke analyses maken

Een besluit zoals dat van 21 oktober neem je op basis van een advisory en een
CVSS-score. Achter die score zat dus geen slordige regel code, maar een
ontwerpkeuze uit de begintijd van de engine: bij een fatale fout direct
terugspringen naar een herstelpunt. Twintig jaar ging dat goed, tot iemand (met
AI) kon sturen waar die sprong begon. De fix van oktober verving de sprong door
een `delayed error`, en de release van november liet zien dat achtergebleven
state op meer plekken problemen gaf.

Omdat dat allemaal openbaar is, van de advisories tot de broncode, kunnen we
meekijken en analyses zoals deze maken. Zo zijn we beter bewapend tegen het
achterliggende probleem, en kun je de volgende keer beter onderbouwen waarom je
een site offline haalt, en voor hoe lang dat nodig is. Dat is cruciale kennis
voor ontwikkelaars en product owners. En ook dat is de kracht van open source.

### Meer lezen

- PHP Foundation:
  [Today's PHP security release, and how we're strengthening PHP security](https://thephp.foundation/blog/2026/10/21/todays-php-security-release-and-how-were-strengthening-php-security/)
- Calif:
  [PHP2Shell, a tale of two PHP remote vulnerabilities](https://calif.io/php2shell)
- Alexandre Daubois:
  [What the PHP2Shell rumors got wrong](https://daubois.dev/blog/cve-2026-109618-php2shell-rumors/)
- php[architect]:
  [PHP's November security release, seven critical fixes explained](https://phparch.com/blog/phps-november-security-release-seven-critical-fixes-explained)
