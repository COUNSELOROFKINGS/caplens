import type {
  BenchmarkCurrency,
  BenchmarkField,
  BenchmarkScale,
  BenchmarkScope,
} from '../data/accuracyBenchmark';

export interface ExtractionCandidate {
  filingId: string;
  metric: string;
  metricKey: string;
  period: string;
  value: number;
  currency: BenchmarkCurrency;
  scale: BenchmarkScale;
  scope: BenchmarkScope;
  sourcePage: number;
  sourceUrl?: string;
}

export interface ExtractionError {
  fieldId: string;
  reason: string;
}

export interface BenchmarkReport {
  expected: number;
  correct: number;
  incorrect: number;
  missing: number;
  spurious: number;
  precision: number;
  recall: number;
  /** Correct fields divided by expected fields plus invented/duplicate fields. */
  strictAccuracy: number;
  errors: ExtractionError[];
}

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function keyOf(field: Pick<BenchmarkField, 'filingId' | 'metricKey' | 'period' | 'scope'>): string {
  return [
    field.filingId,
    normalize(field.metricKey),
    normalize(field.period),
    field.scope.toLowerCase(),
  ].join('|');
}

function sameNumber(a: number, b: number): boolean {
  return Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
}

export function benchmarkCandidates(
  fields: readonly BenchmarkField[],
): ExtractionCandidate[] {
  return fields.map(({ filingId, metric, metricKey, period, value, currency, scale, scope, sourcePage, sourceUrl }) => ({
    filingId,
    metric,
    metricKey,
    period,
    value,
    currency,
    scale,
    scope,
    sourcePage,
    sourceUrl,
  }));
}

export function evaluateExtraction(
  groundTruth: readonly BenchmarkField[],
  candidates: readonly ExtractionCandidate[],
): BenchmarkReport {
  const expectedByKey = new Map(groundTruth.map((field) => [keyOf(field), field]));
  const candidateByKey = new Map<string, ExtractionCandidate>();
  let duplicateCandidates = 0;
  for (const candidate of candidates) {
    const key = keyOf(candidate);
    if (candidateByKey.has(key)) duplicateCandidates += 1;
    else candidateByKey.set(key, candidate);
  }

  let correct = 0;
  let incorrect = 0;
  let missing = 0;
  const errors: ExtractionError[] = [];

  for (const [key, expected] of expectedByKey) {
    const candidate = candidateByKey.get(key);
    if (!candidate) {
      missing += 1;
      errors.push({ fieldId: expected.id, reason: 'missing' });
      continue;
    }
    const mismatches: string[] = [];
    if (!sameNumber(candidate.value, expected.value)) mismatches.push('value');
    if (candidate.currency !== expected.currency) mismatches.push('currency');
    if (candidate.scale !== expected.scale) mismatches.push('scale');
    if (candidate.scope !== expected.scope) mismatches.push('scope');
    if (candidate.sourcePage !== expected.sourcePage) mismatches.push('sourcePage');
    if (candidate.sourceUrl !== undefined && candidate.sourceUrl !== expected.sourceUrl) {
      mismatches.push('sourceUrl');
    }
    if (mismatches.length === 0) {
      correct += 1;
    } else {
      incorrect += 1;
      errors.push({ fieldId: expected.id, reason: `mismatch: ${mismatches.join(', ')}` });
    }
  }

  const spurious =
    duplicateCandidates +
    [...candidateByKey.keys()].filter((key) => !expectedByKey.has(key)).length;
  const expected = groundTruth.length;
  const precisionDenominator = correct + incorrect + spurious;

  return {
    expected,
    correct,
    incorrect,
    missing,
    spurious,
    precision: precisionDenominator === 0 ? 0 : correct / precisionDenominator,
    recall: expected === 0 ? 0 : correct / expected,
    strictAccuracy: expected + spurious === 0 ? 0 : correct / (expected + spurious),
    errors,
  };
}
