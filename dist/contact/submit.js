const form = document.getElementById('contact-form');
const submit = form.querySelector('button[type="submit"]');
const status = document.getElementById('form-status');
const [sent, failed] = status.children;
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
