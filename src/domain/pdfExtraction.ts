import { verifiedInterims } from '../data/verifiedInterims';
import { refineryFilingUrl } from '../data/dangoteRefinery';
import type { ExtractionCandidate } from './accuracyBenchmark';
import type { BenchmarkCurrency, BenchmarkScale, BenchmarkScope } from '../data/accuracyBenchmark';

export interface ExtractionPage {
  page: number;
  text: string;
}

type PeriodType = 'flow' | 'balance' | 'per-share';

interface ExtractionRule {
  metricKey: string;
  page: number;
  pattern?: RegExp;
  lineIndex?: number;
  valueIndex: number;
  priorIndex?: number;
  periodType: PeriodType;
  priorOnly?: boolean;
}

interface FilingExtractionProfile {
  filingId: string;
  url: string;
  scope: BenchmarkScope;
  currency: BenchmarkCurrency;
  scale: BenchmarkScale;
  flowPeriod: string;
  priorFlowPeriod: string;
  balancePeriod: string;
  priorBalancePeriod: string;
  rules: ExtractionRule[];
}

const METRIC_LABELS: Record<string, string> = {
  'net-interest-income': 'Net interest income',
  profit: 'Profit for the period',
  'profit-before-tax': 'Profit before tax',
  revenue: 'Revenue',
  'operating-cash-flow': 'Operating cash flow',
  'operating-profit': 'Operating profit',
  'total-assets': 'Total assets',
  'customer-deposits': 'Deposits from customers',
  'total-equity': 'Total equity',
  borrowings: 'Borrowings',
  'borrowings-current': 'Current borrowings',
  'borrowings-noncurrent': 'Non-current borrowings',
  eps: 'Earnings per share',
  cash: 'Cash and cash equivalents',
  receivables: 'Trade and other receivables',
  'current-assets': 'Current assets',
  'current-liabilities': 'Current liabilities',
};

function rule(
  metricKey: string,
  pattern: RegExp,
  page: number,
  valueIndex: number,
  priorIndex: number | undefined,
  periodType: PeriodType,
  priorOnly = false,
): ExtractionRule {
  return { metricKey, pattern, page, valueIndex, priorIndex, periodType, priorOnly };
}

function lineRule(
  metricKey: string,
  page: number,
  lineIndex: number,
  valueIndex: number,
  periodType: PeriodType = 'balance',
): ExtractionRule {
  return { metricKey, page, lineIndex, valueIndex, periodType };
}

const UBA_ANNUAL_URL =
  'https://www.ubagroup.com/wp-content/uploads/2025/04/UBA-2024-AR-Reviewed-13042025.pdf';

const interimProfile = (
  filingId: string,
  url: string,
  scale: BenchmarkScale,
  rules: ExtractionRule[],
  currency: BenchmarkCurrency = 'NGN',
): FilingExtractionProfile => ({
  filingId,
  url,
  scope: 'Group',
  currency,
  scale,
  flowPeriod: '9M 2026',
  priorFlowPeriod: '9M 2025',
  balancePeriod: 'As at 30 Sep 2026',
  priorBalancePeriod: 'As at 30 Sep 2025',
  rules,
});

