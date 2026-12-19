import { describe, expect, it } from 'vitest';
import fixtures from '../data/extractionFixtures.json';
import { BENCHMARK_FIELDS } from '../data/accuracyBenchmark';
import { evaluateExtraction } from './accuracyBenchmark';
import { extractAllFromFixtures, type ExtractionPage } from './pdfExtraction';

const pages = fixtures as unknown as Record<string, ExtractionPage[]>;

describe('template-assisted PDF extraction', () => {
  const report = evaluateExtraction(BENCHMARK_FIELDS, extractAllFromFixtures(pages));

  it('meets the minimum strict-accuracy threshold on the checked benchmark', () => {
    expect(report.expected).toBeGreaterThanOrEqual(100);
    expect(report.strictAccuracy).toBeGreaterThanOrEqual(0.85);
    expect(report.precision).toBeGreaterThanOrEqual(0.9);
  });

  it('does not silently invent figures for fields it cannot locate', () => {
    expect(report.spurious).toBe(0);
    expect(report.incorrect).toBe(0);
  });
});
