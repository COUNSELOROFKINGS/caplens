import { describe, expect, it } from 'vitest';
import { demoAssessment } from '../data/demoAssessment';
import {
  ASSESSMENT_POLICY,
  bandForScore,
  LEGAL_AREAS,
  LEGAL_QUESTIONS,
  runAssessment,
} from './assessment';
import type { AssessmentInput, LegalAnswer } from './types';

function withAnswers(answer: LegalAnswer): Record<string, LegalAnswer> {
  return Object.fromEntries(LEGAL_QUESTIONS.map((question) => [question.id, answer]));
}

describe('runAssessment — illustrative demo company', () => {
  const result = runAssessment(demoAssessment);

  it('computes the five financial ratios from the inputs', () => {
    expect(result.ratios.netMargin).toBeCloseTo(21 / 420, 10);
    expect(result.ratios.operatingCashFlowMargin).toBeCloseTo(58 / 420, 10);
    expect(result.ratios.cashConversion).toBeCloseTo(58 / 21, 10);
    expect(result.ratios.debtToOperatingCashFlow).toBeCloseTo(110 / 58, 10);
    expect(result.ratios.currentRatio).toBeCloseTo(165 / 130, 10);
    expect(result.ratios.cashCover).toBeCloseTo(18 / 130, 10);
    expect(result.ratios.receivablesToRevenue).toBeCloseTo(96 / 420, 10);
    expect(result.ratios.largestCustomerShare).toBe(0.38);
  });

  it('scores the financial dimensions at 55, 20, 40, 45 and 60', () => {
    expect(
      result.financialDimensions.map((dimension) => [dimension.id, dimension.score]),
    ).toEqual([
      ['profitability', 55],
      ['cash', 20],
      ['leverage', 40],
      ['liquidity', 45],
      ['revenueQuality', 60],
    ]);
    expect(result.financialScore).toBe(44);
    expect(result.financialBand.label).toBe('Moderate');
  });

  it('scores the seven legal areas and weights them into a legal score of 44', () => {
    expect(result.legalAreas.map((area) => [area.id, area.score])).toEqual([
      ['ownership', 38],
      ['contracts', 88],
      ['security', 38],
      ['litigation', 38],
      ['regulatory', 38],
      ['tax', 0],
      ['governance', 50],
    ]);
    expect(result.legalScore).toBe(44);
    expect(result.legalBand.label).toBe('Moderate');
    expect(result.blockers).toEqual([]);
  });

  it('combines financial (60%) and legal (40%) into a Moderate overall verdict', () => {
    expect(ASSESSMENT_POLICY.financialWeight).toBe(0.6);
    expect(ASSESSMENT_POLICY.legalWeight).toBe(0.4);
    expect(result.overallScore).toBe(44);
    expect(result.overallBand.label).toBe('Moderate');
    expect(result.verdict.id).toBe('conditional');
    expect(result.verdict.label).toBe('Investable with conditions');
  });

  it('produces balanced, prioritised red flags and next actions', () => {
    expect(result.redFlags).toHaveLength(6);
    expect(result.redFlags.slice(0, 2).map((flag) => flag.id)).toEqual([
      'legal-CON-1',
      'legal-GOV-1',
    ]);
    expect(result.redFlags.some((flag) => flag.id === 'financial-revenueQuality')).toBe(true);
    expect(result.redFlags.some((flag) => flag.id === 'financial-profitability')).toBe(true);
    expect(result.actions).toHaveLength(5);
  });
});

