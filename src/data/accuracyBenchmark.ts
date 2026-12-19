import {
  refineryEvidence,
  refineryFigures,
  refineryFilingUrl,
} from './dangoteRefinery';
import { verifiedInterims } from './verifiedInterims';

export type BenchmarkCurrency = 'NGN' | 'USD';
export type BenchmarkScale = 'millions' | 'thousands' | 'per-share';
export type BenchmarkScope = 'Group' | 'Company';

export interface BenchmarkField {
  id: string;
  filingId: string;
  issuer: string;
  ticker?: string;
  metric: string;
  metricKey: string;
  period: string;
  value: number;
  currency: BenchmarkCurrency;
  scale: BenchmarkScale;
  scope: BenchmarkScope;
  sourcePage: number;
  sourceUrl: string;
}

const INTERIM_META: Record<
  string,
  { filingId: string; issuer: string }
> = {
  UBA: { filingId: 'UBA-9M-2026', issuer: 'United Bank for Africa Plc' },
  ZENITHBANK: { filingId: 'ZENITHBANK-9M-2026', issuer: 'Zenith Bank Plc' },
  MTNN: { filingId: 'MTNN-9M-2026', issuer: 'MTN Nigeria Communications Plc' },
  DANGCEM: { filingId: 'DANGCEM-9M-2026', issuer: 'Dangote Cement Plc' },
  ACCESSCORP: { filingId: 'ACCESSCORP-9M-2026', issuer: 'Access Holdings Plc' },
  GTCO: { filingId: 'GTCO-9M-2026', issuer: 'Guaranty Trust Holding Company Plc' },
  BUACEMENT: { filingId: 'BUACEMENT-9M-2026', issuer: 'BUA Cement Plc' },
  NESTLE: { filingId: 'NESTLE-9M-2026', issuer: 'Nestlé Nigeria Plc' },
  SEPLAT: { filingId: 'SEPLAT-9M-2026', issuer: 'Seplat Energy Plc' },
};

