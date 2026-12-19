import type { BenchmarkField, BenchmarkScale, BenchmarkScope } from './accuracyBenchmark';
import index from './ngxFilings.json';

type Row = readonly [metric: string, page: number, kind: 'flow' | 'balance' | 'eps', current: number, prior: number];

// Transcribed from the primary statements, independently of candidate output.
// Page numbers are 1-based PDF pages (not printed page labels).
const filings: readonly {
  ticker: keyof typeof index.issuers;
  issuer: string;
  ngxId: string;
  scope: BenchmarkScope;
  scale: BenchmarkScale;
  priorBalancePeriod?: string;
  rows: readonly Row[];
}[] = [
  {
    ticker: 'UBA', issuer: 'United Bank for Africa Plc', ngxId: '48423', scope: 'Group', scale: 'millions',
    rows: [
      ['net-interest-income', 21, 'flow', 775713, 768726],
      ['profit', 21, 'flow', 255452, 335532],
      ['eps', 21, 'eps', 5.46, 8.86],
      ['total-assets', 22, 'balance', 35130924, 33173188],
      ['customer-deposits', 22, 'balance', 25343003, 23071964],
      ['total-equity', 22, 'balance', 4292171, 4252942],
    ],
  },
  {
    ticker: 'ZENITHBANK', issuer: 'Zenith Bank Plc', ngxId: '48062', scope: 'Group', scale: 'millions',
    rows: [
      ['net-interest-income', 32, 'flow', 1254321, 1354724],
      ['profit', 32, 'flow', 430762, 532180],
      ['total-assets', 33, 'balance', 32645905, 31458051],
      ['customer-deposits', 33, 'balance', 26347903, 24329961],
      ['borrowings', 33, 'balance', 11128, 651162],
      ['total-equity', 33, 'balance', 4886366, 4924206],
    ],
  },
  {
    ticker: 'ACCESSCORP', issuer: 'Access Holdings Plc', ngxId: '48345', scope: 'Group', scale: 'millions',
    rows: [
      ['net-interest-income', 48, 'flow', 999586, 984632],
      ['profit', 48, 'flow', 266717, 215916],
      ['total-assets', 49, 'balance', 55242728, 51708953],
      ['customer-deposits', 49, 'balance', 37306816, 34562147],
      ['borrowings', 49, 'balance', 2015789, 2028255],
      ['total-equity', 49, 'balance', 4567967, 4478672],
    ],
  },
  {
    ticker: 'MTNN', issuer: 'MTN Nigeria Communications Plc', ngxId: '47692', scope: 'Group', scale: 'millions',
    rows: [
      ['revenue', 18, 'flow', 2993064, 2377752],
      ['profit', 18, 'flow', 707541, 414856],
      ['eps', 18, 'eps', 33.76, 19.80],
      ['total-assets', 20, 'balance', 5972987, 5403489],
      ['cash', 20, 'balance', 458930, 632501],
      ['operating-cash-flow', 24, 'flow', 1534955, 955683],
    ],
  },
  {
    ticker: 'DANGCEM', issuer: 'Dangote Cement Plc', ngxId: '47627', scope: 'Group', scale: 'millions',
    priorBalancePeriod: 'As at 30 Jun 2025',
    rows: [
      ['revenue', 3, 'flow', 2513932, 2071598],
      ['profit', 3, 'flow', 638534, 520455],
      ['eps', 3, 'eps', 38.22, 30.74],
      ['total-equity', 6, 'balance', 3170464, 2220621],
      ['cash', 8, 'balance', 764859, 300987],
      ['operating-cash-flow', 8, 'flow', 1056207, 874206],
    ],
  },
  {
    ticker: 'NESTLE', issuer: 'Nestlé Nigeria Plc', ngxId: '47673', scope: 'Company', scale: 'thousands',
    rows: [
      ['revenue', 14, 'flow', 650759475, 581119052],
      ['profit', 14, 'flow', 64776832, 50570064],
      ['total-assets', 16, 'balance', 847432832, 846159936],
      ['total-equity', 16, 'balance', 77559465, 12891295],
      ['cash', 16, 'balance', 5615063, 35422361],
      ['operating-cash-flow', 18, 'flow', 58042493, 187604376],
    ],
  },
];

export const HELD_OUT_FILINGS = filings.map(({ issuer, ticker, ngxId, scope, scale, rows, priorBalancePeriod }) => {
  const source = index.issuers[ticker].find(({ url }) => url.includes(`/${ngxId}_`));
  if (!source) throw new Error(`Held-out filing ${ngxId} not found for ${ticker}`);
  const filing = {
    filingId: `${ticker}-H1-2026`,
    url: source.url,
    flowPeriod: 'H1 2026',
    priorFlowPeriod: 'H1 2025',
    balancePeriod: 'As at 30 Jun 2026',
    priorBalancePeriod: priorBalancePeriod ?? 'As at 31 Dec 2025',
  };
  const fields: BenchmarkField[] = rows.flatMap(([metricKey, sourcePage, kind, current, prior]) => {
    const [period, prevPeriod] = kind === 'balance'
      ? [filing.balancePeriod, filing.priorBalancePeriod]
      : [filing.flowPeriod, filing.priorFlowPeriod];
    return ([ [period, current], [prevPeriod, prior] ] as const).map(([period, value]) => ({
      id: `${filing.filingId}/${metricKey}/${period}`,
      filingId: filing.filingId, issuer, ticker, metric: metricKey, metricKey, period, value,
      scope, currency: 'NGN', scale: kind === 'eps' ? 'per-share' : scale, sourcePage,
      sourceUrl: `${filing.url}#page=${sourcePage}`,
    }));
  });
  return { ticker, filing, fields, templateId: `${ticker}-9M-2026` };
});
