import { expect, it } from 'vitest';
import { BENCHMARK_FIELDS } from '../data/accuracyBenchmark';
import { FRESH_STATEMENT_FILINGS } from '../data/freshStatementBenchmark';
import fixtures from '../data/freshStatementFixtures.json';
import { HELD_OUT_FILINGS } from '../data/heldOutBenchmark';
import { evaluateExtraction } from './accuracyBenchmark';
import type { ExtractionPage } from './pdfExtraction';
import { extractStatementCandidates } from './statementExtraction';

it('scores the frozen detector on six previously unused Q1 documents', () => {
  const seen = new Set([
    ...BENCHMARK_FIELDS.map(({ sourceUrl }) => sourceUrl.split('#')[0]),
    ...HELD_OUT_FILINGS.map(({ filing }) => filing.url),
  ]);
  const pagesByTicker: Readonly<Partial<Record<string, readonly ExtractionPage[]>>> = fixtures;
  expect(new Set(FRESH_STATEMENT_FILINGS.map(({ url }) => url)).size).toBe(6);
  const fields = FRESH_STATEMENT_FILINGS.flatMap(({ fields: expected }) => expected);
  expect(fields).toHaveLength(76);
  expect(new Set(fields.map(({ id }) => id)).size).toBe(fields.length);
  const candidates = FRESH_STATEMENT_FILINGS.flatMap(({ fields: expected, filingId, url }) => {
    expect(seen.has(url)).toBe(false);
    const pages = pagesByTicker[expected[0].ticker!] ?? [];
    expect(pages.every(({ page }, i) => page === i + 1)).toBe(true);
    expect(expected.every(({ sourcePage }) => pages.some(({ page }) => page === sourcePage))).toBe(true);
    // Only request metric names. Do not supply dates, scope, units, or page hints.
    const actual = extractStatementCandidates({ filingId, url, metricKeys: expected.map(({ metricKey }) => metricKey) }, pages);
    const { errors, ...report } = evaluateExtraction(expected, actual);
    const reasons = errors.reduce<Record<string, number>>((counts, { reason }) => {
      counts[reason] = (counts[reason] ?? 0) + 1;
      return counts;
    }, {});
    console.info(filingId, JSON.stringify({ ...report, reasons }));
    return actual;
  });
  const { errors: _errors, ...report } = evaluateExtraction(fields, candidates);
  console.info('Fresh Q1 overall', JSON.stringify(report));
  expect(report.correct + report.incorrect + report.missing).toBe(fields.length);
  expect(report.correct + report.incorrect + report.spurious).toBe(candidates.length);
});
