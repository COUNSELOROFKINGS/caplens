import type { BenchmarkField, BenchmarkScale, BenchmarkScope } from './accuracyBenchmark';
import index from './ngxFilings.json';

// Q1 documents were not used to build the detector. Values are transcribed from
// NGX primary statements, with an additional prior March balance column for Zenith.
type Row = readonly [
  metricKey: string, sourcePage: number, kind: 'flow' | 'balance' | 'eps',
  current: number, comparison: number, additionalMarchBalance?: number,
];
const reports: readonly {
  ticker: keyof typeof index.issuers;
  issuer: string;
  ngxId: string;
  scope: BenchmarkScope;
  scale: BenchmarkScale;
  previousBalance?: string;
  rows: readonly Row[];
}[] = [
  {
    ticker: 'UBA', issuer: 'United Bank for Africa Plc', ngxId: '46763', scope: 'Group', scale: 'millions',
    rows: [
      ['net-interest-income', 2, 'flow', 383711, 347276],
      ['profit', 2, 'flow', 146623, 189844],
      ['eps', 2, 'eps', 3.11, 5.35],
      ['total-assets', 3, 'balance', 33130931, 33173188],
      ['customer-deposits', 3, 'balance', 24141931, 23948907],
      ['total-equity', 3, 'balance', 4310683, 4252942],
    ],
  },
  {
    ticker: 'MTNN', issuer: 'MTN Nigeria Communications Plc', ngxId: '46852', scope: 'Group', scale: 'millions',
    rows: [
      ['revenue', 4, 'flow', 1498322, 1057973],
      ['profit', 4, 'flow', 355501, 133683],
      ['eps', 4, 'eps', 16.95, 6.37],
      ['total-assets', 6, 'balance', 5849193, 5403489],
      ['cash', 6, 'balance', 506716, 632501],
      ['operating-cash-flow', 10, 'flow', 764101, 441037],
    ],
  },
  {
    ticker: 'NESTLE', issuer: 'Nestlé Nigeria Plc', ngxId: '46888', scope: 'Company', scale: 'thousands',
    rows: [
      ['revenue', 14, 'flow', 326126755, 294884799],
      ['profit', 14, 'flow', 38997859, 30178034],
      ['total-assets', 16, 'balance', 888106448, 846159936],
      ['total-equity', 16, 'balance', 51639270, 12891295],
      ['cash', 16, 'balance', 52106464, 35422361],
      ['operating-cash-flow', 18, 'flow', 56881253, 114363931],
    ],
  },
  {
    ticker: 'ZENITHBANK', issuer: 'Zenith Bank Plc', ngxId: '46878', scope: 'Group', scale: 'millions',
    rows: [
      ['net-interest-income', 4, 'flow', 634083, 591190],
      ['profit', 4, 'flow', 314016, 311830],
      ['total-assets', 6, 'balance', 32012207, 31458051, 32415395],
      ['customer-deposits', 6, 'balance', 24473674, 24329961, 22681836],
      ['borrowings', 6, 'balance', 286026, 651162, 3324372],
      ['total-equity', 7, 'balance', 5166253, 4924206, 4442888],
    ],
  },
  {
    ticker: 'ACCESSCORP', issuer: 'Access Holdings Plc', ngxId: '46924', scope: 'Group', scale: 'millions',
    rows: [
      ['net-interest-income', 4, 'flow', 338862, 220206],
      ['profit', 4, 'flow', 216537, 182753],
      ['total-assets', 5, 'balance', 53437039, 51556281],
      ['customer-deposits', 5, 'balance', 34953916, 34562147],
      ['borrowings', 5, 'balance', 1912882, 2028255],
      ['total-equity', 5, 'balance', 4396844, 4325999],
    ],
  },
  {
    ticker: 'DANGCEM', issuer: 'Dangote Cement Plc', ngxId: '46849', scope: 'Group', scale: 'millions',
    previousBalance: 'As at 31 Mar 2025',
    rows: [
      ['revenue', 3, 'flow', 1198032, 994659],
      ['profit', 3, 'flow', 321098, 209245],
      ['eps', 3, 'eps', 19.14, 12.29],
      ['total-equity', 6, 'balance', 2864867, 2379785],
      ['cash', 8, 'balance', 471062, 179857],
      ['operating-cash-flow', 8, 'flow', 591339, 321332],
    ],
  },
];

export const FRESH_STATEMENT_FILINGS = reports.map(({ ticker, issuer, ngxId, scope, scale, rows, previousBalance }) => {
  const source = index.issuers[ticker].find(({ url }) => url.includes(`/${ngxId}_`));
  if (!source) throw new Error(`Missing Q1 NGX filing ${ngxId} for ${ticker}`);
  const filingId = `${ticker}-Q1-2026`;
  const fields: BenchmarkField[] = rows.flatMap(([metricKey, sourcePage, kind, current, compare, extra]) => {
    const periods: [string, number][] = kind === 'balance' ? [
      ['As at 31 Mar 2026', current], [previousBalance ?? 'As at 31 Dec 2025', compare],
    ] : [['Q1 2026', current], ['Q1 2025', compare]];
    if (extra !== undefined) periods.push(['As at 31 Mar 2025', extra]);
    return periods.map(([period, value]) => ({
      id: `${filingId}/${metricKey}/${period}`, filingId, issuer, ticker, metric: metricKey, metricKey,
      sourcePage, sourceUrl: `${source.url}#page=${sourcePage}`, value, period,
      currency: 'NGN', scale: kind === 'eps' ? 'per-share' : scale, scope,
    }));
  });
  return { filingId, url: source.url, fields };
});
