import {
  formatMultiple,
  formatNairaCompact,
  formatPercent,
} from './format';
import type {
  AssessmentInput,
  AssessmentResult,
  FinancialDimensionResult,
  FinancialInputs,
  FinancialRatios,
  Flag,
  LegalAnswer,
  LegalAreaId,
  LegalAreaResult,
  LegalQuestionResult,
  RiskBand,
  Verdict,
  VerdictId,
} from './types';

/**
 * Illustrative bands for a 0–100 exposure score, where a higher score means
 * greater risk. Thresholds are a product starting point, not a calibrated model.
 */
export const RISK_BANDS: readonly RiskBand[] = [
  {
    label: 'Low',
    tone: 'low',
    min: 0,
    max: 39,
    summary: 'Contained. Standard diligence and documentation should be enough.',
  },
  {
    label: 'Moderate',
    tone: 'moderate',
    min: 40,
    max: 64,
    summary: 'Some items need attention before money moves.',
  },
  {
    label: 'Elevated',
    tone: 'elevated',
    min: 65,
    max: 84,
    summary: 'Material risks. Clear the red flags before committing capital.',
  },
  {
    label: 'High',
    tone: 'high',
    min: 85,
    max: 100,
    summary: 'Severe risk on current evidence. Not recommended without major change.',
  },
] as const;

/**
 * Transparent, illustrative scoring policy. It exists so every number on the
 * report can be traced and unit-tested; it is NOT a calibrated credit or legal
 * model and must not be used for real investment decisions.
 */
export const ASSESSMENT_POLICY = {
  financialWeight: 0.6,
  legalWeight: 0.4,
  financialDimensionWeight: 0.2,
  legalAnswerScores: { yes: 0, unsure: 75, no: 100 },
} as const;

export interface LegalAreaDefinition {
  id: LegalAreaId;
  label: string;
  weight: number;
  description: string;
}

export interface LegalQuestionDefinition {
  id: string;
  areaId: LegalAreaId;
  prompt: string;
  hint: string;
  flagTitle: string;
  action: string;
  blocker?: boolean;
}

export const LEGAL_AREAS: readonly LegalAreaDefinition[] = [
  {
    id: 'ownership',
    label: 'Ownership & corporate standing',
    weight: 0.2,
    description: 'Who owns the company and who has authority to act or borrow for it.',
  },
  {
    id: 'contracts',
    label: 'Contracts & revenue quality',
    weight: 0.2,
    description: 'Whether the revenue is backed by enforceable customer and supplier contracts.',
  },
  {
    id: 'security',
    label: 'Security & asset title',
    weight: 0.15,
    description: 'Whether key assets are owned by the company and can secure the investment.',
  },
  {
    id: 'litigation',
    label: 'Litigation & disputes',
    weight: 0.15,
    description: 'Court claims, judgments, insolvency signs and contingent liabilities.',
  },
  {
    id: 'regulatory',
    label: 'Regulatory & sector licences',
    weight: 0.15,
    description: 'Operating licences, sector rules, environmental and FX compliance.',
  },
  {
    id: 'tax',
    label: 'Tax & statutory compliance',
    weight: 0.1,
    description: 'Tax filings, arrears, payroll remittances and statutory obligations.',
  },
  {
    id: 'governance',
    label: 'Governance & related parties',
    weight: 0.05,
    description: 'Related-party dealings, signing controls and conflict safeguards.',
  },
] as const;

