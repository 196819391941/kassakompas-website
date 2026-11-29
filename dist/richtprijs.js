import { sectors, icons } from './richtprijs-sectoren.js';

const language = document.documentElement.lang.slice(0, 2);
const copy = {
  nl: {
    steps: ['Wat voor zaak heb je?', 'Wat wil je doen?', 'Welke applicaties heb je nodig?', 'Waar en wanneer wil je starten?', 'Jouw richtprijs'],
    other: 'Andere zaak',
    situations: ['Een nieuwe zaak openen', 'Overstappen op GKS 2.0', 'Mijn kassa vervangen', 'Mijn opstelling uitbreiden'],
    gks: 'We bekijken samen welke GKS 2.0-vereisten op jouw zaak van toepassing zijn.',
    locations: 'Aantal vestigingen', timing: 'Wanneer wil je starten?',
    times: ['Zo snel mogelijk', 'Binnen drie maanden', 'Ik oriënteer me nog'],
    locationNote: 'Bij meerdere vestigingen rekenen we de opstelling samen verder uit.',
    demo: 'Vraag een demo aan',
    formats: ['Online demo', 'Demo in onze showroom', 'Bezoek bij jou ter plaatse'],
    demoNote: 'Kies je voorkeur. We spreken daarna samen een moment af.',
    request: 'Demo aanvragen',
    situationLabel: 'Situatie', businessLabel: 'Type zaak', estimateLabel: 'Software per maand excl. btw',
    sectors: ['Horeca', 'Retail'],
    apps: ['Handheldbestellingen', 'Kiosksoftware', 'Keukenweergave', 'Afroeping', 'Digitale menukaarten', 'Betaalintegratie', 'Online bestellen', 'QR-bestellen', 'Reservaties', 'Klantenloyaliteit', 'Netwerkbeheer'],
    description: 'Elke gekozen applicatie kost voor deze indicatie €10 per maand extra.',
    base: 'Kassasoftware', extras: 'Extra applicaties', unit: 'per maand excl. btw',
    note: 'Dit is een budgetindicatie. Hardware en extra software-indelingen bespreken we apart. De definitieve prijs bepalen we samen.',
    next: 'Volgende', back: 'Vorige', close: 'Sluiten', path: '/contact/',
  },
  fr: {
    steps: ['Quel type d’activité exercez-vous ?', 'Quel est votre projet ?', 'De quelles applications avez-vous besoin ?', 'Où et quand souhaitez-vous démarrer ?', 'Votre estimation'],
    other: 'Autre activité',
    situations: ['Ouvrir un établissement', 'Passer au SCE 2.0', 'Remplacer ma caisse', 'Étendre mon installation'],
    gks: 'Nous vérifions ensemble quelles exigences du SCE 2.0 s’appliquent à votre établissement.',
    locations: 'Nombre d’établissements', timing: 'Quand souhaitez-vous démarrer ?',
    times: ['Dès que possible', 'Dans les trois mois', 'Je me renseigne'],
    locationNote: 'Pour plusieurs établissements, nous calculons ensemble le budget de votre installation.',
    demo: 'Demandez une démonstration',
    formats: ['Démo en ligne', 'Démo dans notre showroom', 'Visite dans votre établissement'],
    demoNote: 'Indiquez votre préférence. Nous conviendrons ensuite d’un rendez-vous.',
    request: 'Demander une démo',
    situationLabel: 'Projet', businessLabel: 'Type d’activité', estimateLabel: 'Logiciel par mois HTVA',
    sectors: ['Horeca', 'Commerce'],
    apps: ['Prise de commande mobile', 'Logiciel de borne', 'Affichage en cuisine', 'Appel des commandes', 'Menus numériques', 'Intégration des paiements', 'Commande en ligne', 'Commande par QR code', 'Réservations', 'Fidélité', 'Gestion réseau'],
    description: 'Pour cette estimation, chaque application choisie ajoute 10 € par mois.',
    base: 'Logiciel de caisse', extras: 'Applications supplémentaires', unit: 'par mois HTVA',
    note: 'Ce montant est indicatif. Le matériel et les agencements supplémentaires du logiciel se discutent séparément. Nous fixons le prix définitif ensemble.',
    next: 'Suivant', back: 'Précédent', close: 'Fermer', path: '/fr/contact/',
  },
  en: {
    steps: ['What kind of business do you run?', 'What would you like to do?', 'Which applications do you need?', 'Where and when would you like to start?', 'Your estimate'],
    other: 'Other business',
    situations: ['Open a new business', 'Move to GKS 2.0', 'Replace my POS', 'Expand my setup'],
    gks: 'We’ll check together which GKS 2.0 requirements apply to your business.',
    locations: 'Number of locations', timing: 'When would you like to start?',
    times: ['As soon as possible', 'Within three months', 'I’m exploring my options'],
    locationNote: 'For multiple locations, we’ll work out the full setup and budget together.',
    demo: 'Request a demo',
    formats: ['Online demo', 'Demo in our showroom', 'Visit at your business'],
    demoNote: 'Choose your preference. We’ll arrange a time together.',
    request: 'Request a demo',
    situationLabel: 'Project', businessLabel: 'Business type', estimateLabel: 'Monthly software excluding VAT',
    sectors: ['Hospitality', 'Retail'],
    apps: ['Handheld ordering', 'Kiosk software', 'Kitchen display software', 'Order pickup display', 'Digital menus', 'Payment integration', 'Online ordering', 'QR ordering', 'Reservations', 'Customer loyalty', 'Network management'],
    description: 'Each selected application adds €10 per month to this estimate.',
    base: 'POS software', extras: 'Extra applications', unit: 'per month excluding VAT',
    note: 'This is a budget estimate. Hardware and additional software layouts are discussed separately. We agree the final price together.',
    next: 'Next', back: 'Back', close: 'Close', path: '/en/contact/',
  },
}[language];

