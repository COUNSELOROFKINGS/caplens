import {
  refineryFilingUrl,
  refineryFigures,
  refineryPageUrl,
  refinerySnapshot,
} from '../data/dangoteRefinery';
import {
  formatMultiple,
  formatNairaCompact,
  formatNairaFull,
  formatPercent,
} from './format';
import { normalizeCompanyQuery } from './companySearch';
import { COMPANY_DIRECTORY } from '../data/companyDirectory';
import {
  Q3_2026_PERIOD,
  verifiedFY2025Filings,
  verifiedH1Interims,
  verifiedInterims,
  verifiedOtherInterims,
  verifiedQ1Interims,
  type VerifiedInterim,
  type VerifiedUnit,
} from '../data/verifiedInterims';
import ngxFilings from '../data/ngxFilings.json';
import { latestExchangeStatements, type ExchangeRecord } from './ngxCatalog';
import { buildRiskOverview, type OverviewObservation, type RiskOverviewResult } from './riskOverview';

export type LensId = 'learner' | 'creditor' | 'shareholder';

export interface FilingMetric {
  label: string;
  value: string;
  note?: string;
  sourceUrl?: string;
}

export interface FilingAnalysis {
  metrics: FilingMetric[];
  comparisons?: FilingComparison[];
  overview?: RiskOverviewResult;
  points: Record<LensId, string[]>;
  note: string;
}

export interface FilingComparison {
  label: string;
  current: string;
  previous: string;
  change: string;
  direction: 'up' | 'down' | 'flat';
  sourceUrl: string;
  note: string;
}

export interface FilingDocument {
  id: string;
  title: string;
  period: string;
  year: number;
  kind: 'Annual report' | 'Interim report' | 'Press release' | 'Financial statement';
  status: string;
  url: string;
  analysis?: FilingAnalysis;
}

export function verifiedFilingAnalysis(filing: FilingDocument): FilingAnalysis | undefined {
  const analysis = filing.analysis;
  const citesThisPdf = (sourceUrl?: string) => {
    const prefix = `${filing.url.split('#')[0]}#page=`;
    return sourceUrl?.startsWith(prefix) && /^[1-9]\d*$/.test(sourceUrl.slice(prefix.length));
  };
  if (analysis?.metrics.length && analysis.metrics.every(({ sourceUrl }) => citesThisPdf(sourceUrl)) &&
      (analysis.comparisons ?? []).every(({ sourceUrl }) => citesThisPdf(sourceUrl))) return analysis;
}

export interface CompanyFilingCatalog {
  company: string;
  aliases: readonly string[];
  officialPageUrl: string;
  pageLabel: string;
  catalogNote: string;
  filings: readonly FilingDocument[];
}

// UBA FY2024 audited consolidated statements (Group column, ₦ millions).
const uba2024 = {
  netInterestIncome: 1_530_787,
  profitBeforeTax: 803_726,
  profitAfterTax: 766_568,
  assets: 30_323_355,
  customerDeposits: 21_894_689,
  bankDeposits: 2_756_472,
  equity: 3_418_639,
} as const;
const ubaMoney = (value: number) => formatNairaCompact(value * 1_000_000);
const uba2024Pdf = 'https://www.ubagroup.com/wp-content/uploads/2025/04/UBA-2024-AR-Reviewed-13042025.pdf';

