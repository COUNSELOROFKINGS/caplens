import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { FilingExplorer } from './FilingExplorer';

it('shows the read-only legal guide and PDF links even when no filing has verified figures', () => {
  const html = renderToStaticMarkup(<FilingExplorer company="PZ Cussons Nigeria Plc" />);
  expect(html).toContain('Legal &amp; Governance');
  expect(html).toContain('Not yet verified');
  expect(html).toContain('Litigation &amp; disputes');
  expect(html).toContain('court search, credit bureau and insolvency search.');
  expect(html).toContain('does not mean there are no issues');
  expect(html).toContain('View statement');
  expect(html).not.toContain('>Analyze<');
  expect(html).not.toContain('Financial snapshot');
  expect(html).not.toContain('Run manual assessment');
});
