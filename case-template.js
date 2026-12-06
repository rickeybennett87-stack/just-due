function caseMarkup(c) {
  const { changes, paidCents, balance } = ledgerTotals(c);
  const paid = paidCents / 100;
  return `<h2 class="case-title" tabindex="-1">${esc(c.title)}</h2>
<p>${esc(c.role)} · New York · ${esc(c.location)} · ${esc(c.kind)}</p>
<div class="grid">
<section class="panel">
<small>Agreement amount</small>
<h2>${money(c.amount)}</h2>
</section>
<section class="panel">
<small>Net recorded payments</small>
<h2>${money(paid)}</h2>
</section>
<section class="panel">
<small>Arithmetic balance</small>
<h2>${money(balance / 100)}</h2>
</section>
</div>
<section class="panel">
<h2>Agreement & dispute</h2>
<p>${esc(c.party)} / ${esc(c.other)}</p>
<p>${esc(c.terms)}</p>
<dl class="case-facts">${[
  ['Entity type', c.entity], ['Agreement format', c.format], ['Agreement date', c.date], ['Completion deadline', c.deadline],
  ['Issue type', c.issueType], ['Disputed issues / remedy', c.issue], ['Amount claimed', c.claimed && money(c.claimed)],
  ['Reported chronology', c.chronology], ['Other party’s position', c.position], ['Evidence inventory', c.inventory]
].filter(([, value]) => value).map(([label, value]) => `<dt>${label}</dt>
<dd>${esc(value)}</dd>`).join('')}</dl>
<label>Case status<select data-status>${['Preparing','Active','Completed','Dispute opened','Gathering evidence','Demand / mediation','Filing preparation','Filed externally (user reported)','Judgment (user reported)','Recovery','Closed'].map(s=>`<option ${s===c.status?'selected':''}>${s}</option>`).join('')}</select>
</label>
</section>
<section class="panel">
<h2>Chronology</h2>
<p>Use the reported date for the event itself. The workspace separately records when you added it.</p>
<form data-record="events">
<div class="grid">
<label>Reported event date<input name="date" type="date" required>
</label>
<label>Event type<select name="type">
<option>Milestone</option>
<option>Change order</option>
<option>Communication</option>
<option>Complaint</option><option>Invoice</option><option>Inspection</option><option>Proposed repair</option><option>Denial</option><option>Refund</option><option>Notice</option><option>Amendment</option>
<option>Acceptance</option>
<option>Deadline</option>
<option>Settlement</option>
</select>
</label>
<label>Attribution<select name="source">
<option>My account</option>
<option>Other party's account</option>
<option>Mutually acknowledged (user reported)</option>
<option>Contested</option>
</select>
</label>
</div>
<label>Description<textarea name="description" required>
</textarea>
</label>
<label>Supporting evidence IDs or filenames<input name="artifacts"></label>
<button>Add event</button>
</form>${c.events.map(e=>`<div class="line">
<b>${esc(e.date)} · ${esc(e.type)}</b>
<p>${esc(e.description)}</p>
<small>${esc(e.source)}${e.artifacts ? ` · Evidence: ${esc(e.artifacts)}` : ''} · Recorded ${esc(e.recorded)}</small>
</div>`).join('')}</section>
<section class="panel">
<h2>Payment ledger</h2>
<p>Approved changes adjust the agreement total. Refunds reduce net payments. Disputed items and repair estimates are recorded separately from the balance. This calculation is for bookkeeping.</p>
<p>Approved scope changes <strong>${money(changes / 100)}</strong></p>
<form data-record="payments">
<div class="grid">
<label>Date<input type="date" name="date" required>
</label>
<label>Entry type<select name="type"><option>Payment</option><option>Deposit</option><option>Installment</option><option>Refund</option><option>Approved change</option><option>Invoice</option><option>Repair estimate</option><option>Disputed item</option></select></label>
<label>Amount (use a minus sign for a decrease in scope)<input type="number" step=".01" name="amount" required>
</label>
<label>Description<input name="description" required>
</label>
</div>
<button>Add ledger entry</button>
</form>${c.payments.map(p=>`<div class="line">${esc(p.date)} · ${esc(p.type || 'Payment')} · ${money(p.amount)} · ${esc(p.description)}</div>`).join('')}</section>
<section class="panel">
<h2>Evidence index</h2>
<p>Files are hashed locally where supported. Only metadata is retained; keep original files separately. A hash does not authenticate a claim.</p>
<form data-record="evidence">
<label>Original file<input type="file" name="file" required>
</label>
<label>Source and relevance<textarea name="description" required>
</textarea>
</label>
<button>Index evidence</button>
</form>${c.evidence.map(e=>`<div class="line">
<b>${e.id ? esc(e.id) + " · " : ""}${esc(e.name)}</b>
<p>${esc(e.description)}</p>
<small>SHA-256: ${esc(e.hash)} · Indexed ${esc(e.recorded)}${e.lastModified ? ` · File modified (browser reported) ${esc(e.lastModified)}` : ""}</small>
</div>`).join('')}</section>
<section class="panel">
<h2>Resolution packet</h2>
<p>Review both sides and verify court eligibility before filing.</p>
<button data-packet>Download case summary</button> <a class="btn alt" href="resources.html">Court resources</a> <button class="danger" data-delete>Delete workspace</button>
</section>`;
}
