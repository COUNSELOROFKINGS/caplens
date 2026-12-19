import { expect, it } from 'vitest';
import { latestExchangeStatements } from './ngxCatalog';

it('ignores notices and repeated periods and prefers reporting period over late uploads', () => {
  const rows = [
    { title: 'Issuer - NOTICE OF DELAY OF Q3 2026 FINANCIAL STATEMENTS', url: 'notice', date: '2026-12-01' },
    { title: 'Issuer - Q2 2026 FINANCIAL STATEMENTS', url: 'revised', date: '2026-11-25' },
    { title: 'Issuer - QUARTER 2 - FINANCIAL STATEMENT FOR 2026', url: 'old', date: '2026-07-30' },
    { title: 'Issuer - QUARTER 3 - FINANCIAL STATEMENT FOR 2026', url: 'third', date: '2026-10-30' },
    { title: 'Issuer - AUDITED FINANCIAL STATEMENT FOR THE YEAR ENDED 31 DECEMBER 2025', url: 'annual', date: '2026-03-30' },
  ];
  const result = latestExchangeStatements(rows);
  expect(result.map(({ url }) => url)).toEqual(['third', 'revised', 'annual']);
  expect(result.map(({ period }) => period)).toEqual(['Nine months 2026', 'Half year 2026', 'Year-end 2025']);
});

it('recognises a year-end title with intervening words before the year', () => {
  const result = latestExchangeStatements([
    {
      title: 'FCMB GROUP PLC- YEAR END - FINANCIAL STATEMENT FOR 2025',
      url: 'fcmb-year-end',
      date: '2026-01-29',
    },
  ]);
  expect(result[0]).toMatchObject({ period: 'Year-end 2025', year: 2025 });
});
