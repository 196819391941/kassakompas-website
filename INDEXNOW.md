# IndexNow voor kassakompas.be

De map dist is publiek. Alleen het sleutelbestand wordt daar toegevoegd. Houd scripts/indexnow.py en .github/workflows/indexnow.yml in de volledige bron bij volgende publicaties. De offline voorvertoning met `python3 scripts/indexnow.py` toont de volledige eerste batch. `python3 scripts/test_indexnow.py` gebruikt een tijdelijke lokale Git-remote en een nagebootste API.

## Activering na uitdrukkelijke goedkeuring

Publiceer de goedgekeurde versie met het sleutelbestand. Controleer het bestand op HTTPS. Stel na toestemming voor verzending de GitHub Actions-repositoryvariabele INDEXNOW_ENABLED in op de tekst `true` vóór de eerste push van de volledige productieback-up op een nieuwe branch onder backup/ of release/. Gebruik voor deze push een account dat GitHub Actions mag starten. Een push met de standaard GITHUB_TOKEN van een andere workflow start dit proces niet. Een Sites-publicatie zonder back-uppush geeft geen melding. Bij een al uitgevoerde back-up kan een nieuwe goedgekeurde releasebranch op dezelfde productiecommit de controle starten.

De workflow vereist GitHub Actions en schrijfrechten voor de aparte branch indexnow-state. Bewaar die branch permanent. Zonder status start de eerstvolgende geactiveerde uitvoering met de hele actuele sitemap. Werkversies onder draft/ activeren niets. De variabele verwijderen of uitschakelen pauzeert volgende uitvoeringen.

## Controle en herstel

Alleen unieke eigen URL’s uit de sitemap met precies één overeenkomstige canonical en zonder noindex komen in de actuele lijst. Gebruik voor nieuwe pagina’s de bestaande URL-structuur en houd de sitemap actueel. De laatste aangemelde lijst bepaalt welke oude URL's nog één keer als vervallen moeten worden gemeld. Bij een ontbrekende sitemapvermelding voor een nog indexeerbare oude pagina stopt de batch. Bij een ontbrekend bestand voor een nog vermelde URL, afwijkende live inhoud, onverwachte redirect, HTTP-fout of conflicterende robotsheader stopt de controle eveneens. Een eerder aangemelde pagina die definitief is omgeleid, verwijderd of niet meer indexeerbaar is, wordt één keer gemeld. IndexNow ontvangt alleen URL’s, geen opdrachten tot verwijdering.

De vergelijking gebruikt SHA-256 van HTML zonder de specifieke GA4-scriptinvoeging. Wijzigingen alleen aan gedeelde CSS, JavaScript of afbeeldingen gelden niet als paginawijziging. Een wijziging in opmaak van de HTML kan wel een melding opleveren. De workflow vergelijkt voor iedere te melden actuele pagina de volledige live HTML met het publicatiebestand. De sitemap en sleutel moeten ook overeenkomen. Eén batch bevat maximaal 10.000 URL’s.

Na HTTP 200 of 202 wordt de doelstatus vastgelegd. 202 betekent dat sleutelvalidatie nog kan lopen. Controleer de verwerking in Bing Webmaster Tools. Bij een onzekere uitkomst blokkeert pending automatische herhaling. Pauzeer dan de workflow, controleer de ontvangst en bewaar de geschiedenis. Werk state.json op indexnow-state alleen na controle bij. Bij bevestigde ontvangst wordt target de nieuwe pages. Bij bevestigde afwijzing blijft pages ongewijzigd. Verwijder daarna pending en target en hervat na verificatie. Bij twijfel geen nieuwe verzending starten.
