import { amounts } from './dish-pdf.js';

const language = document.documentElement.lang.split('-')[0];
const copy = {
  nl: {
    title:'Bestelbon DISH-instapkassa', intro:'Vul je gegevens in voor de bestelbon van Hendrickx NV en het SEPA-mandaat. De documenten worden op je toestel aangemaakt.',
    labels:['Bedrijfsnaam','Naam contactpersoon','Btw-/ondernemingsnummer','E-mail','Telefoon','Straat en huisnummer','Postcode','Plaats','Land','Naam rekeninghouder','IBAN','BIC (optioneel)','Plaats van ondertekening'],
    blackbox:'Ik vraag een fiscale datamodule (blackbox) aan', create:'Maak de documenten klaar',
    file:'Download bestelbon met SEPA-mandaat (PDF)',
    instructions:'Download de bestelbon met het verplichte SEPA-mandaat. Onderteken de pdf via BOSA Sign met eID of MyGov.be. Voeg de ondertekende pdf zelf toe aan de e-mail en verstuur die naar verkoop@astkassa.com.',
    sign:'Open BOSA Sign', mail:'Open e-mail naar verkoop@astkassa.com',
    subject:'DISH-instapkassa – bestelbon en SEPA-mandaat',
    body:'Dag,\n\nIn bijlage bezorg ik mijn ondertekende bestelbon en SEPA-mandaat voor de DISH-instapkassa.\n\nMet vriendelijke groet',
    invalid:'Controleer het IBAN van de rekeninghouder.', error:'De documenten konden niet worden aangemaakt. Probeer opnieuw.',
    amounts:['Eenmalig incl. btw','Voorschot 50%','Saldo bij levering'],
  },
  fr: {
    title:'Bon de commande de la caisse DISH', intro:'Complétez vos données pour le bon de commande de Hendrickx NV et le mandat SEPA. Les documents sont créés sur votre appareil.',
    labels:['Entreprise','Personne de contact','Numéro de TVA ou d’entreprise','E-mail','Téléphone','Rue et numéro','Code postal','Localité','Pays','Titulaire du compte','IBAN','BIC (facultatif)','Lieu de signature'],
    blackbox:'Je demande un module de données fiscales (boîte noire)', create:'Préparer les documents',
    file:'Télécharger le bon de commande avec mandat SEPA (PDF)',
    instructions:'Téléchargez le bon de commande avec le mandat SEPA obligatoire. Signez le PDF dans BOSA Sign avec votre eID ou MyGov.be. Joignez vous-même le PDF signé au message et envoyez-le à verkoop@astkassa.com.',
    sign:'Ouvrir BOSA Sign', mail:'Ouvrir un e-mail à verkoop@astkassa.com',
    subject:'Caisse DISH – bon de commande et mandat SEPA',
    body:'Bonjour,\n\nVeuillez trouver ci-joints mon bon de commande et mon mandat SEPA signés pour la caisse DISH.\n\nBien à vous',
    invalid:'Vérifiez l’IBAN du titulaire du compte.', error:'Les documents n’ont pas pu être créés. Réessayez.',
    amounts:['Montant unique TVAC','Acompte de 50 %','Solde à la livraison'],
  },
  en: {
    title:'DISH starter POS order form', intro:'Enter your details for the Hendrickx NV order form and SEPA mandate. The documents are generated on your device.',
    labels:['Company name','Contact name','VAT or company number','Email','Telephone','Street and number','Postcode','City','Country','Account holder','IBAN','BIC (optional)','Place of signature'],
    blackbox:'I request a fiscal data module (black box)', create:'Prepare documents',
    file:'Download order form with SEPA mandate (PDF)',
    instructions:'Download the order form with the mandatory SEPA mandate. Sign the PDF in BOSA Sign with eID or MyGov.be. Attach the signed PDF to the email yourself and send it to verkoop@astkassa.com.',
    sign:'Open BOSA Sign', mail:'Open email to verkoop@astkassa.com',
    subject:'DISH starter POS – order form and SEPA mandate',
    body:'Hello,\n\nPlease find attached my signed order form and SEPA mandate for the DISH starter POS.\n\nKind regards',
    invalid:'Check the account holder’s IBAN.', error:'The documents could not be created. Please try again.',
    amounts:['One-off total incl. VAT','50% deposit','Balance on delivery'],
  },
}[language];

const fields = [
  ['company','organization',150], ['name','name',120], ['vat','off',40],
  ['email','email',200], ['phone','tel',50], ['address','street-address',160],
  ['postcode','postal-code',20], ['city','address-level2',80], ['country','country-name',60],
  ['holder','off',150], ['iban','off',42], ['bic','off',11], ['place','off',80],
];
const euro = cents => new Intl.NumberFormat(document.documentElement.lang, {style:'currency', currency:'EUR'}).format(cents / 100);

