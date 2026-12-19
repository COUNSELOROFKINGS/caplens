import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { LandingLensLab } from './LandingLensLab';

it('shows real verified company data through the three investor lenses', () => {
  const html = renderToStaticMarkup(<LandingLensLab />);
  expect(html).toContain('Turn one filing into better questions.');
  expect(html).toContain('Dangote Cement');
  expect(html).toContain('MTN Nigeria');
  expect(html).toContain('Fidelity Bank');
  expect(html).toContain('Finance learner');
  expect(html).toContain('Creditor');
  expect(html).toContain('Shareholder');
  expect(html).toContain('Verified figures');
  expect(html).toContain('₦3.77tn');
  expect(html).toContain('PDF p. 5');
  expect(html).toContain('Not investment advice.');
  expect(html).not.toContain('buy now');
});