export const LEGAL_QUESTIONS: readonly LegalQuestionDefinition[] = [
  {
    id: 'OWN-1',
    areaId: 'ownership',
    prompt: 'Company registration and ownership are verified in the public registry.',
    hint: 'Check: incorporation certificate, current status report, share register.',
    flagTitle: 'Company registration or ownership is unverified.',
    action: 'Obtain a current company status report, share register and ownership chart.',
    blocker: true,
  },
  {
    id: 'OWN-2',
    areaId: 'ownership',
    prompt: 'Board or shareholder approval for this investment or borrowing is documented.',
    hint: 'Check: board resolution and constitutional borrowing powers.',
    flagTitle: 'Authority to borrow or issue shares is not documented.',
    action: 'Obtain a signed board or shareholder resolution approving the investment and signatories.',
  },
  {
    id: 'CON-1',
    areaId: 'contracts',
    prompt: 'Top customer and supplier contracts are written, signed and assignable.',
    hint: 'Check: signed copies of the top three customer and supplier contracts.',
    flagTitle: 'Key contracts are missing, unsigned or non-assignable.',
    action: 'Collect signed copies of the top customer and supplier contracts; confirm assignment and termination terms.',
  },
  {
    id: 'CON-2',
    areaId: 'contracts',
    prompt: 'No single customer exceeds 40% of revenue without a long-term contract.',
    hint: 'Check: revenue by customer and contract duration.',
    flagTitle: 'Revenue is concentrated in a customer without contracted protection.',
    action: 'Request revenue by customer and confirm the contract term for the largest customer.',
  },
  {
    id: 'SEC-1',
    areaId: 'security',
    prompt: 'Land, equipment and other key assets have clear title in the company name.',
    hint: 'Check: land registry search, asset register, purchase documents.',
    flagTitle: 'Title to key assets is unclear or not held by the company.',
    action: 'Obtain title documents, the asset register and a land and charge registry search.',
    blocker: true,
  },
  {
    id: 'SEC-2',
    areaId: 'security',
    prompt: 'Security or charges can be registered and are not already pledged elsewhere.',
    hint: 'Check: charge registry search and existing loan agreements.',
    flagTitle: 'Collateral may already be pledged or cannot be perfected.',
    action: 'Run a charge registry search and confirm in writing which assets are free to secure the investment.',
  },
  {
    id: 'LIT-1',
    areaId: 'litigation',
    prompt: 'Court and insolvency searches show no material undisclosed litigation or judgments.',
    hint: 'Check: court search, credit bureau and insolvency search.',
    flagTitle: 'Material litigation, judgment or insolvency risk is undisclosed or unverified.',
    action: 'Commission current court and insolvency searches and obtain a written disclosure of all disputes.',
    blocker: true,
  },
  {
    id: 'LIT-2',
    areaId: 'litigation',
    prompt: 'Contingent liabilities such as guarantees and disputes are disclosed and quantified.',
    hint: 'Check: notes to the accounts and board disclosures.',
    flagTitle: 'Contingent liabilities are not quantified.',
    action: 'Ask management for a schedule of guarantees, disputes and contingent liabilities with amounts.',
  },
  {
    id: 'REG-1',
    areaId: 'regulatory',
    prompt: 'All operating licences and permits required for the business are valid.',
    hint: 'Check: licence register and expiry dates.',
    flagTitle: 'A required operating licence or permit is missing, expired or unverified.',
    action: 'Obtain copies of all licences and permits and confirm they remain valid.',
    blocker: true,
  },
  {
    id: 'REG-2',
    areaId: 'regulatory',
    prompt: 'The company meets sector, environmental and FX or sanctions requirements.',
    hint: 'Check: regulator filings, environmental permit and compliance policy.',
    flagTitle: 'Sector, environmental or FX compliance is not evidenced.',
    action: 'Request compliance certificates and confirm any FX or sanctions exposure with counsel.',
  },
  {
    id: 'TAX-1',
    areaId: 'tax',
    prompt: 'Tax returns are filed and there are no material arrears or assessments.',
    hint: 'Check: tax clearance certificate and latest tax returns.',
    flagTitle: 'Tax filings or arrears are unverified or outstanding.',
    action: 'Obtain the current tax clearance certificate, latest returns and any assessment notices.',
    blocker: true,
  },
  {
    id: 'TAX-2',
    areaId: 'tax',
    prompt: 'PAYE, pension and other statutory obligations are current.',
    hint: 'Check: payroll remittance receipts and pension statements.',
    flagTitle: 'Payroll or statutory remittances may be behind.',
    action: 'Request recent PAYE and pension remittance evidence and reconcile it to payroll.',
  },
  {
    id: 'GOV-1',
    areaId: 'governance',
    prompt: 'Related-party transactions are disclosed and on arm’s-length terms.',
    hint: 'Check: related-party note, board minutes and price comparisons.',
    flagTitle: 'Related-party dealings are not demonstrated to be arm’s-length.',
    action: 'Ask for a related-party transaction schedule, board approvals and pricing evidence.',
  },
  {
    id: 'GOV-2',
    areaId: 'governance',
    prompt: 'Signing authority and bank mandates have controls beyond one person.',
    hint: 'Check: bank mandate and delegation of authority.',
    flagTitle: 'Signing authority or bank controls depend on one person.',
    action: 'Review the bank mandate and approval matrix; require dual signatories or equivalent controls.',
  },
] as const;

