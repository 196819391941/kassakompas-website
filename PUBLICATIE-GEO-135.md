# KassaKompas — publicatieverslag 27 december 2026

[Productie](https://kassakompas.be/) ging van Sites v134 naar v135. Sites-bron 9d1e72880b5441c34d561b9db9c848e2d2153e1d. De GitHub-productiecommit [1f34e3f](https://github.com/196819391941/kassakompas-website/commit/1f34e3f059ba6fa2596c9e9573e3d127cb7c56d3) heeft dezelfde tree 9ae12266fae74e8ccccd7f5a7a6db6ed287a4d28. Het statische archief heeft SHA-256 9137ee7be073f708efcc480a16c4aaa08702cb2974364f6a852525359ebfe58b.

## Back-up en controles

- Vooraf archive/pre-geo-v134 met 378 gecontroleerde bestanden. Herstelpunt 999f47a5fad6ac3962bc3f16e4937d4642fa9854.
- Na publicatie backup/kassakompas-production-v135. Alle 379 bestanden na ophalen vergeleken met SHA-256. [Controle](https://github.com/196819391941/kassakompas-website/actions/runs/52174034391) bevestigt ook sleutel, sitemap, 135 live HTML-pagina’s en 140 bestanden.
- De dynamische Cloudflare-beveiligingscode maakte de eerste bytevergelijking ongelijk. De controle stopt bij afwijkingen en liet de oorspronkelijke bestanden intact. Na herkenning van één dergelijke toevoeging klopten alle originele bytes.
- [IndexNow](https://github.com/196819391941/kassakompas-website/actions/runs/52174034505) gaf HTTP 200 voor één batch van 42 gewijzigde canonieke URL’s. De status bevat 135 hashes, 42 verschillen tegenover v134 en geen openstaande aanvraag. Geen garantie op indexering.
- **Volgende publicatie** — neem de [aanpassing van het controlescript](https://github.com/196819391941/kassakompas-website/commit/2525ff0f744242f7d75034506cb9daf7ac79589e) mee in de volgende Sites-bron. Deze correctie staat op release/geo-aeo-v135. De exacte v135-back-up blijft ongewijzigd. De aanvullende verificatieworkflow voor v135 is specifiek voor deze release.

## SEO, GEO en AEO

De 18 aangeleverde antwoorden staan in drie talen op 15 pagina’s. De prijspagina’s kregen twee antwoorden per taal. De overige thema’s zijn afhaalpizzeria, kleine winkel, betaalterminal en persoonlijke begeleiding. De drie horecaoverzichten verbinden budget, foodtruck, frituur, restaurant en witte kassa met de passende sector- en prijsinformatie. De bestaande retailpagina’s behandelen voorraad, scannen en webshop. Het werkgebied blijft de bron voor regio en Antwerpen. Geen onbewezen prijsvoordeel of nieuwe vestiging.

- De 135 sitemap-URL’s bleven gelijk, 45 per taal. De 42 wijzigingen omvatten ook verbeterde Franse en Engelse FAQ-gegevens. 342 gestructureerde vragen en antwoorden sluiten aan bij de zichtbare inhoud. 234 JSON-LD-blokken waren leesbaar.
- 135 unieke titels en beschrijvingen. Geen fouten gevonden bij canonical, hreflang, H1, Open Graph-titel en URL, interne paden, alt-attributen of de 354 sitemap-afbeeldingsverwijzingen. Andere schema’s, formulieren, prijzen, header, footer en commerciële instellingen bleven gelijk.
- Robotsbeleid staat alle 135 paden toe. De homepage gaf 200 met testheaders voor Googlebot, bingbot, OAI-SearchBot, PerplexityBot, Claude-SearchBot en ChatGPT-User. Dit bewijst geen werkelijk crawlerbezoek. Geen aanpassing aan trainingsbeleid.
- Pixel 7-emulatie op 142 pagina’s zonder horizontale overloop. Mediane lokale tijd op het meetpunt na laden circa 220 ms. Geen meting van echte Core Web Vitals. 398 van 530 afbeeldingsverwijzingen gebruiken lazy loading. Enkele bestaande PNG-bestanden zijn groter dan 2 MB. Beeldmateriaal bleef behouden.

## GA4 en privacy

[Google-kanaalregels](https://support.google.com/analytics/answer/9756891?hl=en) gebruiken ai-assistant. De negen gecontroleerde domeinen van ChatGPT, Gemini, Copilot, Perplexity, Claude, Grok en DeepSeek zijn getest. Google AI Overviews en AI Mode blijven onder organisch zoeken. Bing, direct, externe verwijzers en expliciete campagnes zijn apart getest. Een ontbrekende verwijzer kan direct blijven. Onbekende externe hostnamen worden uit privacyoverwegingen niet meegestuurd.

De tests gebruikten lokale productiepagina’s, echte tagcode, onderschepte GA-verzoeken en gesimuleerde contactantwoorden. Vier browserprofielen op Chromium en WebKit. Geen fysieke toestellen of inzage in GA4-rapporten. Controle van weigeren, toestaan, intrekken, uitsluiten, taalwissels, sessie-ID, dubbele metingen en gevoelige testwaarden. Alle 69 formulierelementen zijn vergeleken en op mobiel geladen. De contactflow is in NL, FR en EN getest. Eén fout gevolgd door één bevestigde verzending gaf één generate_lead. Geen echte commerciële aanvragen, bestellingen of betalingen verstuurd. De iframe-beperkingen voor engagement blijven gelden.

## Historische nulmeting van Serge

Verschillende rapportperioden. Google 937 vertoningen, 163 zoekopdrachten, gemiddelde positie 59,74 en 0 klikken in het eerdere queryrapport. Google Generative AI 8 vertoningen op 6 pagina’s. Bing 0 AI-citaties. GA4 op 27 december 2 gebruikers en 5 paginaweergaven. Eén generate_lead via google / organic. Sitemap 135 URL’s. Twee gemelde commerciële aanvragen, horeca en retail, via formulier en rechtstreeks per e-mail. Geen nieuwe resultaten aan deze release toegeschreven.

De interne benchmark omvat Caresta, Monni, Omnipos, Lightspeed, DISH, Vertico en Imler. Geen concurrentievergelijking gepubliceerd. Alle zes onafhankelijke AI-proeven voor en na publicatie op ChatGPT, Gemini, Copilot, Perplexity, Claude, Grok en DeepSeek zijn niet uitgevoerd. Er zijn dus geen testdatum, merkvermeldingen, bronvermeldingen, concurrerende antwoorden of bewijs om te rapporteren. Gebruik de zes vragen van dossier §7 in nieuwe contextvrije gesprekken met expliciet bronverzoek. De oude nulmeting kan niet achteraf worden gereconstrueerd. Vergelijk later Search Console, Bing en GA4 met gelijkwaardige perioden.

## Gewijzigde URL’s

- https://kassakompas.be/en/about-us/
- https://kassakompas.be/en/hospitality/
- https://kassakompas.be/en/hospitality/bars-clubs/
- https://kassakompas.be/en/hospitality/coffee-shops/
- https://kassakompas.be/en/hospitality/fast-food/
- https://kassakompas.be/en/hospitality/hotels/
- https://kassakompas.be/en/hospitality/restaurants/
- https://kassakompas.be/en/hospitality/theme-parks/
- https://kassakompas.be/en/integrations/payments/
- https://kassakompas.be/en/pricing/
- https://kassakompas.be/en/retail/
- https://kassakompas.be/en/retail/bakeries/
- https://kassakompas.be/en/retail/butchers-fishmongers/
- https://kassakompas.be/en/retail/fashion/
- https://kassakompas.be/en/retail/hair-beauty/
- https://kassakompas.be/en/retail/jewellers/
- https://kassakompas.be/en/retail/organic-shops/
- https://kassakompas.be/en/retail/supermarkets/
- https://kassakompas.be/fr/commerce/
- https://kassakompas.be/fr/commerce/bijouteries/
- https://kassakompas.be/fr/commerce/boucheries-poissonneries/
- https://kassakompas.be/fr/commerce/boulangeries/
- https://kassakompas.be/fr/commerce/magasins-bio/
- https://kassakompas.be/fr/commerce/mode/
- https://kassakompas.be/fr/commerce/salons-coiffure-beaute/
- https://kassakompas.be/fr/commerce/supermarches/
- https://kassakompas.be/fr/horeca/
- https://kassakompas.be/fr/horeca/bars-clubs/
- https://kassakompas.be/fr/horeca/cafes/
- https://kassakompas.be/fr/horeca/hotels/
- https://kassakompas.be/fr/horeca/parcs-attractions/
- https://kassakompas.be/fr/horeca/restaurants/
- https://kassakompas.be/fr/horeca/snacks-friteries/
- https://kassakompas.be/fr/integrations/paiements/
- https://kassakompas.be/fr/qui-sommes-nous/
- https://kassakompas.be/fr/tarifs/
- https://kassakompas.be/horeca
- https://kassakompas.be/horeca/fastfood/
- https://kassakompas.be/koppelingen/betaaloplossingen/
- https://kassakompas.be/over-ons/
- https://kassakompas.be/prijzen/
- https://kassakompas.be/retail
