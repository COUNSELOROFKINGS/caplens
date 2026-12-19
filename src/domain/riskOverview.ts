import { formatMultiple, formatRatioPercent } from './format';

export type OverviewTone = 'positive' | 'watch' | 'neutral' | 'limited';
export type OverviewDimensionId = 'performance' | 'cash-quality' | 'liquidity-leverage' | 'legal-governance';

export interface OverviewObservation {
  current: number;
  prior?: number;
}

/** Only verified values belong here. Missing observations stay undefined. */
export interface OverviewEvidence {
  revenue?: OverviewObservation;
  profit?: OverviewObservation;
  operatingCashFlow?: OverviewObservation;
  borrowings?: OverviewObservation;
  cash?: OverviewObservation;
  equity?: OverviewObservation;
  currentRatio?: OverviewObservation;
}

export interface OverviewDimension {
  id: OverviewDimensionId;
  label: string;
  status: string;
  detail: string;
  tone: OverviewTone;
}

export interface RiskOverviewResult {
  overall: {
    status: 'Not rated yet';
    detail: string;
    tone: 'limited';
  };
  dimensions: OverviewDimension[];
}

const MATERIAL_CHANGE = 0.02;

function performance(revenue?: OverviewObservation, profit?: OverviewObservation): OverviewDimension {
  const base = { id: 'performance' as const, label: 'Company performance' };
  if (!profit) {
    return { ...base, status: 'Not enough data', detail: 'No verified profit figure is available for this snapshot.', tone: 'limited' };
  }
  if (profit.prior === undefined) {
    return {
      ...base,
      status: 'No verified trend',
      detail: 'Profit is verified, but this snapshot does not include a verified prior-period figure to compare.',
      tone: 'limited',
    };
  }

  const { current, prior } = profit;
  const revenueChange = revenue?.prior !== undefined && revenue.prior > 0 && revenue.current >= 0
    ? revenue.current / revenue.prior - 1
    : undefined;

  if (prior > 0 && current > 0) {
    const profitChange = current / prior - 1;
    if (profitChange >= MATERIAL_CHANGE) {
      if (revenueChange !== undefined && revenueChange <= -MATERIAL_CHANGE) {
        return {
          ...base,
          status: 'Mixed trend',
          detail: `Profit rose ${formatRatioPercent(profitChange)} while revenue fell ${formatRatioPercent(Math.abs(revenueChange))} versus the comparable period.`,
          tone: 'watch',
        };
      }
      if (revenueChange !== undefined && revenueChange >= MATERIAL_CHANGE) {
        return {
          ...base,
          status: 'Profit and revenue grew',
          detail: `Profit rose ${formatRatioPercent(profitChange)} and revenue rose ${formatRatioPercent(revenueChange)} versus the comparable period.`,
          tone: 'positive',
        };
      }
      return {
        ...base,
        status: 'Profit grew',
        detail: revenueChange === undefined
          ? `Profit rose ${formatRatioPercent(profitChange)} versus the comparable period.`
          : `Profit rose ${formatRatioPercent(profitChange)} while revenue was broadly flat.`,
        tone: 'positive',
      };
    }
    if (profitChange <= -MATERIAL_CHANGE) {
      return {
        ...base,
        status: 'Profit declined',
        detail: revenueChange === undefined
          ? `Profit fell ${formatRatioPercent(Math.abs(profitChange))} versus the comparable period.`
          : `Profit fell ${formatRatioPercent(Math.abs(profitChange))} and revenue ${revenueChange >= MATERIAL_CHANGE ? `rose ${formatRatioPercent(revenueChange)}` : revenueChange <= -MATERIAL_CHANGE ? `fell ${formatRatioPercent(Math.abs(revenueChange))}` : 'was broadly flat'} versus the comparable period.`,
        tone: 'watch',
      };
    }
    return {
      ...base,
      status: 'Broadly flat',
      detail: 'Profit changed by less than 2% versus the comparable period.',
      tone: 'neutral',
    };
  }

  if (prior < 0 && current > 0) {
    return {
      ...base,
      status: 'Returned to profit',
      detail: 'The company reported a profit after a loss in the comparable period.',
      tone: 'positive',
    };
  }
  if (prior > 0 && current <= 0) {
    return {
      ...base,
      status: 'Moved to a loss',
      detail: 'The company reported a loss after a profit in the comparable period.',
      tone: 'watch',
    };
  }
  if (prior < 0 && current < 0) {
    if (current > prior) {
      return { ...base, status: 'Loss narrowed', detail: 'The reported loss was smaller than in the comparable period.', tone: 'neutral' };
    }
    if (current < prior) {
      return { ...base, status: 'Loss widened', detail: 'The reported loss was larger than in the comparable period.', tone: 'watch' };
    }
  }
  if (prior < 0 && current === 0) {
    return { ...base, status: 'Loss eliminated', detail: 'Reported profit was zero after a loss in the comparable period.', tone: 'neutral' };
  }
  if (prior > 0 && current === 0) {
    return { ...base, status: 'Profit fell to zero', detail: 'Reported profit fell to zero from a positive result in the comparable period.', tone: 'watch' };
  }
  if (prior === 0) {
    if (current > 0) {
      return { ...base, status: 'Profit grew from zero', detail: 'The company reported a profit after breaking even in the comparable period.', tone: 'positive' };
    }
    if (current < 0) {
      return { ...base, status: 'Moved to a loss', detail: 'The company reported a loss after breaking even in the comparable period.', tone: 'watch' };
    }
  }
  return { ...base, status: 'No profit reported', detail: 'Reported profit was zero in both periods.', tone: 'neutral' };
}

