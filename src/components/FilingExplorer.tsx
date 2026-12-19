import { useEffect, useId, useRef, useState } from 'react';
import {
  findCompanyFilings,
  findExchangeProfile,
  verifiedFilingAnalysis,
  type FilingDocument,
  type LensId,
} from '../domain/financialSources';
import { FilingVerification } from './FilingEvidence';
import { FilingSnapshotFigures } from './FilingSnapshotFigures';
import { LegalGovernanceGuide } from './LegalGovernanceGuide';
import { RiskOverview } from './RiskOverview';

const LENS_OPTIONS: { id: LensId; label: string; hint: string }[] = [
  {
    id: 'learner',
    label: 'Finance learner',
    hint: 'Understand the numbers and what they mean.',
  },
  {
    id: 'creditor',
    label: 'Creditor',
    hint: 'Can the company repay debt? What protects the lender?',
  },
  {
    id: 'shareholder',
    label: 'Shareholder',
    hint: 'Is the equity worth owning? What drives returns and risk?',
  },
];

interface FilingExplorerProps {
  company: string;
}

export function FilingExplorer({ company }: FilingExplorerProps) {
  const catalog = findCompanyFilings(company);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mode, setMode] = useState<'view' | 'analyze'>('view');
  const [lens, setLens] = useState<LensId>('learner');
  const snapshotId = useId();
  const snapshotHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (mode === 'analyze' && selectedId) snapshotHeading.current?.focus();
  }, [mode, selectedId]);

  if (!catalog) {
    const profile = findExchangeProfile(company);
    return (
      <div id="financial-source-results" className="filing-result" aria-live="polite">
        <p>
          {company.trim()
            ? 'No exchange statements are indexed for this company. Check the spelling or ticker, or use the issuer’s own reports.'
            : 'Enter or select a company name first.'}
        </p>
        {profile && <p><a href={profile} target="_blank" rel="noreferrer">Check the issuer’s NGX profile</a></p>}
        {company.trim() && <LegalGovernanceGuide company={company.trim()} />}
      </div>
    );
  }

  const selected = catalog.filings.find((filing) => filing.id === selectedId);
  const analysis = selected && verifiedFilingAnalysis(selected);
  const selectedLens = LENS_OPTIONS.find((option) => option.id === lens);

  function openFiling(filing: FilingDocument, nextMode: 'view' | 'analyze') {
    setSelectedId(filing.id);
    setMode(nextMode === 'analyze' && verifiedFilingAnalysis(filing) ? 'analyze' : 'view');
  }

  return (
    <div id="financial-source-results" className="filing-result" aria-live="polite">
      <div className="filing-result-head">
        <div>
          <h3>{catalog.company}</h3>
          <p className="filing-source-note">
            {catalog.pageLabel} ·{' '}
            <a href={catalog.officialPageUrl} target="_blank" rel="noreferrer">
              Official source
            </a>
          </p>
        </div>
      </div>

      <p className="filing-catalog-note">{catalog.catalogNote}</p>
      <p className="filing-catalog-note">
        You can open any listed filing. CapLens shows only figures it has checked against that exact PDF.
      </p>
      {!selected && <LegalGovernanceGuide company={catalog.company} />}

      <ul className="filing-list">
        {catalog.filings.map((filing) => (
          <li className="filing-row" key={filing.id}>
            <div className="filing-row-main">
              <span className="filing-title">{filing.title}</span>
              <span className="filing-meta">
                {filing.kind} · {filing.period} · {filing.status}
              </span>
              <FilingVerification verified={Boolean(verifiedFilingAnalysis(filing))} />
            </div>
            <div className="filing-row-actions">
              <button
                type="button"
                className={`btn-secondary btn-small${
                  selectedId === filing.id && mode === 'view' ? ' is-selected' : ''
                }`}
                onClick={() => openFiling(filing, 'view')}
              >
                View statement
              </button>
              {verifiedFilingAnalysis(filing) && <button
                type="button"
                className={`btn-primary btn-small${
                  selectedId === filing.id && mode === 'analyze' ? ' is-selected' : ''
                }`}
                onClick={() => openFiling(filing, 'analyze')}
              >
                Analyze
              </button>}
            </div>
          </li>
        ))}
      </ul>

      {selected ? (
        <section className="filing-workbench" aria-label="Selected filing">
          <div className="filing-workbench-head">
            <div>
              <div className="kicker">Selected filing</div>
              <h4>{selected.title}</h4>
              <span className="filing-meta">
                {selected.period} · {selected.status}
              </span>
              <FilingVerification verified={Boolean(analysis)} />
            </div>
            <div className="filing-workbench-actions">
              <button
                type="button"
                className={`btn-secondary btn-small${mode === 'view' ? ' is-selected' : ''}`}
                onClick={() => setMode('view')}
              >
                View statement
              </button>
              {analysis && <button
                type="button"
                className={`btn-primary btn-small${mode === 'analyze' ? ' is-selected' : ''}`}
                onClick={() => setMode('analyze')}
              >
                Analyze
              </button>}
              <button
                type="button"
                className="btn-secondary btn-small"
                onClick={() => {
                  setSelectedId(null);
                  setMode('view');
                }}
              >
                Close
              </button>
            </div>
          </div>

          {mode === 'view' || !analysis ? (
            <div className="filing-viewer">
              {!analysis && <p className="empty-state">We haven’t verified figures from this filing yet. You can still read the original statement.</p>}
              <p className="filing-viewer-note">
                The official PDF is embedded below. If your browser or the publisher blocks
                embedding, use the link beneath the viewer.
              </p>
              <iframe
                className="statement-frame"
                title={`${selected.title} (PDF)`}
                src={selected.url}
                loading="lazy"
              />
              <p className="filing-viewer-links">
                <a href={selected.url} target="_blank" rel="noreferrer">
                  Open original PDF in a new tab
                </a>
              </p>
            </div>
          ) : (
            <section className="filing-analysis" aria-labelledby={snapshotId}>
              <h4 id={snapshotId} tabIndex={-1} ref={snapshotHeading}>Financial snapshot</h4>
              <p className="filing-analysis-note">
                Verified figures from this filing only. The overview below explains what the evidence supports and what it does not.
              </p>
              {analysis.overview && <RiskOverview overview={analysis.overview} />}
              <FilingSnapshotFigures analysis={analysis} />
              <h4>What the figures mean</h4>
              <div className="lens-toggle" role="group" aria-label="Analysis lens">
                {LENS_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    className={`lens-option${lens === option.id ? ' is-active' : ''}`}
                    aria-pressed={lens === option.id}
                    onClick={() => setLens(option.id)}
                  >
                    <strong>{option.label}</strong>
                    <span>{option.hint}</span>
                  </button>
                ))}
              </div>

              <div className="lens-result" aria-live="polite">
                <h4>{selectedLens?.label} view</h4>
                <ul className="lens-points">
                  {analysis.points[lens].map((point) => <li key={point}>{point}</li>)}
                </ul>
              </div>
              <p className="filing-analysis-note">{analysis.note}</p>
              <LegalGovernanceGuide company={catalog.company} />
            </section>
          )}
        </section>
      ) : null}
    </div>
  );
}
