import { LEGAL_QUESTIONS, runAssessment } from './assessment';
import type {
  AssessmentInput,
  FinancialInputs,
  InvestorType,
  LegalAnswer,
} from './types';

export const ASSESSMENT_STORAGE_KEY = 'caplens.assessment.v2';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function cloneAssessment(input: AssessmentInput): AssessmentInput {
  return structuredClone(input);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function normalizeFinancials(value: unknown): FinancialInputs | null {
  if (!isRecord(value)) return null;
  const keys: (keyof FinancialInputs)[] = [
    'revenue',
    'netProfit',
    'operatingCashFlow',
    'cash',
    'receivables',
    'currentAssets',
    'currentLiabilities',
    'totalDebt',
    'largestCustomerShare',
  ];
  for (const key of keys) {
    if (!isFiniteNumber(value[key])) return null;
  }
  return {
    revenue: value.revenue as number,
    netProfit: value.netProfit as number,
    operatingCashFlow: value.operatingCashFlow as number,
    cash: value.cash as number,
    receivables: value.receivables as number,
    currentAssets: value.currentAssets as number,
    currentLiabilities: value.currentLiabilities as number,
    totalDebt: value.totalDebt as number,
    largestCustomerShare: value.largestCustomerShare as number,
  };
}

function normalizeAnswers(value: unknown): Record<string, LegalAnswer> | null {
  if (value !== undefined && !isRecord(value)) return null;
  const source = isRecord(value) ? value : {};
  const answers: Record<string, LegalAnswer> = {};
  for (const question of LEGAL_QUESTIONS) {
    const raw = source[question.id];
    if (raw === undefined) {
      answers[question.id] = 'unsure';
    } else if (raw === 'yes' || raw === 'no' || raw === 'unsure') {
      answers[question.id] = raw;
    } else {
      return null;
    }
  }
  return answers;
}

function normalizeAssessment(value: unknown): AssessmentInput | null {
  if (!isRecord(value)) return null;
  const {
    id,
    company,
    sector,
    jurisdiction,
    preparedOn,
    investorType,
  } = value;
  if (
    typeof id !== 'string' ||
    typeof company !== 'string' ||
    typeof sector !== 'string' ||
    typeof jurisdiction !== 'string' ||
    typeof preparedOn !== 'string' ||
    (investorType !== 'creditor' && investorType !== 'shareholder')
  ) {
    return null;
  }

  const financials = normalizeFinancials(value.financials);
  const legalAnswers = normalizeAnswers(value.legalAnswers);
  if (!financials || !legalAnswers) return null;

  return {
    id,
    company,
    sector,
    jurisdiction,
    preparedOn,
    investorType: investorType as InvestorType,
    financials,
    legalAnswers,
  };
}

/**
 * Parse and validate a stored assessment. Returns null for corrupt JSON,
 * malformed shapes or figures that fail the assessment engine's constraints.
 */
export function parseAssessmentInput(raw: string): AssessmentInput | null {
  try {
    const normalized = normalizeAssessment(JSON.parse(raw));
    if (!normalized) return null;
    runAssessment(normalized);
    return normalized;
  } catch {
    return null;
  }
}

export function loadAssessment(
  storage: StorageLike,
  key: string = ASSESSMENT_STORAGE_KEY,
): AssessmentInput | null {
  try {
    const raw = storage.getItem(key);
    return raw ? parseAssessmentInput(raw) : null;
  } catch {
    return null;
  }
}

export function saveAssessment(
  storage: StorageLike,
  input: AssessmentInput,
  key: string = ASSESSMENT_STORAGE_KEY,
): void {
  storage.setItem(key, JSON.stringify(input));
}

export function clearAssessment(
  storage: StorageLike,
  key: string = ASSESSMENT_STORAGE_KEY,
): void {
  storage.removeItem(key);
}
