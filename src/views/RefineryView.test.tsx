import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { RefineryView } from './RefineryView';

it('labels the refinery as a worked example and points to other companies’ verified snapshots', () => {
  const html = renderToStaticMarkup(<RefineryView />);
  expect(html).toContain('Worked example: Dangote Refinery');
  expect(html).toContain('not a special risk rating');
  expect(html).toContain('href="#/assess"');
  expect(html).toContain('Financial Snapshot for verified filings from other companies');
});
