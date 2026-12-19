export interface ExchangeRecord {
  title: string;
  url: string;
  date: string;
}

function reportPeriod(title: string) {
  const quarter = /\bQUARTER\s*([1-4])\b.*?\b(20\d{2})\b/i.exec(title);
  const reversed = /\bQ([1-4])\s*[- ]?\s*(20\d{2})\b/i.exec(title);
  const yearFirst = /\b(20\d{2})[\s-]+Q([1-4])\b/i.exec(title);
  const match = quarter ?? reversed;
  if (match) return { year: Number(match[2]), quarter: Number(match[1]) };
  if (yearFirst) return { year: Number(yearFirst[1]), quarter: Number(yearFirst[2]) };
  const yearEnd = /\bYEAR[\s-]+END(?:ED)?\b.*?\b(20\d{2})\b/i.exec(title);
  if (yearEnd) return { year: Number(yearEnd[1]), quarter: 4 };
  const dated = /\b(?:31|30)\s+(MARCH|JUNE|SEPT(?:EMBER)?|DEC(?:EMBER)?)\s+(20\d{2})\b/i.exec(title);
  if (dated) {
    const month = dated[1].slice(0, 3).toUpperCase();
    return { year: Number(dated[2]), quarter: ['MAR', 'JUN', 'SEP', 'DEC'].indexOf(month) + 1 };
  }
  const annual = /\b(?:FY|FULL[\s-]+YEAR|ANNUAL REPORT)\s*[- ]?\s*(20\d{2})\b/i.exec(title);
  return annual ? { year: Number(annual[1]), quarter: 4 } : null;
}

export function latestExchangeStatements(rows: readonly ExchangeRecord[], limit = 4) {
  const seen = new Set<string>();
  const periods = ['Q1', 'Half year', 'Nine months', 'Year-end'];
  return rows
    .filter(({ title }) =>
      /\b(financial\s+statements?|financial\s+results|annual\s+(?:report|accounts)|accounts)\b/i.test(title) &&
      !/\b(approval|delay(?:ed)?|extension|notice|press release|presentation|board meeting|submission deadline|profit warning|closed period)\b/i.test(title),
    )
    .map((row) => ({ ...row, period: reportPeriod(row.title) }))
    .sort((a, b) => {
      const periodDate = ({ year, quarter }: { year: number; quarter: number }) =>
        `${year}-${['03-31', '06-30', '09-30', '12-31'][quarter - 1]}`;
      return (b.period ? periodDate(b.period) : b.date).localeCompare(a.period ? periodDate(a.period) : a.date)
        || b.date.localeCompare(a.date);
    })
    .filter(({ title, url, period }) => {
      const key = period ? `${period.year}-${period.quarter}` : title.toUpperCase().replace(/\W+/g, ' ').trim();
      if (seen.has(key) || seen.has(url)) return false;
      seen.add(key);
      seen.add(url);
      return true;
    })
    .slice(0, limit)
    .map(({ title, url, date, period }) => ({
      title,
      url,
      date,
      period: period ? `${periods[period.quarter - 1]} ${period.year}` : 'Reporting period: see filing',
      year: period?.year ?? Number(date.slice(0, 4)),
      kind: 'Financial statement' as const,
      status: `NGX record updated ${date}`,
    }));
}
