import { describe, expect, it } from 'vitest';
import { REVIEW_QUEUE } from '../data/reviewQueue';
import { buildReviewWorksheet } from './reviewWorksheet';

describe('internal review worksheet', () => {
  it('queues 72 independent review targets for the first six-filing batch', () => {
    expect(REVIEW_QUEUE).toHaveLength(6);
    expect(REVIEW_QUEUE.every(({ url }) => url.startsWith('https://doclib.ngxgroup.com/'))).toBe(true);
    const targets = REVIEW_QUEUE.flatMap(({ targets }) => targets);
    expect(targets).toHaveLength(72);
    expect(new Set(targets.map(({ id }) => id)).size).toBe(targets.length);
  });

  it('leaves missing suggestions blank and never invents a value or page', () => {
    const [sheet] = buildReviewWorksheet([REVIEW_QUEUE[0]], { FIDELITYBK: [] });
    expect(sheet.rows).toHaveLength(12);
    expect(sheet.rows.every(({ suggestion }) => suggestion === undefined)).toBe(true);
    expect(sheet.extras).toEqual([]);
  });

  it('attaches only matching period and scope suggestions and exposes unmatched output', () => {
    const filing = REVIEW_QUEUE[1];
    const candidate = {
      filingId: filing.filingId, metric: 'Profit for the period', metricKey: 'profit', period: '9M 2026',
      value: 123, currency: 'NGN' as const, scale: 'thousands' as const, scope: 'Group' as const,
      sourcePage: 3, sourceUrl: `${filing.url}#page=3`,
    };
    const extra = { ...candidate, metricKey: 'eps', value: 9, scale: 'per-share' as const };
    const [sheet] = buildReviewWorksheet([filing], { FCMB: [candidate, extra] });
    const matched = sheet.rows.filter(({ suggestion }) => suggestion);
    expect(matched).toHaveLength(1);
    expect(matched[0].target).toMatchObject({ metricKey: 'profit', period: '9M 2026', scope: 'Group' });
    expect(matched[0].suggestion).toEqual(candidate);
    expect(sheet.extras).toEqual([extra]);
    expect(sheet.rows.filter(({ suggestion }) => !suggestion)).toHaveLength(11);
  });
});