const ubaAnnual2024Analysis: FilingAnalysis = {
  metrics: ([
    ['Net interest income', uba2024.netInterestIncome, 84],
    ['Profit before tax', uba2024.profitBeforeTax, 84],
    ['Profit after tax', uba2024.profitAfterTax, 84],
    ['Total assets', uba2024.assets, 85],
    ['Deposits from customers', uba2024.customerDeposits, 85],
    ['Total equity', uba2024.equity, 85],
  ] as const).map(([label, millions, page]) => ({
    label, value: ubaMoney(millions),
    note: `Audited Group column · ${page === 84 ? 'Year ended' : 'As at'} 31 Dec 2024 · ${formatNairaFull(millions * 1_000_000)}`,
    sourceUrl: `${uba2024Pdf}#page=${page}`,
  })),
  overview: buildRiskOverview({
    profit: { current: uba2024.profitAfterTax },
    equity: { current: uba2024.equity },
  }),
  points: {
    learner: [
      `The group earned ${ubaMoney(uba2024.netInterestIncome)} after interest expenses. Net interest income is not the same as gross earnings or final profit.`,
      `After other income, expenses and taxes, the group reported ${ubaMoney(uba2024.profitAfterTax)} in profit after tax.`,
      `The group reports ${ubaMoney(uba2024.customerDeposits)} in deposits from customers and ${ubaMoney(uba2024.bankDeposits)} separately in deposits from banks.`,
    ],
    creditor: [
      `Customer deposits of ${ubaMoney(uba2024.customerDeposits)} and deposits from banks of ${ubaMoney(uba2024.bankDeposits)} are separate funding lines. Accounting equity is not the same as regulatory capital.`,
      `Profit after tax of ${ubaMoney(uba2024.profitAfterTax)} is not operating cash flow or debt-service cover.`,
      'Before lending, check NPL ratio, capital adequacy, liquidity coverage, debt maturities and any secured borrowings in the annual report.',
    ],
    shareholder: [
      `Total group profit was ${ubaMoney(uba2024.profitAfterTax)} and total equity was ${ubaMoney(uba2024.equity)}. Both include non-controlling interests.`,
      'One year of closing equity is not enough for a reliable return-on-equity trend; compare prior years.',
      'Before buying equity, check earnings per share, dividend per share, book value, NPLs, capital adequacy and dilution.',
    ],
  },
  note: 'Audited FY2024 consolidated Group figures, not the standalone Bank column. Source: UBA annual report, pp. 84–85. The notes and regulatory disclosures are needed for a fuller assessment.',
};

const refinery = refinerySnapshot();

const dangoteRefineryAnalysis: FilingAnalysis = {
  metrics: [
    { label: 'Revenue', value: formatNairaCompact(refineryFigures.revenue * 1_000), note: 'Company · Nine months ended 30 Sep 2026', sourceUrl: refineryPageUrl(4) },
    { label: 'Profit after tax', value: formatNairaCompact(refineryFigures.netProfit * 1_000), note: 'Company · Nine months ended 30 Sep 2026', sourceUrl: refineryPageUrl(4) },
    { label: 'Operating cash flow', value: formatNairaCompact(refineryFigures.operatingCashFlow * 1_000), note: 'Company · Nine months ended 30 Sep 2026', sourceUrl: refineryPageUrl(8) },
    { label: 'Borrowings', value: formatNairaCompact(refinery.borrowings * 1_000), note: 'Company · Calculated: current + non-current, as at 30 Sep 2026', sourceUrl: refineryPageUrl(5) },
    { label: 'Net margin', value: formatPercent(refinery.netMargin), note: 'Company · Nine months ended 30 Sep 2026 · Calculated: profit after tax ÷ revenue', sourceUrl: refineryPageUrl(4) },
    { label: 'Current ratio', value: formatMultiple(refinery.currentRatio, 2), note: 'Company · As at 30 Sep 2026 · Calculated: current assets ÷ current liabilities', sourceUrl: refineryPageUrl(5) },
  ],
  overview: buildRiskOverview({
    revenue: { current: refineryFigures.revenue, prior: refineryFigures.previousRevenue },
    profit: { current: refineryFigures.netProfit, prior: refineryFigures.previousNetProfit },
    operatingCashFlow: { current: refineryFigures.operatingCashFlow, prior: refineryFigures.previousOperatingCashFlow },
    cash: { current: refineryFigures.cash },
    borrowings: { current: refinery.borrowings },
    currentRatio: { current: refinery.currentRatio },
  }),
  points: {
    learner: [
      'Revenue rose 116.8% in naira against the same nine months in 2025.',
      'Net margin moved from −1.3% to 21.0%: the refinery went from a loss to reporting about ₦21 of profit per ₦100 of revenue.',
      'Operating cash flow was 66% of reported profit; rising receivables absorbed cash during the period.',
      'At 30 September 2026, current assets were 2.50× current liabilities — a balance-sheet snapshot, not proof of repayment capacity.',
    ],
    creditor: [
      'Operating cash flow of ₦4.28tn was 66% of reported profit; check why cash conversion was below 100%.',
      'Borrowings of ₦7.99tn are about 1.9× nine-month operating cash flow. Check maturity, interest and security before relying on this.',
      'Current assets cover current liabilities 2.50×, but inventory and receivable quality matter; receivables absorbed cash in the period.',
      'The filing is a nine-month snapshot. Ask for full-year cash flow, debt-service schedule and covenant headroom.',
    ],
    shareholder: [
      'Profit after tax was ₦6.46tn on ₦30.74tn revenue (21.0% net margin), up from a loss in the comparable period.',
      'Cash conversion of 66% means profit is not fully matched by operating cash flow; watch working-capital swings.',
      'Borrowings of ₦7.99tn make leverage a key equity risk. Check interest cover, covenants and refinancing.',
      'Before valuing equity, get full-year accounts, equity book value, earnings per share, dividends and capex plans.',
    ],
  },
  note: 'Built from the 12 manually transcribed values on the cited CapLens walkthrough. Nine-month period; not a full-year assessment and not an overall risk score.',
};

