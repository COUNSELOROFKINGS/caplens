import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { demoAssessment } from '../data/demoAssessment';
import { AssessView } from './AssessView';

const props = { input: demoAssessment, isEdited: false, onUpdate: vi.fn(), onReset: vi.fn(), onRun: vi.fn() };

it('presents the filing search and an explicit manual entry option, without a default snapshot or rating', () => {
  const html = renderToStaticMarkup(<AssessView {...props} />);
  expect(html).toContain('Find financial statements');
  expect(html).toContain('Enter figures manually');
  expect(html).toContain('worked example using Dangote Refinery’s filing');
  expect(html).toContain('To explore other companies, search below');
  expect(html).toContain('Choose a starting point');
  expect(html).not.toContain('Manual Risk Report');
  expect(html).not.toContain('Open last manual report');
  expect(html).not.toContain('No manual report has been run');
  expect(html).not.toContain('Financial snapshot');
  expect(html).not.toContain('Run manual assessment');
});

it('keeps the manual report shortcut out of company research until manual entry is open', () => {
  const html = renderToStaticMarkup(<AssessView {...props} lastManualReport={{ company: 'Example report company', onOpen: vi.fn() }} />);
  expect(html).not.toContain('Open last manual report');
  expect(html).not.toContain('Run manual assessment');
});

it('names the company when an explicitly run manual report is available to reopen in manual mode', () => {
  const html = renderToStaticMarkup(
    <AssessView {...props} startManual lastManualReport={{ company: 'Example report company', onOpen: vi.fn() }} />,
  );
  expect(html).toContain('Open last manual report: Example report company');
  expect(html).toContain('Run manual assessment');
  expect(html).not.toContain('No manual report has been run');
});

it('can arrive from the landing search with the matching filing catalog already open', () => {
  const html = renderToStaticMarkup(
    <AssessView {...props} initialCompanyQuery="Dangote Cement Plc" startFilings />,
  );
  expect(html).toContain('Dangote Cement Plc');
  expect(html).toContain('Verified figures available');
  expect(html).toContain('Analyze');
  expect(html).toContain('Cited filings only');
  expect(html).not.toContain('Open last manual report');
  expect(html).not.toContain('Manual Risk Report');
});

it('keeps the manual figures and legal checklist outside filing analysis', () => {
  const html = renderToStaticMarkup(<AssessView {...props} startManual />);
  expect(html).toContain('Run manual assessment');
  expect(html).toContain('Legal checklist');
  expect(html).toContain('Starts with fictional demo figures');
  expect(html).not.toContain('Financial snapshot');
});
