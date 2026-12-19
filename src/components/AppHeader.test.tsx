import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { AppHeader } from './AppHeader';

const baseProps = {
  onNavigate: vi.fn(),
  isEdited: false,
  savedAt: null,
  storageError: false,
};

it('shows clear Home and Company search destinations on the assess page', () => {
  const html = renderToStaticMarkup(<AppHeader {...baseProps} step="assess" />);
  expect(html).toContain('go to home page');
  expect(html).toContain('>Home<');
  expect(html).toContain('Company search');
  expect(html).toContain('aria-current="page"');
  expect(html).not.toContain('Manual report');
});

it('keeps Home and Company search available while viewing the manual report', () => {
  const html = renderToStaticMarkup(<AppHeader {...baseProps} step="report" />);
  expect(html).toContain('Home');
  expect(html).toContain('Company search');
  expect(html).toContain('Manual report');
  expect(html).toContain('aria-current="step"');
});

it('keeps the two main destinations on supporting pages without unrelated report controls', () => {
  const html = renderToStaticMarkup(<AppHeader {...baseProps} />);
  expect(html).toContain('Home');
  expect(html).toContain('Company search');
  expect(html).not.toContain('Manual report');
  expect(html).not.toContain('Demo data');
});

it('uses landing-page navigation while on the landing page', () => {
  const html = renderToStaticMarkup(<AppHeader {...baseProps} isLanding />);
  expect(html).toContain('How it works');
  expect(html).toContain('Why trust it');
  expect(html).toContain('Check a company');
  expect(html).not.toContain('Company search');
});