const VERDICTS: Record<VerdictId, Verdict> = {
  investable: {
    id: 'investable',
    label: 'Investable',
    tone: 'low',
    headline: 'The numbers and legal checks look sound.',
    summary:
      'No major red flags on the information provided. Proceed with standard due diligence and document the investment terms.',
  },
  conditional: {
    id: 'conditional',
    label: 'Investable with conditions',
    tone: 'moderate',
    headline: 'Worth pursuing — clear the red flags first.',
    summary:
      'The company is not disqualified, but the items below should be resolved and documented before you commit money.',
  },
  'evidence-needed': {
    id: 'evidence-needed',
    label: 'More evidence needed',
    tone: 'elevated',
    headline: 'Do not commit yet.',
    summary:
      'The risk score is elevated or a core legal document is unverified. Resolve the blockers and re-run the assessment before deciding.',
  },
  'not-recommended': {
    id: 'not-recommended',
    label: 'Not recommended',
    tone: 'high',
    headline: 'The risk is too high on current evidence.',
    summary:
      'The financial or legal profile shows severe risk. Only revisit if the company changes materially or provides evidence that reverses the red flags.',
  },
};

export function bandForScore(score: number): RiskBand {
  if (!Number.isFinite(score) || score < 0 || score > 100) {
    throw new RangeError(`Risk score must be between 0 and 100, received ${score}`);
  }
  const band = RISK_BANDS.find((candidate) => score >= candidate.min && score <= candidate.max);
  if (!band) throw new RangeError(`No risk band for score ${score}`);
  return band;
}

function validateInput(input: AssessmentInput): void {
  const financials = input.financials;
  if (!Number.isFinite(financials.revenue) || financials.revenue <= 0) {
    throw new RangeError('Revenue must be positive.');
  }
  if (!Number.isFinite(financials.netProfit)) {
    throw new RangeError('Net profit must be a finite number.');
  }
  if (!Number.isFinite(financials.operatingCashFlow)) {
    throw new RangeError('Operating cash flow must be a finite number.');
  }

  const nonNegative: (keyof FinancialInputs)[] = [
    'cash',
    'receivables',
    'currentAssets',
    'currentLiabilities',
    'totalDebt',
  ];
  for (const key of nonNegative) {
    const value = financials[key];
    if (!Number.isFinite(value) || value < 0) {
      throw new RangeError(`${key} cannot be negative.`);
    }
  }

  if (
    !Number.isFinite(financials.largestCustomerShare) ||
    financials.largestCustomerShare < 0 ||
    financials.largestCustomerShare > 1
  ) {
    throw new RangeError('Largest customer share must be between 0% and 100%.');
  }

  const validAnswers: readonly string[] = ['yes', 'no', 'unsure'];
  for (const [questionId, answer] of Object.entries(input.legalAnswers)) {
    if (!validAnswers.includes(answer)) {
      throw new Error(`Invalid legal answer "${String(answer)}" for ${questionId}.`);
    }
  }
}

function buildRatios(financials: FinancialInputs): FinancialRatios {
  const { revenue, netProfit, operatingCashFlow, currentAssets, currentLiabilities } = financials;
  return {
    netMargin: netProfit / revenue,
    operatingCashFlowMargin: operatingCashFlow / revenue,
    cashConversion: netProfit > 0 ? operatingCashFlow / netProfit : null,
    debtToOperatingCashFlow: operatingCashFlow > 0 ? financials.totalDebt / operatingCashFlow : null,
    currentRatio: currentLiabilities > 0 ? currentAssets / currentLiabilities : null,
    cashCover: currentLiabilities > 0 ? financials.cash / currentLiabilities : null,
    receivablesToRevenue: financials.receivables / revenue,
    largestCustomerShare: financials.largestCustomerShare,
  };
}

