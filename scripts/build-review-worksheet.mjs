import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { createServer } from 'vite';

const output = resolve(process.argv[2] ?? 'internal/review-worksheet.html');
const fixtures = JSON.parse(readFileSync(resolve('src/data/finalFixtures.json'), 'utf8'));
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });

let payload;
try {
  const { REVIEW_BATCH, REVIEW_QUEUE } = await server.ssrLoadModule('/src/data/reviewQueue.ts');
  const { extractStatementCandidates } = await server.ssrLoadModule('/src/domain/statementExtraction.ts');
  const { buildReviewWorksheet } = await server.ssrLoadModule('/src/domain/reviewWorksheet.ts');
  const candidatesByTicker = Object.fromEntries(REVIEW_QUEUE.map((filing) => [
    filing.ticker,
    extractStatementCandidates({
      filingId: filing.filingId,
      url: filing.url,
      metricKeys: [...new Set(filing.targets.map(({ metricKey }) => metricKey))],
    }, fixtures[filing.ticker] ?? []),
  ]));
  payload = { batch: REVIEW_BATCH, sheets: buildReviewWorksheet(REVIEW_QUEUE, candidatesByTicker) };
} finally {
  await server.close();
}

const embedded = JSON.stringify(payload).replace(/</g, '\\u003c');
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>CapLens — Internal review worksheet</title>
<style>
:root{--ink:#14231e;--soft:#3a4a43;--muted:#6d756c;--paper:#f3eee3;--surface:#fbf8f1;--line:#ded5c2;--green:#0e2a23;--green2:#1f5747;--copper:#b85c2e;--copper2:#9c471d;--gold:#e9b48b;--ok:#27634f;--warn:#8a5515;--bad:#8f3027;--mono:ui-monospace,SFMono-Regular,Consolas,monospace;--sans:'Segoe UI',system-ui,sans-serif;--serif:Georgia,'Times New Roman',serif}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;min-width:320px;background:var(--paper);color:var(--ink);font:15px/1.5 var(--sans);-webkit-font-smoothing:antialiased}
button,input{font:inherit}button{cursor:pointer}a{color:var(--green2)}h1,h2,h3,p{margin:0}
.top{background:var(--green);color:#fbf6ea;padding:26px 24px 24px}.top-inner{max-width:1180px;margin:auto}.brand{font:600 13px/1.2 var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--gold)}h1{margin-top:10px;font:500 clamp(32px,4vw,50px)/1.05 var(--serif);letter-spacing:-.025em;color:#fffaf0}.sub{margin-top:10px;max-width:780px;color:rgba(251,246,234,.76);font-size:15px;line-height:1.6}
.warning{display:flex;gap:8px;align-items:flex-start;margin-top:16px;padding:10px 12px;border:1px solid rgba(233,180,139,.35);border-radius:10px;background:rgba(184,92,46,.18);max-width:780px;color:#ffe5ce;font-size:13px}
.toolbar{max-width:1180px;margin:0 auto;padding:18px 24px 0;display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:space-between}.stats{display:flex;flex-wrap:wrap;gap:8px}.stat{padding:7px 11px;border:1px solid var(--line);border-radius:999px;background:var(--surface);font-size:12.5px;color:var(--soft)}.stat strong{color:var(--ink);font-weight:700}
.actions{display:flex;flex-wrap:wrap;gap:8px}.btn{min-height:40px;padding:0 14px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink);font-weight:600;font-size:13px;display:inline-flex;align-items:center;justify-content:center;gap:6px}.btn:hover{border-color:var(--copper);background:#fffdf7}.btn-primary{border-color:var(--green);background:var(--green);color:#fffaf0}.btn-primary:hover{background:#17483b;border-color:#17483b}.btn-ok{border-color:rgba(39,99,79,.45);background:#e0efe7;color:#1f5747}.btn-warn{border-color:rgba(184,92,46,.45);background:#f8e5d5;color:var(--copper2)}.btn-bad{border-color:rgba(143,48,39,.35);background:#f7e0db;color:var(--bad)}.btn-small{min-height:32px;padding:0 10px;font-size:12px}.btn:focus-visible,input:focus-visible{outline:2px solid var(--copper);outline-offset:2px}
.progress{max-width:1180px;margin:14px auto 0;padding:0 24px}.bar{height:7px;border-radius:999px;background:#dfd6c4;overflow:hidden}.bar span{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--copper),var(--green2));transition:width .25s ease}.progress-note{margin-top:7px;color:var(--muted);font-size:12px}
.sheets{max-width:1180px;margin:0 auto;padding:18px 24px 60px;display:flex;flex-direction:column;gap:20px}
.sheet{border:1px solid var(--line);border-radius:16px;background:var(--surface);box-shadow:0 18px 40px -34px rgba(14,42,35,.55);overflow:hidden}.sheet-head{display:flex;flex-wrap:wrap;gap:12px 18px;align-items:flex-start;justify-content:space-between;padding:18px 20px;border-bottom:1px solid var(--line);background:#f8f3e9}.sheet-title{display:flex;flex-direction:column;gap:4px}.sheet-title h2{font:560 25px/1.15 var(--serif);letter-spacing:-.015em}.meta{display:flex;flex-wrap:wrap;gap:6px;align-items:center;color:var(--muted);font-size:12px}.tag{display:inline-flex;align-items:center;min-height:24px;padding:0 8px;border:1px solid var(--line);border-radius:999px;font-family:var(--mono);font-size:10.5px;font-weight:600;letter-spacing:.03em;color:var(--soft);background:var(--paper);white-space:nowrap}.sheet-side{display:flex;flex-direction:column;align-items:flex-end;gap:7px;font-size:12px;color:var(--muted)}
.rows{display:flex;flex-direction:column}.row{display:grid;grid-template-columns:minmax(170px,1.05fr) minmax(220px,1.3fr) minmax(120px,.55fr);gap:16px;align-items:center;padding:15px 20px;border-top:1px solid var(--line)}.row:first-child{border-top:0}.row[data-status="approved"],.row[data-status="manual"]{background:rgba(39,99,79,.045)}.row[data-status="rejected"]{background:rgba(143,48,39,.045)}.row[data-status="rejected"] .suggestion{opacity:.58}.target h3{font-size:14px;font-weight:650;line-height:1.35}.target .meta{margin-top:5px}.suggestion{display:flex;flex-direction:column;gap:5px}.figure{display:flex;flex-wrap:wrap;align-items:baseline;gap:8px}.figure strong{font:650 17px/1.2 var(--mono);letter-spacing:-.02em}.figure small{color:var(--muted);font-size:11.5px}.extracted{color:var(--muted);font-size:11.5px}.missing{color:var(--copper2);font-size:13px;font-weight:600}.row-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}.status{display:flex;flex-direction:column;align-items:flex-start;gap:5px}.chip{display:inline-flex;align-items:center;min-height:26px;padding:0 9px;border-radius:999px;font-family:var(--mono);font-size:10.5px;font-weight:650;letter-spacing:.025em}.chip-pending{background:#f5e7c6;color:var(--warn)}.chip-missing{background:#f8e5d5;color:var(--copper2)}.chip-approved{background:#dceee4;color:var(--ok)}.chip-manual{background:#dceee4;color:var(--ok)}.chip-rejected{background:#f6ddd8;color:var(--bad)}.decision-note{color:var(--muted);font-size:11px;line-height:1.4}
.entry{grid-column:2 / -1;display:none;padding:12px;border:1px solid var(--line);border-radius:10px;background:var(--paper)}.entry.is-open{display:block}.entry-grid{display:grid;grid-template-columns:minmax(130px,.7fr) minmax(100px,.45fr) minmax(160px,1fr);gap:10px}.entry label{display:flex;flex-direction:column;gap:4px;color:var(--soft);font-size:11px;font-weight:650;letter-spacing:.04em;text-transform:uppercase}.entry input{height:38px;padding:0 9px;border:1px solid #c9bda5;border-radius:8px;background:#fffdf7;color:var(--ink);font-size:14px;text-transform:none;letter-spacing:0}.entry-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px}.entry-error{color:var(--bad);font-size:12px}.foot{max-width:1180px;margin:0 auto;padding:0 24px 36px;color:var(--muted);font-size:12px;line-height:1.55}.empty{padding:24px;color:var(--muted)}
.toast{position:fixed;right:18px;bottom:18px;z-index:10;padding:10px 14px;border-radius:10px;background:var(--green);color:#fffaf0;font-size:13px;box-shadow:0 18px 40px -20px #000;opacity:0;transform:translateY(8px);pointer-events:none;transition:.2s}.toast.is-on{opacity:1;transform:none}
@media(max-width:820px){.row{grid-template-columns:1fr;gap:9px}.entry{grid-column:1}.status{flex-direction:row;align-items:center;flex-wrap:wrap}.sheet-side{align-items:flex-start}.entry-grid{grid-template-columns:1fr}.toolbar{align-items:flex-start;flex-direction:column}.actions{width:100%}.actions .btn{flex:1}}
@media(prefers-reduced-motion:reduce){*{transition:none!important;scroll-behavior:auto!important}}
</style>
</head>
<body>
<header class="top"><div class="top-inner">
  <div class="brand">CapLens / Internal review</div>
  <h1>Review worksheet</h1>
  <p class="sub" id="batch-sub"></p>
  <div class="warning"><span aria-hidden="true">!</span><span><strong>Internal only — not for publication.</strong> Extractor suggestions are unverified. Check every value, period, scope and PDF page before approval.</span></div>
</div></header>
<div class="toolbar">
  <div class="stats" id="stats" aria-live="polite"></div>
  <div class="actions">
    <button type="button" class="btn btn-primary" id="export">Export review decisions</button>
    <button type="button" class="btn" id="reset">Reset batch</button>
  </div>
</div>
<div class="progress"><div class="bar"><span id="progress-bar"></span></div><div class="progress-note" id="progress-note"></div></div>
<main class="sheets" id="sheets"></main>
<p class="foot">This file runs locally in your browser. Decisions are kept in this browser’s local storage until exported. Export before clearing browser data or moving the file. Approved decisions must be merged into the manually verified datasets in a separate, reviewed change; this worksheet does not edit or publish CapLens.</p>
<div class="toast" id="toast" role="status"></div>
<script id="review-data" type="application/json">${embedded}</script>
<script>
(() => {
  const payload = JSON.parse(document.getElementById('review-data').textContent);
  const STORAGE_KEY = 'caplens-internal-review:' + payload.batch.id;
  let state = {};
  let editing = null;
  let storageWorks = true;
  try { state = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {}; } catch { storageWorks = false; }
  const rowsById = new Map();
  for (const sheet of payload.sheets) for (const row of sheet.rows) rowsById.set(row.target.id, row);
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const unit = (scale) => scale === 'per-share' ? '₦ per share' : scale === 'millions' ? "₦'million" : "₦'000";
  const fmt = (value, digits = 0) => Number(value).toLocaleString('en-US', { maximumFractionDigits: digits, minimumFractionDigits: 0 });
  const pageLink = (url, page, label = 'PDF page') => {
    const base = String(url).split('#')[0];
    return '<a href="' + esc(base + '#page=' + page) + '" target="_blank" rel="noreferrer">' + esc(label + ' ' + page) + '</a>';
  };
  function toast(message) { const el = document.getElementById('toast'); el.textContent = message; el.classList.add('is-on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('is-on'), 2200); }
  function persist() { if (!storageWorks) return; try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { storageWorks = false; } }
  function suggestionHtml(row) {
    const s = row.suggestion;
    if (!s) return '<div class="suggestion"><span class="missing">No suggestion — review the filing manually.</span><div class="row-actions"><button type="button" class="btn btn-small btn-warn" data-act="edit" data-id="' + esc(row.target.id) + '">Enter from PDF</button></div></div>';
    return '<div class="suggestion"><div class="figure"><strong>' + esc(fmt(s.value, s.scale === 'per-share' ? 2 : 0)) + '</strong><small>' + esc(unit(s.scale)) + '</small></div>' +
      '<div class="extracted">Extractor label: “' + esc(s.metric) + '” · ' + pageLink(s.sourceUrl, s.sourcePage) + '</div>' +
      '<div class="row-actions"><button type="button" class="btn btn-small btn-ok" data-act="approve" data-id="' + esc(row.target.id) + '">Approve suggestion</button>' +
      '<button type="button" class="btn btn-small" data-act="edit" data-id="' + esc(row.target.id) + '">Edit / correct</button>' +
      '<button type="button" class="btn btn-small btn-bad" data-act="reject" data-id="' + esc(row.target.id) + '">Reject</button></div></div>';
  }
  function entryHtml(row) {
    const s = row.suggestion;
    const d = state[row.target.id];
    const value = d && (d.status === 'manual' || d.status === 'approved') ? d.value : s ? s.value : '';
    const page = d && (d.status === 'manual' || d.status === 'approved') ? d.page : s ? s.sourcePage : '';
    return '<div class="entry" id="entry-' + esc(row.target.id) + '">' +
      '<div class="entry-grid"><label>Value in ' + esc(unit(row.target.scale)) + '<input data-field="value" inputmode="decimal" value="' + esc(value) + '" placeholder="e.g. 1,234.5"></label>' +
      '<label>PDF page<input data-field="page" inputmode="numeric" value="' + esc(page) + '" placeholder="e.g. 12"></label>' +
      '<label>Reviewer note (optional)<input data-field="note" value="' + esc(d && d.note ? d.note : '') + '" placeholder="What did you check?"></label></div>' +
      '<div class="entry-actions"><button type="button" class="btn btn-small btn-ok" data-act="save-manual" data-id="' + esc(row.target.id) + '">Save manual entry</button>' +
      '<button type="button" class="btn btn-small" data-act="cancel" data-id="' + esc(row.target.id) + '">Cancel</button>' +
      '<span class="entry-error" data-error></span></div></div>';
  }
  function statusHtml(row) {
    const d = state[row.target.id];
    if (!d) return row.suggestion ? '<span class="chip chip-pending">Awaiting review</span><span class="decision-note">Not verified</span>' : '<span class="chip chip-missing">No suggestion</span><span class="decision-note">Manual lookup required</span>';
    if (d.status === 'approved') return '<span class="chip chip-approved">Approved</span><span class="decision-note">' + esc(fmt(d.value, row.target.scale === 'per-share' ? 2 : 0)) + ' · p. ' + esc(d.page) + '</span>';
    if (d.status === 'manual') return '<span class="chip chip-manual">Manual entry</span><span class="decision-note">' + esc(fmt(d.value, row.target.scale === 'per-share' ? 2 : 0)) + ' · p. ' + esc(d.page) + '</span>';
    return '<span class="chip chip-rejected">Rejected</span>' + (d.note ? '<span class="decision-note">' + esc(d.note) + '</span>' : '');
  }
  function render() {
    document.getElementById('batch-sub').textContent = payload.batch.title + ' · ' + payload.batch.asOf + ' · ' + payload.sheets.length + ' filings. Approve a suggested figure or enter the value and page from the original PDF.';
    const host = document.getElementById('sheets');
    host.innerHTML = payload.sheets.map((sheet) => {
      const f = sheet.filing;
      const rows = sheet.rows.map((row) => {
        const t = row.target;
        const status = state[t.id] ? state[t.id].status : row.suggestion ? 'pending' : 'missing';
        return '<article class="row" data-id="' + esc(t.id) + '" data-status="' + esc(status) + '">' +
          '<div class="target"><h3>' + esc(t.metricLabel) + '</h3><div class="meta"><span class="tag">' + esc(t.period) + '</span><span class="tag">' + esc(t.scope) + '</span><span class="tag">' + esc(unit(t.scale)) + '</span></div></div>' +
          suggestionHtml(row) + '<div class="status">' + statusHtml(row) + '</div>' + entryHtml(row) + '</article>';
      }).join('');
      const extras = sheet.extras.length ? '<p class="foot">Unmatched extractor output: ' + esc(sheet.extras.map((x) => x.metricKey + ' ' + x.period + ' = ' + x.value + ' p.' + x.sourcePage).join('; ')) + '</p>' : '';
      return '<section class="sheet" data-filing="' + esc(f.filingId) + '"><header class="sheet-head"><div class="sheet-title"><h2>' + esc(f.issuer) + '</h2><div class="meta"><span class="tag">' + esc(f.ticker) + '</span><span class="tag">' + esc(f.filingId) + '</span></div></div><div class="sheet-side"><a href="' + esc(f.url) + '" target="_blank" rel="noreferrer">Open official filing</a><span data-sheet-progress></span></div></header><div class="rows">' + rows + '</div>' + extras + '</section>';
    }).join('');
    for (const id of editing ? [editing] : []) document.getElementById('entry-' + id)?.classList.add('is-open');
    updateSummary();
  }
  function updateSummary() {
    const all = [...rowsById.keys()];
    const counts = { approved: 0, manual: 0, rejected: 0 };
    for (const id of all) { const d = state[id]; if (d && counts[d.status] !== undefined) counts[d.status]++; }
    const reviewed = counts.approved + counts.manual + counts.rejected;
    const pending = all.length - reviewed;
    document.getElementById('stats').innerHTML = '<span class="stat"><strong>' + all.length + '</strong> targets</span><span class="stat"><strong>' + (counts.approved + counts.manual) + '</strong> approved / entered</span><span class="stat"><strong>' + pending + '</strong> still pending</span><span class="stat"><strong>' + counts.rejected + '</strong> rejected</span>';
    document.getElementById('progress-bar').style.width = all.length ? (reviewed / all.length * 100).toFixed(1) + '%' : '0%';
    document.getElementById('progress-note').textContent = reviewed + ' of ' + all.length + ' checklist rows reviewed.' + (storageWorks ? ' Decisions save in this browser.' : ' Local storage is unavailable — export before closing.');
    for (const sheet of payload.sheets) {
      const done = sheet.rows.filter(({ target }) => state[target.id]).length;
      const el = document.querySelector('[data-filing="' + sheet.filing.filingId + '"] [data-sheet-progress]');
      if (el) el.textContent = done + ' / ' + sheet.rows.length + ' reviewed';
    }
  }
  document.getElementById('sheets').addEventListener('click', (event) => {
    const button = event.target.closest('button[data-act]'); if (!button) return;
    const id = button.dataset.id; const row = rowsById.get(id); if (!row) return; const act = button.dataset.act;
    if (act === 'approve' && row.suggestion) { state[id] = { status: 'approved', value: row.suggestion.value, page: row.suggestion.sourcePage, source: 'extractor', reviewedAt: new Date().toISOString() }; editing = null; persist(); render(); toast('Suggestion approved for merge review.'); return; }
    if (act === 'reject') { state[id] = { status: 'rejected', note: 'Rejected during review', reviewedAt: new Date().toISOString() }; editing = null; persist(); render(); toast('Suggestion rejected.'); return; }
    if (act === 'edit') { editing = id; render(); document.querySelector('#entry-' + CSS.escape(id) + ' [data-field="value"]')?.focus(); return; }
    if (act === 'cancel') { editing = null; render(); return; }
    if (act === 'save-manual') {
      const entry = button.closest('.entry'); const raw = entry.querySelector('[data-field="value"]').value.replace(/,/g, '').trim(); const page = Number(entry.querySelector('[data-field="page"]').value); const note = entry.querySelector('[data-field="note"]').value.trim();
      const value = Number(raw); const error = entry.querySelector('[data-error]');
      if (!raw || !Number.isFinite(value)) { error.textContent = 'Enter a numeric value from the PDF.'; return; }
      if (!Number.isInteger(page) || page < 1) { error.textContent = 'Enter the PDF page number where you checked the figure.'; return; }
      state[id] = { status: 'manual', value, page, source: 'manual', note, reviewedAt: new Date().toISOString() }; editing = null; persist(); render(); toast('Manual entry saved for merge review.');
    }
  });
  document.getElementById('export').addEventListener('click', () => {
    const decisions = Object.entries(state).map(([targetId, decision]) => ({ targetId, ...decision })).sort((a, b) => a.targetId.localeCompare(b.targetId));
    const body = JSON.stringify({ batch: payload.batch.id, exportedAt: new Date().toISOString(), decisions }, null, 2) + '\\n';
    const url = URL.createObjectURL(new Blob([body], { type: 'application/json' })); const a = document.createElement('a'); a.href = url; a.download = 'caplens-review-' + payload.batch.id + '.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000); toast('Exported ' + decisions.length + ' decisions.');
  });
  document.getElementById('reset').addEventListener('click', () => { if (!confirm('Clear all review decisions for this batch in this browser?')) return; state = {}; editing = null; persist(); render(); toast('Batch reset.'); });
  render();
})();
</script>
</body>
</html>
`;

mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, html, 'utf8');
const rows = payload.sheets.reduce((sum, sheet) => sum + sheet.rows.length, 0);
const suggestions = payload.sheets.reduce((sum, sheet) => sum + sheet.rows.filter(({ suggestion }) => suggestion).length, 0);
console.log(`Wrote ${output}`);
console.log(`Batch: ${payload.sheets.length} filings, ${rows} checklist rows, ${suggestions} extractor suggestions awaiting review.`);