function slug(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const METRIC_KEYS: Record<string, string> = {
  'Net interest income': 'net-interest-income',
  'Profit for the period': 'profit',
  'Profit after tax': 'profit',
  'Profit after taxation': 'profit',
  'Profit before tax': 'profit-before-tax',
  'Profit before taxation': 'profit-before-tax',
  'Profit/(loss) for the period': 'profit',
  Revenue: 'revenue',
  'Operating cash flow': 'operating-cash-flow',
  'Post-tax operating cash flow': 'operating-cash-flow',
  'Net cash generated from operating activities': 'operating-cash-flow',
  'Total assets': 'total-assets',
  'Deposits from customers': 'customer-deposits',
  'Customers’ deposits': 'customer-deposits',
  'Total equity': 'total-equity',
  Borrowings: 'borrowings',
  'Interest-bearing loans and borrowings': 'borrowings',
  'Total borrowings': 'borrowings',
  'Borrowings — current liabilities': 'borrowings-current',
  'Borrowings — non-current liabilities': 'borrowings-noncurrent',
  'Earnings per share': 'eps',
  'Cash and cash equivalents': 'cash',
  'Cash and cash equivalents (balance sheet)': 'cash',
  'Cash and cash equivalents (cash-flow statement)': 'cash',
  'Cash and short-term deposits': 'cash',
  'Cash and cash equivalents (excl. restricted cash)': 'cash',
  'Operating profit': 'operating-profit',
  'Trade and other receivables': 'receivables',
  'Current assets subtotal': 'current-assets',
  'Current liabilities subtotal': 'current-liabilities',
};

function metricKeyFor(metric: string): string {
  return METRIC_KEYS[metric] ?? slug(metric);
}

const benchmarkFields: BenchmarkField[] = [];

for (const [ticker, filing] of Object.entries(verifiedInterims)) {
  const meta = INTERIM_META[ticker];
  if (!meta) continue;
  const currency: BenchmarkCurrency = filing.unit === 'USD-millions' ? 'USD' : 'NGN';
  const scale: BenchmarkScale =
    filing.unit === 'NGN-thousands'
      ? 'thousands'
      : filing.unit === 'USD-millions'
        ? 'millions'
        : 'millions';

  for (const [label, value, page, basis, priorValue] of filing.lines) {
    const isPerShare = basis === '₦ per share';
    const currentPeriod = isPerShare
      ? '9M 2026'
      : basis === '9M'
        ? '9M 2026'
        : 'As at 30 Sep 2026';
    const priorPeriod = isPerShare
      ? '9M 2025'
      : basis === '9M'
        ? '9M 2025'
        : 'As at 30 Sep 2025';
    const sourceUrl = `${filing.url}#page=${page}`;
    benchmarkFields.push({
      id: `${meta.filingId}:${slug(label)}:2026`,
      filingId: meta.filingId,
      issuer: meta.issuer,
      ticker,
      metric: label,
      metricKey: metricKeyFor(label),
      period: currentPeriod,
      value,
      currency,
      scale: isPerShare ? 'per-share' : scale,
      scope: 'Group',
      sourcePage: page,
      sourceUrl,
    });
    if (priorValue !== undefined) {
      benchmarkFields.push({
        id: `${meta.filingId}:${slug(label)}:2025`,
        filingId: meta.filingId,
        issuer: meta.issuer,
        ticker,
        metric: label,
        metricKey: metricKeyFor(label),
        period: priorPeriod,
        value: priorValue,
        currency,
        scale: isPerShare ? 'per-share' : scale,
        scope: 'Group',
        sourcePage: page,
        sourceUrl,
      });
    }
  }
}

const ubaAnnualUrl =
  'https://www.ubagroup.com/wp-content/uploads/2025/04/UBA-2024-AR-Reviewed-13042025.pdf';
const ubaAnnualLines: readonly [
  metric: string,
  current: number,
  prior: number,
  page: number,
][] = [
  ['Net interest income', 1_530_787, 707_540, 84],
  ['Profit before tax', 803_726, 757_680, 84],
  ['Profit after tax', 766_568, 607_696, 84],
  ['Total assets', 30_323_355, 20_653_197, 85],
  ['Deposits from customers', 21_894_689, 14_891_277, 85],
  ['Total equity', 3_418_639, 2_030_195, 85],
];
for (const [metric, current, prior, page] of ubaAnnualLines) {
  for (const [period, value] of [
    ['FY 2024', current],
    ['FY 2023', prior],
  ] as const) {
    benchmarkFields.push({
      id: `UBA-FY-2024:${slug(metric)}:${period === 'FY 2024' ? '2024' : '2023'}`,
      filingId: 'UBA-FY-2024',
      issuer: 'United Bank for Africa Plc',
      ticker: 'UBA',
      metric,
      metricKey: metricKeyFor(metric),
      period,
      value,
      currency: 'NGN',
      scale: 'millions',
      scope: 'Group',
      sourcePage: page,
      sourceUrl: `${ubaAnnualUrl}#page=${page}`,
    });
  }
}

for (const [key, label, page, period] of refineryEvidence) {
  const isPrior = key.startsWith('previous');
  const metric = isPrior ? label : label;
  const pdfPage = page + 1;
  benchmarkFields.push({
    id: `DANGOTE-REFINERY-9M-2026:${slug(metric)}:${isPrior ? '2025' : '2026'}`,
    filingId: 'DANGOTE-REFINERY-9M-2026',
    issuer: 'Dangote Petroleum Refinery and Petrochemicals FZE',
    metric,
    metricKey: metricKeyFor(metric),
    period: isPrior ? '9M 2025' : period === 'As at 30 Sep 2026' ? 'As at 30 Sep 2026' : '9M 2026',
    value: refineryFigures[key],
    currency: 'NGN',
    scale: 'thousands',
    scope: 'Company',
    sourcePage: pdfPage,
    sourceUrl: `${refineryFilingUrl}#page=${pdfPage}`,
  });
}

export const BENCHMARK_FIELDS: readonly BenchmarkField[] = benchmarkFields;
