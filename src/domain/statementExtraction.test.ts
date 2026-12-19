import { expect, it } from 'vitest';
import { HELD_OUT_FILINGS } from '../data/heldOutBenchmark';
import diagnosticFixtures from '../data/heldOutFixtures.json';
import { evaluateExtraction } from './accuracyBenchmark';
import type { ExtractionPage } from './pdfExtraction';
import { extractStatementCandidates } from './statementExtraction';

const url = 'https://example.com/report.pdf';
const request = { filingId: 'test', url, metricKeys: ['revenue', 'total-assets', 'profit'] };

it('finds the primary statement on its actual page and reads cumulative Group columns', () => {
  const pages = [
    { page: 2, text: 'Results at a glance\nRevenue 111 222' },
    { page: 79, text: `Consolidated and Separate Statements of Profit or Loss
Group Company
In millions of Nigerian Naira Notes
6 months ended 30 Jun 2026 6 months ended 30 Jun 2025 3 months ended 30 Jun 2026
6 months ended 30 Jun 2026 6 months ended 30 Jun 2025 3 months ended 30 Jun 2026
Revenue 5 1,200 900 600 700 500 350
Profit for the period (125) 80 38 51 26 12` },
  ];
  const candidates = extractStatementCandidates(request, pages);
  expect(candidates.map(({ value, period }) => [value, period])).toEqual([
    [1200, 'H1 2026'], [900, 'H1 2025'], [-125, 'H1 2026'], [80, 'H1 2025'],
  ]);
  expect(candidates.every(({ scope, sourcePage, sourceUrl }) =>
    scope === 'Group' && sourcePage === 79 && sourceUrl === `${url}#page=79`)).toBe(true);
  expect(extractStatementCandidates({ ...request, scope: 'Company' }, pages)[0].value).toBe(700);
});

it('identifies reversed scope order and year-end balance comparatives', () => {
  const pages = [{ page: 16, text: `Consolidated and Separate Statement of Financial Position
In thousands of naira Company 31 Mar 2026 Company 31 Dec 2025 Group 31 Mar 2026 Group 31 Dec 2025
Total assets 75 74 102 101` }];
  expect(extractStatementCandidates(request, pages).map(({ value, period, scale }) => [value, period, scale]))
    .toEqual([[102, 'As at 31 Mar 2026', 'thousands'], [101, 'As at 31 Dec 2025', 'thousands']]);
});

it('abstains when scope is ambiguous, values conflict, or a cell is a dash', () => {
  const ambiguous = [{ page: 6, text: `Consolidated and separate statement of financial position
In millions of Naira 31 Mar 2026 31 Dec 2025
Total assets 100 85` }];
  expect(extractStatementCandidates(request, ambiguous)).toEqual([]);
  const conflict = [{ page: 6, text: `Statement of financial position
In millions of Naira 31 Mar 2026 31 Dec 2025
Total assets 100 -
Total assets 90 -` }];
  expect(extractStatementCandidates(request, conflict)).toEqual([]);
});

it('runs the detector on the previously disclosed H1 diagnostic fixtures', () => {
  const pages: Readonly<Partial<Record<string, readonly ExtractionPage[]>>> = diagnosticFixtures;
  const candidates = HELD_OUT_FILINGS.flatMap(({ fields, filing }) =>
    extractStatementCandidates({ ...filing, metricKeys: fields.map(({ metricKey }) => metricKey) }, pages[filing.filingId] ?? []));
  const { errors: _errors, ...report } = evaluateExtraction(HELD_OUT_FILINGS.flatMap(({ fields }) => fields), candidates);
  console.info('H1 diagnostic', JSON.stringify(report));
  expect(report.expected).toBe(72);
  expect(report.correct).toBeGreaterThan(0);
});