function scoreProfitability(
  financials: FinancialInputs,
  ratios: FinancialRatios,
): FinancialDimensionResult {
  const margin = ratios.netMargin;
  let score: number;
  let readout: string;
  let watch: string;
  let action: string;

  if (margin >= 0.15) {
    score = 15;
    readout = `Net profit of ${formatNairaCompact(financials.netProfit)} on ${formatNairaCompact(
      financials.revenue,
    )} revenue is a strong ${formatPercent(margin)} margin.`;
    watch = 'Profitability looks strong.';
    action = 'Check whether margins are sustainable and not driven by one-off items.';
  } else if (margin >= 0.08) {
    score = 35;
    readout = `Net profit of ${formatNairaCompact(financials.netProfit)} on ${formatNairaCompact(
      financials.revenue,
    )} revenue is a ${formatPercent(margin)} margin.`;
    watch = 'Profitability looks reasonable.';
    action = 'Check whether margins have been stable over the last two to three years.';
  } else if (margin >= 0.03) {
    score = 55;
    readout = `Net profit of ${formatNairaCompact(financials.netProfit)} on ${formatNairaCompact(
      financials.revenue,
    )} revenue is a thin ${formatPercent(margin)} margin — a small cost or price shock can wipe out profit.`;
    watch = 'Profit margins are thin.';
    action = 'Ask for two to three years of income statements and a margin bridge; check pricing power and one-off items.';
  } else if (margin >= 0) {
    score = 75;
    readout = `Net profit of ${formatNairaCompact(financials.netProfit)} on ${formatNairaCompact(
      financials.revenue,
    )} revenue is a ${formatPercent(margin)} margin — barely profitable.`;
    watch = 'The company is barely profitable.';
    action = 'Ask what keeps margins so low and whether costs or prices can realistically improve.';
  } else {
    score = 95;
    readout = `The company made a loss of ${formatNairaCompact(
      Math.abs(financials.netProfit),
    )} on ${formatNairaCompact(financials.revenue)} revenue (${formatPercent(margin)} margin).`;
    watch = 'The company is loss-making.';
    action = 'Ask for the path to profitability, funding runway and a breakdown of the losses.';
  }

  return {
    id: 'profitability',
    label: 'Profitability',
    weight: ASSESSMENT_POLICY.financialDimensionWeight,
    score,
    band: bandForScore(score),
    metricLabel: 'Net margin',
    metricValue: formatPercent(margin),
    readout,
    watch,
    action,
  };
}

function scoreCash(
  financials: FinancialInputs,
  ratios: FinancialRatios,
): FinancialDimensionResult {
  const ocf = financials.operatingCashFlow;
  const margin = ratios.operatingCashFlowMargin;
  const conversion = ratios.cashConversion;
  let score: number;
  let readout: string;
  let watch: string;
  let action: string;

  if (ocf <= 0) {
    score = 90;
    readout = `Operations consumed ${formatNairaCompact(
      Math.abs(ocf),
    )} (${formatPercent(Math.abs(margin))} of revenue).`;
    watch = 'Operations are consuming cash.';
    action =
      'Reconcile operating cash flow to profit and identify what is absorbing cash in working capital.';
  } else {
    const conversionText =
      conversion !== null
        ? ` That is ${formatMultiple(conversion)} reported net profit.`
        : '';
    readout = `Operations generated ${formatNairaCompact(ocf)} (${formatPercent(
      margin,
    )} of revenue).${conversionText}`;
    if (conversion !== null && margin >= 0.1 && conversion >= 0.8) {
      score = 20;
      watch = 'Cash generation looks healthy.';
      action = 'Confirm the cash is recurring and not a one-off timing benefit.';
    } else if (conversion !== null && margin >= 0.05 && conversion >= 0.6) {
      score = 40;
      watch = 'Cash generation is moderate.';
      action =
        'Check working-capital swings and whether profit is being converted into cash.';
    } else if (conversion === null && margin >= 0.1) {
      score = 45;
      watch = 'The company is cash-generative despite reporting a loss.';
      action = 'Check whether cash generation comes from operations or one-off items.';
    } else if (margin >= 0.02) {
      score = 60;
      watch = 'Cash generation is thin relative to revenue.';
      action = 'Review cash conversion and the timing of receivables and payables.';
    } else {
      score = 75;
      watch = 'Cash generation is weak.';
      action =
        'Ask for a 12-month cash-flow forecast and evidence that operations can fund debt service.';
    }
  }

  return {
    id: 'cash',
    label: 'Cash generation',
    weight: ASSESSMENT_POLICY.financialDimensionWeight,
    score,
    band: bandForScore(score),
    metricLabel: 'Operating cash flow',
    metricValue: `${formatNairaCompact(ocf)} · ${formatPercent(margin)} of revenue`,
    readout,
    watch,
    action,
  };
}