function verifiedMoney(value: number, unit: VerifiedUnit): { display: string; exact: string } {
  if (unit === 'USD-millions') {
    return {
      display: `US$${value.toLocaleString('en-US', { maximumFractionDigits: 1 })}m`,
      exact: `US$${value.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} million`,
    };
  }
  const naira = value * (unit === 'NGN-thousands' ? 1_000 : 1_000_000);
  return { display: formatNairaCompact(naira), exact: formatNairaFull(naira) };
}

function interimAnalysis(filing: VerifiedInterim): FilingAnalysis {
  const scope = filing.scope ?? 'Group';
  const period = filing.period ?? Q3_2026_PERIOD;
  const auditBasis = filing.auditBasis ?? (filing.audited ? 'audited' : 'unaudited');
  const basisDescription = auditBasis === 'audited'
    ? 'audited'
    : auditBasis === 'unaudited'
      ? 'unaudited'
      : 'filed annual statements (auditor’s report not included in the catalog PDF; audit status not confirmed)';
  const isBalanceBasis = (basis: string) =>
    basis === 'As at 31 Dec' || basis === 'As at 30 Sep' || basis === 'As at 30 Jun' || basis === 'As at 31 Mar';
  const isPerShareBasis = (basis: string) => basis === '₦ per share';
  const revenueLine = filing.lines[0];
  const profitLine = filing.lines.find(([label]) =>
    ['Profit for the period', 'Profit after tax', 'Profit after taxation', 'Profit/(loss) for the period'].includes(label),
  ) ?? filing.lines[1];
  const depositsLine = filing.lines.find(([label]) =>
    ['Deposits from customers', 'Customers’ deposits'].includes(label),
  );
  const operatingCashFlowLine = filing.lines.find(([label]) =>
    ['Operating cash flow', 'Post-tax operating cash flow', 'Net cash generated from operating activities'].includes(label),
  );
  const currentProfit = verifiedMoney(profitLine[1], filing.unit).display;
  const priorResult = verifiedMoney(filing.priorProfit, filing.unit).display;
  let profitComparison: string;
  if (filing.priorProfit > 0) {
    const growth = profitLine[1] / filing.priorProfit - 1;
    const change = `${formatPercent(Math.abs(growth))} ${growth < 0 ? 'lower' : 'higher'}`;
    profitComparison = `${scope} profit was ${currentProfit}, ${change} than ${priorResult} for ${period.priorFlowPhrase} (PDF p. ${profitLine[2]}).`;
  } else if (filing.priorProfit < 0 && profitLine[1] >= 0) {
    profitComparison = `${scope} reported a profit of ${currentProfit}, compared with a loss of ${verifiedMoney(Math.abs(filing.priorProfit), filing.unit).display} for ${period.priorFlowPhrase} (PDF p. ${profitLine[2]}).`;
  } else if (filing.priorProfit < 0) {
    profitComparison = `${scope} reported a loss of ${verifiedMoney(Math.abs(profitLine[1]), filing.unit).display}, compared with a loss of ${verifiedMoney(Math.abs(filing.priorProfit), filing.unit).display} for ${period.priorFlowPhrase} (PDF p. ${profitLine[2]}).`;
  } else {
    profitComparison = `${scope} profit was ${currentProfit}, compared with break-even for ${period.priorFlowPhrase} (PDF p. ${profitLine[2]}).`;
  }
  const bank = filing.kind === 'bank';
  const comparisons: FilingComparison[] = [];
  for (const [label, value, page, basis, priorValue] of filing.lines) {
    if (priorValue === undefined) continue;
    const format = (number: number) =>
      isPerShareBasis(basis)
        ? `${number < 0 ? '−' : ''}₦${Math.abs(number).toFixed(2)}`
        : verifiedMoney(number, filing.unit).display;
    const delta = priorValue === 0 ? 0 : (value - priorValue) / Math.abs(priorValue);
    const isEarnings = label === profitLine[0] || isPerShareBasis(basis);
    const change = !isEarnings && priorValue < 0 && value >= 0
      ? 'Negative to non-negative'
      : !isEarnings && priorValue >= 0 && value < 0
        ? 'Turned negative'
      : isEarnings && priorValue < 0 && value >= 0
      ? 'Loss to profit'
      : isEarnings && priorValue >= 0 && value < 0
        ? 'Profit to loss'
        : isEarnings && priorValue < 0 && value < priorValue
          ? 'Loss widened'
          : isEarnings && priorValue < 0 && value > priorValue
            ? 'Loss narrowed'
            : `${delta > 0 ? '+' : delta < 0 ? '−' : ''}${formatPercent(Math.abs(delta))}`;
    const direction = priorValue < 0 && value >= 0
      ? 'up'
      : priorValue >= 0 && value < 0
        ? 'down'
        : delta > 0.0005 ? 'up' : delta < -0.0005 ? 'down' : 'flat';
    comparisons.push({
      label,
      current: format(value),
      previous: format(priorValue),
      change,
      direction,
      sourceUrl: `${filing.url}#page=${page}`,
      note: `${scope} · ${isBalanceBasis(basis)
        ? period.balanceComparison
        : isPerShareBasis(basis)
          ? `${period.flowComparison} · ₦ per share`
          : period.flowComparison}`,
    });
  }
  const observations = new Map<string, OverviewObservation>();
  for (const [label, value, , , priorValue] of filing.lines) {
    observations.set(label, { current: value, prior: priorValue });
  }
  const verified = (...labels: string[]): OverviewObservation | undefined => {
    for (const label of labels) {
      const observation = observations.get(label);
      if (observation) return observation;
    }
  };
  return {
    metrics: filing.lines.map(([label, value, page, basis]) => ({
      label,
      value: isPerShareBasis(basis) ? `₦${value.toFixed(2)}` : verifiedMoney(value, filing.unit).display,
      note: isPerShareBasis(basis)
        ? `${scope} · ${period.flowPhrase} · naira per share`
        : `${scope} · ${isBalanceBasis(basis) ? period.balanceCurrent : period.flowPhrase} · ${verifiedMoney(value, filing.unit).exact}`,
      sourceUrl: `${filing.url}#page=${page}`,
    })),
    comparisons,
    overview: buildRiskOverview({
      revenue: verified('Revenue', 'Insurance revenue'),
      profit: verified('Profit for the period', 'Profit after tax', 'Profit after taxation', 'Profit/(loss) for the period'),
      operatingCashFlow: verified('Operating cash flow', 'Post-tax operating cash flow', 'Net cash generated from operating activities'),
      borrowings: verified('Borrowings', 'Interest-bearing loans and borrowings', 'Total borrowings'),
      cash: verified('Cash and cash equivalents', 'Cash and cash equivalents (balance sheet)', 'Cash and short-term deposits', 'Cash and cash equivalents (excl. restricted cash)'),
      equity: verified('Total equity'),
    }),
    points: {
      learner: [profitComparison, bank
        ? `Net interest income was ${verifiedMoney(revenueLine[1], filing.unit).display}; this is interest income less interest expense, not profit.`
        : period.id === 'FY-2025'
          ? `Profit for the period was ${formatPercent(profitLine[1] / revenueLine[1])} of revenue for the ${period.flowPhrase}.`
          : `Profit for the period was ${formatPercent(profitLine[1] / revenueLine[1])} of revenue. This is a ${period.marginLabel} margin, not a full-year result.`],
      creditor: [bank
        ? `The balance sheet reports ${verifiedMoney((depositsLine ?? filing.lines[3])[1], filing.unit).display} in customer deposits. Also check regulatory capital, liquidity and impaired loans before assessing repayment.`
        : operatingCashFlowLine
          ? `Operating cash flow was ${verifiedMoney(operatingCashFlowLine[1], filing.unit).display}. Check the debt and lease maturity schedules before drawing conclusions about repayment.`
          : 'Operating cash flow is not in this verified snapshot. Read the cash-flow statement and borrowings before drawing conclusions about repayment.'],
      shareholder: [profitComparison, 'Compare earnings attributable to owners, per-share results, and dividends over multiple periods before drawing a valuation conclusion.'],
    },
    note: `${filing.note ? `${filing.note} ` : ''}Manually checked against the ${basisDescription} ${scope === 'Group' ? 'consolidated Group' : 'Company'} figures in the NGX filing. This snapshot does not assess legal risk or issue an investment verdict.`,
  };
}

