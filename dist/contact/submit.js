const form = document.getElementById('contact-form');
const submit = form.querySelector('button[type="submit"]');
const status = document.getElementById('form-status');
const [sent, failed] = status.children;
const quote = document.createElement('input');
quote.type = 'checkbox';
quote.id = 'kk-quote';
quote.style.cssText = 'width:auto;height:auto;margin-right:8px';
const quoteLabel = document.createElement('label');
quoteLabel.className = 'field full';
const quoteText = ({fr:'Je souhaite un devis',en:'I would like a quote'})[document.documentElement.lang.split('-')[0]] || 'Ik wil een offerte';
quoteLabel.append(quote,quoteText);
form.querySelector('#contact-subject').closest('label').before(quoteLabel);
const subject = form.elements.onderwerp;
function checkSubject() {
  const max = 200 - (quote.checked ? quoteText.length + 3 : 0);
  subject.maxLength = max;
  subject.setCustomValidity(subject.value.length > max ? ('Max. ' + max) : '');
}
quote.addEventListener('change',checkSubject);
subject.addEventListener('input',checkSubject);
form.addEventListener('reset',()=>queueMicrotask(checkSubject));
let lastAttempt;

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submit.disabled) return;
  sent.hidden = true;
  failed.hidden = true;
  status.hidden = true;
  submit.disabled = true;

  const fields = Object.fromEntries(new FormData(form));
  fields.taal = document.documentElement.lang.split('-')[0];
  const isQuote = quote.checked;
  const eligible = window.kkGa4Allowed?.() && !fields.website;
  if (isQuote) fields.onderwerp = quoteText + ' — ' + fields.onderwerp;
  const body = JSON.stringify(fields);
  if (lastAttempt?.body !== body) lastAttempt = {body, key: crypto.randomUUID()};

  try {
    const response = await fetch(form.action, {
      method: 'POST',
      headers: {'Content-Type': 'application/json', 'Idempotency-Key': lastAttempt.key},
      body,
      credentials: 'omit',
      signal: AbortSignal.timeout(17_000)
    });
    if (!response.ok || !(await response.json()).ok) throw new Error('Enquiry not accepted');
    if (eligible) document.dispatchEvent(new CustomEvent('kk-accepted',{detail:isQuote ? 'quote' : 'contact'}));
    form.reset();
    lastAttempt = undefined;
    sent.hidden = false;
  } catch {
    failed.hidden = false;
  } finally {
    status.hidden = false;
    submit.disabled = false;
  }
});
