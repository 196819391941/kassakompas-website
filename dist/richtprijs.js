import { sectors, icons } from './richtprijs-sectoren.js';

const language = document.documentElement.lang.slice(0, 2);
const copy = {
  nl: {
    steps: ['Wat voor zaak heb je?', 'Wat wil je doen?', 'Welke applicaties heb je nodig?', 'Waar en wanneer wil je starten?', 'Jouw richtprijs'],
    other: 'Andere zaak',
    situations: ['Een nieuwe zaak openen', 'Overstappen op GKS 2.0', 'Mijn kassa vervangen', 'Mijn opstelling uitbreiden'],
    purchase: 'Wanneer kocht je je meest recente geregistreerde kassa?',
    years: ['Vóór 2018', '2018 t/m 2021', 'Vanaf 2022', 'Weet ik niet'],
    deadline: 'Uiterste overstapdatum voor je bestaande GKS',
    unknown: 'Controleer de datum voor jouw vestiging in de e-service GKS.',
    rule: 'De FOD kijkt naar je meest recente geregistreerde kassa. De GKS-plicht geldt in principe boven €25.000 jaaromzet excl. btw uit restaurant- en cateringdiensten. Dranken en gewone afhaalmaaltijden tellen niet mee.',
    source: 'Overgangsregels · FOD Financiën',
    locations: 'Aantal vestigingen', timing: 'Wanneer wil je starten?',
    times: ['Zo snel mogelijk', 'Binnen drie maanden', 'Ik oriënteer me nog'],
    locationNote: 'Bij meerdere vestigingen rekenen we de opstelling samen verder uit.',
    demo: 'Vraag een demo aan',
    formats: ['Online demo', 'Demo in onze showroom', 'Bezoek bij jou ter plaatse'],
    demoNote: 'Kies je voorkeur. We spreken daarna samen een moment af.',
    request: 'Demo aanvragen',
    situationLabel: 'Situatie', businessLabel: 'Type zaak', estimateLabel: 'Software per maand excl. btw',
    insuredTotal: 'Totaal per maand excl. btw', insurance: 'Blackboxverzekering GKS 2.0', insuranceNote: 'Bij deze overstap rekenen we de verzekering één keer per vestiging aan, ongeacht het aantal schermen.',
    sectors: ['Horeca', 'Retail'],
    registers: ['Horecakassa', 'Retailkassa'], included: 'Inbegrepen in je basisprijs',
    apps: ['Handhelds', 'Kiosksoftware', 'Keukenweergave', 'Afroeping', 'Digitale menukaarten', 'Betaalintegratie', 'Online bestellen', 'QR-bestellen', 'Reservaties', 'Klantenloyaliteit', 'Netwerkbeheer'],
    description: 'Kies het aantal licenties per vestiging. Elke licentie telt voor € 10 per maand, excl. btw.', single: 'Andere toepassingen · één keer per vestiging', less: 'Minder', more: 'Meer', invalid: 'Geef een geheel getal van 0 tot 999 in.',
    base: 'Kassasoftware', extras: 'Extra applicaties', unit: 'per maand excl. btw',
    note: 'Dit is een budgetindicatie. Hardware en extra software-indelingen bespreken we apart. De definitieve prijs bepalen we samen.',
    next: 'Volgende', back: 'Vorige', close: 'Sluiten', path: '/contact/',
  },
  fr: {
    steps: ['Quel type d’activité exercez-vous ?', 'Quel est votre projet ?', 'De quelles applications avez-vous besoin ?', 'Où et quand souhaitez-vous démarrer ?', 'Votre estimation'],
    other: 'Autre activité',
    situations: ['Ouvrir un établissement', 'Passer au SCE 2.0', 'Remplacer ma caisse', 'Étendre mon installation'],
    purchase: 'Quand avez-vous acheté votre dernière caisse enregistreuse ?',
    years: ['Avant 2018', 'De 2018 à 2021', 'À partir de 2022', 'Je ne sais pas'],
    deadline: 'Date limite de transition pour votre SCE existant',
    unknown: 'Consultez la date applicable à votre établissement dans l’e-service SCE.',
    rule: 'Le SPF tient compte de votre dernière caisse enregistrée. Le SCE est en principe obligatoire au-delà de 25 000 € de chiffre d’affaires annuel HTVA en services de restaurant et de restauration. Les boissons et les repas à emporter ordinaires sont exclus.',
    source: 'Règles de transition · SPF Finances',
    locations: 'Nombre d’établissements', timing: 'Quand souhaitez-vous démarrer ?',
    times: ['Dès que possible', 'Dans les trois mois', 'Je me renseigne'],
    locationNote: 'Pour plusieurs établissements, nous calculons ensemble le budget de votre installation.',
    demo: 'Demandez une démonstration',
    formats: ['Démo en ligne', 'Démo dans notre showroom', 'Visite dans votre établissement'],
    demoNote: 'Indiquez votre préférence. Nous conviendrons ensuite d’un rendez-vous.',
    request: 'Demander une démo',
    situationLabel: 'Projet', businessLabel: 'Type d’activité', estimateLabel: 'Logiciel par mois HTVA',
    insuredTotal: 'Total par mois HTVA', insurance: 'Assurance de la boîte noire SCE 2.0', insuranceNote: 'Pour cette transition, l’assurance est facturée une seule fois par établissement chaque mois, quel que soit le nombre d’écrans.',
    sectors: ['Horeca', 'Commerce'],
    registers: ['Caisse horeca', 'Caisse magasin'], included: 'Inclus dans votre tarif de base',
    apps: ['Prise de commande mobile', 'Logiciel de borne', 'Affichage en cuisine', 'Appel des commandes', 'Menus numériques', 'Intégration des paiements', 'Commande en ligne', 'Commande par QR code', 'Réservations', 'Fidélité', 'Gestion réseau'],
    description: 'Indiquez le nombre de licences par établissement. Comptez 10 € par licence et par mois, hors TVA.', single: 'Autres applications · une fois par établissement', less: 'Diminuer', more: 'Augmenter', invalid: 'Saisissez un nombre entier de 0 à 999.',
    base: 'Logiciel de caisse', extras: 'Applications supplémentaires', unit: 'par mois HTVA',
    note: 'Ce montant est indicatif. Le matériel et les agencements supplémentaires du logiciel se discutent séparément. Nous fixons le prix définitif ensemble.',
    next: 'Suivant', back: 'Précédent', close: 'Fermer', path: '/fr/contact/',
  },
  en: {
    steps: ['What kind of business do you run?', 'What would you like to do?', 'Which applications do you need?', 'Where and when would you like to start?', 'Your estimate'],
    other: 'Other business',
    situations: ['Open a new business', 'Move to GKS 2.0', 'Replace my POS', 'Expand my setup'],
    purchase: 'When did you buy your most recent registered POS?',
    years: ['Before 2018', '2018 to 2021', 'From 2022', 'I don’t know'],
    deadline: 'Transition deadline for your existing registered POS',
    unknown: 'Check the deadline for your location in the GKS e-service.',
    rule: 'FPS Finance uses your most recent registered POS. A registered POS is generally required above €25,000 in annual turnover excluding VAT from restaurant and catering services. Drinks and ordinary takeaway meals are excluded.',
    source: 'Transition rules · FPS Finance',
    locations: 'Number of locations', timing: 'When would you like to start?',
    times: ['As soon as possible', 'Within three months', 'I’m exploring my options'],
    locationNote: 'For multiple locations, we’ll work out the full setup and budget together.',
    demo: 'Request a demo',
    formats: ['Online demo', 'Demo in our showroom', 'Visit at your business'],
    demoNote: 'Choose your preference. We’ll arrange a time together.',
    request: 'Request a demo',
    situationLabel: 'Project', businessLabel: 'Business type', estimateLabel: 'Monthly software excluding VAT',
    insuredTotal: 'Monthly total excluding VAT', insurance: 'GKS 2.0 black box insurance', insuranceNote: 'For this upgrade, the insurance applies once per month per location, regardless of the number of screens.',
    sectors: ['Hospitality', 'Retail'],
    registers: ['Hospitality POS', 'Retail POS'], included: 'Included in your base price',
    apps: ['Handheld ordering', 'Kiosk software', 'Kitchen display software', 'Order pickup display', 'Digital menus', 'Payment integration', 'Online ordering', 'QR ordering', 'Reservations', 'Customer loyalty', 'Network management'],
    description: 'Choose the number of licences per location. Each licence adds €10 per month excluding VAT.', single: 'Other apps · once per location', less: 'Decrease', more: 'Increase', invalid: 'Enter a whole number from 0 to 999.',
    base: 'POS software', extras: 'Extra applications', unit: 'per month excluding VAT',
    note: 'This is a budget estimate. Hardware and additional software layouts are discussed separately. We agree the final price together.',
    next: 'Next', back: 'Back', close: 'Close', path: '/en/contact/',
  },
}[language];

