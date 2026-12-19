import { describe, expect, it } from 'vitest';
import { BENCHMARK_FIELDS } from '../data/accuracyBenchmark';
import {
  benchmarkCandidates,
  evaluateExtraction,
  type ExtractionCandidate,
} from './accuracyBenchmark';

describe('accuracy benchmark dataset', () => {
  it('contains at least 100 unique sourced fields', () => {
    expect(BENCHMARK_FIELDS.length).toBeGreaterThanOrEqual(100);
    expect(new Set(BENCHMARK_FIELDS.map(({ id }) => id)).size).toBe(BENCHMARK_FIELDS.length);
    const keys = BENCHMARK_FIELDS.map(
      ({ filingId, metricKey, period, scope }) => `${filingId}|${metricKey}|${period}|${scope}`,
    );
    expect(new Set(keys).size).toBe(BENCHMARK_FIELDS.length);
    expect(BENCHMARK_FIELDS.every(({ sourcePage, sourceUrl }) => sourcePage > 0 && sourceUrl.startsWith('https://'))).toBe(true);
  });

  it('covers Group and Company scopes, NGN and USD, and multiple scales', () => {
    expect(new Set(BENCHMARK_FIELDS.map(({ scope }) => scope))).toEqual(
      new Set(['Group', 'Company']),
    );
    expect(new Set(BENCHMARK_FIELDS.map(({ currency }) => currency))).toEqual(
      new Set(['NGN', 'USD']),
    );
    expect(new Set(BENCHMARK_FIELDS.map(({ scale }) => scale))).toEqual(
      new Set(['millions', 'thousands', 'per-share']),
    );
  });
});

describe('evaluateExtraction', () => {
  it('scores a perfect extraction at 100%', () => {
    const report = evaluateExtraction(BENCHMARK_FIELDS, benchmarkCandidates(BENCHMARK_FIELDS));
    expect(report.expected).toBe(BENCHMARK_FIELDS.length);
    expect(report.correct).toBe(BENCHMARK_FIELDS.length);
    expect(report.incorrect).toBe(0);
    expect(report.missing).toBe(0);
    expect(report.spurious).toBe(0);
    expect(report.precision).toBe(1);
    expect(report.recall).toBe(1);
    expect(report.strictAccuracy).toBe(1);
    expect(report.errors).toEqual([]);
  });

  it('treats value, currency, scale, scope and page mismatches as incorrect', () => {
    const candidates = benchmarkCandidates(BENCHMARK_FIELDS);
    candidates[0] = { ...candidates[0], value: candidates[0].value + 1 };
    candidates[1] = { ...candidates[1], currency: candidates[1].currency === 'NGN' ? 'USD' : 'NGN' };
    candidates[2] = { ...candidates[2], scale: candidates[2].scale === 'millions' ? 'thousands' : 'millions' };
    candidates[3] = { ...candidates[3], scope: candidates[3].scope === 'Group' ? 'Company' : 'Group' };
    candidates[4] = { ...candidates[4], sourcePage: candidates[4].sourcePage + 1 };

    const report = evaluateExtraction(BENCHMARK_FIELDS, candidates);
    // Scope is part of a field's identity, so a wrong-scope candidate is a
    // missing expected field plus a spurious extra field.
    expect(report.correct).toBe(BENCHMARK_FIELDS.length - 5);
    expect(report.incorrect).toBe(4);
    expect(report.missing).toBe(1);
    expect(report.spurious).toBe(1);
    expect(report.strictAccuracy).toBeLessThan(1);
    expect(report.errors.map(({ reason }) => reason)).toEqual([
      'mismatch: value',
      'mismatch: currency',
      'mismatch: scale',
      'missing',
      'mismatch: sourcePage',
    ]);
  });

  it('counts missing fields as recall misses and invented or duplicate fields as spurious', () => {
    const candidates = benchmarkCandidates(BENCHMARK_FIELDS).slice(0, -1);
    const duplicate = { ...candidates[0] };
    const invented: ExtractionCandidate = {
      ...candidates[0],
      metric: 'Imaginary revenue',
      metricKey: 'imaginary-revenue',
    };
    const report = evaluateExtraction(BENCHMARK_FIELDS, [...candidates, duplicate, invented]);
    expect(report.correct).toBe(BENCHMARK_FIELDS.length - 1);
    expect(report.missing).toBe(1);
    expect(report.spurious).toBe(2);
    expect(report.recall).toBeCloseTo((BENCHMARK_FIELDS.length - 1) / BENCHMARK_FIELDS.length, 12);
    expect(report.strictAccuracy).toBeCloseTo(
      (BENCHMARK_FIELDS.length - 1) / (BENCHMARK_FIELDS.length + 2),
      12,
    );
  });
});
