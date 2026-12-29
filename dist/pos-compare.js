(() => {
  'use strict';
  const root = document.getElementById('calculator');
  if (!root) return;
  const get = selector => root.querySelector(selector);
  const fields = [...root.querySelectorAll('input[type=text]')];
  const cards = [...root.querySelectorAll('.pc-card')];
  const [retail, hospitality, annual, monthly, year, years, months, extras, insurance,
    lowerRent, lowerBuy, equal, subject, error] = JSON.parse(root.dataset.words);
  const fmt = new Intl.NumberFormat(document.documentElement.lang === 'en-BE' ? 'en-IE' : document.documentElement.lang,
    {style:'currency',currency:'EUR', minimumFractionDigits:0,maximumFractionDigits:2});
  const money = n => fmt.format(n/100);
  const contact = get('.pc-link');
  const base = contact.href;
  function cents(input) {
    const value = input.value.trim();
    if (!value) return 0;
    if (!/^\d{1,7}([.,]\d{1,2})?$/.test(value)) return null;
    const [whole, fraction=''] = value.split(/[.,]/);
    return Number(whole)*100 + Number(fraction.padEnd(2,'0'));
  }
  function update() {
    const read = key => get('input[name="pc-'+key+'"]:checked').value;
    const food = read('module') === 'hospitality';
    const prepaid = read('rent') === 'annual';
    const n = Number(read('years'));
    const term = n+' '+(n===1 ? year : years);
    const count = 12*n;
    const rental = prepaid ? 7500 : 8500;
    const add = fields.map(cents);
    const invalid = add.includes(null);
    fields.forEach((f,i) => {
      f.setAttribute('aria-invalid',String(add[i] === null));
      f.setCustomValidity(add[i] === null ? error : '');
    });
    get('.pc-error').hidden = !invalid;
    get('.pc-output').hidden = invalid;
    get('.pc-hint').hidden = !invalid;
    if (invalid) {
      get('details').open = true;
      contact.href = base;
      return;
    }
    const extra = [add[0]+add[1]*count,add[2]+add[3]*count];
    const insuranceCost = food ? count*1000 : 0;
    const totals = [rental*count+extra[0]+insuranceCost,219500+insuranceCost+extra[1]];
    const description = [(food ? hospitality : retail), (prepaid ? annual : monthly),term].join(' · ');
    get('.pc-period').textContent = description;
    const parts = [count+' '+months+' × '+money(rental),money(219500)];
    if (food) for (const i of [0,1]) parts[i] += ' + '+count+' × '+money(1000)+' ('+insurance+')';
    cards.forEach((card,i) => {
      card.querySelector('strong').textContent = money(totals[i]);
      card.querySelector('small').textContent = parts[i]+(extra[i]?' + '+money(extra[i])+' ('+extras+')':'');
      card.querySelector('i').style.width = (totals[i]/Math.max(...totals)*100)+'%';
    });
    const delta = totals[0]-totals[1];
    get('.pc-difference').textContent = delta===0 ? equal :
      (delta<0 ? lowerRent : lowerBuy).replace('{x}',money(Math.abs(delta)));
    const url = new URL(base);
    url.searchParams.set('onderwerp',subject+' · '+description);
    contact.href = url.href;
  }
  root.addEventListener('input',update);
  root.addEventListener('change',update);
  get('.pc-clear').addEventListener('click',() => {
    fields.forEach(f=>{f.value='';});
    update();
    fields[0].focus();
  });
  window.addEventListener('pageshow',update);
  update();
  get('.pc-work').hidden = false;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      root.classList.toggle("pc-visible", entry.isIntersecting);
    }).observe(root);
  }
})();