const PROFILES: readonly FilingExtractionProfile[] = [
  interimProfile('UBA-9M-2026', verifiedInterims.UBA.url, 'millions', [
    rule('net-interest-income', /^Net interest income\b/i, 2, 0, 1, 'flow'),
    rule('profit', /^Profit for the period\b/i, 2, 0, 1, 'flow'),
    rule('eps', /^Basic and diluted earnings per share\b/i, 2, 1, 2, 'per-share'),
    rule('total-assets', /^TOTAL ASSETS\b/i, 3, 0, undefined, 'balance'),
    rule('customer-deposits', /^Deposits from customers\b/i, 3, 1, undefined, 'balance'),
    rule('total-equity', /^TOTAL EQUITY\b/i, 3, 0, undefined, 'balance'),
  ]),
  interimProfile('ZENITHBANK-9M-2026', verifiedInterims.ZENITHBANK.url, 'millions', [
    rule('net-interest-income', /^Net interest income\b/i, 4, 1, 2, 'flow'),
    rule('profit', /^Profit after tax\b/i, 4, 1, 2, 'flow'),
    rule('total-assets', /^Total assets\b/i, 6, 0, 1, 'balance'),
    rule('customer-deposits', /^Customers[’'] deposits\b/i, 6, 1, 2, 'balance'),
    rule('borrowings', /^Borrowings\b/i, 6, 1, 2, 'balance'),
    rule('total-equity', /^Balance at 30 September 2026\b/i, 8, 12, undefined, 'balance'),
    rule('total-equity', /^Balance at 30 September 2025\b/i, 8, 12, undefined, 'balance', true),
  ]),
  interimProfile('MTNN-9M-2026', verifiedInterims.MTNN.url, 'millions', [
    rule('revenue', /^Revenue\b/i, 13, 1, 2, 'flow'),
    rule('profit', /^Profit for the period\b/i, 13, 0, 1, 'flow'),
    rule('operating-cash-flow', /^Net cash flows generated from operating activities\b/i, 19, 0, 1, 'flow'),
    rule('total-assets', /^Total assets\b/i, 15, 0, undefined, 'balance'),
    rule('cash', /^Cash and cash equivalents\b/i, 15, 1, undefined, 'balance'),
    rule('eps', /^Basic and diluted earnings per share \(N\)/i, 13, 1, 2, 'per-share'),
  ]),
  interimProfile('DANGCEM-9M-2026', verifiedInterims.DANGCEM.url, 'millions', [
    rule('revenue', /^Revenue\b/i, 5, 2, 4, 'flow'),
    rule('profit', /^Profit for the period\b/i, 5, 1, 3, 'flow'),
    rule('operating-cash-flow', /^Net cash generated from operating activities\b/i, 10, 0, 1, 'flow'),
    lineRule('total-equity', 8, 32, 10),
    rule('cash', /^Cash and cash equivalents at end of the period\b/i, 10, 1, undefined, 'balance'),
    rule('eps', /^Earnings per share, basic and diluted\b/i, 5, 2, 4, 'per-share'),
  ]),
  interimProfile('ACCESSCORP-9M-2026', verifiedInterims.ACCESSCORP.url, 'millions', [
    rule('net-interest-income', /^Net interest income\/\(expense\)/i, 4, 0, 1, 'flow'),
    rule('profit', /^Profit for the period\b/i, 4, 0, 1, 'flow'),
    rule('total-assets', /^Total assets\b/i, 6, 0, undefined, 'balance'),
    rule('customer-deposits', /^Deposits from customers\b/i, 6, 1, undefined, 'balance'),
    rule('borrowings', /^Interest bearing loans and borrowings\b/i, 6, 1, undefined, 'balance'),
    rule('total-equity', /^Total equity\s+[\d(]/i, 6, 0, undefined, 'balance'),
  ]),
  interimProfile('GTCO-9M-2026', verifiedInterims.GTCO.url, 'thousands', [
    rule('net-interest-income', /^Net interest income\b/i, 7, 0, 1, 'flow'),
    rule('profit', /^Profit for the period\b/i, 7, 0, 1, 'flow'),
    rule('eps', /^– Basic\b/i, 7, 1, 2, 'per-share'),
    rule('total-assets', /^Total assets\b/i, 5, 0, undefined, 'balance'),
    rule('customer-deposits', /^Deposits from customers\b/i, 5, 1, undefined, 'balance'),
    rule('total-equity', /^Total equity\s+[\d(]/i, 6, 0, undefined, 'balance'),
  ]),
  interimProfile('BUACEMENT-9M-2026', verifiedInterims.BUACEMENT.url, 'thousands', [
    rule('revenue', /^Revenue\b/i, 9, 2, 4, 'flow'),
    rule('profit', /^Profit after taxation\b/i, 9, 1, 3, 'flow'),
    rule('operating-cash-flow', /^Net cash from operating activities\b/i, 12, 0, undefined, 'flow'),
    rule('total-assets', /^Total Assets\b/i, 10, 0, undefined, 'balance'),
    lineRule('total-equity', 10, 31, 0),
    rule('cash', /^Cash and short term deposits\b/i, 10, 1, undefined, 'balance'),
  ]),
  interimProfile('NESTLE-9M-2026', verifiedInterims.NESTLE.url, 'thousands', [
    rule('revenue', /^Revenue\b/i, 14, 1, 2, 'flow'),
    rule('profit', /^Profit for the period\b/i, 14, 0, 1, 'flow'),
    rule('operating-cash-flow', /^Net cash from operating activities\b/i, 18, 0, 1, 'flow'),
    rule('total-assets', /^Total assets\b/i, 16, 0, undefined, 'balance'),
    rule('total-equity', /^Total equity\b/i, 16, 0, undefined, 'balance'),
    rule('cash', /^Cash and short-term deposits\b/i, 16, 1, undefined, 'balance'),
  ]),
  interimProfile('SEPLAT-9M-2026', verifiedInterims.SEPLAT.url, 'millions', [
    rule('revenue', /^Total revenue US\$m\b/i, 10, 4, 5, 'flow'),
    rule('profit', /^Net Income US\$'m\b/i, 11, 4, 5, 'flow'),
    rule('operating-cash-flow', /^Post-tax Cashflow from Operating Activities US\$'m\b/i, 12, 4, 5, 'flow'),
    rule('borrowings', /^Total borrowings\*? US\$'m\b/i, 13, 0, 1, 'balance'),
    rule('cash', /^Cash and cash equivalents \(exclusive of restricted cash\) US\$'m\b/i, 13, 0, 1, 'balance'),
    rule('operating-profit', /^Operating Profit US\$'m\b/i, 11, 4, 5, 'flow'),
  ], 'USD'),
  {
    filingId: 'UBA-FY-2024',
    url: UBA_ANNUAL_URL,
    scope: 'Group',
    currency: 'NGN',
    scale: 'millions',
    flowPeriod: 'FY 2024',
    priorFlowPeriod: 'FY 2023',
    balancePeriod: 'FY 2024',
    priorBalancePeriod: 'FY 2023',
    rules: [
      rule('net-interest-income', /^Net interest income\b/i, 84, 0, 1, 'flow'),
      rule('profit-before-tax', /^Profit before income tax\b/i, 84, 0, 1, 'flow'),
      rule('profit', /^Profit for the year\b/i, 84, 0, 1, 'flow'),
      rule('total-assets', /^TOTAL ASSETS\b/i, 85, 0, 1, 'balance'),
      rule('customer-deposits', /^Deposits from customers\b/i, 85, 1, 2, 'balance'),
      rule('total-equity', /^TOTAL EQUITY\b/i, 85, 0, 1, 'balance'),
    ],
  },
  {
    filingId: 'DANGOTE-REFINERY-9M-2026',
    url: refineryFilingUrl,
    scope: 'Company',
    currency: 'NGN',
    scale: 'thousands',
    flowPeriod: '9M 2026',
    priorFlowPeriod: '9M 2025',
    balancePeriod: 'As at 30 Sep 2026',
    priorBalancePeriod: 'As at 30 Sep 2025',
    rules: [
      rule('revenue', /^Revenue\b/i, 5, 5, 6, 'flow'),
      rule('profit', /^Profit\/\(loss\) for the period\b/i, 5, 4, 5, 'flow'),
      rule('operating-cash-flow', /^Net cash generated from operating activities\b/i, 9, 2, 3, 'flow'),
      rule('cash', /^Cash and cash equivalents\b/i, 6, 3, undefined, 'balance'),
      rule('receivables', /^Trade and other receivables\b/i, 6, 3, undefined, 'balance'),
      lineRule('current-assets', 6, 22, 2),
      lineRule('current-liabilities', 6, 44, 2),
      lineRule('borrowings-current', 6, 41, 3),
      lineRule('borrowings-noncurrent', 6, 35, 3),
    ],
  },
];

function parseNumbers(line: string): number[] {
  const tokens = line.match(/\(?\d[\d,]*(?:\.\d+)?\)?/g) ?? [];
  return tokens.map((token) => {
    const negative = token.startsWith('(') && token.endsWith(')');
    const value = Number(token.replace(/[(),]/g, ''));
    return negative ? -value : value;
  });
}

export function extractFilingCandidates(
  profile: FilingExtractionProfile,
  pages: readonly ExtractionPage[],
): ExtractionCandidate[] {
  const candidates: ExtractionCandidate[] = [];
  for (const rule of profile.rules) {
    const page = pages.find((candidate) => candidate.page === rule.page);
    if (!page) continue;
    const lines = page.text.split(/\r?\n/);
    const line =
      rule.lineIndex !== undefined
        ? lines[rule.lineIndex]
        : rule.pattern
          ? lines.find((candidate) => rule.pattern!.test(candidate))
          : undefined;
    if (!line) continue;
    const numbers = parseNumbers(line);
    const metric = METRIC_LABELS[rule.metricKey] ?? rule.metricKey;
    const scale = rule.periodType === 'per-share' ? 'per-share' : profile.scale;
    const sourceUrl = `${profile.url}#page=${rule.page}`;
    const push = (value: number | undefined, period: string) => {
      if (value === undefined || !Number.isFinite(value)) return;
      candidates.push({
        filingId: profile.filingId,
        metric,
        metricKey: rule.metricKey,
        period,
        value,
        currency: profile.currency,
        scale,
        scope: profile.scope,
        sourcePage: rule.page,
        sourceUrl,
      });
    };
    if (rule.priorOnly) {
      push(
        numbers[rule.valueIndex],
        rule.periodType === 'balance' ? profile.priorBalancePeriod : profile.priorFlowPeriod,
      );
      continue;
    }
    const currentPeriod = rule.periodType === 'balance' ? profile.balancePeriod : profile.flowPeriod;
    const priorPeriod = rule.periodType === 'balance' ? profile.priorBalancePeriod : profile.priorFlowPeriod;
    push(numbers[rule.valueIndex], currentPeriod);
    if (rule.priorIndex !== undefined) push(numbers[rule.priorIndex], priorPeriod);
  }
  return candidates;
}

export function extractAllFromFixtures(
  fixtures: Readonly<Record<string, readonly ExtractionPage[]>>,
): ExtractionCandidate[] {
  return PROFILES.flatMap((profile) =>
    fixtures[profile.filingId] ? extractFilingCandidates(profile, fixtures[profile.filingId]) : [],
  );
}

type FilingIdentity = Pick<FilingExtractionProfile,
  'filingId' | 'url' | 'flowPeriod' | 'priorFlowPeriod' | 'balancePeriod' | 'priorBalancePeriod'>;

/** Evaluate layout transfer without changing a known template's rules, units or scope. */
export function extractWithReusedLayout(
  templateId: string,
  filing: FilingIdentity,
  pages: readonly ExtractionPage[],
): ExtractionCandidate[] {
  const template = PROFILES.find((profile) => profile.filingId === templateId);
  if (!template) throw new Error(`Unknown extraction template: ${templateId}`);
  return extractFilingCandidates({ ...template, ...filing }, pages);
}