function validIban(iban) {
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(iban)) return false;
  const digits = (iban.slice(4) + iban.slice(0, 4)).replace(/[A-Z]/g, c => String(c.charCodeAt(0) - 55));
  let mod = 0;
  for (const digit of digits) mod = (mod * 10 + Number(digit)) % 97;
  return mod === 1;
}

let section, form, results, status, totals, order, version = 0, urls = [];
function resetDownloads() {
  version++;
  for (const url of urls) URL.revokeObjectURL(url);
  urls = [];
  results.replaceChildren();
  results.hidden = true;
  status.textContent = '';
}

function showMonthlyCost() {
  const insurance = form.elements.blackbox.checked ? 1300 * order.quantity : 0;
  const label = {nl:'Per maand excl. btw',fr:'Par mois HTVA',en:'Monthly excl. VAT'}[language];
  form.querySelector('output').value = label + ': ' + euro(order.month) +
    (insurance ? ' + ' + euro(insurance) + ' = ' + euro(order.month + insurance) : '');
}

function init() {
  section = document.createElement('section');
  section.className = 'dish-order order-summary';
  section.innerHTML = `<h2>${copy.title}</h2><p>${copy.intro}</p><dl class="summary-rows"></dl>
    <form><div class="dish-order-fields">${fields.map(([name, autocomplete, max], i) => `
    <label class="field">${copy.labels[i]}<input name="${name}" type="${name === 'email' || name === 'phone' ? autocomplete : 'text'}"
      autocomplete="${autocomplete}" maxlength="${max}" ${name === 'bic' ? '' : 'required'}></label>`).join('')}</div>
    <p><label><input type="checkbox" name="blackbox"> ${copy.blackbox}</label><br><output aria-live="polite"></output></p>
    <button class="button primary" type="submit">${copy.create}</button></form>
    <p role="status"></p><div class="dish-order-results" hidden></div>`;
  form = section.querySelector('form');
  results = section.querySelector('.dish-order-results');
  status = section.querySelector('[role="status"]');
  totals = section.querySelector('dl');
  form.addEventListener('input', () => {
    showMonthlyCost();
    form.elements.iban.setCustomValidity('');
    resetDownloads();
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    resetDownloads();
    const request = version;
    const values = new FormData(form);
    const customer = Object.fromEntries(fields.map(([name]) => [name, String(values.get(name)).trim()]));
    customer.iban = customer.iban.replace(/\s+/g, '').toUpperCase();
    if (!validIban(customer.iban)) {
      form.elements.iban.setCustomValidity(copy.invalid);
      form.elements.iban.reportValidity();
      return;
    }
    try {
      const {orderDocument} = await import('./dish-pdf.js');
      const pdf = await orderDocument(customer, {...order, blackbox: values.has('blackbox')});
      if (request !== version || section.hidden) return;
      const help = document.createElement('p');
      help.textContent = copy.instructions;
      results.append(help);
      function link(label, href) {
        const el = document.createElement('a');
        el.className = 'button';
        el.textContent = label;
        el.href = href;
        results.append(el);
        return el;
      }
      const url = URL.createObjectURL(new Blob([pdf], {type:'application/pdf'}));
      urls.push(url);
      link(copy.file, url).download = 'Hendrickx-DISH-bestelbon-met-SEPA.pdf';
      const sign = link(copy.sign, 'https://esign.belgium.be/');
      sign.target = '_blank';
      sign.rel = 'noopener noreferrer';
      link(copy.mail, 'mailto:verkoop@astkassa.com?subject=' + encodeURIComponent(copy.subject) +
        '&body=' + encodeURIComponent(copy.body));
      results.hidden = false;
      results.querySelector('a').focus();
    } catch {
      if (request !== version) return;
      resetDownloads();
      status.textContent = copy.error;
    }
  });
}

export function renderDishOrder(target, rows) {
  const dish = rows.filter(row => row.product === 'los-touchscreen');
  if (!dish.length) {
    if (section) {
      section.hidden = true;
      resetDownloads();
    }
    return;
  }
  if (!section) {
    init();
    target.after(section);
  }
  section.hidden = false;
  resetDownloads();
  order = dish.reduce((sum, row) => ({
    quantity: sum.quantity + row.quantity,
    net: sum.net + row.variantInfo.once * row.quantity,
    month: sum.month + row.variantInfo.month * row.quantity,
  }), {quantity:0, net:0, month:0});
  showMonthlyCost();
  const {total, deposit, remaining} = amounts(order.net);
  totals.innerHTML = [total, deposit, remaining].map((value, i) =>
    `<div><dt>${copy.amounts[i]}</dt><dd>${euro(value)}</dd></div>`).join('');
}
