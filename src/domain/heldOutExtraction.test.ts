import { expect, it } from 'vitest';
import { BENCHMARK_FIELDS } from '../data/accuracyBenchmark';
import { HELD_OUT_FILINGS } from '../data/heldOutBenchmark';
import fixtures from '../data/heldOutFixtures.json';
import { evaluateExtraction } from './accuracyBenchmark';
import { extractWithReusedLayout, type ExtractionPage } from './pdfExtraction';

const pagesById: Readonly<Partial<Record<string, readonly ExtractionPage[]>>> = fixtures;

it('measures the unchanged issuer layouts against six distinct H1 filings', () => {
  const knownUrls = new Set(BENCHMARK_FIELDS.map(({ sourceUrl }) => sourceUrl.split('#')[0]));
  expect(HELD_OUT_FILINGS).toHaveLength(6);
  expect(new Set(HELD_OUT_FILINGS.map(({ filing }) => filing.url)).size).toBe(6);

  const candidates = HELD_OUT_FILINGS.flatMap(({ templateId, filing, fields }) => {
    expect(knownUrls.has(filing.url)).toBe(false);
    expect(fields).toHaveLength(12);
    expect(new Set(fields.map(({ id }) => id)).size).toBe(fields.length);
    const pages = pagesById[filing.filingId] ?? [];
    expect(fields.every(({ sourcePage }) => pages.some(({ page, text }) => page === sourcePage && text.trim()))).toBe(true);
    const output = extractWithReusedLayout(templateId, filing, pages);
    const { errors, ...report } = evaluateExtraction(fields, output);
    console.info(filing.filingId, JSON.stringify({
      ...report,
      mismatches: errors.filter(({ reason }) => reason !== 'missing'),
      wrongScope: output.filter(({ scope }) => scope !== fields[0].scope).length,
    }));
    return output;
  });
  const { errors: _errors, ...report } = evaluateExtraction(
    HELD_OUT_FILINGS.flatMap(({ fields }) => fields),
    candidates,
  );
  console.info('H1 held-out total', JSON.stringify(report));
  expect(report.expected).toBe(72);
  expect(report.correct + report.incorrect + report.missing).toBe(report.expected);
  expect(report.correct + report.incorrect + report.spurious).toBe(candidates.length);
});
