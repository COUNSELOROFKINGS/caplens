import { expect, it } from 'vitest';
import { refineryEvidence, refineryFigures, refineryPageUrl, refinerySnapshot } from './dangoteRefinery';

it('gives every raw input exactly one source row, with the printed-to-PDF page offset', () => {
  expect(refineryEvidence.map(([key]) => key).sort()).toEqual(Object.keys(refineryFigures).sort());
  expect(refineryPageUrl(4)).toMatch(/\.pdf#page=5$/);
  expect(refineryPageUrl(5)).toMatch(/\.pdf#page=6$/);
  expect(refineryPageUrl(8)).toMatch(/\.pdf#page=9$/);
});

it('preserves the scale of the filing and uses like-for-like nine-month comparisons', () => {
  expect(refineryFigures.revenue * 1_000).toBe(30_738_629_798_000);
  const snapshot = refinerySnapshot();
  expect(snapshot.borrowings * 1_000).toBe(7_994_819_760_000);
  expect(snapshot.revenueGrowth).toBeCloseTo(1.168, 3);
  expect(snapshot.netMargin).toBeCloseTo(0.2102, 4);
  expect(snapshot.previousNetMargin).toBeCloseTo(-0.01275, 4);
  expect(snapshot.cashConversion).toBeCloseTo(0.6623, 4);
  expect(snapshot.currentRatio).toBeCloseTo(2.496, 3);
});
