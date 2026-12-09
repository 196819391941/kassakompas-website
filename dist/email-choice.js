(() => {
  const email = 'sales@kassakompas.com';
  const mailto = 'mailto:' + email;
  const labels = {
    nl: ['Kies hoe je wilt e-mailen', 'Eigen mailapp', 'Kopieer e-mailadres', 'Sluiten', 'E-mailadres gekopieerd.', 'Het adres is geselecteerd. Kopieer het handmatig.'],
    fr: ['Choisissez comment envoyer votre e-mail', 'Votre application de messagerie', 'Copier l’adresse e-mail', 'Fermer', 'Adresse e-mail copiée.', 'L’adresse est sélectionnée. Copiez-la manuellement.'],
    en: ['Choose how to send your email', 'Your email app', 'Copy email address', 'Close', 'Email address copied.', 'The address is selected. Copy it manually.']
  };
  if (typeof HTMLDialogElement === 'undefined' || !('showModal' in HTMLDialogElement.prototype)) return;

  const [title, app, copyLabel, close, copied, selected] =
    labels[document.documentElement.lang.split('-')[0]] ?? labels.nl;
  const encoded = encodeURIComponent(email);
  const dialog = document.createElement('dialog');
  dialog.className = 'email-choice';
  dialog.setAttribute('aria-labelledby', 'email-choice-title');
  dialog.innerHTML = `
    <h2 id="email-choice-title">${title}</h2>
    <p class="email-choice-address">${email}</p>
    <div class="email-choice-options">
      <a href="${mailto}" autofocus>${app}</a>
      <a href="https://mail.google.com/mail/?view=cm&amp;fs=1&amp;to=${encoded}">Gmail</a>
      <a href="https://outlook.live.com/mail/0/deeplink/compose?to=${encoded}">Outlook</a>
      <button type="button" class="email-choice-copy">${copyLabel}</button>
    </div>
    <p class="email-choice-status" role="status"></p>
    <form method="dialog"><button type="submit">${close}</button></form>
  `;
  document.body.append(dialog);

  const status = dialog.querySelector('.email-choice-status');
  const address = dialog.querySelector('.email-choice-address');
  dialog.querySelector('.email-choice-copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(email);
      status.textContent = copied;
    } catch {
      const selection = window.getSelection();
      if (selection) {
        const range = document.createRange();
        range.selectNodeContents(address);
        selection.removeAllRanges();
        selection.addRange(range);
      }
      status.textContent = selected;
    }
  });

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const link = event.target.closest('a[href="' + mailto + '"]');
    if (!link || dialog.contains(link)) return;
    event.preventDefault();
    status.textContent = '';
    dialog.showModal();
  });
})();