const label = { nl: 'Bereken je richtprijs', fr: 'Estimez votre budget', en: 'Calculate your estimate' }[language];
const page = document.documentElement.dataset.languagePage;
const isHome = page === 'index.html';
const sectorGrids = {
  'horeca.html': '.categories:has(> .sector-control)',
  'retail.html': '.sectors:has(> .sector)',
};
// Indices follow the options on the corresponding sector overview.
const sectorDefaults = {
  'horeca/restaurants/index.html': 0,
  'horeca/fastfood/index.html': 1,
  'horeca/koffiebars/index.html': 2,
  'horeca/bars-clubs/index.html': 3,
  'horeca/hotels/index.html': 4,
  'horeca/pretparken/index.html': 5,
  'retail/kleding/index.html': 0,
  'retail/bakkerijen/index.html': 1,
  'retail/slagerijen-viswinkels/index.html': 2,
  'retail/supermarkten/index.html': 3,
  'retail/juweliers/index.html': 4,
  'retail/biowinkels/index.html': 5,
  'retail/kapsalons-wellness/index.html': 6,
};
const isPricingPage = page === 'prijzen/index.html';
const isSectorPage = Object.hasOwn(sectorDefaults, page);
const contact = isSectorPage && document.querySelector('main > :last-child a.btn[href*="/contact/"]');
const anchor = isPricingPage
  ? document.querySelector('main > .price-faq:last-child > .wrap')
  : isSectorPage
  ? contact || document.querySelector('main > :last-child .wrap')
  : document.querySelector(sectorGrids[page]);
