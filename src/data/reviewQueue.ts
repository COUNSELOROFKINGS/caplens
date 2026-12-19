import index from './ngxFilings.json';
import type { BenchmarkCurrency, BenchmarkScale, BenchmarkScope } from './accuracyBenchmark';
import type { ReviewFiling, ReviewTarget } from '../domain/reviewWorksheet';

export const REVIEW_BATCH = {
  id: 'batch-01-q3-2026',
  title: 'Internal review · Batch 01',
  asOf: '2026-12-18',
} as const;

const METRICS: Readonly<Record<string, string>> = {
  revenue: 'Revenue',
  'net-interest-income': 'Net interest income',
  profit: 'Profit for the period',
  eps: 'Earnings per share',
  'operating-cash-flow': 'Operating cash flow',
  'total-assets': 'Total assets',
  'customer-deposits': 'Deposits from customers',
  borrowings: 'Borrowings',
  'total-equity': 'Total equity',
  cash: 'Cash and cash equivalents',
};

const BALANCE_KEYS = new Set(['total-assets', 'customer-deposits', 'borrowings', 'total-equity', 'cash']);

const definitions: readonly {
  ticker: keyof typeof index.issuers;
  ngxId: string;
  issuer: string;
  scope: BenchmarkScope;
  scale: BenchmarkScale;
  metrics: readonly string[];
}[] = [
  {
    ticker: 'FIDELITYBK', ngxId: '48502', issuer: 'Fidelity Bank Plc', scope: 'Group', scale: 'millions',
    metrics: ['net-interest-income', 'profit', 'total-assets', 'customer-deposits', 'borrowings', 'total-equity'],
  },
  {
    ticker: 'FCMB', ngxId: '48421', issuer: 'FCMB Group Plc', scope: 'Group', scale: 'thousands',
    metrics: ['net-interest-income', 'profit', 'total-assets', 'customer-deposits', 'borrowings', 'total-equity'],
  },
  {
    ticker: 'INTBREW', ngxId: '48165', issuer: 'International Breweries Plc', scope: 'Company', scale: 'thousands',
    metrics: ['revenue', 'profit', 'operating-cash-flow', 'total-assets', 'total-equity', 'cash'],
  },
  {
    ticker: 'BUAFOODS', ngxId: '48264', issuer: 'BUA Foods Plc', scope: 'Group', scale: 'thousands',
    metrics: ['revenue', 'profit', 'eps', 'total-assets', 'total-equity', 'cash'],
  },
  {
    ticker: 'TRANSPOWER', ngxId: '48128', issuer: 'Transcorp Power Plc', scope: 'Company', scale: 'thousands',
    metrics: ['revenue', 'profit', 'operating-cash-flow', 'total-assets', 'total-equity', 'cash'],
  },
  {
    ticker: 'NAHCO', ngxId: '48282', issuer: 'Nigerian Aviation Handling Company Plc', scope: 'Group', scale: 'thousands',
    metrics: ['revenue', 'profit', 'operating-cash-flow', 'total-assets', 'total-equity', 'cash'],
  },
];

export const REVIEW_QUEUE: readonly ReviewFiling[] = definitions.map(({ ticker, ngxId, issuer, scope, scale, metrics }) => {
  const source = index.issuers[ticker].find(({ url }) => url.includes(`/${ngxId}_`));
  if (!source) throw new Error(`Review filing ${ngxId} not found for ${ticker}`);
  const filingId = `${ticker}-Q3-2026`;
  const targets: ReviewTarget[] = metrics.flatMap((metricKey) => {
    const balance = BALANCE_KEYS.has(metricKey);
    const periods = balance
      ? ['As at 30 Sep 2026', 'As at 31 Dec 2025']
      : ['9M 2026', '9M 2025'];
    const currency: BenchmarkCurrency = 'NGN';
    return periods.map((period) => ({
      id: `${filingId}/${metricKey}/${period}`, filingId, ticker, issuer,
      metricKey, metricLabel: METRICS[metricKey], period, scope, currency,
      scale: metricKey === 'eps' ? 'per-share' : scale,
      sourceUrl: source.url,
    }));
  });
  return { filingId, ticker, issuer, title: source.title, url: source.url, targets };
});
