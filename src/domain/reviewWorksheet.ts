import type { BenchmarkCurrency, BenchmarkScale, BenchmarkScope } from '../data/accuracyBenchmark';
import type { ExtractionCandidate } from './accuracyBenchmark';

export interface ReviewTarget {
  id: string;
  filingId: string;
  ticker: string;
  issuer: string;
  metricKey: string;
  metricLabel: string;
  period: string;
  scope: BenchmarkScope;
  currency: BenchmarkCurrency;
  scale: BenchmarkScale;
  sourceUrl: string;
}

export interface ReviewFiling {
  filingId: string;
  ticker: string;
  issuer: string;
  title: string;
  url: string;
  targets: readonly ReviewTarget[];
}

export interface ReviewRow {
  target: ReviewTarget;
  suggestion?: ExtractionCandidate;
}

export interface ReviewSheet {
  filing: ReviewFiling;
  rows: ReviewRow[];
  /** Suggestions whose metric/period/scope is not on the reviewer's checklist. */
  extras: ExtractionCandidate[];
}

export function buildReviewWorksheet(
  queue: readonly ReviewFiling[],
  candidatesByTicker: Readonly<Record<string, readonly ExtractionCandidate[] | undefined>>,
): ReviewSheet[] {
  return queue.map((filing) => {
    const candidates = candidatesByTicker[filing.ticker] ?? [];
    const consumed = new Set<ExtractionCandidate>();
    const rows = filing.targets.map((target) => {
      const suggestion = candidates.find((candidate) =>
        candidate.metricKey === target.metricKey && candidate.period === target.period && candidate.scope === target.scope);
      if (suggestion) consumed.add(suggestion);
      return suggestion ? { target, suggestion } : { target };
    });
    return { filing, rows, extras: candidates.filter((candidate) => !consumed.has(candidate)) };
  });
}
