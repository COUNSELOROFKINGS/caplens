import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { LandingView } from './LandingView';

it('introduces the product and shows a real verified filing rather than invented figures', () => {
  const html = renderToStaticMarkup(<LandingView onStart={vi.fn()} />);
  expect(html).toContain('Understand a company');
  expect(html).toContain('Search a company');
  expect(html).toContain('Check a company');
  expect(html).toContain('Dangote Cement Plc · Group');
  expect(html).toContain('₦3.77tn');
  expect(html).toContain('PDF p. 5');
  expect(html).toContain('legal opinion');
  expect(html).toContain('Pause moving financial terms');
  expect(html).toContain('landing-ticker-word');
  expect(html).toContain('Operating cash flow');
});

it('explains both audiences, the verification labels and the manual-rating limits', () => {
  const html = renderToStaticMarkup(<LandingView onStart={vi.fn()} />);
  expect(html).toContain('Finance learner');
  expect(html).toContain('Creditor or shareholder');
  expect(html).toContain('Verified means cited.');
  expect(html).toContain('Unverified stays blank.');
  expect(html).toContain('Ratings are illustrative.');
  expect(html).toContain('Turn one filing into better questions.');
  expect(html).toContain('Verified figures');
  expect(html).toContain('href="#/how-we-verify"');
  expect(html).toContain('Read the verification method and audit result');
  expect(html).toContain('not a credit rating');
  expect(html).toContain('saved NGX snapshot');
  expect(html).not.toContain('buy now');
  expect(html).not.toContain('guaranteed return');
});
