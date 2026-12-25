# KassaKompas — testverslag marketingmeting

## Reikwijdte

Ongepubliceerd concept op basis van Sites v132 en GitHub-werkversie 1583159. Alle 142 oorspronkelijke pagina’s behouden hun bestaande meetinvoeging. In deze wijziging zijn geen publieke pagina’s, metadata, sitemaps, SEO- of GEO-bestanden aangepast. Alleen de meetdocumenten en het gedeelde contactscript veranderen in dist. De betaal- en bestelcode blijft ongewijzigd.

De website gebruikt alleen de directe Google-tag G-ZZ5CPRMBME. GTM-M86SHQR2 wordt niet geladen. Een installatie via GTM vereist eerst uitschakeling van deze directe tag. De externe configuratie van Google Analytics en GTM is niet gewijzigd of geverifieerd.

## Bronnen en campagnes

Het meetdocument behoudt een opgeschoond pad. De hoofdsite geeft uitsluitend bekende HTTPS-herkomstdomeinen door, zonder pad, zoekopdracht of fragment. De tag krijgt ook een geconstrueerde campagne-URL. Dat ondervangt het ontbreken van de echte verwijzer in een iframe. Bij afwezigheid van een herkenbare bron wordt geen herkomst verzonnen. Een bezoek uit een app zonder verwijzer of markering kan dus direct blijven.

| Geteste verwijzer | Bron | Standaardmedium |
|---|---|---|
| www.google.be | google | organic |
| www.bing.com | bing | organic |
| chatgpt.com | chatgpt | referral |
| gemini.google.com | gemini | referral |
| copilot.microsoft.com | copilot | referral |
| www.perplexity.ai | perplexity | referral |

Toegestane UTM-waarden krijgen voorrang op de verwijzer. De lijst in dist/kk-privacy.js beperkt utm_source tot de zes bronnen en bekende aliassen. utm_medium, utm_campaign, utm_content en utm_term zijn beperkt tot gecontroleerde publieke labels. Voorbeeld voor een nieuwe campagne is `?utm_source=bing&utm_medium=cpc&utm_campaign=horeca_2026&utm_content=cta`. Breid de lijst vooraf uit voor nieuwe labels. Dubbele waarden en vrije tekst worden genegeerd.

De bezoeker moet statistieken toestaan. De afzonderlijke, standaard uitgevinkte optie voor lokale advertentieherkenning is ook vereist voor het gebruik van gclid, gbraid, wbraid of msclkid. Deze waarden dienen uitsluitend voor een lokale schatting van Google of Bing als betaalde bron. Geen opslag of doorgifte van ruwe klik-ID’s, dus geen individuele advertentiematching of offline conversie-import. Advertentietoestemming bij Google blijft geweigerd. Eerdere weigering en browseruitsluiting blijven gelden. Voor een eerder akkoord wordt opnieuw toestemming gevraagd wegens de extra meetdoelen.

## Conversies

| Gebeurtenis | Betekenis |
|---|---|
| phone_click | Klik op een tel-link. Geen bewijs van een gesprek. |
| quote_click | Aanvinken van de nieuwe optionele offertekeuze op het contactformulier. |
| demo_click | Klik op de actieve aanvraagknop van de richtprijswizard. |
| generate_lead met lead_type=quote | Verzenddienst heeft een offerteaanvraag aanvaard. |
| generate_lead met lead_type=contact | Verzenddienst heeft een andere contactaanvraag aanvaard. |

Het offertekeuzevak voegt een vertaalde aanduiding toe aan het onderwerp voor de verkoopdienst. Formulierinhoud gaat via de bestaande verzendkoppeling, niet naar GA4. Alleen een geslaagde HTTP-respons met positieve ok-bevestiging telt. De bevestiging bewijst geen mailboxaflevering. Voor dat laatste is een afzonderlijke afleverbevestiging van de mailprovider nodig. Tel uitsluitend generate_lead als belangrijke gebeurtenis voor aanvragen. Registreer lead_type in GA4 als gebeurtenisdimensie voor uitsplitsing. Dit zijn beheeradviezen.

## Controles en uitkomsten

Playwright met lokale productie-URL, een lokaal geladen Google-script voor de opgegeven ID, onderschepte netwerkverzoeken en gesimuleerde contactantwoorden. Geen live formulier, betaling of GA4-rapport getest. Linux-browserprofielen simuleren apparaten.

| Controle | Resultaat |
|---|---|
| Chromium desktop en WebKit iPhone 13 | Zes verwijzers correct in de meetverzoeken, Bing-UTM en beide toestemmingssituaties voor Google-klikherkenning, Microsoft-klikherkenning. Per scenario één tag en één paginaweergave. |
| Uitsluitingslink en vervolgbezoeken NL, EN en FR | Geen Google-tag of meetverzoek in beide bronproeven. |
| Desktop en iPhone, NL-offerte | Één telefoonklik, één offertekeuze, één fout en daarna één bevestigde lead van type quote. |
| Pixel 7 en iPad Pro 11, FR-contact | Na weigering geen tag. Na toestemming één telefoonklik, één fout en daarna één bevestigde lead van type contact. |
| Navigatie naar EN na het formulier | In elk van de vier profielen twee paginaweergaven met dezelfde client-ID en sessie-ID binnen het profiel. |
| Privacy | Geen ingevoerde testnaam, e-mail, telefoonnummer, geheim token, privépad, fragment of ruwe testklik-ID in de gecontroleerde meetgegevens. |
| Iframe | Een vals automatisch scrollevent uit het verborgen document is verholpen. Geen scrollevent meer in de vier conversieproeven. Klikken worden expliciet doorgegeven. |
| Webshop | Offline functie getest met een bevestigde testorder en afwijzingen voor openstaande betaling, uitsluiting, ontbrekende toestemming, fout bedrag en ongeldige transactie-ID. |

De herkomsttest gebruikt voor elk nieuw bronscenario lege cookies. De aparte sessieproef behoudt cookies. Een daadwerkelijk GA4-rapport, de uiteindelijke kanaalgroepering, de wizard van begin tot eind, fysieke toestellen en de afzonderlijke gbraid- en wbraid-varianten zijn niet getest. De iframe-meting is gericht op deze expliciete interacties. Automatische scroll- en engagementstatistieken zijn geen betrouwbare weergave van de hoofdpagina. GA4 blijft pseudonieme identifiers en technische verbindingsgegevens verwerken, waaronder het IP-adres bij de verbinding.

## Herhalen en uitbreiden

Voer scripts/ga4-check.py uit vanuit de repository met Playwright, Chromium en WebKit zoals bovenaan het script beschreven. De gesimuleerde antwoorden verlaten het testproces niet. Bewaar geen ruwe GA4-logs als publiek testbewijs.

scripts/ga4-purchase.mjs staat buiten dist en wordt nergens ingeladen. De functie levert alleen een gecontroleerd purchase-object op. Activeer dit pas met een vertrouwde serverbevestiging, gecontroleerde toestemming en uitsluiting, een vertrouwde productcatalogus en duurzame deduplicatie per transactie-ID. Geen betaal- of orderactie is gekoppeld.