function scoreLeverage(
  financials: FinancialInputs,
  ratios: FinancialRatios,
): FinancialDimensionResult {
  const debt = financials.totalDebt;
  const cover = ratios.debtToOperatingCashFlow;
  let score: number;
  let readout: string;
  let watch: string;
  let action: string;

  if (debt <= 0) {
    score = 10;
    readout = 'The company reports no interest-bearing debt.';
    watch = 'No debt to service.';
    action = 'Confirm there are no off-balance-sheet or related-party borrowings.';
  } else if (financials.operatingCashFlow <= 0) {
    score = 90;
    readout = `Total debt of ${formatNairaCompact(
      debt,
    )} is not covered by operating cash flow, which is negative.`;
    watch = 'Debt cannot be serviced from operating cash flow.';
    action = 'Request the full debt repayment schedule, security and any shareholder support.';
  } else if (cover !== null && cover <= 1) {
    score = 20;
    readout = `Total debt of ${formatNairaCompact(debt)} is ${formatMultiple(
      cover,
    )} operating cash flow — comfortable.`;
    watch = 'Leverage looks manageable.';
    action = 'Confirm repayment dates, interest rates and covenants.';
  } else if (cover !== null && cover <= 2.5) {
    score = 40;
    readout = `Total debt of ${formatNairaCompact(debt)} is ${formatMultiple(
      cover,
    )} operating cash flow — manageable but worth monitoring.`;
    watch = 'Debt is moderate relative to cash generation.';
    action =
      'Request the debt repayment schedule, interest rates and covenants; test how higher rates would affect cover.';
  } else if (cover !== null && cover <= 4) {
    score = 65;
    readout = `Total debt of ${formatNairaCompact(debt)} is ${formatMultiple(
      cover,
    )} operating cash flow — high.`;
    watch = 'Debt is high relative to cash generation.';
    action =
      'Check repayment dates, existing security and whether cash flow can absorb higher interest.';
  } else {
    score = 85;
    readout = `Total debt of ${formatNairaCompact(debt)} is ${formatMultiple(
      cover ?? 0,
    )} operating cash flow — very high.`;
    watch = 'Debt is very high relative to cash generation.';
    action =
      'Require a credible deleveraging plan and confirm all existing security and covenants.';
  }

  return {
    id: 'leverage',
    label: 'Leverage',
    weight: ASSESSMENT_POLICY.financialDimensionWeight,
    score,
    band: bandForScore(score),
    metricLabel: 'Total debt / operating cash flow',
    metricValue:
      debt <= 0
        ? 'No debt'
        : cover !== null
          ? formatMultiple(cover)
          : 'Not covered by cash flow',
    readout,
    watch,
    action,
  };
}

