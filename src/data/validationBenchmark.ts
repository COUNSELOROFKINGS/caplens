import type { BenchmarkField, BenchmarkScale, BenchmarkScope } from './accuracyBenchmark';
import index from './ngxFilings.json';

type Value = readonly [period: string, value: number];
type Row = readonly [metricKey: string, label: string, page: number, values: readonly Value[]];

// Independent validation set: six Q3 2026 NGX filings from issuers not used while
// writing or debugging the detector. Values are transcribed from the primary statements.
const reports: readonly {
  ticker: keyof typeof index.issuers;
  issuer: string;
  ngxId: string;
  scope: BenchmarkScope;
  scale: BenchmarkScale;
  rows: readonly Row[];
}[] = [
  {
    ticker: 'PRESCO', issuer: 'Presco Plc', ngxId: '48266', scope: 'Group', scale: 'thousands',
    rows: [
      ['revenue', 'Revenue', 3, [['9M 2026', 276_544_609], ['9M 2025', 274_501_425]]],
      ['profit', 'Profit for the year', 3, [['9M 2026', 111_176_869], ['9M 2025', 110_786_156]]],
      ['operating-cash-flow', 'Net cash generated in operating activities', 7, [['9M 2026', 97_344_812], ['9M 2025', 131_210_612]]],
      ['total-assets', 'Total assets', 4, [['As at 30 Sep 2026', 786_822_724], ['As at 31 Dec 2025', 926_008_472]]],
      ['total-equity', 'Total equity', 4, [['As at 30 Sep 2026', 492_334_946], ['As at 31 Dec 2025', 442_749_446]]],
      ['cash', 'Cash and cash equivalents', 4, [['As at 30 Sep 2026', 135_166_431], ['As at 31 Dec 2025', 262_575_426]]],
    ],
  },
  {
    ticker: 'OANDO', issuer: 'Oando Plc', ngxId: '48281', scope: 'Group', scale: 'thousands',
    rows: [
      ['revenue', 'Revenue from contract with customers', 3, [['9M 2026', 2_776_130_388], ['9M 2025', 2_541_457_044]]],
      ['profit', 'Profit for the period', 3, [['9M 2026', 106_451_690], ['9M 2025', 201_306_913]]],
      ['operating-cash-flow', 'Net cash generated from/(used in) operating activities', 9, [['9M 2026', 217_788_135], ['9M 2025', -234_984_430]]],
      ['total-assets', 'Total assets', 7, [['As at 30 Sep 2026', 5_043_955_929], ['As at 31 Dec 2025', 7_445_684_789]]],
      ['total-equity', 'Total equity', 7, [['As at 30 Sep 2026', -512_588_011], ['As at 31 Dec 2025', -566_972_367]]],
      ['cash', 'Cash and cash equivalents (excluding bank overdrafts)', 7, [['As at 30 Sep 2026', 175_940_608], ['As at 31 Dec 2025', 439_882_748]]],
    ],
  },
  {
    ticker: 'TRANSCORP', issuer: 'Transnational Corporation Plc', ngxId: '48169', scope: 'Group', scale: 'thousands',
    rows: [
      ['revenue', 'Revenue', 5, [['9M 2026', 357_381_171], ['9M 2025', 412_426_325]]],
      ['profit', 'Profit for the period', 5, [['9M 2026', 75_091_287], ['9M 2025', 91_408_907]]],
      ['operating-cash-flow', 'Net cash flows generated from operating activities', 10, [['9M 2026', 95_650_872], ['9M 2025', 10_886_591]]],
      ['total-assets', 'Total assets', 7, [['As at 30 Sep 2026', 1_131_911_134], ['As at 31 Dec 2025', 1_002_342_622]]],
      ['total-equity', 'Total equity', 7, [['As at 30 Sep 2026', 387_773_142], ['As at 31 Dec 2025', 353_385_406]]],
      ['cash', 'Cash and cash equivalents', 7, [['As at 30 Sep 2026', 45_955_334], ['As at 31 Dec 2025', 21_884_952]]],
    ],
  },
  {
    ticker: 'DANGSUGAR', issuer: 'Dangote Sugar Refinery Plc', ngxId: '48259', scope: 'Group', scale: 'thousands',
    rows: [
      ['revenue', 'Revenue', 4, [['9M 2026', 569_409_989], ['9M 2025', 626_238_637]]],
      ['profit', 'Profit/(Loss) after tax', 4, [['9M 2026', 74_247_373], ['9M 2025', -10_592_194]]],
      ['operating-cash-flow', 'Net cash generated from operating activities', 7, [['9M 2026', 211_280_461], ['9M 2025', -73_406_409]]],
      ['total-assets', 'Total assets', 5, [['As at 30 Sep 2026', 943_198_455], ['As at 31 Dec 2025', 965_925_567], ['As at 30 Sep 2025', 1_015_620_673]]],
      ['total-equity', 'Total equity', 5, [['As at 30 Sep 2026', 678_547_701], ['As at 31 Dec 2025', 128_980_167], ['As at 30 Sep 2025', 198_469_719]]],
      ['cash', 'Cash and cash equivalents', 5, [['As at 30 Sep 2026', 23_796_400], ['As at 31 Dec 2025', 52_580_229], ['As at 30 Sep 2025', 79_878_496]]],
    ],
  },
  {
    ticker: 'STERLINGNG', issuer: 'Sterling Financial Holdings Company Plc', ngxId: '48209', scope: 'Group', scale: 'millions',
    rows: [
      ['net-interest-income', 'Net interest income', 15, [['9M 2026', 205_898], ['9M 2025', 143_042]]],
      ['profit', 'Profit for the period', 15, [['9M 2026', 75_372], ['9M 2025', 62_297]]],
      ['total-assets', 'Total assets', 16, [['As at 30 Sep 2026', 5_099_206], ['As at 31 Dec 2025', 3_911_642]]],
      ['customer-deposits', 'Deposits from customers', 16, [['As at 30 Sep 2026', 3_842_651], ['As at 31 Dec 2025', 2_984_814]]],
      ['borrowings', 'Other borrowed funds', 16, [['As at 30 Sep 2026', 231_481], ['As at 31 Dec 2025', 231_439]]],
      ['total-equity', 'Total equity', 16, [['As at 30 Sep 2026', 595_162], ['As at 31 Dec 2025', 428_703]]],
    ],
  },
  {
    ticker: 'WEMABANK', issuer: 'Wema Bank Plc', ngxId: '48279', scope: 'Company', scale: 'thousands',
    rows: [
      ['net-interest-income', 'Net interest income', 3, [['9M 2026', 325_880_769], ['9M 2025', 235_609_237]]],
      ['profit', 'Profit for the year', 3, [['9M 2026', 219_840_644], ['9M 2025', 127_396_593]]],
      ['total-assets', 'Total assets', 4, [['As at 30 Sep 2026', 7_426_968_990], ['As at 31 Dec 2025', 5_072_296_410]]],
      ['customer-deposits', 'Deposits from customers', 4, [['As at 30 Sep 2026', 3_862_072_364], ['As at 31 Dec 2025', 3_289_532_364]]],
      ['borrowings', 'Other borrowed funds', 4, [['As at 30 Sep 2026', 81_705_015], ['As at 31 Dec 2025', 113_626_673]]],
      ['total-equity', 'Equity attributable to equity holders of the bank', 4, [['As at 30 Sep 2026', 790_131_775], ['As at 31 Dec 2025', 620_474_064]]],
    ],
  },
];

export const VALIDATION_FILINGS = reports.map(({ ticker, issuer, ngxId, scope, scale, rows }) => {
  const source = index.issuers[ticker].find(({ url }) => url.includes(`/${ngxId}_`));
  if (!source) throw new Error(`Validation filing ${ngxId} not found for ${ticker}`);
  const filingId = `${ticker}-Q3-2026`;
  const fields: BenchmarkField[] = rows.flatMap(([metricKey, metric, sourcePage, values]) => values.map(([period, value]) => ({
    id: `${filingId}/${metricKey}/${period}`, filingId, issuer, ticker, metric, metricKey,
    period, value, currency: 'NGN', scale: metricKey === 'eps' ? 'per-share' : scale, scope,
    sourcePage, sourceUrl: `${source.url}#page=${sourcePage}`,
  })));
  return { filingId, ticker, url: source.url, fields };
});
