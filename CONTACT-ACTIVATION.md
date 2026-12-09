# Contactverzending

De Nederlandse, Franse en Engelse contactpagina's sturen de aanvraag via HTTPS naar de KassaKompas-verzendkoppeling op ChatGPT Sites. Die gebruikt Resend met een afzender op het geverifieerde subdomein `notify.kassakompas.com`. Bestemming is altijd `sales@kassakompas.com` bij Combell. De bezoeker blijft op de contactpagina. Naam, e-mailadres en telefoonnummer zijn verplicht. Het bericht is optioneel.

De zichtbare links op het verkoopadres openen de contactpagina in de taal van de bezoeker. Op de contactpagina springen ze rechtstreeks naar het formulier. De privacytekst bij het formulier vermeldt Resend als verzenddienst.

De verzendkoppeling gebruikt de servervariabelen `RESEND_API_KEY` en `CONTACT_FROM`. De sleutel staat alleen in de geheime productievariabelen van de verzendkoppeling. De bron van die koppeling staat in de afzonderlijke Sites-bronrepository met project-ID `appgprj_6b19959142188191892290af0c76eaf7`.

De testaanvraag met leeg berichtveld is op 9 december 2026 in de Combell-inbox gezien.

Nadat Resend de aanvraag voor de verkoopinbox heeft aanvaard, verstuurt de koppeling een ontvangstbevestiging in de taal van de contactpagina. De bezoeker kan daarop antwoorden aan het verkoopadres. De koppeling beperkt herhaalde bevestigingen aan hetzelfde adres en de hoeveelheid bevestigingen per tijdvak.
