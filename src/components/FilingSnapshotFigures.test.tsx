import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { findCompanyFilings, verifiedFilingAnalysis } from '../domain/financialSources';
import { FilingSnapshotFigures } from './FilingSnapshotFigures';

it('shows each current figure once beside its checked comparison and PDF page', () => {
  const filing = findCompanyFilings('MTNN')!.filings[0];
  const html = renderToStaticMarkup(<FilingSnapshotFigures analysis={verifiedFilingAnalysis(filing)!} />);
  expect(html.match(/₦4\.61tn/g)).toHaveLength(1);
  expect(html).toContain('Prior: ₦3.73tn · Change: +23.6%');
  expect(html).toContain(`${filing.url}#page=13`);
});

it('does not invent a comparison for filings without verified prior-period figures', () => {
  const filing = findCompanyFilings('UBA')!.filings.find(({ id }) => id === 'uba-2024-annual')!;
  const html = renderToStaticMarkup(<FilingSnapshotFigures analysis={verifiedFilingAnalysis(filing)!} />);
  expect(html).toContain('No verified prior-period comparison');
  expect(html).not.toContain('Prior:');
});
