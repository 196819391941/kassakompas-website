const euro = cents => '€ ' + new Intl.NumberFormat('nl-BE', {
  minimumFractionDigits: 2, maximumFractionDigits: 2,
}).format(cents / 100);

export function amounts(net) {
  const vat = Math.round(net * 0.21);
  const total = net + vat;
  const deposit = Math.ceil(total / 2);
  return {vat, total, deposit, remaining: total - deposit};
}

function dates(now) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Brussels', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now);
  const [year, month, day] = ['year', 'month', 'day'].map(type => Number(parts.find(p => p.type === type).value));
  const next = new Date(Date.UTC(year, month, 1));
  const last = new Date(Date.UTC(next.getUTCFullYear(), next.getUTCMonth() + 1, 0)).getUTCDate();
  const format = (y, m, d) => [d, m, y].map(n => String(n).padStart(2, '0')).join('-');
  const monthYear = y => String(next.getUTCMonth() + 1).padStart(2, '0') + '/' + y;
  return {
    order: format(year, month, day),
    delivery: format(next.getUTCFullYear(), next.getUTCMonth() + 1, Math.min(day, last)),
    first: monthYear(next.getUTCFullYear()),
    second: monthYear(next.getUTCFullYear() + 1),
  };
}

let library;
function loadLibrary() {
  if (window.PDFLib) return Promise.resolve(window.PDFLib);
  return library ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = new URL('./vendor/pdf-lib.min.js', import.meta.url).href;
    script.onload = () => resolve(window.PDFLib);
    script.onerror = () => {
      library = undefined;
      script.remove();
      reject(new Error('Could not load PDF library'));
    };
    document.head.append(script);
  });
}

export async function fillOrderTemplate(lib, source, customer, order, now = new Date()) {
  const document = await lib.PDFDocument.load(source);
  const font = await document.embedFont(lib.StandardFonts.Helvetica);
  const supported = new Set(font.getCharacterSet());
  const {vat, total, deposit, remaining} = amounts(order.net);
  const date = dates(now);

  function write(page, input, left, baseline, width, {size = 9, center = false} = {}) {
    const value = [...String(input).normalize('NFC').replace(/\s+/g, ' ').trim()]
      .map(char => supported.has(char.codePointAt(0)) ? char : '?').join('');
    if (!value) return;
    const textWidth = font.widthOfTextAtSize(value, size);
    const actualSize = Math.min(size, size * width / textWidth);
    const x = left + (center ? (width - font.widthOfTextAtSize(value, actualSize)) / 2 : 0);
    page.drawText(value, {font, size:actualSize, x, y:page.getHeight()-baseline});
  }

  const [main, , service, , sepa] = document.getPages();
  const center = (page, value, left, y, width) => write(page,value,left,y,width,{center:true});
  center(main,date.order,432,195,105);
  center(main,date.delivery,190,282,116);
  write(main,customer.vat,192,221,112);
  write(main,customer.phone,192,252,112);
  write(main,customer.email,106,295,198);
  const address = customer.postcode + ' ' + customer.city + ' · ' + customer.country;
  for (const [top, lead] of [[222, 12], [278, 8]]) {
    for (const [i, value] of [customer.company + ' · ' + customer.name, customer.address, address].entries()) {
      write(main,value,313,top+i*lead,220,{size:lead === 8 ? 7.5 : 9});
    }
  }
  for (const y of [348,362,377,391,...(order.blackbox?[405]:[])]) center(main,order.quantity,52,y,48);
  for (const [y, unit] of [[348,39500],[377,59500],[391,9500]]) center(main,euro(unit*order.quantity),489,y,48);
  center(main,euro(order.net),489,563,48);
  for (const [left,width,value] of [[52,100,order.net],[153,75,vat],[230,77,total],[309,123,deposit],[434,103,remaining]]) {
    center(main,euro(value),left,633,width);
  }

  center(service,'Vanaf '+date.first,327,79,96);
  center(service,'Vanaf '+date.second,438,79,96);
  for (const y of [94,108,123,137,152,...(order.blackbox?[166]:[])]) center(service,order.quantity,52,y,48);
  write(service,euro(order.month*12),383,123,54);
  if (order.blackbox) write(service,euro(15600*order.quantity),383,166,54);
  for (const [value,x,y] of [['50%',160,521],[euro(deposit),242,521],[euro(remaining),242,535],[euro(order.net),239,647],[euro(vat),242,662]]) {
    write(service,value,x,y,94);
  }

  for (const [value,x,y] of [[customer.holder,185,195],[customer.company,185,295],[customer.address,185,348],
    [customer.postcode+' '+customer.city,185,391],[customer.country,185,434],[customer.iban,185,478],
    [customer.bic,185,520],[date.order,119,744],[customer.place,119,763]]) {
    write(sepa,value,x,y,340);
  }
  return document.save();
}

export async function orderDocument(customer, order) {
  const file = order.blackbox ? 'dish-hendrickx-met-fdm.pdf' : 'dish-hendrickx.pdf';
  const response = await fetch(new URL('./assets/' + file, import.meta.url));
  if (!response.ok) throw new Error('Could not load order template');
  return fillOrderTemplate(await loadLibrary(), await response.arrayBuffer(), customer, order);
}
