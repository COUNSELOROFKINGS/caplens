import type { BenchmarkField, BenchmarkScale, BenchmarkScope } from './accuracyBenchmark';
import index from './ngxFilings.json';

type Value = readonly [period: string, value: number];
type Row = readonly [metricKey: string, label: string, page: number, values: readonly Value[]];

// Final frozen-extractor test: six Q3 2026 issuers never opened during development.
// Every value was transcribed from the primary statements before running the extractor.
const reports: readonly {
  ticker: keyof typeof index.issuers;
  issuer: string;
  ngxId: string;
  scope: BenchmarkScope;
  scale: BenchmarkScale;
  rows: readonly Row[];
}[] = [
  {
    ticker: 'FIDELITYBK', issuer: 'Fidelity Bank Plc', ngxId: '48502', scope: 'Group', scale: 'millions',
    rows: [
      ['net-interest-income', 'Net interest income', 5, [['9M 2026', 551_445], ['9M 2025', 565_254]]],
      ['profit', 'Profit for the period', 5, [['9M 2026', 185_034], ['9M 2025', 211_727]]],
      ['total-assets', 'Total assets', 6, [['As at 30 Sep 2026', 12_879_775], ['As at 31 Dec 2025', 10_463_815]]],
      ['customer-deposits', 'Deposits from customers', 6, [['As at 30 Sep 2026', 9_028_942], ['As at 31 Dec 2025', 6_890_909]]],
      ['borrowings', 'Debts issued and other borrowed funds', 6, [['As at 30 Sep 2026', 1_314_978], ['As at 31 Dec 2025', 888_950]]],
      ['total-equity', 'Total equity', 6, [['As at 30 Sep 2026', 1_487_466], ['As at 31 Dec 2025', 1_087_588]]],
    ],
  },
  {
    ticker: 'FCMB', issuer: 'FCMB Group Plc', ngxId: '48421', scope: 'Group', scale: 'thousands',
    rows: [
      ['net-interest-income', 'Net interest income', 3, [['9M 2026', 534_181_240], ['9M 2025', 350_826_822]]],
      ['profit', 'Profit for the period', 3, [['9M 2026', 232_914_686], ['9M 2025', 125_450_531]]],
      ['total-assets', 'Total assets', 5, [['As at 30 Sep 2026', 8_371_098_361], ['As at 31 Dec 2025', 7_630_988_779]]],
      ['customer-deposits', 'Deposits from customers', 5, [['As at 30 Sep 2026', 4_733_599_464], ['As at 31 Dec 2025', 4_418_520_958]]],
      ['borrowings', 'Borrowings', 5, [['As at 30 Sep 2026', 636_847_345], ['As at 31 Dec 2025', 365_570_331]]],
      ['total-equity', 'Total equity', 5, [['As at 30 Sep 2026', 1_235_955_700], ['As at 31 Dec 2025', 836_411_366]]],
    ],
  },
  {
    ticker: 'INTBREW', issuer: 'International Breweries Plc', ngxId: '48165', scope: 'Company', scale: 'thousands',
    rows: [
      ['revenue', 'Revenue', 5, [['9M 2026', 482_608_144], ['9M 2025', 472_566_248]]],
      ['profit', 'Profit for the period', 5, [['9M 2026', 54_506_091], ['9M 2025', 57_825_307]]],
      ['operating-cash-flow', 'Net cash inflow from operating activities', 9, [['9M 2026', 114_433_241], ['9M 2025', 34_101_816]]],
      ['total-assets', 'Total assets', 7, [['As at 30 Sep 2026', 692_031_776], ['As at 31 Dec 2025', 739_743_846]]],
      ['total-equity', 'Total equity', 7, [['As at 30 Sep 2026', 470_333_840], ['As at 31 Dec 2025', 499_827_750]]],
      ['cash', 'Cash and cash equivalents', 7, [['As at 30 Sep 2026', 103_736_809], ['As at 31 Dec 2025', 155_243_514]]],
    ],
  },
  {
    ticker: 'BUAFOODS', issuer: 'BUA Foods Plc', ngxId: '48264', scope: 'Group', scale: 'thousands',
    rows: [
      ['revenue', 'Turnover', 12, [['9M 2026', 1_145_835_744], ['9M 2025', 1_420_734_893]]],
      ['profit', 'Net Profit After Tax', 12, [['9M 2026', 450_467_631], ['9M 2025', 405_271_316]]],
      ['eps', 'EPS', 12, [['9M 2026', 25.03], ['9M 2025', 22.52]]],
      ['total-assets', 'Total Assets', 13, [['As at 30 Sep 2026', 1_362_378_476], ['As at 31 Dec 2025', 1_387_793_769]]],
      ['total-equity', 'Total Equity', 13, [['As at 30 Sep 2026', 659_912_254], ['As at 31 Dec 2025', 713_444_623]]],
      ['cash', 'Cash and Short Term Deposits', 13, [['As at 30 Sep 2026', 726_817_985], ['As at 31 Dec 2025', 753_752_372]]],
    ],
  },
  {
    ticker: 'TRANSPOWER', issuer: 'Transcorp Power Plc', ngxId: '48128', scope: 'Company', scale: 'thousands',
    rows: [
      ['revenue', 'Revenue from contracts with customers', 7, [['9M 2026', 266_140_326], ['9M 2025', 308_540_802]]],
      ['profit', 'Profit for the year', 7, [['9M 2026', 56_501_150], ['9M 2025', 68_424_412]]],
      ['operating-cash-flow', 'Total Net cash flows from operating activities', 11, [['9M 2026', 56_813_127], ['9M 2025', 57_823_396]]],
      ['total-assets', 'Total assets', 9, [['As at 30 Sep 2026', 629_523_953], ['As at 31 Dec 2025', 563_478_957]]],
      ['total-equity', 'Total equity', 9, [['As at 30 Sep 2026', 199_824_665], ['As at 31 Dec 2025', 183_398_778]]],
      ['cash', 'Cash and cash equivalents', 9, [['As at 30 Sep 2026', 10_314_271], ['As at 31 Dec 2025', 2_219_513]]],
    ],
  },
  {
    ticker: 'NAHCO', issuer: 'Nigerian Aviation Handling Company Plc', ngxId: '48282', scope: 'Group', scale: 'thousands',
    rows: [
      ['revenue', 'Revenue', 4, [['9M 2026', 55_643_690], ['9M 2025', 47_759_302]]],
      ['profit', 'Profit for the period', 4, [['9M 2026', 16_041_583], ['9M 2025', 13_456_862]]],
      ['operating-cash-flow', 'Net cash flows from operating activities', 9, [['9M 2026', 14_896_502], ['9M 2025', 16_793_024]]],
      ['total-assets', 'Total assets', 5, [['As at 30 Sep 2026', 58_853_995], ['As at 31 Dec 2025', 55_119_781]]],
      ['total-equity', 'Total equity', 5, [['As at 30 Sep 2026', 29_856_055], ['As at 31 Dec 2025', 25_996_113]]],
      ['cash', 'Cash and Cash Equivalents', 5, [['As at 30 Sep 2026', 9_522_430], ['As at 31 Dec 2025', 11_206_662]]],
    ],
  },
];

export const FINAL_FILINGS = reports.map(({ ticker, issuer, ngxId, scope, scale, rows }) => {
  const source = index.issuers[ticker].find(({ url }) => url.includes(`/${ngxId}_`));
  if (!source) throw new Error(`Final filing ${ngxId} not found for ${ticker}`);
  const filingId = `${ticker}-Q3-2026`;
  const fields: BenchmarkField[] = rows.flatMap(([metricKey, metric, sourcePage, values]) => values.map(([period, value]) => ({
    id: `${filingId}/${metricKey}/${period}`, filingId, issuer, ticker, metric, metricKey,
    period, value, currency: 'NGN', scale: metricKey === 'eps' ? 'per-share' : scale, scope,
    sourcePage, sourceUrl: `${source.url}#page=${sourcePage}`,
  })));
  return { filingId, ticker, url: source.url, fields };
});
