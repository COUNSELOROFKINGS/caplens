import {
  COMPANY_DIRECTORY,
  COMPANY_SUGGESTION_LIMIT,
  type CompanySuggestion,
} from '../data/companyDirectory';

export function normalizeCompanyQuery(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * Prefix suggestions when any exist; otherwise fall back to substring matches.
 * An exact full company name still matches as a prefix, so it remains selectable.
 */
export function searchCompanies(
  query: string,
  directory: readonly CompanySuggestion[] = COMPANY_DIRECTORY,
  limit: number = COMPANY_SUGGESTION_LIMIT,
): CompanySuggestion[] {
  const normalized = normalizeCompanyQuery(query);
  if (normalized.length < 2 || limit <= 0) return [];

  const prefixMatches: CompanySuggestion[] = [];
  const containsMatches: CompanySuggestion[] = [];

  for (const company of directory) {
    const name = normalizeCompanyQuery(company.name);
    const ticker = (company.ticker ?? '').toLowerCase();
    if (name.startsWith(normalized) || ticker.startsWith(normalized)) {
      prefixMatches.push(company);
    } else if (name.includes(normalized) || ticker.includes(normalized)) {
      containsMatches.push(company);
    }
  }

  const byName = (a: CompanySuggestion, b: CompanySuggestion) => a.name.localeCompare(b.name);
  const matches = prefixMatches.length > 0 ? prefixMatches : containsMatches;
  return matches.sort(byName).slice(0, limit);
}
