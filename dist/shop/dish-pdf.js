import terms from './dish-terms.js';

const encode = new TextEncoder();
const euro = cents => new Intl.NumberFormat('nl-BE', {
  style: 'currency', currency: 'EUR',
}).format(cents / 100);
const winAnsi = '€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ';
const winCodes = [128,130,131,132,133,134,135,136,137,138,139,140,142,145,146,147,148,149,150,151,152,153,154,155,156,158,159];

function literal(value) {
  return [...value.normalize('NFC')].map(char => {
    const code = char.charCodeAt(0);
    const extra = winCodes[winAnsi.indexOf(char)];
    if ('()\\'.includes(char)) return '\\' + char;
    if (code < 32 || code === 127) return ' ';
    if (code < 127) return char;
    return '\\' + (extra ?? (code <= 255 ? code : 63)).toString(8).padStart(3, '0');
  }).join('');
}

function wrap(text, width) {
  return text.split('\n').flatMap(paragraph => {
    const lines = [];
    let line = '';
    for (const word of paragraph.trim().split(/\s+/).flatMap(word => word.match(new RegExp('.{1,' + width + '}', 'gu')) ?? [''])) {
      if (line && line.length + word.length + 1 > width) {
        lines.push(line);
        line = '';
      }
      line += (line ? ' ' : '') + word;
    }
    return [...lines, line];
  });
}