if (copy) {
  const stylesheet = document.createElement('link');
  stylesheet.rel = 'stylesheet';
  stylesheet.href = '/richtprijs.css';
  document.head.append(stylesheet);
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'estimate-trigger';
  trigger.textContent = label;
  const arrow = document.createElement('span');
  arrow.setAttribute('aria-hidden', 'true');
  arrow.textContent = '→';
  trigger.append(arrow);
  if (contact) {
    trigger.classList.add('estimate-trigger-sector');
    contact.before(trigger);
  } else if (anchor && (isSectorPage || isPricingPage)) {
    anchor.append(trigger);
  } else if (anchor) {
    anchor.after(trigger);
  }
  const homeTriggers = [];
  if (isHome) {
    const demo = document.querySelector('button[aria-controls="kiosk-demo-video"]');
    const advice = document.querySelector('.cta-grid > a.btn[href*="/contact/"]');
    for (const [existing, before] of [[demo, false], [advice, true]]) {
      if (!existing) continue;
      const button = trigger.cloneNode(true);
      const actions = document.createElement('div');
      actions.className = 'estimate-home-actions';
      existing.before(actions);
      actions.append(...(before ? [button, existing] : [existing, button]));
      homeTriggers.push(button);
    }
  }
  const floatingTrigger = trigger.cloneNode(true);
  floatingTrigger.className = 'estimate-trigger estimate-trigger-floating';
  if (document.querySelector('.request-rail')) floatingTrigger.classList.add('estimate-trigger-above-rail');
  floatingTrigger.inert = true;
  document.body.append(floatingTrigger);
  let revealed = false;
  const inlineVisible = new Set();
  const footer = document.querySelector('footer');
  let footerVisible = false;
  function checkFooter() {
    footerVisible = footer.getBoundingClientRect().top <= window.innerHeight;
    updateFloatingTrigger();
  }
  if (footer) {
    checkFooter();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries => {
        footerVisible = entries[entries.length - 1].isIntersecting;
        updateFloatingTrigger();
      }).observe(footer);
    } else {
      window.addEventListener('scroll', checkFooter, { passive: true });
      window.addEventListener('resize', checkFooter);
    }
  }
  function updateFloatingTrigger() {
    const visible = revealed && !footerVisible && inlineVisible.size === 0;
    floatingTrigger.classList.toggle('is-visible', visible);
    floatingTrigger.inert = !visible;
  }
  function revealAfterScroll() {
    const available = document.documentElement.scrollHeight - window.innerHeight;
    const threshold = Math.min(window.innerHeight * 0.38, Math.max(0, available * 0.5));
    if (window.scrollY <= threshold) return;
    revealed = true;
    updateFloatingTrigger();
    window.removeEventListener('scroll', revealAfterScroll);
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.intersectionRatio >= 0.75) inlineVisible.add(entry.target);
        else inlineVisible.delete(entry.target);
      }
      updateFloatingTrigger();
    }, { threshold: 0.75 });
    for (const button of [trigger, ...homeTriggers]) {
      if (button.isConnected) observer.observe(button);
    }
  }
  window.addEventListener('scroll', revealAfterScroll, { passive: true });
  revealAfterScroll();
  const dialog = document.createElement('dialog');
  dialog.className = 'estimate-dialog';
  dialog.setAttribute('aria-labelledby', 'estimate-heading');
  let step = 0;
  let group = page.startsWith('retail') ? 1 : 0;
  let business = sectorDefaults[page] ?? -1;
  let situation = -1;
  let purchaseYear = -1;
  let locations = '1';
  let timing = -1;
  let format = -1;
  // Same app order across all three languages.
  const multiple = [0, 1, 2, 4, 5]; // handheld, kiosk, kitchen display, digital menus, payment integration
  const quantities = copy.apps.map(() => 0);
  const count = () => quantities.reduce((sum, n) => sum + n, 0);
  const breakdown = () => copy.apps.flatMap((name, i) =>
    quantities[i] ? [multiple.includes(i) ? `${quantities[i]} × ${name}` : name] : []);
  const validCounts = () => !dialog.querySelector('.estimate-qty input:invalid');
  const money = new Intl.NumberFormat(document.documentElement.lang, {
    style: 'currency', currency: 'EUR', maximumFractionDigits: 0,
  });

  const choices = (name, options, picked) =>
    options.map((option, i) => `<label><input type="radio" name="${name}" value="${i}" ${i === picked ? 'checked' : ''}> ${option}</label>`).join('');
  // Only an explicitly selected upgrade adds insurance, independent of screen counts.
  const insurance = () => situation === 1 ? 10 : 0;
  const insuranceLine = () => `${copy.insurance} · +${money.format(insurance())} ${copy.unit}`;
  const totalLabel = () => insurance() ? copy.insuredTotal : copy.estimateLabel;
  const total = () => [39, 19][group] + count() * 10 + insurance();
  const businessName = () => sectors[language][group][business]?.[0] ?? copy.other;
  const canContinue = () => [business >= 0, situation >= 0 && (situation !== 1 || purchaseYear >= 0), validCounts(), timing >= 0, false][step];

  const gksSource = language === 'fr'
    ? 'https://www.systemedecaisseenregistreuse.be/fr/actualites/le-nouveau-systeme-de-caisse-enregistreuse-sce-20-devient-obligatoire-partir-du-1er'
    : 'https://www.geregistreerdkassasysteem.be/nl/nieuws/het-nieuw-geregistreerd-kassasysteem-gks-20-wordt-verplicht-vanaf-1-juli-2026';
  const cutoffs = ['2027-07-01', '2028-07-01', '2029-01-01'];
  const dateFormat = new Intl.DateTimeFormat(document.documentElement.lang, {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  });

  function gksDetails() {
    if (purchaseYear < 0) return '';
    const cutoff = cutoffs[purchaseYear];
    const result = cutoff
      ? `<strong>${copy.deadline}</strong><br><time datetime="${cutoff}">${dateFormat.format(new Date(cutoff))}</time>`
      : `<strong>${copy.unknown}</strong>`;
    return `<div class="estimate-gks"><p>${result}</p><p>${copy.rule}</p>
      <a href="${gksSource}" target="_blank" rel="noopener">${copy.source}</a></div>`;
  }

  function stepBody() {
    if (step === 0) {
      const cards = [...sectors[language][group], [copy.other]].map(([name, icon]) =>
        icon ? `<img alt="" width="32" height="32" src="${icons[icon]}"> <span>${name}</span>` : name);
      return `<fieldset class="estimate-group" aria-labelledby="estimate-heading">${choices('group', copy.sectors, group)}</fieldset>
        <fieldset aria-labelledby="estimate-heading">${choices('business', cards, business)}</fieldset>`;
    }
    if (step === 1) {
      return `<fieldset aria-labelledby="estimate-heading">${choices('situation', copy.situations, situation)}</fieldset>
        ${situation === 1 ? `<p class="estimate-base estimate-insurance"><strong>${insuranceLine()}</strong><br>${copy.insuranceNote}</p>
          <fieldset class="estimate-year"><legend>${copy.purchase}</legend>
          ${choices('purchaseYear', copy.years, purchaseYear)}</fieldset>
          <div aria-live="polite">${gksDetails()}</div>` : ''}`;
    }
    if (step === 2) {
      return `<p class="estimate-base"><strong>${copy.registers[group]}</strong> · ${copy.included} (${money.format([39, 19][group])} ${copy.unit})</p>
        ${insurance() ? `<p class="estimate-insurance">${insuranceLine()}</p>` : ''}
        <p>${copy.description}</p><div class="estimate-counts">
        ${multiple.map(i => `<div class="estimate-qty">
          <label for="qty-${i}">${copy.apps[i]}</label>
          <div><button type="button" data-delta="-1" aria-label="${copy.less} · ${copy.apps[i]}" ${quantities[i] ? '' : 'disabled'}>−</button>
          <input id="qty-${i}" data-app="${i}" type="number" inputmode="numeric" min="0" max="999" step="1" required value="${quantities[i]}" aria-describedby="estimate-error">
          <button type="button" data-delta="1" aria-label="${copy.more} · ${copy.apps[i]}" ${quantities[i]===999?'disabled':''}>+</button></div>
        </div>`).join('')}</div>
        <p id="estimate-error" role="alert" hidden>${copy.invalid}</p>
        <fieldset><legend>${copy.single}</legend>${copy.apps.map((app,i) => multiple.includes(i) ? '' :
          `<label><input type="checkbox" value="${i}" ${quantities[i] ? 'checked' : ''}> ${app}</label>`).join('')}</fieldset>
        <p class="estimate-running" aria-live="polite">${totalLabel()} <strong>${money.format(total())}</strong></p>`;
    }
    if (step === 3) {
      return `<label class="estimate-select">${copy.locations}<select name="locations">${['1','2','3','4','5+'].map(value =>
        `<option ${value === locations ? 'selected' : ''}>${value}</option>`).join('')}</select></label>
        <fieldset><legend>${copy.timing}</legend>${choices('timing', copy.times, timing)}</fieldset>`;
    }
    return `
      <p class="estimate-total"><strong>${money.format(total())}</strong> ${copy.unit}</p>
      <ul><li>${copy.registers[group]}: ${money.format([39, 19][group])}</li><li>${copy.extras} (${count()}): ${money.format(count() * 10)}</li>
        ${insurance() ? `<li class="estimate-insurance">${copy.insurance}: ${money.format(insurance())}</li>` : ''}</ul>
      ${count() ? `<p class="estimate-items">${breakdown().join(' · ')}</p>` : ''}
      <p>${copy.note}</p>
      ${locations !== '1' ? `<p>${copy.locationNote}</p>` : ''}
      ${situation === 1 ? gksDetails() : ''}
      <section class="estimate-demo">
        <h3 id="estimate-demo-label">${copy.demo}</h3><p>${copy.demoNote}</p>
        <fieldset aria-labelledby="estimate-demo-label">${choices('format', copy.formats, format)}</fieldset>
      </section>`;
  }

  function render(moveFocus = true) {
    dialog.innerHTML = `
      <button type="button" class="estimate-close" data-command="close" aria-label="${copy.close}">×</button>
      <p class="estimate-progress">${step + 1} / 5</p>
      <h2 id="estimate-heading" tabindex="-1">${copy.steps[step]}</h2>
      ${stepBody()}
      <div class="estimate-actions">
        ${step > 0 ? `<button type="button" data-command="back">${copy.back}</button>` : ''}
        ${step < 4
          ? `<button type="button" class="estimate-primary" data-command="next" ${canContinue() ? '' : 'disabled'}>${copy.next}</button>`
          : `<button type="button" class="estimate-primary" data-command="request" ${format >= 0 ? '' : 'disabled'}>${copy.request}</button>`}
      </div>`;
    if (dialog.open && moveFocus) dialog.querySelector('h2').focus();
  }

  function refreshEstimate() {
    const valid = validCounts();
    dialog.querySelector('#estimate-error').hidden = valid;
    dialog.querySelector('[data-command="next"]').disabled = !valid;
    dialog.querySelector('.estimate-running strong').textContent = valid ? money.format(total()) : '—';
  }
  dialog.addEventListener('input', ({target}) => {
    if (!target.matches('[data-app]')) return;
    const valid = target.validity.valid;
    const n = target.valueAsNumber;
    target.setAttribute('aria-invalid', String(!valid));
    if (valid) quantities[target.dataset.app] = n;
    target.previousElementSibling.disabled = valid && n === 0;
    target.nextElementSibling.disabled = valid && n === 999;
    refreshEstimate();
  });
  dialog.addEventListener('change', ({ target }) => {
    const id = Number(target.value);
    switch (target.name) {
      case 'group':
        group = id;
        business = -1;
        render(false);
        dialog.querySelector('input[name="group"]:checked').focus();
        return;
      case 'business': business = id; break;
      case 'situation':
      case 'purchaseYear':
        if (target.name === 'situation') situation = id;
        else purchaseYear = id;
        render(false);
        dialog.querySelector(`input[name="${target.name}"]:checked`).focus();
        return;
      case 'locations': locations = target.value; break;
      case 'timing': timing = id; break;
      case 'format': format = id; break;
      default:
        if (target.type === 'checkbox') {
          quantities[id] = Number(target.checked);
          refreshEstimate();
        }
    }
    if (step < 4) dialog.querySelector('[data-command="next"]').disabled = !canContinue();
    else dialog.querySelector('[data-command="request"]').disabled = format < 0;
  });
  dialog.addEventListener('click', ({ target }) => {
    const button = target.closest('[data-delta]');
    if (button) {
      const field = button.parentElement.querySelector('input');
      const current = field.validity.valid ? field.valueAsNumber : quantities[field.dataset.app];
      field.value = Math.max(0, Math.min(999, current + Number(button.dataset.delta)));
      field.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }
    const command = target.closest('button')?.dataset.command;
    if (command === 'close') dialog.close();
    if (command === 'back' || (command === 'next' && canContinue())) {
      step += command === 'next' ? 1 : -1;
      render();
    }
    if (command === 'request' && format >= 0) {
      const subject = `${copy.request} · ${copy.formats[format]}`;
      const summary = [
        subject,
        `${copy.businessLabel}: ${businessName()} (${copy.sectors[group]})`,
        `${copy.situationLabel}: ${copy.situations[situation]}`,
        ...(situation === 1 ? [`${copy.purchase} ${copy.years[purchaseYear]}`] : []),
        `${copy.locations}: ${locations}`,
        `${copy.timing} ${copy.times[timing]}`,
        `${copy.extras} (${count()})${count() ? ': ' + breakdown().join(', ') : ''}`,
        ...(insurance() ? [insuranceLine()] : []),
        `${totalLabel()}: ${money.format(total())}`,
      ].join('\n');
      const url = new URL(copy.path, location.origin);
      url.searchParams.set('onderwerp', subject);
      try {
        sessionStorage.setItem('kk-estimate-request', JSON.stringify({ path: copy.path, summary }));
        url.searchParams.set('richtprijs', 'demo');
      } catch {
        // The contact subject still carries the demo preference.
      }
      location.assign(url);
    }
  });
  let opener;
  function openEstimate(event) {
    opener = event.currentTarget;
    step = 0;
    render();
    dialog.showModal();
    dialog.querySelector('h2').focus();
  }
  for (const button of [trigger, ...homeTriggers]) button.addEventListener('click', openEstimate);
  floatingTrigger.addEventListener('click', openEstimate);
  dialog.addEventListener('close', () => opener.focus());
  document.body.append(dialog);
}