function scoreLiquidity(
  financials: FinancialInputs,
  ratios: FinancialRatios,
): FinancialDimensionResult {
  const liabilities = financials.currentLiabilities;
  const currentRatio = ratios.currentRatio;
  const cashCover = ratios.cashCover;
  let score: number;
  let readout: string;
  let watch: string;
  let action: string;

  if (liabilities <= 0) {
    score = 15;
    readout = 'The company reports no material current liabilities.';
    watch = 'No short-term liquidity pressure reported.';
    action =
      'Confirm current liabilities are complete, including overdrafts and related-party balances.';
  } else {
    readout = `Current assets of ${formatNairaCompact(
      financials.currentAssets,
    )} cover current liabilities of ${formatNairaCompact(
      liabilities,
    )} ${formatMultiple(currentRatio ?? 0, 2)}; cash covers ${formatPercent(
      cashCover ?? 0,
      0,
    )} of current liabilities.`;

    if (currentRatio !== null && currentRatio >= 1.5 && (cashCover ?? 0) >= 0.25) {
      score = 20;
      watch = 'Liquidity looks comfortable.';
      action = 'Check the timing of receivables and payables within the next 12 months.';
    } else if (currentRatio !== null && currentRatio >= 1.2) {
      score = 45;
      watch = 'Liquidity is adequate but cash cover is thin.';
      action =
        'Check the working-capital cycle, receivables aging and near-term liabilities.';
    } else if (currentRatio !== null && currentRatio >= 1) {
      score = 60;
      watch = 'Liquidity is tight.';
      action =
        'Check the working-capital cycle, receivables aging and near-term liabilities.';
    } else if (currentRatio !== null && currentRatio >= 0.75) {
      score = 80;
      watch = 'Current liabilities are close to or above current assets.';
      action =
        'Request a 12-month cash-flow forecast and confirm refinancing or overdraft lines.';
    } else {
      score = 95;
      watch = 'The company may not meet short-term obligations.';
      action =
        'Request a 12-month cash-flow forecast, overdraft lines and a creditor payment plan.';
    }
  }

  return {
    id: 'liquidity',
    label: 'Liquidity',
    weight: ASSESSMENT_POLICY.financialDimensionWeight,
    score,
    band: bandForScore(score),
    metricLabel: 'Current ratio',
    metricValue:
      currentRatio !== null ? formatMultiple(currentRatio, 2) : 'No current liabilities',
    readout,
    watch,
    action,
  };
}

function scoreRevenueQuality(
  financials: FinancialInputs,
  ratios: FinancialRatios,
): FinancialDimensionResult {
  const receivablesShare = ratios.receivablesToRevenue;
  const customerShare = ratios.largestCustomerShare;
  const base = receivablesShare <= 0.15 ? 15 : receivablesShare <= 0.25 ? 35 : receivablesShare <= 0.4 ? 55 : 80;
  const concentration =
    customerShare <= 0.2 ? 0 : customerShare <= 0.35 ? 10 : customerShare <= 0.5 ? 25 : 45;
  const score = Math.min(100, base + concentration);

  const readout = `Receivables of ${formatNairaCompact(
    financials.receivables,
  )} equal ${formatPercent(receivablesShare)} of revenue; the largest customer is ${formatPercent(
    customerShare,
    0,
  )} of revenue.`;

  const watch =
    score < 40
      ? 'Revenue quality looks sound.'
      : receivablesShare > 0.25 || customerShare > 0.35
        ? 'Receivables are high or revenue is concentrated in one customer.'
        : 'Working-capital collection deserves a check.';

  const action =
    score < 40
      ? 'Confirm top-customer balances and credit terms.'
      : 'Request an aged receivables list, top-customer confirmations and contract terms.';

  return {
    id: 'revenueQuality',
    label: 'Revenue quality & concentration',
    weight: ASSESSMENT_POLICY.financialDimensionWeight,
    score,
    band: bandForScore(score),
    metricLabel: 'Receivables / revenue',
    metricValue: `${formatPercent(receivablesShare)} · top customer ${formatPercent(
      customerShare,
      0,
    )}`,
    readout,
    watch,
    action,
  };
}

interface RawLegalArea extends Omit<LegalAreaResult, 'score' | 'band'> {
  rawScore: number;
}

function scoreLegal(input: AssessmentInput): {
  areas: LegalAreaResult[];
  rawScore: number;
  blockers: LegalQuestionResult[];
} {
  const answerScores = ASSESSMENT_POLICY.legalAnswerScores;
  const rawAreas: RawLegalArea[] = LEGAL_AREAS.map((area) => {
    const questions: LegalQuestionResult[] = LEGAL_QUESTIONS.filter(
      (question) => question.areaId === area.id,
    ).map((question) => {
      const answer: LegalAnswer = input.legalAnswers[question.id] ?? 'unsure';
      const score = answerScores[answer];
      return {
        id: question.id,
        areaId: question.areaId,
        prompt: question.prompt,
        hint: question.hint,
        flagTitle: question.flagTitle,
        action: question.action,
        answer,
        score,
        blocker: Boolean(question.blocker),
        triggeredBlocker: Boolean(question.blocker) && answer !== 'yes',
      };
    });
    const rawScore =
      questions.length > 0
        ? questions.reduce((sum, question) => sum + question.score, 0) / questions.length
        : 0;
    return {
      id: area.id,
      label: area.label,
      description: area.description,
      weight: area.weight,
      questions,
      rawScore,
    };
  });

  const areas: LegalAreaResult[] = rawAreas.map(({ rawScore, ...area }) => {
    const score = Math.round(rawScore);
    return { ...area, score, band: bandForScore(score) };
  });
  const rawScore = rawAreas.reduce((sum, area) => sum + area.rawScore * area.weight, 0);
  const blockers = rawAreas
    .flatMap((area) => area.questions)
    .filter((question) => question.triggeredBlocker);

  return { areas, rawScore, blockers };
}

