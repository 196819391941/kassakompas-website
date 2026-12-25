# KassaKompas — gecombineerde publicatiekandidaat

De kandidaat combineert GA4-marketing 0e7bce83d7f5c2570fc26f257971a65a0a193f52 en IndexNow ce34766faf07deb77958eb788fd8cd88d22c2361. Beide commits zijn voorouders van de kandidaat. Sites v132 (9bef5bd554aa9847f181379f792c44f015b51426) is de gecontroleerde productiebron. De [afzonderlijke productieback-up](https://github.com/196819391941/kassakompas-website/tree/backup/kassakompas-v132-pre-combined) verwijst naar 77cb85affc3408472feaec863b52388c18e66c27. Na ophalen zijn alle 365 bestanden met SHA-256 vergeleken.

## IndexNow en publicatiecontrole

Geen publicatie en geen aanvraag bij IndexNow. De bestaande live sitemap en 135 live HTML-pagina’s kwamen byte voor byte overeen met v132. Alle 135 leverden HTTP 200 zonder blokkerende robotsheader. Ook alle 136 letterlijk gekoppelde inhoudsbestanden kwamen overeen met die bron (118 afbeeldingen, 5 CSS, 13 JavaScript). De kandidaat is lokaal getest. De verificatie-URL op productie gaf nog 404. Dat blokkeert verzending zoals bedoeld.

De workflow start bij een push naar backup/** of release/** met INDEXNOW_ENABLED op true. De push van de volledige productieback-up moet na een goedgekeurde publicatie plaatsvinden met een account dat Actions mag starten. Een publicatie via Sites alleen activeert dit niet. Draft- en archiefbranches activeren de workflow niet. De workflow voert de offline tests uit en controleert vervolgens de live sleutel, sitemap, te melden HTML, gekoppelde bestanden en meetbestanden. Bij een permanente verwijdering controleert hij de live status. Bij een afwijking stopt de verzending. Zie INDEXNOW.md voor de voorwaarden en herstelprocedure.

De eerste offline batch bevat 135 unieke URL’s. Acht lokale testgroepen slaagden, waaronder wijzigingen aan gedeelde en geneste bestanden, ongewijzigde inhoud, trackingbestanden, ontbrekende sleutel, gewijzigde live inhoud, verwijderingen, dubbele aanmeldingen en onzekere uitkomst. Een gesimuleerde 202 en lokale Git-status zijn gebruikt. De blokkades voor een conceptbranch en uitgeschakelde workflow zijn afzonderlijk getest. Een echte Actions-run, rechten voor de statusbranch, API-acceptatie en indexering blijven onbevestigd.

De vergelijking volgt lokale letterlijke verwijzingen, inclusief imports, CSS-afbeeldingen en srcset. De GA4-loader en aparte meetbestanden tellen niet mee. De vergelijking gebruikt bytes. Een andere bestandsopmaak, wijzigingen in gemengde functionele scripts of een gedeelde catalogus kunnen meer pagina’s raken dan zichtbaar veranderd zijn. Externe of dynamisch opgebouwde paden kunnen ontbreken. Er bestaat nog geen IndexNow-statusbranch, dus er is geen migratie van oude hashes nodig.

## SEO en GEO

De oude SEO-controle verwacht 132 URL’s. De vervangende, alleen-lezen controle scripts/rc-audit.py vergelijkt alle 142 oorspronkelijke HTML-bestanden met productie na weglating van de GA4-loader. Alle teksten, bestaande scripts in de HTML, formulieren, links en metadata zijn behouden. Het losse contactscript bevat de eerder afgesproken offertekeuze. De zeven oorspronkelijke noindex-pagina’s en het extra noindex-meetdocument vallen buiten de sitemap.

De controle vond 45 pagina’s per taal, 135 unieke titels en 135 unieke beschrijvingen. Er waren geen fouten in canonicals, wederkerige hreflang, taal, H1, Open Graph-titel en URL, alt-attributen of gecontroleerde interne paden. Alle 225 JSON-LD-blokken waren leesbaar en 354 sitemap-afbeeldingsverwijzingen bestonden. GEO-instellingen en bestaande bronnen bleven gelijk. Dit meet geen ranking, externe rich-resultvalidatie of vermelding door AI-diensten.

## GA4, toestemming en conversies

De directe tag G-ZZ5CPRMBME blijft de enige meetroute. GTM-M86SHQR2 wordt niet geladen. Playwright draaide met Chromium en WebKit onder Linux met desktop-, Pixel 7-, iPhone 13- en iPad Pro 11-profielen. De lokale browserproeven onderschepten Google-verzoeken en simuleerden de antwoorden van de contactdienst. Er zijn geen echte aanvragen ingezonden.

- Chromium desktop en WebKit iPhone herkenden Google, Bing, ChatGPT, Gemini, Copilot en Perplexity in uitgaande meetgegevens. De tests controleerden ook Bing-UTM, advertentieherkenning met en zonder extra toestemming en geen doorgifte van ruwe test-ID’s of gevoelige testwaarden. Een ontbrekende bron kan direct blijven.
- Weigering, toelating, intrekken, cookieverwijdering, uitsluiten in een ander tabblad, ongedaan maken en geblokkeerde opslag zijn getest. De automatische tag bleef weg bij actieve uitsluiting. Verwijdering van lokale sitegegevens wist de voorkeuren.
- De vier profielen behielden client- en sessie-ID bij taalwissel. Eén telefoonklik en één geaccepteerde aanvraag na een mislukte poging werden afzonderlijk gemeten. Offerte en gewoon contact zijn onderscheiden via lead_type. Ontvangst door de verzenddienst bewijst geen mailboxaflevering. Een telefoonklik bewijst geen gesprek.
- De prijswizard verloor soms de klik bij snelle navigatie. Een eenmalig tijdstip in sessionStorage laat de contactpagina nu binnen 60 seconden de demoklik registreren onder toestemming. Desktop en iPhone bereikten de contactpagina en registreerden ook na vernieuwen precies één demo_click en geen generate_lead. Zonder beschikbare sessieopslag of bij afgebroken navigatie kan die klik ontbreken.

## Resterende beperkingen

1. **Engagement.** Het afzonderlijke meetdocument ziet niet alle echte scrolls, focuswisselingen en interacties van de hoofdpagina. Engagementduur, betrokken sessies en bouncepercentage kunnen afwijken. De tests controleerden expliciete events en verzoeken, geen fysieke toestellen of verwerking in GA4. IP-adres bij de verbinding en pseudonieme identifiers blijven persoonsgegevens.
2. **Google Ads.** Alleen lokale bronclassificatie met aanvullende toestemming. Geen doorgifte van klik-ID’s, Ads-tag, individuele conversiekoppeling, enhanced conversions of offline-import. Er is geen wijziging in de GA4- of Ads-beheeromgeving. Controleer belangrijke gebeurtenissen en de dimensie lead_type afzonderlijk.
3. **Webshop.** De offline adapter accepteerde een geldige testorder en weigerde openstaande betaling, uitsluiting, ontbrekende toestemming, fout bedrag en ongeldige transactie-ID. Geen betaling of aankoopmeting actief. Voor activering zijn betrouwbare betaalbevestiging, catalogusvalidatie, controle van toestemming en uitsluiting en blijvende deduplicatie per transactie nodig. Terugbetalingen en volledige winkelstappen zijn nog niet gekoppeld.
