(() => {
  'use strict';
  if (window.kkGa4Allowed) return;
  const path = document.currentScript.dataset.path;
  const key = 'kk.ga4.exclude', choice = 'kk.analytics.v2', link = '#kk-no-ga4-86ce29718a4d';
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
    arrived = false;
    try { sessionStorage.removeItem(demoKey); } catch {}
    pending = [];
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
  // Only public, pre-approved campaign labels. Never forward a free-form query.
  function attribution() {
    const params = new URLSearchParams(location.search);
    const hosts = {
      google:['google.be','google.com','google.fr','google.nl','google.co.uk','google.de','google.ca'],
      bing:['bing.com'], chatgpt:['chatgpt.com','chat.openai.com'],
      gemini:['gemini.google.com'], copilot:['copilot.microsoft.com','copilot.com'],
      perplexity:['perplexity.ai']
    };
    const sourceFor = h => Object.keys(hosts).find(s => hosts[s].includes(h.replace(/^www\./,'')));
    let ref = '', referral;
    try {
      const u = new URL(document.referrer);
      if (u.protocol === 'https:' && !u.port && (referral = sourceFor(u.hostname))) ref = u.origin+'/';
    } catch {}
    function one(k) {
      const all = params.getAll(k);
      return all.length === 1 ? all[0].toLowerCase() : '';
    }
    const raw = one('utm_source');
    let source = Object.hasOwn(hosts,raw) ? raw : sourceFor(raw);
    let medium = one('utm_medium');
    if (!['organic','referral','cpc','ppc','paid_search','social','email','display'].includes(medium)) medium = '';
    // Separate opt-in permits local classification only. No raw click identifier leaves the browser.
    if (read('kk.click.v1') === 'yes') {
      const google = ['gclid','gbraid','wbraid'].some(k => /^[a-z0-9_-]{20,180}$/.test(one(k)));
      const bing = /^[a-f0-9]{32}$/.test(one('msclkid'));
      if (google !== bing && (!source || source === (google ? 'google' : 'bing'))) {
        source = google ? 'google' : 'bing';
        medium = medium || 'cpc';
      }
    }
    source ||= referral;
    const clean = new URLSearchParams();
    if (source) {
      clean.set('utm_source',source);
      clean.set('utm_medium',medium || (['google','bing'].includes(source) ? 'organic' : 'referral'));
    }
    const approved = {
      utm_campaign:['kassakompas','brand','horeca','retail','demo','kassa','zomer','winter','voorjaar','najaar'],
      utm_content:['banner','text','video','cta','header','footer','a','b'],
      utm_term:['kassa','kassasysteem','horeca','retail','pos']
    };
    for (const [k,values] of Object.entries(approved)) {
      const v = one(k);
      if (values.includes(v) || (k==='utm_campaign' && /^(horeca|retail|brand|demo|zomer|winter|voorjaar|najaar)[_-]20[2-3]\d$/.test(v))) clean.set(k,v);
    }
    return {ref, query:clean.toString()};
  }
  // The estimate wizard navigates immediately. Consume a one-use marker on arrival
  // so the outgoing frame cannot lose or duplicate this interaction.
  const demoKey = 'kk.ga4.demo';
  let arrived = false;
  try {
    const time = Number(sessionStorage.getItem(demoKey));
    sessionStorage.removeItem(demoKey);
    arrived = allowed() && Date.now() >= time && Date.now() - time < 60000 &&
      /^\/(?:en\/|fr\/)?contact\/$/.test(path) &&
      new URLSearchParams(location.search).get('richtprijs') === 'demo';
  } catch {}
  let pending = [];
  function record(event) {
    if (!allowed() || !frame) return;
    if (frame.contentWindow?.record) frame.contentWindow.record(event);
    else if (pending.length < 10) pending.push(event);
  }
  document.addEventListener('click', e => {
    const a = e.target.closest?.('a[href]');
    if (a?.protocol === 'tel:') record('phone_click');
    if (e.target.closest?.('button[data-command="request"]:enabled') && allowed()) {
      try { sessionStorage.setItem(demoKey, String(Date.now())); } catch {}
    }
    if (e.target.closest?.('#kk-quote:checked')) record('quote_click');
  },true);
  document.addEventListener('kk-accepted', e => record(e.detail === 'quote' ? 'quote' : 'contact'));
  function start() {
    if (measured || !allowed() || document.prerendering) return;
    measured = true;
    frame = document.createElement('iframe');
    frame.setAttribute('aria-hidden','true'); frame.tabIndex = -1;
    frame.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;opacity:0;pointer-events:none;border:0';
    frame.title = 'GA4';
    frame.referrerPolicy = 'no-referrer';
    frame.src = '/kk-measure.html';
    frame.onload = () => {
      if (!allowed() || !frame) return;
      frame.contentWindow.measure?.(path, attribution());
      if (arrived) {
        arrived = false;
        record('demo_click');
      }
      pending.splice(0).forEach(record);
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
  const options = lang === 'fr'
    ? ['Sources, campagnes, clics et demandes acceptées sont mesurés.', 'Autoriser aussi le classement local des clics publicitaires (Google et Bing)']
    : lang === 'en'
    ? ['Sources, campaigns, clicks and accepted requests are measured.', 'Also allow local classification of Google and Bing ad clicks']
    : ['We meten herkomst, campagnes, klikken en aanvaarde aanvragen.', 'Ook Google- en Bing-advertentieklikken lokaal herkennen'];
  const label = document.createElement('label');
  label.style.cssText = 'display:block;margin:10px 0';
  const ads = document.createElement('input');
  ads.type = 'checkbox';
  ads.id = 'kk-ad-choice';
  label.append(ads,' '+options[1]);
  panel.append(info,label,deny,accept);
  document.body.append(panel);
  function show() {
    const v = read(choice);
    ads.checked = read('kk.click.v1') === 'yes';
    info.textContent = description + ' ' + options[0] + (v ? ' '+current+' — '+(v === 'yes' ? yes : no) : '');
    if (!panel.open) panel.show();
  }
  open.onclick = show;
  function decide(value) {
    if (!save('kk.click.v1',value === 'yes' && ads.checked ? 'yes' : 'no') || !save(choice,value)) {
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
    if (blocked || read(choice) || read('kk.analytics.v1') === 'no') panel.close(); else show();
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