const labels = {
  nl: ['Bereken je richtprijs', 'Een kassasysteem dat past', 'Een oplossing die past', 'Voor welke winkels'],
  fr: ['Estimez votre budget', 'Un système de caisse adapté', 'Une solution adaptée', 'À quels magasins'],
  en: ['Calculate your estimate', 'A POS system that fits', 'A solution that fits', 'Which shops is'],
};
const [label, home, horeca, retail] = labels[language];
const headings = [home, horeca, retail];
const anchor = [...document.querySelectorAll('h2')].find(
  heading => headings.some(text => heading.textContent.trim().startsWith(text)),
);

if (anchor && copy) {
  const sectorIndex = headings.findIndex(text => anchor.textContent.trim().startsWith(text));
  const stylesheet = document.createElement('link');
  stylesheet.rel = 'stylesheet';
  stylesheet.href = '/richtprijs.css';
  document.head.append(stylesheet);
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'estimate-trigger';
  trigger.textContent = label;
  anchor.after(trigger);
  const dialog = document.createElement('dialog');
  dialog.className = 'estimate-dialog';
  dialog.setAttribute('aria-labelledby', 'estimate-heading');
  let step = 0;
  let group = sectorIndex === 2 ? 1 : 0;
  let business = -1;
  let situation = -1;
  let locations = '1';
  let timing = -1;
  let format = -1;
  const selected = new Set();
  const money = new Intl.NumberFormat(document.documentElement.lang, {
    style: 'currency', currency: 'EUR', maximumFractionDigits: 0,
  });

  const choices = (name, options, picked) =>
    options.map((option, i) => `<label><input type="radio" name="${name}" value="${i}" ${i === picked ? 'checked' : ''}> ${option}</label>`).join('');
  const total = () => [39, 19][group] + selected.size * 10;
  const businessName = () => sectors[language][group][business]?.[0] ?? copy.other;
  const canContinue = () => [business >= 0, situation >= 0, true, timing >= 0, false][step];

  function stepBody() {
    if (step === 0) {
      const cards = [...sectors[language][group], [copy.other]].map(([name, icon]) =>
        icon ? `<img alt="" width="32" height="32" src="${icons[icon]}"> <span>${name}</span>` : name);
      return `<fieldset class="estimate-group" aria-labelledby="estimate-heading">${choices('group', copy.sectors, group)}</fieldset>
        <fieldset aria-labelledby="estimate-heading">${choices('business', cards, business)}</fieldset>`;
    }
    if (step === 1) return `<fieldset aria-labelledby="estimate-heading">${choices('situation', copy.situations, situation)}</fieldset>`;
    if (step === 2) {
      return `<p>${copy.description}</p><fieldset aria-labelledby="estimate-heading">${copy.apps.map((app, i) =>
        `<label><input type="checkbox" value="${i}" ${selected.has(i) ? 'checked' : ''}> ${app}</label>`).join('')}</fieldset>`;
    }
    if (step === 3) {
      return `<label class="estimate-select">${copy.locations}<select name="locations">${['1','2','3','4','5+'].map(value =>
        `<option ${value === locations ? 'selected' : ''}>${value}</option>`).join('')}</select></label>
        <fieldset><legend>${copy.timing}</legend>${choices('timing', copy.times, timing)}</fieldset>`;
    }
    return `
      <p class="estimate-total"><strong>${money.format(total())}</strong> ${copy.unit}</p>
      <ul><li>${copy.base} (${copy.sectors[group]}): ${money.format([39, 19][group])}</li><li>${copy.extras} (${selected.size}): ${money.format(selected.size * 10)}</li></ul>
      <p>${copy.note}</p>
      ${locations !== '1' ? `<p>${copy.locationNote}</p>` : ''}
      ${situation === 1 ? `<p class="estimate-gks">${copy.gks}</p>` : ''}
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
      case 'situation': situation = id; break;
      case 'locations': locations = target.value; break;
      case 'timing': timing = id; break;
      case 'format': format = id; break;
      default:
        if (target.type === 'checkbox') {
          if (target.checked) selected.add(id);
          else selected.delete(id);
        }
    }
    if (step < 4) dialog.querySelector('[data-command="next"]').disabled = !canContinue();
    else dialog.querySelector('[data-command="request"]').disabled = format < 0;
  });
  dialog.addEventListener('click', ({ target }) => {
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
        `${copy.locations}: ${locations}`,
        `${copy.timing} ${copy.times[timing]}`,
        `${copy.extras} (${selected.size})${selected.size ? ': ' + [...selected].sort((a, b) => a - b).map(i => copy.apps[i]).join(', ') : ''}`,
        `${copy.estimateLabel}: ${money.format(total())}`,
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
  trigger.addEventListener('click', () => {
    step = 0;
    render();
    dialog.showModal();
    dialog.querySelector('h2').focus();
  });
  dialog.addEventListener('close', () => trigger.focus());
  document.body.append(dialog);
}
