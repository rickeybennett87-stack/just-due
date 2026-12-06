const $ = (id) => document.getElementById(id);
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
const money = (value) => Number(value || 0).toLocaleString('en-US', {
  style: 'currency', currency: 'USD'
});
const cents = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? Math.round(number * 100) : 0;
};

function ledgerTotals(record) {
  let changes = 0;
  let paidCents = 0;
  for (const entry of record.payments) {
    const amount = cents(entry.amount);
    switch (entry.type) {
      case 'Approved change':
        changes += amount;
        break;
      case 'Refund':
        paidCents -= Math.abs(amount);
        break;
      case 'Invoice':
      case 'Repair estimate':
      case 'Disputed item':
        break;
      default:
        paidCents += amount;
    }
  }
  return {changes, paidCents, balance: cents(record.amount) + changes - paidCents};
}

const storageKey = 'justdue-v1';
const detail = $('case-detail');
const list = $('case-list');
const intake = $('intake');
const intakeForm = $('intake-form');
let cases = [];
let current = null;

function notify(message) {
  $('status').textContent = message;
}

function isBackup(value) {
  return Array.isArray(value) && value.every((record) =>
    record && typeof record.title === 'string' &&
    ['events', 'payments', 'evidence'].every((key) =>
      Array.isArray(record[key]) && record[key].every((item) =>
        item && typeof item === 'object' && !Array.isArray(item)
      )
    )
  );
}

function persist(message) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(cases));
    notify(message);
  } catch {
    notify('Browser storage is unavailable. Export your records before leaving this page.');
  }
}

try {
  const stored = JSON.parse(localStorage.getItem(storageKey) || '[]');
  if (!isBackup(stored)) throw new Error('Invalid records');
  cases = stored;
} catch {
  notify('Saved records could not be read. Restore a backup if you have one.');
}

function renderDashboard() {
  current = null;
  detail.hidden = true;
  detail.replaceChildren();
  list.hidden = false;
  intake.hidden = false;
  list.innerHTML = '<h2>Your workspaces</h2>' + (cases.map((record, index) =>
    `<article class="panel record"><div><h3>${esc(record.title)}</h3>
    <p>${esc(record.kind)} · ${esc(record.role)} · ${esc(record.status)}</p></div>
    <button data-index="${index}">Open workspace</button></article>`
  ).join('') || '<p>No workspaces yet. Use the intake form below to create one.</p>');
}

function openCase(record, focus = false) {
  current = record;
  list.hidden = true;
  intake.hidden = true;
  detail.hidden = false;
  detail.innerHTML = caseMarkup(record);
  if (focus) detail.querySelector('h2').focus();
}

function download(name, content, type = 'text/plain') {
  const url = URL.createObjectURL(new Blob([content], {type}));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

$('workspace-tools').hidden = false;
$('create-workspace').disabled = false;
renderDashboard();

const requested = new URLSearchParams(location.search).get('new');
if (requested === 'Agreement' || requested === 'Dispute') {
  intakeForm.elements.kind.value = requested;
  intake.scrollIntoView();
}
function updateDisputeFields() {
  const fields = $('dispute-fields');
  fields.disabled = intakeForm.elements.kind.value !== 'Dispute';
  fields.hidden = fields.disabled;
}
intakeForm.elements.kind.addEventListener('change', updateDisputeFields);
updateDisputeFields();

$('new-link').addEventListener('click', () => renderDashboard());
$('workspace-tools').querySelector('a').addEventListener('click', (event) => {
  event.preventDefault();
  renderDashboard();
  list.scrollIntoView();
});
list.addEventListener('click', (event) => {
  const button = event.target.closest('[data-index]');
  if (button) openCase(cases[Number(button.dataset.index)], true);
});
intakeForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(intakeForm));
  data.title = data.title.trim();
  if (!data.title) {
    notify('Enter a workspace name.');
    intakeForm.elements.title.focus();
    return;
  }
  const record = {
    ...data, status: 'Preparing', events: [], payments: [], evidence: [],
    created: new Date().toISOString()
  };
  cases.push(record);
  persist('Workspace created.');
  intakeForm.reset();
  updateDisputeFields();
  openCase(record, true);
});
detail.addEventListener('change', (event) => {
  if (event.target.matches('[data-status]')) {
    current.status = event.target.value;
    persist('Status saved.');
  }
});
detail.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.target;
  const key = form.dataset.record;
  if (!key || !current) return;

  const record = current;
  const data = Object.fromEntries(new FormData(form));
  const recorded = new Date().toISOString();

  if (key === 'evidence') {
    const {file, description} = data;
    const submit = form.querySelector('button');
    submit.disabled = true;
    let hash = 'Unavailable';
    try {
      const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
      hash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
    } catch {
      // Index metadata even when the browser cannot hash this file.
    } finally {
      submit.disabled = false;
    }
    if (!cases.includes(record)) return;
    record.evidence.push({
      id: `E-${record.evidence.length + 1}`, name: file.name, size: file.size,
      lastModified: file.lastModified ? new Date(file.lastModified).toISOString() : '',
      hash, description, recorded
    });
    persist(hash === 'Unavailable' ? 'Evidence indexed. SHA-256 was unavailable.' : 'Evidence indexed with SHA-256.');
  } else {
    record[key].push({...data, recorded});
    persist(key === 'events' ? 'Event saved.' : 'Ledger entry saved.');
  }
  if (current === record) {
    openCase(record);
    detail.querySelector(`[data-record="${key}"] button`).focus({preventScroll: true});
  }
});
detail.addEventListener('click', (event) => {
  if (event.target.closest('[data-packet]')) {
    const {changes, paidCents, balance} = ledgerTotals(current);
    const heading = 'JUST DUE — USER-REPORTED DRAFT, NOT FILED';
    const ledger = `Agreement: ${money(current.amount)}\nApproved changes: ${money(changes / 100)}\nNet payments: ${money(paidCents / 100)}\nArithmetic balance: ${money(balance / 100)}`;
    download('just-due-case.txt', `${heading}\n\n${ledger}\n\n${JSON.stringify(current, null, 2)}`);
  }
  if (event.target.closest('[data-delete]') && confirm('Delete this local workspace?')) {
    cases = cases.filter((record) => record !== current);
    persist('Workspace deleted.');
    renderDashboard();
    list.scrollIntoView();
  }
});
$('export').addEventListener('click', () => {
  download('just-due-records.json', JSON.stringify(cases, null, 2), 'application/json');
});
$('restore-button').addEventListener('click', () => $('restore').click());
$('restore').addEventListener('change', async (event) => {
  const input = event.target;
  const file = input.files[0];
  if (!file) return;
  try {
    const backup = JSON.parse(await file.text());
    if (!isBackup(backup)) throw new Error('Invalid backup');
    if (confirm('Replace all local workspaces with this backup?')) {
      cases = backup;
      persist('Workspaces restored.');
      renderDashboard();
    }
  } catch {
    notify('Invalid backup. No records were replaced.');
  } finally {
    input.value = '';
  }
});
