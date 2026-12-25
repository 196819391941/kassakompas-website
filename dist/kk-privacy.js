(() => {
  'use strict';
  if (window.kkGa4Allowed) return;
  const path = document.currentScript.dataset.path;
  const key = 'kk.ga4.exclude', choice = 'kk.analytics.v1', link = '#kk-no-ga4-86ce29718a4d';
  const lang = path.split('/')[1];
  const [settings, description, no, yes, error, current] = ({
    fr: ['Cookies', 'Avec votre accord, Google Analytics 4 utilise des cookies pour compter les visites des pages. Google reçoit le chemin de la page, un identifiant de navigateur et des données techniques, dont votre adresse IP lors de la connexion. Choix modifiable en bas de page.', 'Refuser', 'Accepter', 'Enregistrement impossible. Statistiques désactivées.', 'Choix actuel'],
    en: ['Cookies', 'With your permission, Google Analytics 4 uses cookies to count page views. Google receives the page path, a browser identifier and technical data including your IP address when connecting. Change your choice in the footer.', 'Decline', 'Allow', 'Unable to save. Analytics disabled.', 'Current choice']
  })[lang] || ['Cookies', 'Met je toestemming gebruikt Google Analytics 4 cookies om paginabezoeken te tellen. Google ontvangt het paginapad, een browser-ID en technische gegevens, waaronder je IP-adres bij de verbinding. Je kunt je keuze onderaan elke pagina wijzigen.', 'Weigeren', 'Toestaan', 'Opslaan mislukt. Statistieken uitgeschakeld.', 'Huidige keuze'];
  let frame, managed = false, failed = false, measured = false;
  function read(k) {
    try { return localStorage.getItem(k); } catch { failed = true; return null; }
  }
  function save(k,v) {
    try {
      localStorage.setItem(k,v);
      if (read(k) === v) return true;
    } catch {}
    failed = true;
    return false;
  }
  function allowed() {
    return location.origin === 'https://kassakompas.be' && !managed && location.hash !== link &&
      read(key) === null && read(choice) === 'yes' && !failed && !navigator.globalPrivacyControl;
  }
  window.kkGa4Allowed = allowed;
  function stop() {
    if (frame) {
      frame.contentWindow?.stopMeasurement?.();
      frame.remove();
      frame = null;
    }
    for (const name of ['_ga','_ga_ZZ5CPRMBME']) {
      for (const domain of ['', '; Domain=kassakompas.be'])
        document.cookie = name+'=; Max-Age=0; Path=/'+domain;
    }
  }
  function start() {
    if (measured || !allowed() || document.prerendering) return;
    measured = true;
    frame = document.createElement('iframe');
    frame.hidden = true;
    frame.style.display = 'none';
    frame.title = 'GA4';
    frame.referrerPolicy = 'no-referrer';
    frame.src = '/kk-measure.html';
    frame.onload = () => {
      if (allowed()) frame?.contentWindow?.measure?.(path);
    };
    document.body.append(frame);
  }
  const button = label => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.style.cssText = 'background:#164a60;color:white;border:1px solid #fff;border-radius:6px;padding:10px 15px;margin:4px;font:16px system-ui;cursor:pointer';
    return b;
  };
  const open = button(settings);
  open.id = 'kk-settings';
  (document.querySelector('footer') || document.body).append(open);
  const panel = document.createElement('dialog');
  panel.id = 'kk-choice';
  panel.style.cssText = 'position:fixed;inset:auto 0 12px;margin:auto;width:min(92vw,32rem);max-height:80vh;overflow:auto;background:white;color:#142838;padding:18px;border:1px solid #ccc;border-radius:12px;box-shadow:0 6px 26px #0003;box-sizing:border-box;font:16px/1.45 system-ui;z-index:2147483646';
  panel.setAttribute('aria-label',settings);
  const info = document.createElement('div');
  info.setAttribute('role','status');
  const deny = button(no), accept = button(yes);
  panel.append(info,deny,accept);
  document.body.append(panel);
  function show() {
    const v = read(choice);
    info.textContent = description + (v ? ' '+current+' — '+(v === 'yes' ? yes : no) : '');
    if (!panel.open) panel.show();
  }
  open.onclick = show;
  function decide(value) {
    if (!save(choice,value)) {
      stop();
      info.textContent = error;
      accept.hidden = true;
      deny.textContent = 'OK';
      deny.onclick = () => panel.close();
      return;
    }
    panel.close();
    if (allowed()) start(); else stop();
  }
  deny.onclick = () => decide('no');
  accept.onclick = () => decide('yes');
  function sync() {
    if (location.hash === link) {
      managed = true;
      const active = save(key,'1');
      stop();
      history.replaceState(history.state,'',location.pathname+location.search);
      const script = document.createElement('script');
      script.src = '/kk-exclusion.js';
      script.dataset.active = String(active);
      document.head.append(script);
    }
    const blocked = read(key) !== null || managed || navigator.globalPrivacyControl || failed;
    open.hidden = !!blocked;
    if (blocked || read(choice)) panel.close(); else show();
    if (allowed()) start(); else if (frame || blocked || read(choice)==='no') stop();
  }
  addEventListener('hashchange',sync);
  addEventListener('pageshow',sync);
  addEventListener('storage',e => {
    if (!e.key || [key,choice].includes(e.key)) sync();
  });
  document.addEventListener('prerenderingchange',sync);
  sync();
})();