function chooseVerdict(overallBand: RiskBand, hasBlockers: boolean): Verdict {
  if (overallBand.label === 'High') return VERDICTS['not-recommended'];
  if (overallBand.label === 'Elevated' || hasBlockers) return VERDICTS['evidence-needed'];
  if (overallBand.label === 'Moderate') return VERDICTS.conditional;
  return VERDICTS.investable;
}

function buildRedFlags(
  financialDimensions: FinancialDimensionResult[],
  legalAreas: LegalAreaResult[],
): Flag[] {
  const financialFlags: Flag[] = financialDimensions
    .filter((dimension) => dimension.score >= 40)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((dimension) => ({
      id: `financial-${dimension.id}`,
      source: 'financial',
      tone: dimension.band.tone,
      title: dimension.watch,
      detail: dimension.readout,
      action: dimension.action,
    }));

  const legalFlags: Flag[] = legalAreas
    .flatMap((area) => area.questions)
    .filter((question) => question.answer !== 'yes')
    .sort((a, b) => {
      const priority = (question: LegalQuestionResult) =>
        (question.triggeredBlocker ? 1000 : 0) + question.score;
      return priority(b) - priority(a);
    })
    .slice(0, 3)
    .map((question) => ({
      id: `legal-${question.id}`,
      source: 'legal',
      tone: question.triggeredBlocker
        ? question.answer === 'no'
          ? 'high'
          : 'elevated'
        : question.answer === 'no'
          ? 'elevated'
          : 'moderate',
      title: question.flagTitle,
      detail: `${question.answer === 'no' ? 'Answer: No.' : 'Answer: Not sure.'} ${question.hint}`,
      action: question.action,
    }));

  return [...legalFlags, ...financialFlags];
}

export function runAssessment(input: AssessmentInput): AssessmentResult {
  validateInput(input);

  const ratios = buildRatios(input.financials);
  const financialDimensions: FinancialDimensionResult[] = [
    scoreProfitability(input.financials, ratios),
    scoreCash(input.financials, ratios),
    scoreLeverage(input.financials, ratios),
    scoreLiquidity(input.financials, ratios),
    scoreRevenueQuality(input.financials, ratios),
  ];

  const financialRaw = financialDimensions.reduce(
    (sum, dimension) => sum + dimension.score * dimension.weight,
    0,
  );
  const financialScore = Math.round(financialRaw);
  const financialBand = bandForScore(financialScore);

  const legal = scoreLegal(input);
  const legalScore = Math.round(legal.rawScore);
  const legalBand = bandForScore(legalScore);

  const overallRaw =
    financialRaw * ASSESSMENT_POLICY.financialWeight +
    legal.rawScore * ASSESSMENT_POLICY.legalWeight;
  const overallScore = Math.round(overallRaw);
  const overallBand = bandForScore(overallScore);
  const verdict = chooseVerdict(overallBand, legal.blockers.length > 0);

  const redFlags = buildRedFlags(financialDimensions, legal.areas);
  const actions =
    redFlags.length > 0
      ? Array.from(new Set(redFlags.map((flag) => flag.action))).slice(0, 5)
      : ['Proceed with standard due diligence and document the investment terms.'];

  return {
    overallScore,
    overallBand,
    verdict,
    financialScore,
    financialBand,
    legalScore,
    legalBand,
    ratios,
    financialDimensions,
    legalAreas: legal.areas,
    blockers: legal.blockers,
    redFlags,
    actions,
  };
}

