// NGX filing, printed pp. 4, 5 and 8. Each source figure is in ₦ thousands.
export const refineryFilingUrl =
  'https://doclib.ngxgroup.com/Financial_NewsDocs/DPRP_-_3RD_QUARTER_2026_UNAUDITED_FINANCIAL_STATEMENTS.pdf';

export const refineryFigures = {
  revenue: 30_738_629_798,
  previousRevenue: 14_178_108_551,
  netProfit: 6_460_963_125,
  previousNetProfit: -180_804_731,
  operatingCashFlow: 4_279_133_832,
  previousOperatingCashFlow: 669_853_757,
  cash: 8_784_946_731,
  receivables: 3_861_823_762,
  currentAssets: 15_315_322_631,
  currentLiabilities: 6_135_968_442,
  currentBorrowings: 1_350_209_813,
  nonCurrentBorrowings: 6_644_609_947,
} as const;

export const refineryEvidence = [
  ['revenue', 'Revenue', 4, '9 months ended 30 Sep 2026'],
  ['previousRevenue', 'Revenue', 4, '9 months ended 30 Sep 2025'],
  ['netProfit', 'Profit/(loss) for the period', 4, '9 months ended 30 Sep 2026'],
  ['previousNetProfit', 'Profit/(loss) for the period', 4, '9 months ended 30 Sep 2025'],
  ['operatingCashFlow', 'Net cash generated from operating activities', 8, '9 months ended 30 Sep 2026'],
  ['previousOperatingCashFlow', 'Net cash generated from operating activities', 8, '9 months ended 30 Sep 2025'],
  ['cash', 'Cash and cash equivalents', 5, 'As at 30 Sep 2026'],
  ['receivables', 'Trade and other receivables', 5, 'As at 30 Sep 2026'],
  ['currentAssets', 'Current assets subtotal', 5, 'As at 30 Sep 2026'],
  ['currentLiabilities', 'Current liabilities subtotal', 5, 'As at 30 Sep 2026'],
  ['currentBorrowings', 'Borrowings — current liabilities', 5, 'As at 30 Sep 2026'],
  ['nonCurrentBorrowings', 'Borrowings — non-current liabilities', 5, 'As at 30 Sep 2026'],
] as const satisfies readonly (readonly [keyof typeof refineryFigures, string, number, string])[];

export function refineryPageUrl(printedPage: number) {
  // PDF viewers count the cover as page 1.
  return `${refineryFilingUrl}#page=${printedPage + 1}`;
}

export function refinerySnapshot(f: typeof refineryFigures = refineryFigures) {
  return {
    revenueGrowth: f.revenue / f.previousRevenue - 1,
    netMargin: f.netProfit / f.revenue,
    previousNetMargin: f.previousNetProfit / f.previousRevenue,
    cashConversion: f.operatingCashFlow / f.netProfit,
    currentRatio: f.currentAssets / f.currentLiabilities,
    previousOperatingCashFlow: f.previousOperatingCashFlow,
    borrowings: f.currentBorrowings + f.nonCurrentBorrowings,
  };
}
