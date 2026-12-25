(() => {
  const lang = location.pathname.split('/')[1];
  const [on, undo, off, error, close] = ({
    fr: ['GA4 est exclu dans ce navigateur.', 'Annuler l’exclusion', 'Exclusion annulée. Vos choix de confidentialité restent inchangés.', 'Enregistrement impossible. Vérifiez le stockage du navigateur.', 'Fermer'],
    en: ['GA4 is excluded in this browser.', 'Undo exclusion', 'Exclusion removed. Your privacy choices are unchanged.', 'Could not save this setting. Check browser storage.', 'Close']
  })[lang === 'fr' || lang === 'en' ? lang : 'nl'] ||
    ['GA4 is uitgesloten in deze browser.', 'Uitsluiting opheffen', 'Uitsluiting opgeheven. Je privacykeuzes blijven gelden.', 'Opslaan mislukt. Controleer de browseropslag.', 'Sluiten'];
  document.getElementById('kk-exclusion')?.remove();
  const box = document.createElement('dialog');
  box.id = 'kk-exclusion';
  box.style.cssText = 'max-width:min(90vw,28rem);padding:1.4rem;border:1px solid #ccc;border-radius:12px;color:#142838;background:white;font:16px/1.5 system-ui;box-sizing:border-box';
  const status = document.createElement('p');
  status.setAttribute('role','status');
  status.id = 'kk-exclusion-status';
  box.setAttribute('aria-labelledby',status.id);
  const dismiss = document.createElement('button');
  dismiss.textContent = close;
  dismiss.onclick = () => box.close();
  box.append(status,dismiss);
  if (document.currentScript.dataset.active === 'true') {
    status.textContent = on;
    const reset = document.createElement('button');
    reset.textContent = undo;
    reset.onclick = () => {
      try {
        localStorage.removeItem('kk.ga4.exclude');
        if (localStorage.getItem('kk.ga4.exclude') !== null) throw Error();
        status.textContent = off;
        reset.remove();
        dismiss.focus();
      } catch { status.textContent = error; }
    };
    box.append(reset);
  } else status.textContent = error;
  for (const button of box.querySelectorAll('button'))
    button.style.cssText = 'padding:10px;margin:4px;cursor:pointer;border:0;border-radius:6px;color:white;background:#164a60;font:inherit';
  box.onclose = () => box.remove();
  document.body.append(box);
  box.showModal();
})();
