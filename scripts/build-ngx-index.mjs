import { readFileSync, writeFileSync } from 'node:fs';
import { COMPANY_DIRECTORY } from '../src/data/companyDirectory.ts';
import { latestExchangeStatements } from '../src/domain/ngxCatalog.ts';

const asOf = new Date().toISOString().slice(0, 10);
const rows = JSON.parse(readFileSync(0, 'utf8')).filter((row) =>
  typeof row.title === 'string' && /^[A-Z0-9]{12}$/.test(row.isin) &&
  /^https:\/\/doclib\.ngxgroup\.com\/Financial_NewsDocs\/[^?#]+\.pdf$/i.test(row.url) &&
  /^\d{4}-\d{2}-\d{2}T/.test(row.date) && row.date.slice(0, 10) <= asOf,
);
const normalize = (name) => name.normalize('NFD').replace(/\p{M}/gu, '').toUpperCase()
  .replace(/\b(?:PUBLIC LIMITED COMPANY|PLC|LIMITED|LTD)\b/g, ' ')
  .replace(/[^A-Z0-9]+/g, ' ').trim();
const issuerIds = new Map();
const byId = new Map();
for (const row of rows) {
  const delimiter = /[-–:]\s*(?:QUARTER\b|Q[1-4]\b|[A-Z])/.exec(row.title);
  for (const label of [row.title.split(/\bPLC\b/i)[0], delimiter && row.title.slice(0, delimiter.index)]) {
    if (!label) continue;
    const key = normalize(label);
    if (!issuerIds.has(key)) issuerIds.set(key, new Set());
    issuerIds.get(key).add(row.isin);
  }
  if (!byId.has(row.isin)) byId.set(row.isin, []);
  byId.get(row.isin).push({ title: row.title, url: row.url, date: row.date.slice(0, 10) });
}

// Never guess an ISIN from a ticker or do a substring match on company names.
const issuers = {};
for (const { ticker, name } of COMPANY_DIRECTORY) {
  if (!ticker) continue;
  const ids = issuerIds.get(normalize(name));
  if (ids?.size !== 1) continue;
  const [isin] = ids;
  const selected = latestExchangeStatements(byId.get(isin));
  if (selected.length) issuers[ticker] = selected.map(({ title, url, date }) => ({ title, url, date }));
}
const counts = Object.values(issuers).map((records) => records.length);
if (!counts.length) throw new Error('No verified issuer matches; existing index unchanged.');
writeFileSync(new URL('../src/data/ngxFilings.json', import.meta.url), `${JSON.stringify({ asOf, issuers }, null, 2)}\n`);
console.log(`${counts.length} issuers, ${counts.filter((n) => n === 4).length} with four links; ${counts.reduce((a,b) => a+b,0)} total.`);
