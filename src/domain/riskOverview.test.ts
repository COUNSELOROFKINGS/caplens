import { describe, expect, it } from 'vitest';
import { buildRiskOverview } from './riskOverview';

const byId = (overview: ReturnType<typeof buildRiskOverview>) =>
  Object.fromEntries(overview.dimensions.map((dimension) => [dimension.id, dimension]));

describe('evidence-backed risk overview', () => {
  it('shows positive verified signals without inventing an overall score', () => {
    const overview = buildRiskOverview({
      revenue: { current: 1236, prior: 1000 },
      profit: { current: 155, prior: 100 },
      operatingCashFlow: { current: 180 },
      borrowings: { current: 40 },
      equity: { current: 100 },
    });
    const dimensions = byId(overview);
    expect(overview.overall).toMatchObject({ status: 'Not rated yet', tone: 'limited' });
    expect(overview.overall.detail).toContain('Legal checks are not verified');
    expect(dimensions.performance).toMatchObject({
      status: 'Profit and revenue grew',
      tone: 'positive',
      detail: 'Profit rose 55% and revenue rose 23.6% versus the comparable period.',
    });
    expect(dimensions['cash-quality']).toMatchObject({ status: 'Cash-backed profit', tone: 'positive' });
    expect(dimensions['cash-quality'].detail).toContain('116.1%');
    expect(dimensions['liquidity-leverage']).toMatchObject({ status: 'Borrowings below half of equity', tone: 'positive' });
    expect(dimensions['legal-governance']).toMatchObject({ status: 'Not yet verified', tone: 'limited' });
    expect(overview).not.toHaveProperty('score');
    expect(overview.overall).not.toHaveProperty('score');
  });

  it('flags weaker verified signals as watch items', () => {
    const dimensions = byId(buildRiskOverview({
      revenue: { current: 1100, prior: 1000 },
      profit: { current: 80, prior: 100 },
      operatingCashFlow: { current: 40 },
      borrowings: { current: 180 },
      equity: { current: 100 },
    }));
    expect(dimensions.performance).toMatchObject({ status: 'Profit declined', tone: 'watch' });
    expect(dimensions.performance.detail).toContain('Profit fell 20%');
    expect(dimensions['cash-quality']).toMatchObject({ status: 'Profit ahead of cash', tone: 'watch' });
    expect(dimensions['cash-quality'].detail).toContain('50%');
    expect(dimensions['liquidity-leverage']).toMatchObject({ status: 'Borrowings exceed equity', tone: 'watch' });
  });

  it('marks missing cash flow and prior-period evidence as limited, not safe', () => {
    const dimensions = byId(buildRiskOverview({
      profit: { current: 675, prior: 764 },
      borrowings: { current: 138 },
      equity: { current: 5073 },
    }));
    expect(dimensions.performance.status).toBe('Profit declined');
    expect(dimensions['cash-quality']).toMatchObject({ status: 'Not enough data', tone: 'limited' });
    expect(dimensions['cash-quality'].detail).toContain('not in this verified snapshot');
    expect(dimensions['liquidity-leverage'].status).toBe('Borrowings below half of equity');

    const annual = byId(buildRiskOverview({ profit: { current: 100 }, equity: { current: 500 } }));
    expect(annual.performance).toMatchObject({ status: 'No verified trend', tone: 'limited' });
    expect(annual['liquidity-leverage'].tone).toBe('limited');
  });

  it('reads a return to profit, cash conversion and current cover from the refinery evidence', () => {
    const dimensions = byId(buildRiskOverview({
      revenue: { current: 30_738_629_798, prior: 14_178_108_551 },
      profit: { current: 6_460_963_125, prior: -180_804_731 },
      operatingCashFlow: { current: 4_279_133_832, prior: 669_853_757 },
      currentRatio: { current: 2.497 },
    }));
    expect(dimensions.performance).toMatchObject({ status: 'Returned to profit', tone: 'positive' });
    expect(dimensions['cash-quality']).toMatchObject({ status: 'Profit ahead of cash', tone: 'watch' });
    expect(dimensions['cash-quality'].detail).toContain('66.2%');
    expect(dimensions['liquidity-leverage']).toMatchObject({ status: 'Assets cover liabilities', tone: 'neutral' });
    expect(dimensions['liquidity-leverage'].detail).toContain('2.5×');
  });

  it('compares cash with borrowings when equity is unavailable, without calling it gearing', () => {
    const below = byId(buildRiskOverview({
      cash: { current: 557 },
      borrowings: { current: 792 },
    }))['liquidity-leverage'];
    expect(below).toMatchObject({ status: 'Cash below borrowings', tone: 'watch' });
    expect(below.detail).toContain('70.3%');
    expect(below.detail).toContain('equity is not in this snapshot');

    const above = byId(buildRiskOverview({
      cash: { current: 1000 },
      borrowings: { current: 500 },
    }))['liquidity-leverage'];
    expect(above).toMatchObject({ status: 'Cash covers borrowings', tone: 'positive' });
  });

  it('distinguishes zero or negative operating cash from cash-backed profit', () => {
    const dimensions = byId(buildRiskOverview({
      profit: { current: 100 },
      operatingCashFlow: { current: -10 },
    }));
    expect(dimensions['cash-quality']).toMatchObject({ status: 'Profit ahead of cash', tone: 'watch' });
    expect(dimensions['cash-quality'].detail).toContain('zero or negative');
  });
});