function attachVerifiedAnalysis(document: FilingDocument, evidence: VerifiedInterim): FilingDocument {
  return {
    ...document,
    status: evidence.statusLabel ?? (evidence.audited ? 'Audited · NGX PDF' : 'Unaudited · NGX PDF'),
    analysis: interimAnalysis(evidence),
  };
}

function latestFour(
  prefix: string,
  origin: string,
  paths: readonly [string, string, string, string],
  evidence: VerifiedInterim,
  h1Evidence?: VerifiedInterim,
  q1Evidence?: VerifiedInterim,
  fyEvidence?: VerifiedInterim,
): FilingDocument[] {
  const periods = [
    ['2026-09', 'Nine months ended 30 Sep 2026', 2026],
    ['2026-06', 'Six months ended 30 Jun 2026', 2026],
    ['2026-03', 'Quarter ended 31 Mar 2026', 2026],
    ['2025-12', 'Year ended 31 Dec 2025', 2025],
  ] as const;
  return periods.map(([date, period, year], index) => {
    const verifiedEvidence = index === 0 ? evidence : index === 1 ? h1Evidence : index === 2 ? q1Evidence : fyEvidence;
    const evidenceStatus = verifiedEvidence?.statusLabel
      ?? (verifiedEvidence?.audited ? 'Audited · NGX PDF' : 'Unaudited · NGX PDF');
    return {
      id: `${prefix}-${date}`,
      title: `${period} financial statements`,
      period,
      year,
      kind: index === 3 ? 'Annual report' : 'Interim report',
      status: verifiedEvidence ? evidenceStatus : 'Official PDF',
      url: verifiedEvidence?.url ?? `${origin}/wp-content/uploads/${paths[index]}`,
      analysis: verifiedEvidence ? interimAnalysis(verifiedEvidence) : undefined,
    };
  });
}