describe('scoring outcomes', () => {
  it('returns Investable for a strong, fully documented company', () => {
    const strong: AssessmentInput = {
      ...demoAssessment,
      financials: {
        revenue: 420_000_000,
        netProfit: 84_000_000,
        operatingCashFlow: 100_000_000,
        cash: 80_000_000,
        receivables: 42_000_000,
        currentAssets: 200_000_000,
        currentLiabilities: 100_000_000,
        totalDebt: 50_000_000,
        largestCustomerShare: 0.15,
      },
      legalAnswers: withAnswers('yes'),
    };
    const result = runAssessment(strong);

    expect(result.financialDimensions.map((dimension) => dimension.score)).toEqual([
      15, 20, 20, 20, 15,
    ]);
    expect(result.financialScore).toBe(18);
    expect(result.legalScore).toBe(0);
    expect(result.overallScore).toBe(11);
    expect(result.overallBand.label).toBe('Low');
    expect(result.verdict.id).toBe('investable');
    expect(result.redFlags).toEqual([]);
    expect(result.actions).toHaveLength(1);
  });

  it('returns Not recommended when finances are severely stressed and legal answers fail', () => {
    const weak: AssessmentInput = {
      ...demoAssessment,
      financials: {
        revenue: 420_000_000,
        netProfit: -50_000_000,
        operatingCashFlow: -30_000_000,
        cash: 5_000_000,
        receivables: 250_000_000,
        currentAssets: 120_000_000,
        currentLiabilities: 180_000_000,
        totalDebt: 200_000_000,
        largestCustomerShare: 0.7,
      },
      legalAnswers: withAnswers('no'),
    };
    const result = runAssessment(weak);

    expect(result.financialScore).toBeGreaterThanOrEqual(85);
    expect(result.legalScore).toBe(100);
    expect(result.overallBand.label).toBe('High');
    expect(result.verdict.id).toBe('not-recommended');
    expect(result.blockers.length).toBeGreaterThan(0);
  });

  it('caps the verdict at More evidence needed when a core legal check is not Yes', () => {
    const blocked: AssessmentInput = {
      ...demoAssessment,
      legalAnswers: { ...demoAssessment.legalAnswers, 'OWN-1': 'no' },
    };
    const result = runAssessment(blocked);

    expect(result.overallBand.label).toBe('Moderate');
    expect(result.blockers.map((question) => question.id)).toEqual(['OWN-1']);
    expect(result.verdict.id).toBe('evidence-needed');
  });

  it('treats unanswered legal checks as Not sure and flags core ones as blockers', () => {
    const result = runAssessment({ ...demoAssessment, legalAnswers: {} });
    expect(result.legalScore).toBe(75);
    expect(result.blockers).toHaveLength(5);
    expect(result.verdict.id).toBe('evidence-needed');
  });

  it('scores cash burn, uncovered debt and high concentration as high risk', () => {
    const stressed: AssessmentInput = {
      ...demoAssessment,
      financials: {
        ...demoAssessment.financials,
        operatingCashFlow: -10_000_000,
        largestCustomerShare: 0.55,
        currentAssets: 105_000_000,
        currentLiabilities: 130_000_000,
      },
    };
    const result = runAssessment(stressed);
    const byId = Object.fromEntries(
      result.financialDimensions.map((dimension) => [dimension.id, dimension.score]),
    );

    expect(byId.cash).toBe(90);
    expect(byId.leverage).toBe(90);
    expect(byId.liquidity).toBe(80);
    expect(byId.revenueQuality).toBe(80);
  });

  it('rewards a debt-free company with no current liabilities', () => {
    const debtFree: AssessmentInput = {
      ...demoAssessment,
      financials: {
        ...demoAssessment.financials,
        totalDebt: 0,
        currentLiabilities: 0,
      },
    };
    const result = runAssessment(debtFree);
    const byId = Object.fromEntries(
      result.financialDimensions.map((dimension) => [dimension.id, dimension.score]),
    );
    expect(byId.leverage).toBe(10);
    expect(byId.liquidity).toBe(15);
  });
});

describe('policy definitions', () => {
  it('uses legal area weights that sum to 1 and covers every question', () => {
    expect(LEGAL_AREAS.reduce((sum, area) => sum + area.weight, 0)).toBeCloseTo(1, 12);
    for (const area of LEGAL_AREAS) {
      expect(LEGAL_QUESTIONS.some((question) => question.areaId === area.id)).toBe(true);
    }
    expect(LEGAL_QUESTIONS.filter((question) => question.blocker)).toHaveLength(5);
  });
});

describe('bandForScore', () => {
  it.each([
    [0, 'Low'],
    [39, 'Low'],
    [40, 'Moderate'],
    [64, 'Moderate'],
    [65, 'Elevated'],
    [84, 'Elevated'],
    [85, 'High'],
    [100, 'High'],
  ] as const)('maps %i to %s', (score, label) => {
    expect(bandForScore(score).label).toBe(label);
  });

  it.each([-1, 101, Number.NaN])('rejects invalid score %s', (score) => {
    expect(() => bandForScore(score)).toThrow(RangeError);
  });
});

describe('input validation', () => {
  it('allows an empty company name while the user is still editing it', () => {
    expect(() => runAssessment({ ...demoAssessment, company: '' })).not.toThrow();
  });

  it('rejects non-positive revenue', () => {
    expect(() =>
      runAssessment({
        ...demoAssessment,
        financials: { ...demoAssessment.financials, revenue: 0 },
      }),
    ).toThrow(/Revenue must be positive/);
  });

  it('rejects negative balance-sheet items and out-of-range customer share', () => {
    expect(() =>
      runAssessment({
        ...demoAssessment,
        financials: { ...demoAssessment.financials, totalDebt: -1 },
      }),
    ).toThrow(/totalDebt cannot be negative/);
    expect(() =>
      runAssessment({
        ...demoAssessment,
        financials: { ...demoAssessment.financials, largestCustomerShare: 1.2 },
      }),
    ).toThrow(/between 0% and 100%/);
  });

  it('rejects unknown legal answers', () => {
    expect(() =>
      runAssessment({
        ...demoAssessment,
        legalAnswers: { 'OWN-1': 'maybe' as LegalAnswer },
      }),
    ).toThrow(/Invalid legal answer/);
  });
});
