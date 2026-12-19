import { expect, it } from 'vitest';
import { BENCHMARK_FIELDS } from '../data/accuracyBenchmark';
import { FINAL_FILINGS } from '../data/finalBenchmark';
import fixtures from '../data/finalFixtures.json';
import { FRESH_STATEMENT_FILINGS } from '../data/freshStatementBenchmark';
import { HELD_OUT_FILINGS } from '../data/heldOutBenchmark';
import { VALIDATION_FILINGS } from '../data/validationBenchmark';
import { evaluateExtraction } from './accuracyBenchmark';
import type { ExtractionPage } from './pdfExtraction';
import { extractStatementCandidates } from './statementExtraction';

it('scores the frozen detector on six completely unseen Q3 2026 filings', () => {
  const seen = new Set([
    ...BENCHMARK_FIELDS.map(({ sourceUrl }) => sourceUrl.split('#')[0]),
    ...HELD_OUT_FILINGS.map(({ filing }) => filing.url),
    ...FRESH_STATEMENT_FILINGS.map(({ url }) => url),
    ...VALIDATION_FILINGS.map(({ url }) => url),
  ]);
  const pagesByTicker: Readonly<Partial<Record<string, readonly ExtractionPage[]>>> = fixtures;
  expect(new Set(FINAL_FILINGS.map(({ url }) => url)).size).toBe(6);
  const expected = FINAL_FILINGS.flatMap(({ fields }) => fields);
  expect(expected).toHaveLength(72);
  expect(new Set(expected.map(({ id }) => id)).size).toBe(expected.length);
  const candidates = FINAL_FILINGS.flatMap(({ fields, filingId, url }) => {
    expect(seen.has(url)).toBe(false);
    const pages = pagesByTicker[fields[0].ticker!] ?? [];
    expect(fields.every(({ sourcePage }) => pages.some(({ page }) => page === sourcePage))).toBe(true);
    const actual = extractStatementCandidates({ filingId, url, metricKeys: fields.map(({ metricKey }) => metricKey) }, pages);
    const { errors, ...report } = evaluateExtraction(fields, actual);
    const reasons = errors.reduce<Record<string, number>>((counts, { reason }) => {
      counts[reason] = (counts[reason] ?? 0) + 1;
      return counts;
    }, {});
    console.info(filingId, JSON.stringify({ ...report, reasons }));
    return actual;
  });
  const { errors: _errors, ...report } = evaluateExtraction(expected, candidates);
  console.info('Final unseen overall', JSON.stringify(report));
  expect(report.correct + report.incorrect + report.missing).toBe(expected.length);
  expect(report.correct + report.incorrect + report.spurious).toBe(candidates.length);
});