export const COMPANY_FILINGS: readonly CompanyFilingCatalog[] = [
  {
    company: 'MTN Nigeria Communications Plc',
    aliases: ['MTNN', 'MTN Nigeria'],
    officialPageUrl: 'https://www.mtn.ng/investors/financial-reporting/',
    pageLabel: 'MTN Nigeria investor relations',
    catalogNote: 'Four most recent reporting periods in the issuer archive checked 17 December 2026. This is a saved catalog, not a live search.',
    filings: latestFour('mtnn', 'https://www.mtn.ng', [
      '2026/10/MTN-Nigeria-Q3-2026-Financial-Statements.pdf',
      '2026/07/MTN-Nigeria-H1-2026-Financial-Statements.pdf',
      '2026/04/MTN-Nigeria-Q1-2026-Unaudited-Financial-Statements.pdf',
      '2026/02/MTN-Nigeria-FY-2025-Audited-Financial-Statements.pdf',
    ], verifiedInterims.MTNN, verifiedH1Interims.MTNN, verifiedQ1Interims.MTNN, verifiedFY2025Filings.MTNN),
  },
  {
    company: 'Dangote Cement Plc',
    aliases: ['DANGCEM', 'Dangote Cement'],
    officialPageUrl: 'https://cement.dangote.com/results-and-presentation-for-shares/',
    pageLabel: 'Dangote Cement results archive',
    catalogNote: 'Four most recent reporting periods in the issuer archive checked 17 December 2026. These are Dangote Cement accounts, not the refinery’s.',
    filings: latestFour('dangcem', 'https://cement.dangote.com', [
      '2026/10/Dangote-Cement-Plc-Q3-Interim-Financial-Statements.pdf',
      '2026/08/Dangote-Cement-Plc-Q2-2026-Account.pdf',
      '2026/04/Dangote-Cement-Q1-2026-Accounts.pdf',
      '2026/03/Dangote-Cement-Plc-Full-Year-2025-Accounts-1.pdf',
    ], verifiedInterims.DANGCEM, verifiedH1Interims.DANGCEM, verifiedQ1Interims.DANGCEM, verifiedFY2025Filings.DANGCEM),
  },
  {
    company: 'United Bank for Africa Plc',
    aliases: ['UBA', 'United Bank for Africa', 'United Bank of Africa', 'United Bank of Africa Plc'],
    officialPageUrl: 'https://www.ubagroup.com/investors/financial-reports/',
    pageLabel: 'UBA Investor Relations — Financial Reports',
    catalogNote:
      'Catalog of official UBA filings shown on its Financial Reports page: annual reports 2020–2025 and selected interim releases. UBA Group and the bank are reported in the same documents; check which column you are reading.',
    filings: [
      {
        id: 'uba-2025-annual',
        title: 'UBA PLC 2025 Annual Report and Accounts',
        period: 'Year ended 31 Dec 2025',
        year: 2025,
        kind: 'Annual report',
        status: 'Official PDF',
        url: 'https://www.ubagroup.com/wp-content/uploads/2026/05/UBA-PLC-2025-Annual-Report.pdf',
      },
      {
        id: 'uba-2024-annual',
        title: 'UBA PLC 2024 Annual Report and Accounts',
        period: 'Year ended 31 Dec 2024',
        year: 2024,
        kind: 'Annual report',
        status: 'Official PDF',
        url: uba2024Pdf,
        analysis: ubaAnnual2024Analysis,
      },
      {
        id: 'uba-2023-annual',
        title: 'UBA PLC 2023 Annual Report and Accounts',
        period: 'Year ended 31 Dec 2023',
        year: 2023,
        kind: 'Annual report',
        status: 'Official PDF',
        url: 'https://www.ubagroup.com/wp-content/uploads/2026/06/2023-UBA-Group-Audited-Financial-Statements.pdf',
      },
      {
        id: 'uba-2022-annual',
        title: 'UBA PLC 2022 Annual Report and Accounts',
        period: 'Year ended 31 Dec 2022',
        year: 2022,
        kind: 'Annual report',
        status: 'Official PDF',
        url: 'https://www.ubagroup.com/wp-content/uploads/2023/04/UBA-ANNUAL-REPORT-ACCOUNTS-2022.pdf',
      },
      {
        id: 'uba-2021-annual',
        title: 'UBA PLC 2021 Annual Report and Accounts — English',
        period: 'Year ended 31 Dec 2021',
        year: 2021,
        kind: 'Annual report',
        status: 'Official PDF',
        url: 'https://www.ubagroup.com/wp-content/uploads/2022/10/UBA-2021-Annual-Report-English.pdf',
      },
      {
        id: 'uba-2020-annual',
        title: 'UBA PLC 2020 Annual Report and Accounts',
        period: 'Year ended 31 Dec 2020',
        year: 2020,
        kind: 'Annual report',
        status: 'Official PDF',
        url: 'https://www.ubagroup.com/wp-content/uploads/2021/08/UBA-Plc-2020-Annual-Report-and-Accounts-English.pdf',
      },
      {
        id: 'uba-q1-2026',
        title: 'UBA Plc Q1 2026 Financial Statement',
        period: 'Quarter ended 31 Mar 2026',
        year: 2026,
        kind: 'Interim report',
        status: 'Official PDF',
        url: 'https://www.ubagroup.com/wp-content/uploads/2026/09/UBA-Financial-Statements-Q1-2026_25042026.pdf',
      },
      {
        id: 'uba-q3-2025',
        title: 'UBA Plc Unaudited Q3 2025 Financial Statement',
        period: 'Nine months ended 30 Sep 2025',
        year: 2025,
        kind: 'Interim report',
        status: 'Official PDF',
        url: 'https://www.ubagroup.com/wp-content/uploads/2026/01/FinancialStatementFull-1.pdf',
      },
      {
        id: 'uba-h1-2025',
        title: 'UBA PLC Audited 2025 Half Year Results',
        period: 'Six months ended 30 Jun 2025',
        year: 2025,
        kind: 'Interim report',
        status: 'Official PDF',
        url: 'https://www.ubagroup.com/wp-content/uploads/2025/09/uba_Half-Year-AR-2025-7.pdf',
      },
      {
        id: 'uba-q1-2025',
        title: 'UBA PLC Unaudited Q1 2025 Financial Statements',
        period: 'Quarter ended 31 Mar 2025',
        year: 2025,
        kind: 'Interim report',
        status: 'Official PDF',
        url: 'https://www.ubagroup.com/wp-content/uploads/2025/04/FinancialStatementFull.pdf',
      },
      {
        id: 'uba-q3-2024',
        title: 'UBA PLC Unaudited Q3 2024 Financial Statements',
        period: 'Nine months ended 30 Sep 2024',
        year: 2024,
        kind: 'Interim report',
        status: 'Official PDF',
        url: 'https://www.ubagroup.com/wp-content/uploads/2025/04/UBA-Plc-Q3-2024-Unaudited-Financial-Statements-1.pdf',
      },
      {
        id: 'uba-h1-2024',
        title: 'UBA PLC Audited 2024 Half Year Results',
        period: 'Six months ended 30 Jun 2024',
        year: 2024,
        kind: 'Interim report',
        status: 'Official PDF',
        url: 'https://www.ubagroup.com/wp-content/uploads/2025/04/UBA-Plc-Audited-2024-Half-Year-Results.pdf',
      },
      {
        id: 'uba-q1-2024',
        title: 'UBA Q1 2024 Financial Statements',
        period: 'Quarter ended 31 Mar 2024',
        year: 2024,
        kind: 'Interim report',
        status: 'Official PDF',
        url: 'https://www.ubagroup.com/wp-content/uploads/2025/04/UBA-Financial-Statements-Q1-2024.pdf',
      },
      {
        id: 'uba-fy2023-results',
        title: 'UBA PLC FY2023 Audited Results Earnings Press Release',
        period: 'Year ended 31 Dec 2023',
        year: 2023,
        kind: 'Press release',
        status: 'Official PDF',
        url: 'https://www.ubagroup.com/wp-content/uploads/2025/04/UBA-Plc-FY2023-Audited-Results-Earnings-Press-Release_TA.pdf',
      },
    ],
  },
  {
    company: 'Dangote Petroleum Refinery and Petrochemicals FZE',
    aliases: ['Dangote Refinery', 'Dangote Petroleum Refinery'],
    officialPageUrl: refineryFilingUrl,
    pageLabel: 'NGX filing — nine months ended 30 September 2026',
    catalogNote:
      'This catalog currently contains one official NGX filing for Dangote Petroleum Refinery and Petrochemicals FZE. Other Dangote group companies publish separate accounts.',
    filings: [
      {
        id: 'dangote-refinery-9m-2026',
        title: 'Unaudited interim financial statements — nine months ended 30 September 2026',
        period: 'Nine months ended 30 Sep 2026',
        year: 2026,
        kind: 'Interim report',
        status: 'Unaudited',
        url: refineryFilingUrl,
        analysis: dangoteRefineryAnalysis,
      },
    ],
  },
];