function documentWriter() {
  const pages = [];
  let page, y;
  function nextPage() {
    page = [];
    pages.push(page);
    y = 798;
  }
  function line(value, size, leading) {
    if (y < 53) nextPage();
    page.push('0.10 0.22 0.33 rg BT /F ' + size + ' Tf 44 ' + y + ' Td (' + literal(value) + ') Tj ET');
    y -= leading;
  }
  function paragraph(value, size = 10, leading = 14) {
    for (const row of wrap(value, Math.floor(505 / (size * 0.6)))) line(row, size, leading);
  }
  function signature(label) {
    if (y < 125) nextPage();
    paragraph(label);
    page.push('1 0.96 0.75 rg 44 ' + (y - 42) + ' 250 38 re f');
    y -= 58;
  }
  function start(title) {
    nextPage();
    paragraph(title, 17, 24);
    paragraph('Hendrickx NV | Industrieweg 1074 | 3540 Herk-De-Stad | BE0424.438.346');
    y -= 13;
  }
  function output() {
    const font = '<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>';
    const objects = ['<< /Type /Catalog /Pages 2 0 R >>',
      '<< /Type /Pages /Count ' + pages.length + ' /Kids [' +
      pages.map((_, i) => (4 + 2 * i) + ' 0 R').join(' ') + '] >>', font];
    pages.forEach((commands, i) => {
      const stream = commands.join('\n') + '\n';
      objects.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F 3 0 R >> >> /Contents ' + (5 + 2 * i) + ' 0 R >>');
      objects.push('<< /Length ' + stream.length + ' >>\nstream\n' + stream + 'endstream');
    });
    let pdf = '%PDF-1.4\n';
    const offsets = [];
    for (const [i, object] of objects.entries()) {
      offsets.push(pdf.length);
      pdf += (i + 1) + ' 0 obj\n' + object + '\nendobj\n';
    }
    const xref = pdf.length;
    pdf += 'xref\n0 ' + (objects.length + 1) + '\n0000000000 65535 f \n' +
      offsets.map(offset => String(offset).padStart(10, '0') + ' 00000 n \n').join('') +
      'trailer\n<< /Size ' + (objects.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n';
    return encode.encode(pdf);
  }
  return { start, paragraph, signature, output };
}

export function amounts(net) {
  const vat = Math.round(net * 0.21);
  const total = net + vat;
  const deposit = Math.round(total * 0.20);
  return { vat, total, deposit, remaining: total - deposit };
}

export function orderDocuments(customer, order) {
  const { vat, total, deposit, remaining } = amounts(order.net);
  const address = customer.address + ', ' + customer.postcode + ' ' + customer.city + ', ' + customer.country;
  const orderPdf = documentWriter();
  orderPdf.start('Bestelbon DISH-instapkassa');
  orderPdf.paragraph([
    'Voorbeeld via de testshop · ter controle door Hendrickx NV',
    '',
    'Bedrijf: ' + customer.company,
    'Contactpersoon: ' + customer.name,
    'BTW-/ondernemingsnummer: ' + customer.vat,
    'Adres: ' + address,
    'E-mail: ' + customer.email,
    'Telefoon: ' + customer.phone,
    '',
    order.quantity + ' × DISH D3 mini: toestel met printer, gateway, configuratie en opleiding',
    'Eenmalig excl. btw: ' + euro(order.net),
    'Btw (21%): ' + euro(vat),
    'Eenmalig incl. btw: ' + euro(total),
    'Voorschot (20%): ' + euro(deposit),
    'Saldo bij levering: ' + euro(remaining),
    '',
    'Ik aanvaard de bijgevoegde algemene verkoopsvoorwaarden.',
  ].join('\n'));
  orderPdf.signature('Handtekening klant');
  orderPdf.signature('Handtekening Hendrickx NV');
  orderPdf.start('Software- en Tele-Support-Overeenkomst');
  orderPdf.paragraph('Klant: ' + customer.company + ' · ' + customer.name);
  orderPdf.paragraph('Huur kassalicentie DISH Light (incl. backoffice) en ondersteuning: ' + euro(order.month) + ' per maand excl. btw.');
  if (order.blackbox) {
    orderPdf.paragraph('Op aanvraag: BMC Fiscale Data Module 2.0 Lite · € 156,00 per jaar excl. btw per module. Aantal en ingangsdatum te bevestigen door Hendrickx NV.');
  }
  orderPdf.paragraph('Ik aanvaard de bijgevoegde voorwaarden voor garantie, service, software en huur.');
  orderPdf.signature('Handtekening klant · software en ondersteuning');
  orderPdf.signature('Handtekening Hendrickx NV');
  orderPdf.paragraph('Betaling hardware: ' + euro(deposit) + ' voorschot en ' + euro(remaining) + ' bij levering.');
  orderPdf.signature('Handtekening klant · betalingsoverzicht');
  orderPdf.signature('Handtekening Hendrickx NV');
  orderPdf.start('Algemene verkoopsvoorwaarden');
  orderPdf.paragraph(terms.general.replace(/^ALGEMENE VERKOOPSVOORWAARDEN\s*/, ''), 9, 12);
  orderPdf.start('Garantie-, service-, software- en huurvoorwaarden');
  orderPdf.paragraph(terms.service, 9, 12);
  if (order.blackbox) {
    orderPdf.start('Voorwaarden fiscale datamodule');
    orderPdf.paragraph(terms.fdm, 9, 12);
  }

  const mandate = documentWriter();
  mandate.start('SEPA Europees domiciliëringsmandaat CORE');
  mandate.paragraph([
    'Voorbeeld via de testshop · ter controle door Hendrickx NV',
    '',
    'Schuldeiser: Hendrickx NV',
    'Schuldeiseridentificatie: BE16ZZZ0424438346',
    'Mandaatreferte: door Hendrickx NV toe te kennen vóór gebruik',
    '',
    'Rekeninghouder: ' + customer.holder,
    'Klant: ' + customer.company,
    'Adres rekeninghouder: ' + address,
    'IBAN: ' + customer.iban,
    'BIC: ' + (customer.bic || '—'),
    'Type invordering: terugkerend',
    'Reden: software-, support-, service- en garantieovereenkomsten, gespreide betaling bij aankoop, toebehoren en rollen.',
    '',
    'Door dit mandaat te ondertekenen geef je Hendrickx NV toestemming om betalingsopdrachten naar je bank te sturen. Je geeft je bank toestemming die bedragen af te schrijven volgens de opdrachten van Hendrickx NV.',
    'Een verzoek tot terugbetaling kun je bij je bank indienen binnen acht weken na de afschrijving. Vraag je bank naar de voorwaarden en je rechten.',
    '',
    'Datum: ' + customer.date,
    'Plaats: ' + customer.place,
  ].join('\n'));
  mandate.signature('Handtekening rekeninghouder / klant');
  return { order: orderPdf.output(), mandate: mandate.output() };
}
