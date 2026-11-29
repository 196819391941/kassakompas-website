const language = document.documentElement.lang.slice(0, 2);
const copy = {
  nl: {
    steps: ['Type zaak', 'Extra applicaties', 'Je richtprijs'],
    sectors: ['Horeca', 'Retail'],
    apps: ['Handheldbestellingen', 'Kiosksoftware', 'Keukenweergave', 'Afroeping', 'Digitale menukaarten', 'Betaalintegratie', 'Online bestellen', 'QR-bestellen', 'Reservaties', 'Klantenloyaliteit', 'Netwerkbeheer'],
    description: 'Elke gekozen applicatie kost voor deze indicatie €10 per maand extra.',
    base: 'Kassasoftware', extras: 'Extra applicaties', unit: 'per maand excl. btw',
    note: 'Dit is een budgetindicatie. Hardware en extra software-indelingen bespreken we apart. De definitieve prijs bepalen we samen.',
    next: 'Volgende', back: 'Vorige', close: 'Sluiten', contact: 'Bespreek je opstelling', path: '/contact/',
  },
  fr: {
    steps: ['Type d’activité', 'Applications supplémentaires', 'Votre estimation'],
    sectors: ['Horeca', 'Commerce'],
    apps: ['Prise de commande mobile', 'Logiciel de borne', 'Affichage en cuisine', 'Appel des commandes', 'Menus numériques', 'Intégration des paiements', 'Commande en ligne', 'Commande par QR code', 'Réservations', 'Fidélité', 'Gestion réseau'],
    description: 'Pour cette estimation, chaque application choisie ajoute 10 € par mois.',
    base: 'Logiciel de caisse', extras: 'Applications supplémentaires', unit: 'par mois HTVA',
    note: 'Ce montant est indicatif. Le matériel et les agencements supplémentaires du logiciel se discutent séparément. Nous fixons le prix définitif ensemble.',
    next: 'Suivant', back: 'Précédent', close: 'Fermer', contact: 'Parlons de votre configuration', path: '/fr/contact/',
  },
  en: {
    steps: ['Business type', 'Extra applications', 'Your estimate'],
    sectors: ['Hospitality', 'Retail'],
    apps: ['Handheld ordering', 'Kiosk software', 'Kitchen display software', 'Order pickup display', 'Digital menus', 'Payment integration', 'Online ordering', 'QR ordering', 'Reservations', 'Customer loyalty', 'Network management'],
    description: 'Each selected application adds €10 per month to this estimate.',
    base: 'POS software', extras: 'Extra applications', unit: 'per month excluding VAT',
    note: 'This is a budget estimate. Hardware and additional software layouts are discussed separately. We agree the final price together.',
    next: 'Next', back: 'Back', close: 'Close', contact: 'Discuss your setup', path: '/en/contact/',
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
  let sector = sectorIndex === 2 ? 1 : 0;
  const selected = new Set();
  const money = new Intl.NumberFormat(document.documentElement.lang, {
    style: 'currency', currency: 'EUR', maximumFractionDigits: 0,
  });

  function render() {
    const base = [39, 19][sector];
    const extras = selected.size * 10;
    const choices = step === 0
      ? copy.sectors.map((label, i) => `<label><input type="radio" name="sector" value="${i}" ${i === sector ? 'checked' : ''}> ${label}</label>`).join('')
      : copy.apps.map((label, i) => `<label><input type="checkbox" value="${i}" ${selected.has(i) ? 'checked' : ''}> ${label}</label>`).join('');
    dialog.innerHTML = `
      <button type="button" class="estimate-close" data-command="close" aria-label="${copy.close}">×</button>
      <p class="estimate-progress">${step + 1} / 3</p>
      <h2 id="estimate-heading" tabindex="-1">${copy.steps[step]}</h2>
      ${step === 1 ? `<p>${copy.description}</p>` : ''}
      ${step < 2 ? `<fieldset aria-labelledby="estimate-heading">${choices}</fieldset>` : `
        <p class="estimate-total"><strong>${money.format(base + extras)}</strong> ${copy.unit}</p>
        <ul><li>${copy.base} (${copy.sectors[sector]}): ${money.format(base)}</li><li>${copy.extras} (${selected.size}): ${money.format(extras)}</li></ul>
        <p>${copy.note}</p>`}
      <div class="estimate-actions">
        ${step > 0 ? `<button type="button" data-command="back">${copy.back}</button>` : ''}
        ${step < 2 ? `<button type="button" class="estimate-primary" data-command="next">${copy.next}</button>` : `<a class="estimate-primary" href="${copy.path}">${copy.contact}</a>`}
      </div>`;
    if (dialog.open) dialog.querySelector('h2').focus();
  }

  dialog.addEventListener('change', ({ target }) => {
    const id = Number(target.value);
    if (target.type === 'radio') sector = id;
    if (target.type === 'checkbox') {
      if (target.checked) selected.add(id);
      else selected.delete(id);
    }
  });
  dialog.addEventListener('click', ({ target }) => {
    const command = target.closest('button')?.dataset.command;
    if (command === 'close') dialog.close();
    if (command === 'next' || command === 'back') {
      step += command === 'next' ? 1 : -1;
      render();
    }
  });
  trigger.addEventListener('click', () => {
    step = sectorIndex === 0 ? 0 : 1;
    render();
    dialog.showModal();
    dialog.querySelector('h2').focus();
  });
  dialog.addEventListener('close', () => trigger.focus());
  document.body.append(dialog);
}
