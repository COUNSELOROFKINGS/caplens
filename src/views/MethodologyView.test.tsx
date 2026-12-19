import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { MethodologyView } from './MethodologyView';

it('explains the source-page audit and its limits without overstating certainty', () => {
  const html = renderToStaticMarkup(<MethodologyView onStart={vi.fn()} />);
  expect(html).toContain('How we verify figures.');
  expect(html).toContain('verified filings audited');
  expect(html).toContain('displayed figures and comparisons checked');
  expect(html).toContain('matched their cited source pages after review');
  expect(html).toContain('>50<');
  expect(html).toContain('>571<');
  expect(html).toContain('118 filings live');
  expect(html).toContain('A further 68 filings across 20 issuers');
  expect(html).toContain('414 headline metrics');
  expect(html).toContain('BUA Cement scope');
  expect(html).toContain('A full legal and governance review is not verified.');
  expect(html).toContain('No overall risk rating is issued yet.');
  expect(html).toContain('not a guarantee against later restatements');
  expect(html).toContain('archived PDF text');
  expect(html).toContain('Not audit, credit or investment advice.');
});
