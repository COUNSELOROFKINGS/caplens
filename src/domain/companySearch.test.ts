import { describe, expect, it } from 'vitest';
import { COMPANY_DIRECTORY, COMPANY_SUGGESTION_LIMIT } from '../data/companyDirectory';
import { normalizeCompanyQuery, searchCompanies } from './companySearch';

describe('company directory', () => {
  it('has unique ids and names', () => {
    expect(new Set(COMPANY_DIRECTORY.map((company) => company.id)).size).toBe(
      COMPANY_DIRECTORY.length,
    );
    expect(new Set(COMPANY_DIRECTORY.map((company) => company.name)).size).toBe(
      COMPANY_DIRECTORY.length,
    );
    expect(COMPANY_DIRECTORY.length).toBeGreaterThanOrEqual(50);
  });
});

describe('searchCompanies', () => {
  it('returns up to 15 prefix suggestions for DAN', () => {
    const results = searchCompanies('DAN');
    expect(results.length).toBeGreaterThan(0);
    expect(results.length).toBeLessThanOrEqual(COMPANY_SUGGESTION_LIMIT);
    expect(results.every((company) => company.name.toLowerCase().startsWith('dan'))).toBe(true);
    expect(results.map((company) => company.name)).toContain('Dangote Cement Plc');
    expect(results.map((company) => company.name)).toContain(
      'Dangote Petroleum Refinery and Petrochemicals FZE',
    );
  });

  it('keeps the exact full company name in the suggestions', () => {
    const results = searchCompanies('Dangote Cement Plc');
    expect(results[0]?.name).toBe('Dangote Cement Plc');
  });

  it('is case-insensitive and ignores accents and punctuation', () => {
    expect(searchCompanies('nestle').map((company) => company.name)).toContain(
      'Nestlé Nigeria Plc',
    );
    expect(normalizeCompanyQuery('  C & I  Leasing ')).toBe('c i leasing');
    expect(searchCompanies('dangote-cement')[0]?.name).toBe('Dangote Cement Plc');
  });

  it('falls back to contains matches when no prefix matches remain', () => {
    const results = searchCompanies('cement');
    expect(results.length).toBeGreaterThan(0);
    expect(results.some((company) => company.name === 'Dangote Cement Plc')).toBe(true);
  });

  it('needs at least two characters, respects the limit and handles no matches', () => {
    expect(searchCompanies('d')).toEqual([]);
    expect(searchCompanies('dan', COMPANY_DIRECTORY, 2)).toHaveLength(2);
    expect(searchCompanies('zzzzzz')).toEqual([]);
  });
});