export function findCompanyFilings(company: string): CompanyFilingCatalog | undefined {
  const query = normalizeCompanyQuery(company);
  const curated = COMPANY_FILINGS.find((catalog) =>
    [catalog.company, ...catalog.aliases].some((name) => normalizeCompanyQuery(name) === query),
  );
  // Keep the manually verified issuer archives for the refinery, Cement and MTN.
  if (curated && curated.company !== 'United Bank for Africa Plc') return curated;
  const entry = findListedCompany(curated?.company ?? company);
  if (!entry?.ticker) return curated;
  const index: Readonly<Record<string, readonly ExchangeRecord[] | undefined>> = ngxFilings.issuers;
  const records = latestExchangeStatements(index[entry.ticker] ?? []);
  if (!records.length) return curated;
  const verifiedFilings: readonly VerifiedInterim[] = [
    ...Object.values(verifiedInterims),
    ...Object.values(verifiedH1Interims),
    ...Object.values(verifiedQ1Interims),
    ...Object.values(verifiedFY2025Filings),
    ...Object.values(verifiedOtherInterims),
  ];
  const filings = records.map(({ date: _date, ...record }, i) => {
    const document = { ...record, id: `${entry.ticker}-ngx-${i}` };
    const filingEvidence = verifiedFilings.find(({ url }) => url === record.url);
    return filingEvidence ? attachVerifiedAnalysis(document, filingEvidence) : document;
  });
  const exchangeNote = `${records.length} recent statement${records.length === 1 ? '' : 's'} found in the NGX snapshot checked ${ngxFilings.asOf}. Exchange update dates are not reporting dates.`;
  if (curated) return {
    ...curated,
    catalogNote: `${exchangeNote} The issuer archive is also listed below.`,
    filings: [...filings, ...curated.filings],
  };
  return {
    company: entry.name,
    aliases: [entry.ticker],
    officialPageUrl: findExchangeProfile(entry.ticker)!,
    pageLabel: 'Nigerian Exchange issuer profile',
    catalogNote: exchangeNote,
    filings,
  };
}

function findListedCompany(company: string) {
  const query = normalizeCompanyQuery(company);
  if (!query) return undefined;
  return COMPANY_DIRECTORY.find(({ name, ticker }) =>
    ticker && (normalizeCompanyQuery(name) === query || normalizeCompanyQuery(ticker) === query),
  );
}

export function findExchangeProfile(company: string): string | undefined {
  const entry = findListedCompany(company);
  return entry?.ticker
    ? `https://ngxgroup.com/exchange/data/company-profile/?directory=companydirectory&symbol=${encodeURIComponent(entry.ticker)}`
    : undefined;
}