function cashQuality(profit?: OverviewObservation, operatingCashFlow?: OverviewObservation): OverviewDimension {
  const base = { id: 'cash-quality' as const, label: 'Cash quality' };
  if (!profit || !operatingCashFlow) {
    return {
      ...base,
      status: 'Not enough data',
      detail: profit
        ? 'Operating cash flow is not in this verified snapshot.'
        : 'Verified profit and operating cash flow are both needed for this check.',
      tone: 'limited',
    };
  }
  if (operatingCashFlow.current <= 0) {
    return {
      ...base,
      status: profit.current > 0 ? 'Profit ahead of cash' : 'Cash outflow',
      detail: profit.current > 0
        ? 'Operating cash flow was zero or negative while reported profit was positive.'
        : 'Operating cash flow was zero or negative in the period.',
      tone: 'watch',
    };
  }
  if (profit.current <= 0) {
    return {
      ...base,
      status: 'Positive operating cash',
      detail: 'Operating cash flow was positive while reported profit was zero or negative.',
      tone: 'neutral',
    };
  }
  const conversion = operatingCashFlow.current / profit.current;
  if (conversion >= 1) {
    return {
      ...base,
      status: 'Cash-backed profit',
      detail: `Operating cash flow was ${formatRatioPercent(conversion)} of reported profit.`,
      tone: 'positive',
    };
  }
  if (conversion >= 0.9) {
    return {
      ...base,
      status: 'Near reported profit',
      detail: `Operating cash flow was ${formatRatioPercent(conversion)} of reported profit.`,
      tone: 'neutral',
    };
  }
  return {
    ...base,
    status: 'Profit ahead of cash',
    detail: `Operating cash flow was ${formatRatioPercent(conversion)} of reported profit.`,
    tone: 'watch',
  };
}

function liquidityAndLeverage(evidence: OverviewEvidence): OverviewDimension {
  const base = { id: 'liquidity-leverage' as const, label: 'Liquidity & leverage' };
  const { borrowings, cash, equity, currentRatio } = evidence;

  if (currentRatio) {
    const ratio = currentRatio.current;
    return ratio >= 1
      ? {
          ...base,
          status: 'Assets cover liabilities',
          detail: `Current assets were ${formatMultiple(ratio, 2)} current liabilities. Asset quality still needs checking.`,
          tone: 'neutral',
        }
      : {
          ...base,
          status: 'Liabilities exceed assets',
          detail: `Current assets were ${formatMultiple(ratio, 2)} current liabilities.`,
          tone: 'watch',
        };
  }
  if (equity && borrowings) {
    if (equity.current <= 0) {
      return { ...base, status: 'Equity not positive', detail: 'Reported equity was zero or negative; gearing cannot be read as a normal ratio.', tone: 'watch' };
    }
    const gearing = borrowings.current / equity.current;
    if (gearing <= 0.5) {
      return { ...base, status: 'Borrowings below half of equity', detail: `Borrowings were ${formatRatioPercent(gearing)} of total equity.`, tone: 'positive' };
    }
    if (gearing <= 1) {
      return { ...base, status: 'Borrowings below equity', detail: `Borrowings were ${formatRatioPercent(gearing)} of total equity.`, tone: 'neutral' };
    }
    return { ...base, status: 'Borrowings exceed equity', detail: `Borrowings were ${formatRatioPercent(gearing)} of total equity.`, tone: 'watch' };
  }
  if (cash && borrowings) {
    if (borrowings.current <= 0) {
      return { ...base, status: 'No borrowings reported', detail: 'Reported borrowings were zero in this snapshot.', tone: 'positive' };
    }
    const coverage = cash.current / borrowings.current;
    return coverage >= 1
      ? {
          ...base,
          status: 'Cash covers borrowings',
          detail: `Cash and equivalents covered ${formatRatioPercent(coverage)} of reported borrowings; equity is not in this snapshot.`,
          tone: 'positive',
        }
      : {
          ...base,
          status: 'Cash below borrowings',
          detail: `Cash and equivalents covered ${formatRatioPercent(coverage)} of reported borrowings; equity is not in this snapshot.`,
          tone: 'watch',
        };
  }
  return {
    ...base,
    status: 'Not enough data',
    detail: borrowings
      ? 'Borrowings are verified, but cash or equity needed to read leverage is not in this snapshot.'
      : cash && equity
        ? 'Cash and equity are verified, but borrowings are not in this snapshot.'
        : cash
          ? 'Cash is verified, but borrowings needed to read leverage are not in this snapshot.'
          : equity
            ? 'Equity is verified, but borrowings needed to read leverage are not in this snapshot.'
            : 'Borrowings and liquidity measures are not both verified in this snapshot.',
    tone: 'limited',
  };
}

export function buildRiskOverview(evidence: OverviewEvidence): RiskOverviewResult {
  return {
    overall: {
      status: 'Not rated yet',
      detail: 'Legal checks are not verified, so financial signals alone cannot produce an overall risk score.',
      tone: 'limited',
    },
    dimensions: [
      performance(evidence.revenue, evidence.profit),
      cashQuality(evidence.profit, evidence.operatingCashFlow),
      liquidityAndLeverage(evidence),
      {
        id: 'legal-governance',
        label: 'Legal & governance',
        status: 'Not yet verified',
        detail: 'A full legal and governance review has not been completed for this company.',
        tone: 'limited',
      },
    ],
  };
}
