import type { BenchmarkCurrency, BenchmarkScale, BenchmarkScope } from '../data/accuracyBenchmark';
import type { ExtractionCandidate } from './accuracyBenchmark';
import type { ExtractionPage } from './pdfExtraction';

type Kind = 'income' | 'balance' | 'cashflow' | 'equity';
type End = { year: number; month: number; day: number; duration: number };
type ParsedTable = {
  kind: Exclude<Kind, 'equity'>;
  scale: BenchmarkScale;
  currency: BenchmarkCurrency;
  scope: BenchmarkScope;
  selected: { index: number; period: string; end: End }[];
  columnCount: number;
  rows: string[];
};

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const monthPattern = 'Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?';
const durations: Record<string, number> = { three: 3, six: 6, nine: 9, twelve: 12 };
const durationPrefix = String.raw`(?:(?:(three|six|nine|twelve|\d{1,2})[ -]+months?(?:\s+(?:period|ended)){0,2}|(year)\s+ended)\s+)?`;
const dates = new RegExp(
  durationPrefix + String.raw`(?:(\d{1,2})[/-](\d{1,2})[/-](20\d{2})|` +
    String.raw`(?:(Jan(?:uary)?)\s*[-–]\s*)?(?:(\d{1,2})\s+)?(${monthPattern})\.?\s+(20\d{2}|\d{2})\b)`,
  'gi',
);

