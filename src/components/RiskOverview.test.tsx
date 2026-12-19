import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { findCompanyFilings, verifiedFilingAnalysis } from '../domain/financialSources';
import { RiskOverview } from './RiskOverview';

it('renders the overall status, four evidence signals and a clear non-score disclaimer', () => {
  const overview = verifiedFilingAnalysis(findCompanyFilings('MTNN')!.filings[0])!.overview!;
  const html = renderToStaticMarkup(<RiskOverview overview={overview} />);
  expect(html).toContain('Risk overview');
  expect(html).toContain('Not rated yet');
  expect(html).toContain('Company performance');
  expect(html).toContain('Cash quality');
  expect(html).toContain('Liquidity &amp; leverage');
  expect(html).toContain('Legal &amp; governance');
  expect(html).toContain('Not yet verified');
  expect(html).toContain('not an overall score');
  expect(html).not.toContain('/100');
});
