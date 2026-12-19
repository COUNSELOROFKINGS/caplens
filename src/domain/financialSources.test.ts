import { describe, expect, it } from 'vitest';
import { COMPANY_FILINGS, findCompanyFilings, findExchangeProfile, verifiedFilingAnalysis } from './financialSources';
import {
  verifiedFY2025Filings,
  verifiedH1Interims,
  verifiedInterims,
  verifiedOtherInterims,
  verifiedQ1Interims,
} from '../data/verifiedInterims';

describe('company filing catalogs', () => {
  it.each(['UBA', 'United Bank for Africa Plc', 'United Bank of Africa Plc'])(
    'resolves %s to UBA’s official filing catalog',
    (name) => {
      const catalog = findCompanyFilings(name);
      expect(catalog?.officialPageUrl).toBe(
        'https://www.ubagroup.com/investors/financial-reports/',
      );
      expect(catalog?.filings.filter(({ id }) => id.startsWith('uba-'))).toHaveLength(14);
    },
  );

  it('includes UBA annual reports 2020–2025 and an analysis for FY2024', () => {
    const catalog = findCompanyFilings('UBA');
    const annualYears = catalog?.filings
      .filter((filing) => filing.kind === 'Annual report')
      .map((filing) => filing.year);
    expect(annualYears).toEqual([2025, 2024, 2023, 2022, 2021, 2020]);
    const fy2024 = catalog?.filings.find((filing) => filing.id === 'uba-2024-annual');
    expect(fy2024?.analysis?.metrics).toHaveLength(6);
    expect(fy2024?.analysis?.metrics.find(({ label }) => label === 'Deposits from customers'))
      .toMatchObject({ value: '₦21.89tn', note: expect.stringContaining('₦21,894,689,000,000') });
    expect(fy2024?.analysis?.points.learner.length).toBeGreaterThan(0);
    expect(fy2024?.analysis?.points.creditor.length).toBeGreaterThan(0);
    expect(fy2024?.analysis?.points.shareholder.length).toBeGreaterThan(0);
  });

  it('resolves the refinery and exposes a cited lens analysis', () => {
    const catalog = findCompanyFilings('Dangote Refinery');
    expect(catalog?.filings).toHaveLength(1);
    const analysis = catalog?.filings[0].analysis;
    expect(analysis?.metrics.find((metric) => metric.label === 'Revenue')?.value).toBe('₦30.74tn');
    expect(analysis?.metrics.find((metric) => metric.label === 'Profit after tax')?.value).toBe(
      '₦6.46tn',
    );
  });

  it('keeps every filing link official HTTPS and every id unique', () => {
    const ids = COMPANY_FILINGS.flatMap((catalog) => catalog.filings.map((filing) => filing.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const catalog of COMPANY_FILINGS) {
      for (const filing of catalog.filings) {
        expect(filing.url.startsWith('https://')).toBe(true);
      }
    }
  });

  it('does not match partial names or other Dangote entities', () => {
    for (const name of ['Dangote', 'Dangote Flour Mills Plc', 'United Bank', '']) {
      expect(findCompanyFilings(name)).toBeUndefined();
    }
  });

  it.each(['DANGCEM', 'MTNN'])('shows four separate reporting periods for %s in descending order', (ticker) => {
    expect(findCompanyFilings(ticker)?.filings.map(({ period }) => period)).toEqual([
      'Nine months ended 30 Sep 2026',
      'Six months ended 30 Jun 2026',
      'Quarter ended 31 Mar 2026',
      'Year ended 31 Dec 2025',
    ]);
  });

  it('finds four recent NGX statements for Zenith and analyzes all four checked periods', () => {
    const filings = findCompanyFilings('Zenith Bank Plc')?.filings ?? [];
    expect(filings).toHaveLength(4);
    expect(filings[0]?.period).toBe('Nine months 2026');
    expect(filings.every(({ url }) => url.startsWith('https://doclib.ngxgroup.com/'))).toBe(true);
    expect(filings.filter(({ analysis }) => analysis)).toHaveLength(4);
    expect(filings[3]?.status).toBe('Audited · NGX PDF');
    expect(findExchangeProfile('Zenith Bank Plc')).toContain('symbol=ZENITHBANK');
    expect(findExchangeProfile('Zenith')).toBeUndefined();
  });

  it.each([
    ['UBA', '₦401,604,000,000', 2],
    ['ZENITHBANK', '₦675,826,000,000', 4],
    ['MTNN', '₦1,165,174,000,000', 13],
    ['DANGCEM', '₦974,794,000,000', 5],
    ['ACCESSCORP', '₦474,168,000,000', 4],
    ['GTCO', '₦614,571,977,000', 7],
    ['BUACEMENT', '₦463,095,309,000', 9],
    ['NESTLE', '₦103,374,052,000', 14],
  ])('uses the verified PDF and exact reported profit for %s', (ticker, amount, page) => {
    const filing = findCompanyFilings(ticker)?.filings[0];
    expect(filing?.analysis?.metrics).toHaveLength(6);
    expect(filing?.analysis?.metrics[1]).toMatchObject({
      note: expect.stringContaining(amount),
      sourceUrl: `${filing?.url}#page=${page}`,
    });
  });

  it('preserves Seplat’s published USD unit and labels it as USD', () => {
    const filing = findCompanyFilings('SEPLAT')?.filings[0];
    expect(filing?.analysis?.metrics[0]).toMatchObject({
      label: 'Revenue',
      value: 'US$2,763.5m',
      note: expect.stringContaining('US$2,763.5 million'),
      sourceUrl: `${filing?.url}#page=10`,
    });
    expect(filing?.analysis?.note).toContain('US dollars');
  });

  it('compares verified metrics only with figures from the same prior-year column', () => {
    const mtn = findCompanyFilings('MTNN')?.filings[0].analysis?.comparisons ?? [];
    expect(mtn.find(({ label }) => label === 'Revenue')).toMatchObject({
      label: 'Revenue',
      current: '₦4.61tn',
      previous: '₦3.73tn',
      change: '+23.6%',
      direction: 'up',
      note: 'Group · Nine months ended 30 Sep 2026 vs 2025',
    });
    expect(mtn.find(({ label }) => label === 'Operating cash flow')?.direction).toBe('up');

    const seplat = findCompanyFilings('SEPLAT')?.filings[0].analysis?.comparisons ?? [];
    expect(seplat.find(({ label }) => label === 'Revenue')).toMatchObject({
      current: 'US$2,763.5m',
      previous: 'US$2,176.6m',
      change: '+27.0%',
    });

    const uba = findCompanyFilings('UBA')?.filings[0].analysis?.comparisons ?? [];
    expect(uba.map(({ label }) => label)).toEqual([
      'Net interest income',
      'Profit for the period',
      'Earnings per share',
    ]);
  });

  it('does not carry figures or comparisons between two filings of the same company', () => {
    const [current, h1, q1, fy] = findCompanyFilings('MTNN')!.filings;
    const analysis = verifiedFilingAnalysis(current);
    expect(analysis?.metrics).toHaveLength(6);
    expect(verifiedFilingAnalysis(h1)?.metrics.every(({ sourceUrl }) => sourceUrl?.startsWith(`${h1.url}#page=`))).toBe(true);
    expect(verifiedFilingAnalysis(q1)?.metrics.every(({ sourceUrl }) => sourceUrl?.startsWith(`${q1.url}#page=`))).toBe(true);
    expect(verifiedFilingAnalysis(fy)?.metrics.every(({ sourceUrl }) => sourceUrl?.startsWith(`${fy.url}#page=`))).toBe(true);
    const unchecked = findCompanyFilings('UBA')!.filings.find(({ id }) => id === 'uba-2025-annual')!;
    expect(verifiedFilingAnalysis(unchecked)).toBeUndefined();
    expect(verifiedFilingAnalysis({ ...unchecked, analysis })).toBeUndefined();
    expect(verifiedFilingAnalysis({
      ...current,
      analysis: { ...analysis!, comparisons: [{ ...analysis!.comparisons![0], sourceUrl: `${unchecked.url}#page=1` }] },
    })).toBeUndefined();
  });

  it('links manually checked annual and refinery figures to their exact PDF pages', () => {
    const annual = findCompanyFilings('UBA')!.filings.find(({ id }) => id === 'uba-2024-annual')!;
    expect(verifiedFilingAnalysis(annual)?.metrics[0].sourceUrl).toBe(`${annual.url}#page=84`);
    const refinery = findCompanyFilings('Dangote Refinery')!.filings[0];
    expect(verifiedFilingAnalysis(refinery)?.metrics[2].sourceUrl).toBe(`${refinery.url}#page=9`);
  });

  it('labels Nestlé’s reported figures as Company, not Group', () => {
    const analysis = verifiedFilingAnalysis(findCompanyFilings('NESTLE')!.filings[0]);
    expect(analysis?.metrics.every(({ note }) => note?.startsWith('Company ·'))).toBe(true);
    expect(analysis?.points.learner[0]).toContain('Company profit');
  });

  it('labels BUA Cement’s standalone filing as Company, not Group', () => {
    const analysis = verifiedFilingAnalysis(findCompanyFilings('BUACEMENT')!.filings[0]);
    expect(analysis?.metrics.every(({ note }) => note?.startsWith('Company ·'))).toBe(true);
    expect(analysis?.points.learner[0]).toContain('Company profit');
  });

  it.each([
    ['MTNN', 'Profit and revenue grew', 'Cash-backed profit', 'Not enough data'],
    ['DANGCEM', 'Profit and revenue grew', 'Cash-backed profit', 'Not enough data'],
    ['BUACEMENT', 'Profit and revenue grew', 'Profit ahead of cash', 'Not enough data'],
    ['SEPLAT', 'Profit and revenue grew', 'Cash-backed profit', 'Cash below borrowings'],
    ['ZENITHBANK', 'Profit declined', 'Not enough data', 'Borrowings below half of equity'],
  ])('builds an evidence-limited overview for %s without an overall score', (ticker, performance, cash, balance) => {
    const overview = verifiedFilingAnalysis(findCompanyFilings(ticker)!.filings[0])!.overview!;
    const statuses = overview.dimensions.map(({ status }) => status);
    expect(statuses).toEqual([performance, cash, balance, 'Not yet verified']);
    expect(overview.overall.status).toBe('Not rated yet');
    expect(overview.overall.detail).toContain('Legal checks are not verified');
  });

  it.each([
    ['FIRSTHOLDCO', 'First HoldCo Plc', 'Group', '₦744.45bn', 5],
    ['STANBIC', 'Stanbic IBTC Holdings Plc', 'Group', '₦370.36bn', 4],
    ['ETI', 'Ecobank Transnational Incorporated', 'Group', '₦707.4bn', 9],
    ['GUINNESS', 'Guinness Nigeria Plc', 'Company', '₦40.69bn', 4],
    ['NB', 'Nigerian Breweries Plc', 'Group', '₦114.1bn', 3],
    ['TOTAL', 'TotalEnergies Marketing Nigeria Plc', 'Company', '₦5.84bn', 4],
  ])('attaches cited 9M 2026 figures to %s', (ticker, company, scope, profit, page) => {
    const catalog = findCompanyFilings(ticker);
    const filing = catalog?.filings[0];
    const analysis = filing && verifiedFilingAnalysis(filing);
    expect(catalog?.company).toBe(company);
    expect(filing?.url).toContain('doclib.ngxgroup.com');
    expect(analysis?.metrics).toHaveLength(ticker === 'NB' || ticker === 'TOTAL' ? 7 : 6);
    expect(analysis?.metrics.find(({ label }) => label === 'Profit for the period')).toMatchObject({
      value: profit,
      sourceUrl: `${filing?.url}#page=${page}`,
      note: expect.stringContaining(`${scope} ·`),
    });
    expect(analysis?.overview?.overall.status).toBe('Not rated yet');
  });

  it.each([
    ['FIRSTHOLDCO', 'Profit grew', 'Not enough data', 'Borrowings below half of equity'],
    ['STANBIC', 'Profit grew', 'Not enough data', 'Borrowings below half of equity'],
    ['ETI', 'Broadly flat', 'Not enough data', 'Borrowings below equity'],
    ['GUINNESS', 'Profit and revenue grew', 'Cash-backed profit', 'Not enough data'],
    ['NB', 'Profit and revenue grew', 'Cash-backed profit', 'Borrowings below half of equity'],
    ['TOTAL', 'Returned to profit', 'Cash-backed profit', 'Borrowings exceed equity'],
  ])('builds the evidence-limited overview for %s', (ticker, performance, cash, balance) => {
    const overview = verifiedFilingAnalysis(findCompanyFilings(ticker)!.filings[0])!.overview!;
    expect(overview.dimensions.map(({ status }) => status)).toEqual([
      performance, cash, balance, 'Not yet verified',
    ]);
  });

  it.each([
    ['FIDELITYBK', 'Fidelity Bank Plc', 'Group', '₦185,034,000,000', 5, '₦551.45bn'],
    ['FCMB', 'FCMB Group Plc', 'Group', '₦232,914,686,000', 3, '₦534.18bn'],
    ['INTBREW', 'International Breweries Plc', 'Company', '₦54,506,091,000', 5, '₦482.61bn'],
    ['BUAFOODS', 'BUA Foods Plc', 'Group', '₦450,467,631,000', 12, '₦1.15tn'],
    ['TRANSPOWER', 'Transcorp Power Plc', 'Company', '₦56,501,150,000', 7, '₦266.14bn'],
    ['NAHCO', 'Nigerian Aviation Handling Company Plc', 'Group', '₦16,041,583,000', 4, '₦55.64bn'],
  ])('attaches reviewed Q3 2026 figures to %s with the correct scope and page', (ticker, company, scope, profit, page, revenueOrInterest) => {
    const catalog = findCompanyFilings(ticker);
    const filing = catalog?.filings[0];
    const analysis = filing && verifiedFilingAnalysis(filing);
    expect(catalog?.company).toBe(company);
    expect(filing?.url).toContain('doclib.ngxgroup.com');
    expect(analysis?.metrics).toHaveLength(6);
    expect(analysis?.metrics.find(({ label }) => label === 'Profit for the period')).toMatchObject({
      note: expect.stringContaining(`${scope} ·`),
      sourceUrl: `${filing?.url}#page=${page}`,
    });
    expect(analysis?.metrics.find(({ label }) => label === 'Profit for the period')?.note).toContain(profit);
    expect(analysis?.metrics[0]).toMatchObject({
      value: revenueOrInterest,
      note: expect.stringContaining(`${scope} ·`),
    });
    expect(analysis?.overview?.overall.status).toBe('Not rated yet');
  });

  it.each([
    ['FIDELITYBK', 'Profit declined', 'Not enough data', 'Borrowings below equity'],
    ['FCMB', 'Profit grew', 'Not enough data', 'Borrowings below equity'],
    ['INTBREW', 'Profit declined', 'Cash-backed profit', 'Not enough data'],
    ['BUAFOODS', 'Mixed trend', 'Not enough data', 'Not enough data'],
    ['TRANSPOWER', 'Profit declined', 'Cash-backed profit', 'Not enough data'],
    ['NAHCO', 'Profit and revenue grew', 'Near reported profit', 'Not enough data'],
  ])('builds the reviewed overview for %s', (ticker, performance, cash, balance) => {
    const overview = verifiedFilingAnalysis(findCompanyFilings(ticker)!.filings[0])!.overview!;
    expect(overview.dimensions.map(({ status }) => status)).toEqual([
      performance, cash, balance, 'Not yet verified',
    ]);
  });

  it('uses the corrected Transcorp Power revenue columns and keeps its OCF on page 11', () => {
    const filing = findCompanyFilings('TRANSPOWER')!.filings[0];
    const analysis = verifiedFilingAnalysis(filing)!;
    expect(analysis.metrics.find(({ label }) => label === 'Revenue')).toMatchObject({
      value: '₦266.14bn',
      sourceUrl: `${filing.url}#page=7`,
    });
    expect(analysis.comparisons?.find(({ label }) => label === 'Revenue')).toMatchObject({
      current: '₦266.14bn',
      previous: '₦308.54bn',
      direction: 'down',
      note: 'Company · Nine months ended 30 Sep 2026 vs 2025',
    });
    expect(analysis.metrics.find(({ label }) => label === 'Operating cash flow')).toMatchObject({
      value: '₦56.81bn',
      sourceUrl: `${filing.url}#page=11`,
    });
  });

  it('shows BUA Foods EPS without treating it as operating cash flow', () => {
    const filing = findCompanyFilings('BUAFOODS')!.filings[0];
    const analysis = verifiedFilingAnalysis(filing)!;
    expect(analysis.metrics.find(({ label }) => label === 'Earnings per share')).toMatchObject({
      value: '₦25.03',
      sourceUrl: `${filing.url}#page=12`,
    });
    expect(analysis.comparisons?.find(({ label }) => label === 'Earnings per share')).toMatchObject({
      current: '₦25.03',
      previous: '₦22.52',
      note: 'Group · Nine months ended 30 Sep 2026 vs 2025 · ₦ per share',
    });
    expect(analysis.points.creditor[0]).toContain('Operating cash flow is not in this verified snapshot');
    expect(analysis.points.creditor[0]).not.toContain('25.03');
    expect(analysis.points.creditor[0]).not.toContain('per share');
  });

  it('describes TotalEnergies’ swing from loss to profit without a misleading growth percentage', () => {
    const analysis = verifiedFilingAnalysis(findCompanyFilings('TOTAL')!.filings[0])!;
    expect(analysis.comparisons?.find(({ label }) => label === 'Profit for the period')).toMatchObject({
      current: '₦5.84bn',
      previous: '−₦14.1bn',
      change: 'Loss to profit',
      direction: 'up',
    });
    expect(analysis.points.learner[0]).toContain('compared with a loss of ₦14.1bn');
  });

  it('preserves Ecobank’s consolidated naira-thousands unit and clarifies the currency columns', () => {
    const filing = findCompanyFilings('ETI')!.filings[0];
    const analysis = verifiedFilingAnalysis(filing)!;
    expect(analysis.metrics[0]).toMatchObject({
      label: 'Net interest income',
      value: '₦1.55tn',
      note: expect.stringContaining('₦1,550,440,820,000'),
      sourceUrl: `${filing.url}#page=9`,
    });
    expect(analysis.note).toContain('both US dollars and naira');
    expect(analysis.note).toContain('naira-thousands');
  });

  it('builds an overview for every verified snapshot, including the annual report and refinery', () => {
    const verifiedFilings = [...new Set([
      ...Object.keys(verifiedInterims),
      ...Object.keys(verifiedH1Interims),
      ...Object.keys(verifiedQ1Interims),
      ...Object.keys(verifiedFY2025Filings),
      ...Object.keys(verifiedOtherInterims),
      'Dangote Refinery',
    ])]
      .flatMap((company) => findCompanyFilings(company)?.filings ?? [])
      .filter((filing) => verifiedFilingAnalysis(filing));
    expect(verifiedFilings).toHaveLength(118);
    expect(verifiedFilings.every((filing) => verifiedFilingAnalysis(filing)?.overview?.overall.status === 'Not rated yet')).toBe(true);
    const refinery = findCompanyFilings('Dangote Refinery')!.filings[0].analysis!.overview!;
    expect(refinery.dimensions.map(({ status }) => status)).toEqual([
      'Returned to profit',
      'Profit ahead of cash',
      'Assets cover liabilities',
      'Not yet verified',
    ]);
    const ubaAnnual = findCompanyFilings('UBA')!.filings.find(({ id }) => id === 'uba-2024-annual')!.analysis!.overview!;
    expect(ubaAnnual.dimensions[0].status).toBe('No verified trend');
    expect(ubaAnnual.overall.status).toBe('Not rated yet');
  });

  it.each([
    ['UBA', 'United Bank for Africa Plc', 'Group', '₦255.45bn', '₦255,452,000,000', 21, '₦775.71bn'],
    ['ZENITHBANK', 'Zenith Bank Plc', 'Group', '₦430.76bn', '₦430,762,000,000', 32, '₦1.25tn'],
    ['ACCESSCORP', 'Access Holdings Plc', 'Group', '₦266.72bn', '₦266,717,000,000', 48, '₦999.59bn'],
    ['MTNN', 'MTN Nigeria Communications Plc', 'Group', '₦707.54bn', '₦707,541,000,000', 18, '₦2.99tn'],
    ['DANGCEM', 'Dangote Cement Plc', 'Group', '₦638.53bn', '₦638,534,000,000', 3, '₦2.51tn'],
    ['NESTLE', 'Nestlé Nigeria Plc', 'Company', '₦64.78bn', '₦64,776,832,000', 14, '₦650.76bn'],
    ['GTCO', 'Guaranty Trust Holding Company Plc', 'Group', '₦414.19bn', '₦414,185,882,000', 62, '₦649.6bn'],
    ['FIDELITYBK', 'Fidelity Bank Plc', 'Group', '₦123.84bn', '₦123,842,000,000', 4, '₦366.58bn'],
    ['FCMB', 'FCMB Group Plc', 'Group', '₦139.86bn', '₦139,859,944,000', 3, '₦356.35bn'],
  ])('attaches reviewed H1 2026 figures to %s with the correct scope and page', (ticker, company, scope, profit, exactProfit, page, firstMetric) => {
    const catalog = findCompanyFilings(ticker);
    const filing = catalog?.filings.find(({ url }) => url === verifiedH1Interims[ticker as keyof typeof verifiedH1Interims].url);
    const analysis = filing && verifiedFilingAnalysis(filing);
    expect(catalog?.company).toBe(company);
    expect(filing?.url).toContain('doclib.ngxgroup.com');
    expect(analysis?.metrics).toHaveLength(6);
    expect(analysis?.metrics.find(({ label }) => label === 'Profit for the period')).toMatchObject({
      value: profit,
      note: expect.stringContaining(`${scope} · six months ended 30 Jun 2026`),
      sourceUrl: `${filing?.url}#page=${page}`,
    });
    expect(analysis?.metrics.find(({ label }) => label === 'Profit for the period')?.note).toContain(exactProfit);
    expect(analysis?.metrics[0]).toMatchObject({
      value: firstMetric,
      note: expect.stringContaining(`${scope} · six months ended 30 Jun 2026`),
    });
    expect(analysis?.points.learner[0]).toContain('for the same six months in 2025');
    expect(analysis?.overview?.overall.status).toBe('Not rated yet');
  });

  it.each([
    ['UBA', 'Profit declined', 'Not enough data', 'Not enough data'],
    ['ZENITHBANK', 'Profit declined', 'Not enough data', 'Borrowings below half of equity'],
    ['ACCESSCORP', 'Profit grew', 'Not enough data', 'Borrowings below half of equity'],
    ['MTNN', 'Profit and revenue grew', 'Cash-backed profit', 'Not enough data'],
    ['DANGCEM', 'Profit and revenue grew', 'Cash-backed profit', 'Not enough data'],
    ['NESTLE', 'Profit and revenue grew', 'Profit ahead of cash', 'Not enough data'],
    ['GTCO', 'Profit declined', 'Not enough data', 'Not enough data'],
    ['FIDELITYBK', 'Profit declined', 'Not enough data', 'Borrowings below equity'],
    ['FCMB', 'Profit grew', 'Not enough data', 'Borrowings below equity'],
  ])('builds the reviewed H1 overview for %s', (ticker, performance, cash, balance) => {
    const filing = findCompanyFilings(ticker)!.filings.find(({ url }) => url === verifiedH1Interims[ticker as keyof typeof verifiedH1Interims].url)!;
    const overview = verifiedFilingAnalysis(filing)!.overview!;
    expect(overview.dimensions.map(({ status }) => status)).toEqual([
      performance, cash, balance, 'Not yet verified',
    ]);
  });

  it('uses Dangote Cement’s presented 30 June 2025 balance comparative and labels six-month EPS correctly', () => {
    const filing = findCompanyFilings('DANGCEM')!.filings.find(({ url }) => url === verifiedH1Interims.DANGCEM.url)!;
    const analysis = verifiedFilingAnalysis(filing)!;
    expect(analysis.metrics.find(({ label }) => label === 'Total equity')).toMatchObject({
      value: '₦3.17tn',
      note: expect.stringContaining('As at 30 Jun 2026'),
      sourceUrl: `${filing.url}#page=6`,
    });
    expect(analysis.comparisons?.find(({ label }) => label === 'Total equity')).toMatchObject({
      current: '₦3.17tn',
      previous: '₦2.22tn',
      note: 'Group · As at 30 Jun 2026 vs 30 Jun 2025',
    });
    expect(analysis.comparisons?.find(({ label }) => label === 'Earnings per share')).toMatchObject({
      current: '₦38.22',
      previous: '₦30.74',
      note: 'Group · Six months ended 30 Jun 2026 vs 2025 · ₦ per share',
    });
  });

  it('keeps MTNN’s H1 cash note on the balance-sheet line and Nestlé labelled Company', () => {
    const mtnn = verifiedFilingAnalysis(
      findCompanyFilings('MTNN')!.filings.find(({ url }) => url === verifiedH1Interims.MTNN.url)!,
    )!;
    expect(mtnn.metrics.find(({ label }) => label === 'Cash and cash equivalents (balance sheet)')?.note)
      .toContain('₦458,930,000,000');
    expect(mtnn.note).toContain('not the cash-flow closing balance');
    const nestle = verifiedFilingAnalysis(
      findCompanyFilings('NESTLE')!.filings.find(({ url }) => url === verifiedH1Interims.NESTLE.url)!,
    )!;
    expect(nestle.metrics.every(({ note }) => note?.startsWith('Company ·'))).toBe(true);
    expect(nestle.points.learner[1]).toContain('six-month margin');
  });

  it.each([
    ['UBA', 'United Bank for Africa Plc', 'Group', '₦146.62bn', '₦146,623,000,000', 2, '₦383.71bn'],
    ['ZENITHBANK', 'Zenith Bank Plc', 'Group', '₦314.02bn', '₦314,016,000,000', 4, '₦634.08bn'],
    ['ACCESSCORP', 'Access Holdings Plc', 'Group', '₦216.54bn', '₦216,537,000,000', 4, '₦338.86bn'],
    ['MTNN', 'MTN Nigeria Communications Plc', 'Group', '₦355.5bn', '₦355,501,000,000', 4, '₦1.5tn'],
    ['DANGCEM', 'Dangote Cement Plc', 'Group', '₦321.1bn', '₦321,098,000,000', 3, '₦1.2tn'],
    ['NESTLE', 'Nestlé Nigeria Plc', 'Company', '₦39bn', '₦38,997,859,000', 14, '₦326.13bn'],
    ['GTCO', 'Guaranty Trust Holding Company Plc', 'Group', '₦218.13bn', '₦218,126,653,000', 7, '₦356.29bn'],
    ['FIDELITYBK', 'Fidelity Bank Plc', 'Group', '₦74.47bn', '₦74,471,000,000', 4, '₦180.77bn'],
    ['FCMB', 'FCMB Group Plc', 'Group', '₦76.53bn', '₦76,526,706,000', 3, '₦168.35bn'],
  ])('attaches reviewed Q1 2026 figures to %s with the correct scope and page', (ticker, company, scope, profit, exactProfit, page, firstMetric) => {
    const filing = findCompanyFilings(ticker)!.filings.find(({ url }) => url === verifiedQ1Interims[ticker as keyof typeof verifiedQ1Interims].url)!;
    const analysis = verifiedFilingAnalysis(filing)!;
    expect(findCompanyFilings(ticker)?.company).toBe(company);
    expect(filing.url).toContain('doclib.ngxgroup.com');
    expect(analysis.metrics).toHaveLength(6);
    expect(analysis.metrics.find(({ label }) => label === 'Profit for the period')).toMatchObject({
      value: profit,
      note: expect.stringContaining(`${scope} · three months ended 31 Mar 2026`),
      sourceUrl: `${filing.url}#page=${page}`,
    });
    expect(analysis.metrics.find(({ label }) => label === 'Profit for the period')?.note).toContain(exactProfit);
    expect(analysis.metrics[0]).toMatchObject({
      value: firstMetric,
      note: expect.stringContaining(`${scope} · three months ended 31 Mar 2026`),
    });
    expect(analysis.points.learner[0]).toContain('for the same three months in 2025');
    expect(analysis.overview?.overall.status).toBe('Not rated yet');
  });

  it.each([
    ['UBA', 'Profit declined', 'Not enough data', 'Not enough data'],
    ['ZENITHBANK', 'Broadly flat', 'Not enough data', 'Borrowings below half of equity'],
    ['ACCESSCORP', 'Profit grew', 'Not enough data', 'Borrowings below half of equity'],
    ['MTNN', 'Profit and revenue grew', 'Cash-backed profit', 'Not enough data'],
    ['DANGCEM', 'Profit and revenue grew', 'Cash-backed profit', 'Not enough data'],
    ['NESTLE', 'Profit and revenue grew', 'Cash-backed profit', 'Not enough data'],
    ['GTCO', 'Profit declined', 'Not enough data', 'Not enough data'],
    ['FIDELITYBK', 'Profit declined', 'Not enough data', 'Borrowings below equity'],
    ['FCMB', 'Profit grew', 'Not enough data', 'Borrowings below equity'],
  ])('builds the reviewed Q1 overview for %s', (ticker, performance, cash, balance) => {
    const filing = findCompanyFilings(ticker)!.filings.find(({ url }) => url === verifiedQ1Interims[ticker as keyof typeof verifiedQ1Interims].url)!;
    const overview = verifiedFilingAnalysis(filing)!.overview!;
    expect(overview.dimensions.map(({ status }) => status)).toEqual([
      performance, cash, balance, 'Not yet verified',
    ]);
  });

  it('keeps Dangote Cement Q1 on the presented 31 March 2025 equity comparative', () => {
    const filing = findCompanyFilings('DANGCEM')!.filings.find(({ url }) => url === verifiedQ1Interims.DANGCEM.url)!;
    const analysis = verifiedFilingAnalysis(filing)!;
    expect(analysis.comparisons?.find(({ label }) => label === 'Total equity')).toMatchObject({
      current: '₦2.86tn',
      previous: '₦2.38tn',
      note: 'Group · As at 31 Mar 2026 vs 31 Mar 2025',
    });
    expect(analysis.comparisons?.find(({ label }) => label === 'Earnings per share')).toMatchObject({
      current: '₦19.14',
      previous: '₦12.29',
      note: 'Group · Three months ended 31 Mar 2026 vs 2025 · ₦ per share',
    });
  });

  it.each([
    ['UBA', 'United Bank for Africa Plc', 'Group', '₦404.7bn', '₦404,696,000,000', 40, '₦1.62tn'],
    ['ZENITHBANK', 'Zenith Bank Plc', 'Group', '₦1.04tn', '₦1,040,546,000,000', 110, '₦2.64tn'],
    ['ACCESSCORP', 'Access Holdings Plc', 'Group', '₦743.04bn', '₦743,045,000,000', 86, '₦1.36tn'],
    ['MTNN', 'MTN Nigeria Communications Plc', 'Group', '₦1.11tn', '₦1,112,846,000,000', 64, '₦5.2tn'],
    ['DANGCEM', 'Dangote Cement Plc', 'Group', '₦1.01tn', '₦1,014,921,000,000', 21, '₦4.31tn'],
    ['NESTLE', 'Nestlé Nigeria Plc', 'Company', '₦104.97bn', '₦104,966,001,000', 27, '₦1.21tn'],
    ['GTCO', 'Guaranty Trust Holding Company Plc', 'Group', '₦865.75bn', '₦865,746,687,000', 70, '₦1.26tn'],
    ['FIDELITYBK', 'Fidelity Bank Plc', 'Group', '₦242.44bn', '₦242,444,000,000', 53, '₦831.35bn'],
    ['FCMB', 'FCMB Group Plc', 'Group', '₦176.91bn', '₦176,908,273,000', 3, '₦502.89bn'],
  ])('attaches reviewed year-end 2025 figures to %s with the correct scope and page', (ticker, company, scope, profit, exactProfit, page, firstMetric) => {
    const filing = findCompanyFilings(ticker)!.filings.find(({ url }) => url === verifiedFY2025Filings[ticker as keyof typeof verifiedFY2025Filings].url)!;
    const analysis = verifiedFilingAnalysis(filing)!;
    expect(findCompanyFilings(ticker)?.company).toBe(company);
    expect(filing.url).toContain('doclib.ngxgroup.com');
    expect(analysis.metrics).toHaveLength(6);
    expect(analysis.metrics.find(({ label }) => label === 'Profit for the period')).toMatchObject({
      value: profit,
      note: expect.stringContaining(`${scope} · year ended 31 Dec 2025`),
      sourceUrl: `${filing.url}#page=${page}`,
    });
    expect(analysis.metrics.find(({ label }) => label === 'Profit for the period')?.note).toContain(exactProfit);
    expect(analysis.metrics[0]).toMatchObject({
      value: firstMetric,
      note: expect.stringContaining(`${scope} · year ended 31 Dec 2025`),
    });
    expect(analysis.overview?.overall.status).toBe('Not rated yet');
  });

  it.each([
    ['UBA', 'Profit declined', 'Not enough data', 'Not enough data'],
    ['ZENITHBANK', 'Broadly flat', 'Not enough data', 'Borrowings below half of equity'],
    ['ACCESSCORP', 'Profit grew', 'Not enough data', 'Borrowings below half of equity'],
    ['MTNN', 'Returned to profit', 'Cash-backed profit', 'Not enough data'],
    ['DANGCEM', 'Profit and revenue grew', 'Cash-backed profit', 'Not enough data'],
    ['NESTLE', 'Returned to profit', 'Cash-backed profit', 'Not enough data'],
    ['GTCO', 'Profit declined', 'Not enough data', 'Not enough data'],
    ['FIDELITYBK', 'Profit declined', 'Not enough data', 'Borrowings below equity'],
    ['FCMB', 'Profit grew', 'Not enough data', 'Borrowings below half of equity'],
  ])('builds the reviewed year-end 2025 overview for %s', (ticker, performance, cash, balance) => {
    const filing = findCompanyFilings(ticker)!.filings.find(({ url }) => url === verifiedFY2025Filings[ticker as keyof typeof verifiedFY2025Filings].url)!;
    const overview = verifiedFilingAnalysis(filing)!.overview!;
    expect(overview.dimensions.map(({ status }) => status)).toEqual([
      performance, cash, balance, 'Not yet verified',
    ]);
  });

  it('marks eight year-end filings audited and FCMB explicitly unaudited', () => {
    for (const ticker of ['UBA', 'ZENITHBANK', 'ACCESSCORP', 'MTNN', 'DANGCEM', 'NESTLE', 'GTCO', 'FIDELITYBK'] as const) {
      const filing = findCompanyFilings(ticker)!.filings.find(({ url }) => url === verifiedFY2025Filings[ticker].url)!;
      expect(filing.status).toBe('Audited · NGX PDF');
      expect(verifiedFilingAnalysis(filing)?.note).toContain('audited');
    }
    const fcmb = findCompanyFilings('FCMB')!.filings.find(({ url }) => url === verifiedFY2025Filings.FCMB.url)!;
    expect(fcmb.status).toBe('Unaudited · NGX PDF');
    expect(verifiedFilingAnalysis(fcmb)?.note).toContain('explicitly labelled Unaudited');
    expect(verifiedFilingAnalysis(fcmb)?.note).toContain('unaudited consolidated Group');
  });

  it('shows MTNN’s swing from loss to profit with signed per-share formatting and a full-year margin', () => {
    const filing = findCompanyFilings('MTNN')!.filings.find(({ url }) => url === verifiedFY2025Filings.MTNN.url)!;
    const analysis = verifiedFilingAnalysis(filing)!;
    expect(analysis.comparisons?.find(({ label }) => label === 'Profit for the period')).toMatchObject({
      current: '₦1.11tn',
      previous: '−₦400.44bn',
      change: 'Loss to profit',
      direction: 'up',
      note: 'Group · Year ended 31 Dec 2025 vs 2024',
    });
    expect(analysis.comparisons?.find(({ label }) => label === 'Earnings per share')).toMatchObject({
      current: '₦53.07',
      previous: '−₦19.05',
      change: 'Loss to profit',
      note: 'Group · Year ended 31 Dec 2025 vs 2024 · ₦ per share',
    });
    expect(analysis.points.learner[0]).toContain('compared with a loss of ₦400.44bn for the prior year');
    expect(analysis.points.learner[1]).toContain('for the year ended 31 Dec 2025');
  });

  it.each([
    ['BUACEMENT', 'H1-2026', '₦324.88bn', '₦324,878,478,000', 9, 6, 'Profit and revenue grew', 'Profit ahead of cash', 'Not enough data'],
    ['SEPLAT', 'H1-2026', 'US$164m', 'US$164.0 million', 14, 6, 'Profit and revenue grew', 'Cash-backed profit', 'Cash below borrowings'],
    ['FIRSTHOLDCO', 'H1-2026', '₦526.13bn', '₦526,130,000,000', 5, 6, 'Profit grew', 'Not enough data', 'Borrowings below half of equity'],
    ['STANBIC', 'H1-2026', '₦239.68bn', '₦239,683,000,000', 35, 6, 'Profit grew', 'Not enough data', 'Borrowings below half of equity'],
    ['NB', 'H1-2026', '₦92.95bn', '₦92,954,638,000', 3, 7, 'Profit and revenue grew', 'Cash-backed profit', 'Borrowings below half of equity'],
    ['TOTAL', 'H1-2026', '₦4.95bn', '₦4,950,597,000', 4, 7, 'Returned to profit', 'Cash-backed profit', 'Borrowings exceed equity'],
    ['TRANSPOWER', 'H1-2026', '₦38.5bn', '₦38,495,355,000', 7, 6, 'Profit declined', 'Profit ahead of cash', 'Not enough data'],
    ['BUACEMENT', 'Q1-2026', '₦176.38bn', '₦176,377,384,000', 10, 6, 'Profit and revenue grew', 'Cash-backed profit', 'Not enough data'],
    ['SEPLAT', 'Q1-2026', 'US$37.9m', 'US$37.9 million', 10, 6, 'Profit and revenue grew', 'Cash-backed profit', 'Cash below borrowings'],
    ['FIRSTHOLDCO', 'Q1-2026', '₦267.8bn', '₦267,796,000,000', 5, 6, 'Profit grew', 'Not enough data', 'Borrowings below half of equity'],
    ['STANBIC', 'Q1-2026', '₦114.92bn', '₦114,922,000,000', 4, 6, 'Profit grew', 'Not enough data', 'Borrowings below half of equity'],
    ['NB', 'Q1-2026', '₦55.95bn', '₦55,945,496,000', 3, 7, 'Profit and revenue grew', 'Cash-backed profit', 'Borrowings below half of equity'],
    ['TOTAL', 'Q1-2026', '₦1.17bn', '₦1,171,296,000', 4, 7, 'Returned to profit', 'Profit ahead of cash', 'Borrowings exceed equity'],
    ['TRANSPOWER', 'Q1-2026', '₦29.7bn', '₦29,695,147,000', 7, 6, 'Profit declined', 'Profit ahead of cash', 'Not enough data'],
    ['BUACEMENT', 'FY-2025', '₦356.04bn', '₦356,038,275,000', 33, 6, 'Profit and revenue grew', 'Cash-backed profit', 'Not enough data'],
    ['SEPLAT', 'FY-2025', 'US$159.1m', 'US$159.1 million', 12, 6, 'Profit and revenue grew', 'Cash-backed profit', 'Cash below borrowings'],
    ['FIRSTHOLDCO', 'FY-2025', '₦44.98bn', '₦44,982,000,000', 5, 6, 'Profit declined', 'Not enough data', 'Borrowings below equity'],
    ['STANBIC', 'FY-2025', '₦380.8bn', '₦380,796,000,000', 41, 6, 'Profit grew', 'Not enough data', 'Borrowings below half of equity'],
    ['NB', 'FY-2025', '₦99.1bn', '₦99,100,309,000', 38, 7, 'Returned to profit', 'Cash-backed profit', 'Borrowings below half of equity'],
    ['TOTAL', 'FY-2025', '−₦17.18bn', '−₦17,178,076,000', 5, 7, 'Moved to a loss', 'Positive operating cash', 'Borrowings exceed equity'],
    ['TRANSPOWER', 'FY-2025', '₦91.42bn', '₦91,417,223,000', 32, 6, 'Profit and revenue grew', 'Profit ahead of cash', 'Not enough data'],
    ['ETI', 'H1-2026', '₦408.81bn', '₦408,814,320,000', 6, 6, 'Profit declined', 'Not enough data', 'Borrowings below equity'],
    ['GUINNESS', 'H1-2026', '₦25.3bn', '₦25,301,636,000', 4, 6, 'Profit and revenue grew', 'Cash-backed profit', 'Not enough data'],
    ['INTBREW', 'H1-2026', '₦38.31bn', '₦38,313,833,000', 5, 6, 'Profit declined', 'Cash-backed profit', 'Not enough data'],
    ['BUAFOODS', 'H1-2026', '₦292.27bn', '₦292,266,502,000', 12, 6, 'Mixed trend', 'Not enough data', 'Not enough data'],
    ['NAHCO', 'H1-2026', '₦10.85bn', '₦10,846,304,000', 4, 6, 'Profit and revenue grew', 'Profit ahead of cash', 'Not enough data'],
    ['ETI', 'Q1-2026', '₦197.53bn', '₦197,528,718,000', 5, 6, 'Profit grew', 'Not enough data', 'Borrowings below equity'],
    ['GUINNESS', 'Q1-2026', '₦10.39bn', '₦10,392,274,000', 4, 6, 'Profit and revenue grew', 'Cash-backed profit', 'Not enough data'],
    ['INTBREW', 'Q1-2026', '₦19.62bn', '₦19,615,705,000', 5, 6, 'Profit declined', 'Cash-backed profit', 'Not enough data'],
    ['BUAFOODS', 'Q1-2026', '₦142.32bn', '₦142,316,606,000', 11, 6, 'Mixed trend', 'Not enough data', 'Not enough data'],
    ['NAHCO', 'Q1-2026', '₦4.52bn', '₦4,520,222,000', 4, 6, 'Mixed trend', 'Cash-backed profit', 'Not enough data'],
    ['ETI', 'FY-2025', '₦950bn', '₦950,003,427,000', 6, 6, 'Profit grew', 'Not enough data', 'Borrowings below equity'],
    ['INTBREW', 'FY-2025', '₦63.34bn', '₦63,335,382,000', 5, 6, 'Returned to profit', 'Cash-backed profit', 'Not enough data'],
    ['BUAFOODS', 'FY-2025', '₦507.73bn', '₦507,734,735,000', 12, 6, 'Profit and revenue grew', 'Not enough data', 'Not enough data'],
    ['NAHCO', 'FY-2025', '₦18bn', '₦17,999,363,000', 4, 6, 'Profit and revenue grew', 'Near reported profit', 'Not enough data'],
    ['GUINNESS', 'Q3-2025', '₦6.72bn', '₦6,723,834,000', 4, 6, 'Returned to profit', 'Cash-backed profit', 'Not enough data'],
    ['ARADEL', 'H1-2026', '₦191.04bn', '₦191,044,906,000', 5, 6, 'Profit and revenue grew', 'Cash-backed profit', 'Not enough data'],
    ['OANDO', 'H1-2026', '₦68.56bn', '₦68,556,136,000', 3, 6, 'Profit and revenue grew', 'Cash-backed profit', 'Not enough data'],
    ['TRANSCORP', 'H1-2026', '₦54.37bn', '₦54,366,769,000', 5, 6, 'Profit declined', 'Profit ahead of cash', 'Not enough data'],
    ['WEMABANK', 'H1-2026', '₦131.37bn', '₦131,373,234,000', 3, 6, 'Profit grew', 'Not enough data', 'Borrowings below half of equity'],
    ['ARADEL', 'Q1-2026', '₦120.29bn', '₦120,291,605,000', 5, 6, 'Profit and revenue grew', 'Cash-backed profit', 'Not enough data'],
    ['OANDO', 'Q1-2026', '₦37.46bn', '₦37,455,156,000', 3, 6, 'Profit declined', 'Profit ahead of cash', 'Not enough data'],
    ['TRANSCORP', 'Q1-2026', '₦37.89bn', '₦37,893,686,000', 5, 6, 'Mixed trend', 'Profit ahead of cash', 'Not enough data'],
    ['WEMABANK', 'Q1-2026', '₦63.13bn', '₦63,132,859,000', 3, 6, 'Profit grew', 'Not enough data', 'Borrowings below half of equity'],
    ['ARADEL', 'FY-2025', '₦401.22bn', '₦401,220,553,000', 5, 6, 'Profit and revenue grew', 'Profit ahead of cash', 'Not enough data'],
    ['OANDO', 'FY-2025', '₦241.31bn', '₦241,312,161,000', 3, 6, 'Mixed trend', 'Profit ahead of cash', 'Not enough data'],
    ['TRANSCORP', 'FY-2025', '₦135.91bn', '₦135,909,870,000', 32, 6, 'Profit and revenue grew', 'Profit ahead of cash', 'Not enough data'],
    ['WEMABANK', 'FY-2025', '₦193.17bn', '₦193,170,508,000', 3, 6, 'Profit grew', 'Not enough data', 'Borrowings below half of equity'],
    ['UNILEVER', 'Q3-2026', '₦26.4bn', '₦26,402,720,000', 4, 6, 'Profit and revenue grew', 'Profit ahead of cash', 'Not enough data'],
    ['CADBURY', 'Q3-2026', '₦10.14bn', '₦10,138,416,000', 3, 6, 'Profit and revenue grew', 'Profit ahead of cash', 'Not enough data'],
    ['BETAGLAS', 'Q3-2026', '₦24.93bn', '₦24,926,626,000', 4, 6, 'Profit declined', 'Profit ahead of cash', 'Not enough data'],
    ['AIICO', 'Q3-2026', '₦17.28bn', '₦17,276,185,000', 6, 6, 'Profit and revenue grew', 'Cash-backed profit', 'Not enough data'],
    ['UNILEVER', 'H1-2026', '₦15.6bn', '₦15,597,838,000', 4, 6, 'Profit and revenue grew', 'Profit ahead of cash', 'Not enough data'],
    ['CADBURY', 'H1-2026', '₦8.11bn', '₦8,108,117,000', 3, 6, 'Profit declined', 'Profit ahead of cash', 'Not enough data'],
    ['BETAGLAS', 'H1-2026', '₦16.16bn', '₦16,157,627,000', 4, 6, 'Profit declined', 'Profit ahead of cash', 'Not enough data'],
    ['AIICO', 'H1-2026', '₦13.4bn', '₦13,404,162,000', 6, 6, 'Profit and revenue grew', 'Cash-backed profit', 'Not enough data'],
    ['UNILEVER', 'Q1-2026', '₦7.02bn', '₦7,019,894,000', 3, 6, 'Profit and revenue grew', 'Profit ahead of cash', 'Not enough data'],
    ['CADBURY', 'Q1-2026', '₦3.64bn', '₦3,638,198,000', 3, 6, 'Profit declined', 'Profit ahead of cash', 'Not enough data'],
    ['BETAGLAS', 'Q1-2026', '₦7.85bn', '₦7,848,741,000', 4, 6, 'Profit declined', 'Profit ahead of cash', 'Not enough data'],
    ['AIICO', 'Q1-2026', '₦5.22bn', '₦5,222,393,000', 6, 6, 'Profit and revenue grew', 'Cash-backed profit', 'Not enough data'],
    ['UNILEVER', 'FY-2025', '₦30.74bn', '₦30,739,674,000', 4, 6, 'Profit and revenue grew', 'Cash-backed profit', 'Not enough data'],
    ['CADBURY', 'FY-2025', '₦12.09bn', '₦12,089,197,000', 5, 6, 'Returned to profit', 'Cash-backed profit', 'Not enough data'],
    ['BETAGLAS', 'FY-2025', '₦33.46bn', '₦33,459,457,000', 4, 6, 'Profit and revenue grew', 'Cash-backed profit', 'Not enough data'],
    ['AIICO', 'FY-2025', '₦17.86bn', '₦17,862,313,000', 6, 6, 'Profit and revenue grew', 'Cash-backed profit', 'Not enough data'],
  ] as const)('attaches reviewed %s figures with the correct scope and citations', (
    ticker, periodId, profit, exactProfit, page, metricCount, performance, cash, balance,
  ) => {
    const evidence = periodId === 'Q3-2025'
      ? verifiedOtherInterims.GUINNESS
      : periodId === 'Q3-2026'
        ? verifiedInterims[ticker as keyof typeof verifiedInterims]
        : periodId === 'H1-2026'
          ? verifiedH1Interims[ticker as keyof typeof verifiedH1Interims]
          : periodId === 'Q1-2026'
            ? verifiedQ1Interims[ticker as keyof typeof verifiedQ1Interims]
            : verifiedFY2025Filings[ticker as keyof typeof verifiedFY2025Filings];
    const filing = findCompanyFilings(ticker)!.filings.find(({ url }) => url === evidence.url)!;
    const analysis = verifiedFilingAnalysis(filing)!;
    expect(filing.url).toBe(evidence.url);
    expect(filing.period.length).toBeGreaterThan(0);
    expect(analysis.metrics).toHaveLength(metricCount);
    expect(
      analysis.metrics.find(({ label }) => label === 'Profit for the period')
      ?? analysis.metrics.find(({ label }) => label === 'Profit after tax')
      ?? analysis.metrics.find(({ label }) => label === 'Profit after taxation'),
    ).toMatchObject({
      value: profit,
      note: expect.stringContaining(exactProfit),
      sourceUrl: `${filing.url}#page=${page}`,
    });
    expect(analysis.overview?.dimensions.map(({ status }) => status)).toEqual([
      performance, cash, balance, 'Not yet verified',
    ]);
    expect(analysis.overview?.overall.status).toBe('Not rated yet');
  });

  it.each([
    'ZENITHBANK', 'MTNN', 'DANGCEM', 'ACCESSCORP', 'GTCO', 'NESTLE', 'FIDELITYBK', 'FCMB',
    'BUACEMENT', 'SEPLAT', 'FIRSTHOLDCO', 'STANBIC', 'NB', 'TOTAL', 'TRANSPOWER',
    'ETI', 'GUINNESS', 'INTBREW', 'BUAFOODS', 'NAHCO',
    'ARADEL', 'OANDO', 'TRANSCORP', 'WEMABANK',
    'UNILEVER', 'CADBURY', 'BETAGLAS', 'AIICO',
  ])(
    'returns four verified exchange statements for %s',
    (ticker) => {
      const filings = findCompanyFilings(ticker)?.filings ?? [];
      expect(filings).toHaveLength(4);
      expect(new Set(filings.map(({ url }) => url)).size).toBe(4);
      expect(filings.every(({ analysis }) => analysis)).toBe(true);
    },
  );

  it('labels Guinness’s fourth filing as fiscal Q3 2025 and NAHCO’s year-end audit limitation', () => {
    const guinness = findCompanyFilings('GUINNESS')!.filings.find(
      ({ url }) => url === verifiedOtherInterims.GUINNESS.url,
    )!;
    const guinnessAnalysis = verifiedFilingAnalysis(guinness)!;
    expect(guinness.status).toBe('Unaudited · NGX PDF');
    expect(guinnessAnalysis.metrics[0].note).toContain('nine months ended 31 Mar 2025');
    expect(guinnessAnalysis.comparisons?.find(({ label }) => label === 'Revenue')?.note)
      .toBe('Company · Nine months ended 31 Mar 2025 vs 2024');
    expect(guinnessAnalysis.comparisons?.find(({ label }) => label === 'Total assets')?.note)
      .toBe('Company · As at 31 Mar 2025 vs 30 Jun 2024');
    expect(guinnessAnalysis.note).toContain('image-based and was checked visually');

    const nahco = findCompanyFilings('NAHCO')!.filings.find(
      ({ url }) => url === verifiedFY2025Filings.NAHCO.url,
    )!;
    const nahcoAnalysis = verifiedFilingAnalysis(nahco)!;
    expect(nahco.status).toBe('Audit report not included · NGX PDF');
    expect(nahcoAnalysis.note).toContain('does not include the auditor’s report');
    expect(nahcoAnalysis.note).toContain('audit status not confirmed');
  });

  it.each([
    ['ARADEL', '₦43,302,994,000', 5], ['OANDO', '₦106,451,690,000', 3],
    ['TRANSCORP', '₦75,091,287,000', 5], ['WEMABANK', '₦219,840,644,000', 3],
  ] as const)('uses the cumulative nine-month figures for %s, not the standalone quarter', (ticker, profit, page) => {
    const filings = findCompanyFilings(ticker)!.filings;
    const filing = filings.find(({ url }) => url === verifiedInterims[ticker].url)!;
    const analysis = verifiedFilingAnalysis(filing)!;
    expect(analysis.metrics[1]).toMatchObject({ note: expect.stringContaining(profit), sourceUrl: `${filing.url}#page=${page}` });
    expect(filings.filter(verifiedFilingAnalysis)).toHaveLength(4);
  });

  it('keeps the ETI discontinued-operations and International Breweries 12-month notes', () => {
    const eti = findCompanyFilings('ETI')!.filings.find(
      ({ url }) => url === verifiedFY2025Filings.ETI.url,
    )!;
    expect(verifiedFilingAnalysis(eti)?.note).toContain('discontinued operations');
    expect(verifiedFilingAnalysis(eti)?.note).toContain('₦959.38bn');

    const intbrew = findCompanyFilings('INTBREW')!.filings.find(
      ({ url }) => url === verifiedFY2025Filings.INTBREW.url,
    )!;
    expect(verifiedFilingAnalysis(intbrew)?.note).toContain('12-month Jan–Dec columns');
  });
});