const title = /^(?:(?:interim|condensed|unaudited|audited|consolidated|and|separate|group|company)\s+)*statements?\s+of\s+(profit or loss\b|profit and loss\b|comprehensive income\b|income\b|financial position\b|cash flows?\b|changes in equity\b)/i;
const money = String.raw`(?:\(\s*\d[\d,]*(?:\.\d+)?\s*\)|[-−]?\d[\d,]*(?:\.\d+)?|[-–—])`;
const rowTail = new RegExp(String.raw`\s+(${money}(?:\s+${money})+)\s*$`);
const note = /\s+(?:\d{1,2}(?:\.\d+)*[a-z](?:\([a-ziv\d]+\))?(?:,[a-z])?|\d{1,2}(?:\.\d+)*\s*\([a-ziv\d]+\)|\d{1,2})$/i;
const unitPattern = /(?:in\s+)?(millions?|thousands?)\s+of\s+(?:(?:nigerian\s+)?naira|us\s+dollars?)|(?:₦|NGN|US\$|USD|N)\s*['’]?\s*(millions?|thousands?|000s?)\b/gi;
const metricStart = /^(?:revenue|net revenue|net interest income|profit|loss|earnings per share|basic|total assets|total equity|customers|deposits|borrowings|interest[- ]bearing|cash and cash equivalents|net cash)/i;

const metrics: readonly [Exclude<Kind, 'equity'>, string, RegExp][] = [
  ['income', 'revenue', /^(?:net )?revenue(?: from (?:contracts? with customers|contract with customers))?$/i],
  ['income', 'net-interest-income', /^net interest income(?:\s*\/\s*\(expenses?\))?$/i],
  ['income', 'profit', /^(?:(?:profit|loss|profit\/\(loss\)|\(loss\)\/profit) for the (?:period(?:\/year)?|year)(?: after (?:income )?tax)?|profit(?:\/\(loss\))? after tax(?:ation)?)$/i],
  ['income', 'eps', /^(?:basic(?: and diluted)? earnings per share|earnings per share, basic and diluted)(?:\s*\((?:N|NGN|₦|naira|US\$|USD)\))?(?:\s+expressed in (?:naira|us dollars?))?$/i],
  ['balance', 'total-assets', /^total assets$/i],
  ['balance', 'total-equity', /^total (?:shareholders['’] )?equity$/i],
  ['balance', 'customer-deposits', /^(?:deposits from customers|customers['’] deposits)$/i],
  ['balance', 'borrowings', /^(?:borrowings|other borrowings|borrowed funds|other borrowed funds|loans and borrowings|interest[- ]bearing (?:loans and )?borrowings)$/i],
  ['balance', 'cash', /^cash and (?:cash equivalents|short[- ]term deposits)(?:\s*\(excluding bank overdrafts\))?$/i],
  ['cashflow', 'operating-cash-flow', /^net cash(?: flows?)? (?:from|in|used in|generated from|generated in|provided by) operating activities$/i],
  ['cashflow', 'cash', /^cash and cash equivalents at (?:the )?end of (?:the )?(?:period|year)(?:\/year)?$/i],
];

function inferDuration(month: number, day: number): number {
  return [3, 6, 9, 12].includes(month) && day >= 25 ? month : 12;
}

function normaliseDateText(text: string): string {
  return text
    .replace(/\b(?:Quarter|Qtr\.?)\s*([1-4])\s*[,/-]?\s*(20\d{2})\b/gi, (_whole, quarter: string, year: string) => {
      const ends: Record<string, string> = { '1': '31 March', '2': '30 June', '3': '30 September', '4': '31 December' };
      return `three months ended ${ends[quarter]} ${year}`;
    })
    .replace(/\bQ([1-4])\s*[,/-]?\s*(20\d{2})\b/gi, (_whole, quarter: string, year: string) => {
      const ends: Record<string, string> = { '1': '31 March', '2': '30 June', '3': '30 September', '4': '31 December' };
      return `three months ended ${ends[quarter]} ${year}`;
    })
    .replace(/\bF\s*\/?\s*Yr\.?\s*,?\s*(20\d{2})\b/gi, 'year ended 31 December $1')
    .replace(new RegExp(String.raw`\b(${monthPattern})\s+(\d{1,2}),?\s+(20\d{2}|\d{2})\b`, 'gi'), '$2 $1 $3')
    .replace(new RegExp(String.raw`\b(\d{1,2})-(${monthPattern})\.?-(\d{2,4})\b`, 'gi'), '$1 $2 $3')
    .replace(/\b(\d{1,2})(?:st|nd|rd|th)\b/gi, '$1');
}

function readDates(text: string): { end: End; index: number }[] {
  return Array.from(normaliseDateText(text).matchAll(dates), (match) => {
    const month = match[4] ? Number(match[4]) : months.findIndex((name) => match[8].slice(0, 3).toLowerCase() === name.toLowerCase()) + 1;
    const yearText = match[5] ?? match[9];
    const year = Number(yearText) + (yearText.length === 2 ? 2000 : 0);
    const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const day = Number(match[3] ?? match[7] ?? lastDay);
    const explicit = match[2] ? 12 : match[1] ? durations[match[1].toLowerCase()] ?? Number(match[1]) : match[6] ? month : undefined;
    return { end: { year, month, day, duration: explicit ?? inferDuration(month, day) }, index: match.index! };
  }).filter(({ end }) => end.month >= 1 && end.month <= 12 && end.day >= 1 && end.day <= 31);
}

/** Turn start/end ranges into one period column, and ignore opening dates. */
function readColumnDates(text: string): End[] {
  const raw = readDates(text);
  const columns: End[] = [];
  for (let i = 0; i < raw.length; i += 1) {
    const current = raw[i].end;
    const next = raw[i + 1]?.end;
    if (current.day <= 5 && next && next.day >= 25 && raw[i + 1].index - raw[i].index < 42) {
      const duration = (next.year - current.year) * 12 + next.month - current.month;
      if (duration >= 1 && duration <= 12) {
        columns.push({ ...next, duration });
        i += 1;
        continue;
      }
    }
    if (current.day >= 25) columns.push(current);
  }
  return columns;
}

function durationLabels(text: string): number[] {
  return [...text.matchAll(/\b(three|six|nine|twelve|\d{1,2})[ -]+months?\b/gi)].map((match) =>
    durations[match[1].toLowerCase()] ?? Number(match[1]),
  );
}

/** Read columns from explicit dates, duration labels, or a year row under a dated heading. */
function readHeaderColumns(header: string, context: string): End[] {
  let columns = readColumnDates(header);
  const labels = durationLabels(header);
  const years = [...header.matchAll(/\b(20\d{2})\b/g)].map((match) => Number(match[1]));
  if (columns.length === 0 || (years.length >= 2 && labels.length === years.length && columns.length < years.length)) {
    const contextByYear = new Map<number, End>();
    for (const end of readColumnDates(context)) if (!contextByYear.has(end.year)) contextByYear.set(end.year, end);
    if (years.length >= 2 && years.every((year) => contextByYear.has(year))) {
      columns = years.map((year, index) => {
        const base = contextByYear.get(year)!;
        return { ...base, year, duration: labels.length === years.length ? labels[index] : base.duration };
      });
      return columns;
    }
  }
  if (labels.length === columns.length) {
    columns = columns.map((column, index) => ({ ...column, duration: labels[index] }));
  }
  return columns;
}

const isMonthToken = (token: string) => new RegExp(`^(?:${monthPattern})\\.?$`, 'i').test(token);

/** Some bank headers stack “June June” above “2026 2025”. Pair them before reading dates. */
function expandStackedMonths(text: string): string {
  const tokens = text.split(/\s+/).filter(Boolean);
  for (let i = 0; i < tokens.length; i += 1) {
    if (!isMonthToken(tokens[i])) continue;
    let monthEnd = i;
    while (monthEnd < tokens.length && isMonthToken(tokens[monthEnd])) monthEnd += 1;
    let yearEnd = monthEnd;
    while (yearEnd < tokens.length && /^(?:19|20)\d{2}$/.test(tokens[yearEnd])) yearEnd += 1;
    const count = monthEnd - i;
    if (count >= 2 && yearEnd - monthEnd === count) {
      const paired: string[] = [];
      for (let p = 0; p < count; p += 1) paired.push(tokens[i + p], tokens[monthEnd + p]);
      tokens.splice(i, count * 2, ...paired);
      i += count * 2 - 1;
    }
  }
  return tokens.join(' ');
}

function detectUnits(text: string): { currency: BenchmarkCurrency; scale: BenchmarkScale } | undefined {
  const units = text.match(unitPattern) ?? [];
  const keys = new Set(units.map((unit) => `${/US\$|USD|dollars/i.test(unit) ? 'USD' : 'NGN'}-${/million/i.test(unit) ? 'millions' : 'thousands'}`));
  if (keys.size !== 1) return;
  const [currency, scale] = [...keys][0].split('-') as [BenchmarkCurrency, BenchmarkScale];
  return { currency, scale };
}

function amountRow(line: string): { label: string; tokens: string[] } | undefined {
  const tail = rowTail.exec(line);
  if (!tail) return;
  const label = line.slice(0, tail.index).replace(note, '').replace(/\s*\/\s*\(used in\)/gi, '').trim();
  if (!/^[a-z(]/i.test(label)) return;
  return { label, tokens: tail[1].match(new RegExp(money, 'g')) ?? [] };
}

/** Rejoin labels the PDF split from their numeric columns, without swallowing section headings. */
function logicalRows(lines: readonly string[]): string[] {
  const rows: string[] = [];
  let pending = '';
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    if (amountRow(line)) {
      const row = amountRow(line)!;
      rows.push(pending && !metricStart.test(row.label) ? `${pending} ${line}` : line);
      pending = '';
    } else if (metricStart.test(line) && !line.endsWith(':')) {
      pending = line;
    } else {
      pending = '';
    }
  }
  return rows;
}

const dateKey = (date: End) => date.year * 10000 + date.month * 100 + date.day;
const laterDate = (a: End, b: End) => dateKey(b) > dateKey(a) || (dateKey(b) === dateKey(a) && b.duration > a.duration);

function periodOf(date: End, balance: boolean): string {
  const label = `${date.day} ${months[date.month - 1]} ${date.year}`;
  if (balance) return `As at ${label}`;
  if (date.month === 3 && date.duration === 3) return `Q1 ${date.year}`;
  if (date.month === 6 && date.duration === 6) return `H1 ${date.year}`;
  if (date.month === 9 && date.duration === 9) return `9M ${date.year}`;
  if (date.month === 12 && date.duration === 12) return `FY ${date.year}`;
  return `${date.duration}M ended ${label}`;
}

function scopeTokensFromLine(line: string): BenchmarkScope[] {
  const cleaned = line
    .replace(/(?:in\s+)?(?:millions?|thousands?)\s+of\s+(?:(?:nigerian\s+)?naira|us\s+dollars?)/gi, ' ')
    .replace(/(?:₦|NGN|US\$|USD|N)\s*['’]?\s*(?:millions?|thousands?|000s?)\b/gi, ' ')
    .replace(/\bnotes?\b/gi, ' ')
    .replace(/[(),|/•·–—-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return [];
  if (!/^(?:Group|Company|Bank)(?:\s+(?:Group|Company|Bank))*$/i.test(cleaned) && !/^(?:Group|Company|Bank)+$/i.test(cleaned)) return [];
  return (cleaned.match(/Group|Company|Bank/gi) ?? []).map((scope) => /^group$/i.test(scope) ? 'Group' : 'Company');
}

function headerScopeTokens(headerLines: readonly string[]): BenchmarkScope[] {
  const scopes: BenchmarkScope[] = [];
  for (const line of headerLines) {
    const pure = scopeTokensFromLine(line);
    if (pure.length) {
      scopes.push(...pure);
    } else if (readDates(line).length > 0) {
      for (const match of line.matchAll(/\b(Group|Company|Bank)\b/gi)) {
        scopes.push(/^group$/i.test(match[1]) ? 'Group' : 'Company');
      }
    }
  }
  return scopes;
}

function reportingDate(context: string): End | undefined {
  return readDates(expandStackedMonths(context)).map(({ end }) => end).reduce<End | undefined>((latest, date) => !latest || laterDate(latest, date) ? date : latest, undefined);
}

function statement(page: ExtractionPage, consolidatedContext: boolean, scopePreference?: BenchmarkScope): ParsedTable | undefined {
  const lines = page.text.replace(/\u00a0/g, ' ').split(/\r?\n/).map((line) => line.trim());
  const heading = lines.findIndex((line) => title.test(line));
  if (heading < 0) return;
  const caption = lines[heading].match(title)![1].toLowerCase();
  const kind: Kind = caption === 'financial position' ? 'balance' : caption.startsWith('cash') ? 'cashflow' : caption.includes('changes in equity') ? 'equity' : 'income';
  if (kind === 'equity') return;
  let body = lines.slice(heading + 1);
  const isDataRow = (line: string) => amountRow(line) && !/^(?:as at|for the|notes?\b|in\s+(?:millions?|thousands?)\b|\(?₦|NGN|US\$)/i.test(line);
  let rowStart = body.findIndex(isDataRow);
  if (rowStart < 0) {
    // Some PDFs emit the statement title after the table. Keep the data above it.
    body = lines.slice(0, heading);
    rowStart = body.findIndex(isDataRow);
  }
  if (rowStart < 0) return;
  const lead = body.slice(0, rowStart);
  // Long prose lines (directors' reports, signature blocks) are not column headers.
  const headerLines = lead.filter((line) => !/^(?:for the|as at)\b/i.test(line) && line.length <= 180);
  // A wrapped header may run into a prose line. Keep only its trailing "Notes … dates" portion.
  const dateHeaderLines = lead.flatMap((line) => {
    if (/^(?:for the|as at)\b/i.test(line)) return [];
    if (line.length <= 180) return [line];
    const matches = [...line.matchAll(/\bNotes?\b/gi)];
    return matches.length ? [line.slice(matches[matches.length - 1].index)] : [];
  });
  const header = expandStackedMonths(dateHeaderLines.join(' ').replace(/\s+/g, ' '));
  const units = detectUnits(lead.join(' '));
  if (!units) return;
  const preHeading = lines.slice(Math.max(0, heading - 4), heading + 1);
  const context = [...preHeading, ...lead.filter((line) => line.length <= 180)].join(' ');
  const found = readHeaderColumns(header, context).map((end) => ({ end }));
  if (found.length < 2) return;

  const topScopes = headerScopeTokens(headerLines);
  const bottomScopes = lines.flatMap(scopeTokensFromLine);
  let scopes = topScopes.length ? topScopes : bottomScopes;
  // Some PDFs emit the footer labels in reverse order. A footer-only pair is read by convention.
  if (!topScopes.length && scopes.length === 2 && scopes.includes('Group') && scopes.includes('Company')) {
    scopes = scopes.map((_, index) => index < scopes.length / 2 ? 'Group' as const : 'Company' as const);
  }

  let columnScopes: BenchmarkScope[] = [];
  if (scopes.length === found.length) {
    columnScopes = scopes;
  } else if (scopes.length > 0 && found.length % scopes.length === 0) {
    const blockSize = found.length / scopes.length;
    for (const scope of scopes) for (let i = 0; i < blockSize; i += 1) columnScopes.push(scope);
  } else if (scopes.length === 0) {
    const consolidated = /\bconsolidated\b/i.test(lines[heading]);
    const separate = /\bseparate\b/i.test(lines[heading]);
    const single: BenchmarkScope | undefined = consolidated && !separate ? 'Group' : separate && !consolidated
      ? 'Company' : !consolidatedContext ? 'Company' : undefined;
    if (!single) return;
    columnScopes = found.map(() => single);
  } else return;

  const scope = scopePreference ?? (columnScopes.includes('Group') ? 'Group' : 'Company');
  const columns = found.map(({ end }, index) => ({ index, end })).filter(({ index }) => columnScopes[index] === scope);
  if (!columns.length) return;
  const fallbackEnd = columns.reduce<End>((latest, column) => laterDate(latest, column.end) ? column.end : latest, columns[0].end);
  const end = reportingDate(context) ?? fallbackEnd;
  const selected = columns.filter(({ end: column }) => kind === 'balance' || (
    column.month === end.month && column.duration === end.duration && (column.year === end.year || column.year === end.year - 1)
  )).map(({ index, end: column }) => ({ index, period: periodOf(column, kind === 'balance'), end: column }));
  if (new Set(selected.map(({ period }) => period)).size !== selected.length) return;
  return { kind, ...units, scope, selected, columnCount: found.length, rows: logicalRows(body.slice(rowStart)) };
}

function equityCandidates(
  page: ExtractionPage,
  request: StatementRequest,
  consolidatedContext: boolean,
): ExtractionCandidate[] {
  if (!request.metricKeys.includes('total-equity')) return [];
  const lines = page.text.replace(/\u00a0/g, ' ').split(/\r?\n/).map((line) => line.trim());
  const heading = lines.findIndex((line) => title.test(line));
  if (heading < 0 || !/changes in equity/i.test(lines[heading])) return [];
  const titleText = lines[heading];
  const consolidated = /\bconsolidated\b/i.test(titleText);
  const separate = /\bseparate\b/i.test(titleText);
  const explicit = lines.flatMap(scopeTokensFromLine);
  const explicitScopes = new Set(explicit);
  const scope: BenchmarkScope | undefined = explicitScopes.size === 1
    ? [...explicitScopes][0]
    : explicitScopes.size === 0
      ? consolidated && !separate ? 'Group' : separate && !consolidated ? 'Company' : !consolidatedContext ? 'Company' : undefined
      : undefined;
  if (!scope || (request.scope && request.scope !== scope)) return [];

  const body = lines.slice(heading + 1);
  const firstBalance = body.findIndex((line) => /^balance at\b/i.test(line));
  if (firstBalance < 0) return [];
  const headerLines = body.slice(0, firstBalance).filter((line) => line.length <= 180);
  const units = detectUnits(headerLines.join(' '));
  if (!units) return [];
  const end = reportingDate([...lines.slice(Math.max(0, heading - 4), heading + 1), ...headerLines].join(' '));
  if (!end) return [];

  const candidates: ExtractionCandidate[] = [];
  for (const line of logicalRows(body.slice(firstBalance))) {
    const row = amountRow(line);
    if (!row || !/^balance at\b/i.test(row.label)) continue;
    const date = readDates(line)[0]?.end;
    if (!date) continue;
    const samePeriodLastYear = date.month === end.month && date.day === end.day && date.year === end.year - 1;
    const priorYearEnd = date.month === 12 && date.day === 31 && date.year === end.year - 1;
    if (!((dateKey(date) === dateKey(end)) || samePeriodLastYear || priorYearEnd)) continue;
    const token = row.tokens[row.tokens.length - 1];
    if (!token || /^[-–—]$/.test(token)) continue;
    const value = Number(token.replace(/[(),\s]/g, '').replace('−', '-')) * (token.startsWith('(') ? -1 : 1);
    if (!Number.isFinite(value)) continue;
    candidates.push({
      filingId: request.filingId, metric: 'Total equity', metricKey: 'total-equity',
      period: periodOf(date, true), value, ...units, scope,
      sourcePage: page.page, sourceUrl: `${request.url.split('#')[0]}#page=${page.page}`,
    });
  }
  return candidates;
}

export interface StatementRequest {
  filingId: string;
  url: string;
  metricKeys: readonly string[];
  scope?: BenchmarkScope;
}

/** Read primary statement headings, units and column headers. Abstain on ambiguous rows. */
export function extractStatementCandidates(
  request: StatementRequest,
  pages: readonly ExtractionPage[],
): ExtractionCandidate[] {
  const consolidatedContext = pages.some(({ text }) => /\bconsolidated\b/i.test(text.split(/\r?\n/).slice(0, 20).join(' ')));
  const tables = pages.flatMap((page) => {
    const table = statement(page, consolidatedContext, request.scope);
    return table ? [{ page, table }] : [];
  });
  // Do not quietly fill a hole in consolidated figures with a separate-company value.
  const requestedScope = request.scope ?? (tables.some(({ table }) => table.scope === 'Group') ? 'Group' : 'Company');
  const byKey = new Map<string, { candidate: ExtractionCandidate; priority: number }[]>();
  const add = (key: string, candidate: ExtractionCandidate, priority: number) => {
    const group = byKey.get(key) ?? [];
    group.push({ candidate, priority });
    byKey.set(key, group);
  };
  for (const { page, table } of tables) {
    if (table.scope !== requestedScope) continue;
    const validRow = (pattern: RegExp) => table.rows.map(amountRow).find((row) =>
      row && pattern.test(row.label) && (row.tokens.length === table.columnCount ||
        (row.tokens.length === table.columnCount + 1 && /^\d{1,2}(?:\.\d{1,2})?$/.test(row.tokens[0]))));
    const toValue = (token: string | undefined) => {
      if (!token || /^[-–—]$/.test(token)) return undefined;
      const value = Number(token.replace(/[(),\s]/g, '').replace('−', '-')) * (token.startsWith('(') ? -1 : 1);
      return Number.isFinite(value) ? value : undefined;
    };
    for (const [kind, metricKey, pattern] of metrics) {
      if (kind !== table.kind || !request.metricKeys.includes(metricKey)) continue;
      for (const line of table.rows) {
        const row = amountRow(line);
        if (!row || !pattern.test(row.label)) continue;
        // A trailing array of the exact column count, optionally preceded by one note number.
        if (row.tokens.length !== table.columnCount && !(row.tokens.length === table.columnCount + 1 &&
          /^\d{1,2}(?:\.\d{1,2})?$/.test(row.tokens[0]))) continue;
        const values = row.tokens.slice(-table.columnCount);
        for (const { index, period, end } of table.selected) {
          const value = toValue(values[index]);
          if (value === undefined) continue; // A dash is not a sourced numeric zero.
          const candidatePeriod = metricKey === 'cash' && table.kind === 'cashflow' ? periodOf(end, true) : period;
          const key = `${metricKey}|${table.scope}|${candidatePeriod}`;
          add(key, {
            filingId: request.filingId, metric: row.label, metricKey, period: candidatePeriod, value,
            currency: table.currency, scale: metricKey === 'eps' ? 'per-share' : table.scale, scope: table.scope,
            sourcePage: page.page, sourceUrl: `${request.url.split('#')[0]}#page=${page.page}`,
          }, table.kind === 'balance' ? 0 : table.kind === 'income' ? 1 : 2);
        }
      }
    }
    // Some statements print an unlabelled equity subtotal. Assets less liabilities is the same identity.
    if (table.kind === 'balance' && request.metricKeys.includes('total-equity') && !validRow(/^total (?:shareholders['’] )?equity$/i)) {
      const assets = validRow(/^total assets$/i);
      const liabilities = validRow(/^total liabilities$/i);
      if (assets && liabilities) {
        const assetValues = assets.tokens.slice(-table.columnCount);
        const liabilityValues = liabilities.tokens.slice(-table.columnCount);
        for (const { index, period } of table.selected) {
          const asset = toValue(assetValues[index]);
          const liability = toValue(liabilityValues[index]);
          if (asset === undefined || liability === undefined) continue;
          add(`total-equity|${table.scope}|${period}`, {
            filingId: request.filingId, metric: 'Total equity (calculated: total assets less total liabilities)',
            metricKey: 'total-equity', period, value: asset - liability,
            currency: table.currency, scale: table.scale, scope: table.scope,
            sourcePage: page.page, sourceUrl: `${request.url.split('#')[0]}#page=${page.page}`,
          }, 1);
        }
      }
    }
  }
  for (const page of pages) {
    for (const candidate of equityCandidates(page, request, consolidatedContext)) {
      add(`${candidate.metricKey}|${candidate.scope}|${candidate.period}`, candidate, 3);
    }
  }
  const bestByMetricScope = new Map<string, number>();
  for (const group of byKey.values()) {
    for (const { candidate, priority } of group) {
      const key = `${candidate.metricKey}|${candidate.scope}`;
      bestByMetricScope.set(key, Math.min(bestByMetricScope.get(key) ?? priority, priority));
    }
  }
  return [...byKey.values()].flatMap((group) => {
    const metricScope = `${group[0].candidate.metricKey}|${group[0].candidate.scope}`;
    const best = bestByMetricScope.get(metricScope);
    const top = group.filter(({ priority }) => priority === best).map(({ candidate }) => candidate);
    if (new Set(top.map(({ value }) => value)).size !== 1) return [];
    const signatures = new Set(top.map((candidate) => `${candidate.value}|${candidate.sourcePage}|${candidate.scale}|${candidate.currency}`));
    return signatures.size === 1 ? [top[0]] : [];
  });
}
