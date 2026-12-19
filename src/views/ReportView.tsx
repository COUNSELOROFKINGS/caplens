import { ArrowLeft, Info, Printer, TriangleAlert } from 'lucide-react';
import type {
  AssessmentInput,
  AssessmentResult,
  InvestorType,
  LegalAnswer,
  RiskTone,
} from '../domain/types';
import {
  formatNairaCompact,
  formatNairaFull,
  formatPercent,
} from '../domain/format';

interface ReportViewProps {
  input: AssessmentInput;
  result: AssessmentResult;
  onEdit: () => void;
  onExport: () => void;
}

const ANSWER_LABELS: Record<LegalAnswer, string> = {
  yes: 'Yes',
  unsure: 'Not sure',
  no: 'No',
};

const TONE_LABELS: Record<RiskTone, string> = {
  low: 'Low',
  moderate: 'Moderate',
  elevated: 'Elevated',
  high: 'High',
};

const INVESTOR_LENS: Record<InvestorType, { label: string; note: string }> = {
  creditor: {
    label: 'Creditor lens',
    note: 'You are lending: repayment depends on cash flow, debt-service cover, security and covenants. Creditors are paid before shareholders.',
  },
  shareholder: {
    label: 'Shareholder lens',
    note: 'You are taking equity: you own part of the company, share residual profits and losses, and are paid after creditors.',
  },
};

export function ReportView({ input, result, onEdit, onExport }: ReportViewProps) {
  const lens = INVESTOR_LENS[input.investorType];
  const financials = input.financials;

  return (
    <div className="view report-view">
      <header className="view-head report-head">
        <div>
          <div className="eyebrow-row">
            <span>Manual Risk Report</span>
            <span className="eyebrow-dot" aria-hidden="true" />
            <span>File {input.id}</span>
          </div>
          <h1>{input.company}</h1>
          <div className="meta-row">
            <span>{input.sector}</span>
            <span>{input.jurisdiction}</span>
            <span>Prepared {input.preparedOn}</span>
          </div>
        </div>
        <div className="head-actions no-print">
          <button type="button" className="btn-secondary" onClick={onEdit}>
            <ArrowLeft size={15} aria-hidden="true" />
            Edit inputs
          </button>
          <button type="button" className="btn-primary" onClick={onExport}>
            <Printer size={15} aria-hidden="true" />
            Print / Save PDF
          </button>
        </div>
      </header>

      <div className="snapshot-strip" aria-label="Key figures used">
        <div>
          <span>Revenue</span>
          <strong>{formatNairaCompact(financials.revenue)}</strong>
        </div>
        <div>
          <span>Net profit</span>
          <strong>{formatNairaCompact(financials.netProfit)}</strong>
        </div>
        <div>
          <span>Operating cash flow</span>
          <strong>{formatNairaCompact(financials.operatingCashFlow)}</strong>
        </div>
        <div>
          <span>Total debt</span>
          <strong>{formatNairaCompact(financials.totalDebt)}</strong>
        </div>
      </div>

      <section
        className={`verdict-card tone-${result.verdict.tone}`}
        aria-labelledby="verdict-title"
      >
        <div className="verdict-main">
          <div className="kicker kicker-light">Illustrative screening · {lens.label}</div>
          <p className="verdict-summary">
            This score uses the manual form, not verified filings. Default demo values and
            answers must be replaced before interpreting the report for another company.
            This is not a validated investment or credit recommendation.
          </p>
          <h2 id="verdict-title">{result.verdict.label}</h2>
          <p className="verdict-headline">{result.verdict.headline}</p>
          <p className="verdict-summary">{result.verdict.summary}</p>
          <p className="verdict-lens">{lens.note}</p>
        </div>

        <div className="verdict-score">
          <div className="score-top">
            <span className="score-label">Overall risk</span>
            <span className={`verdict-band tone-${result.verdict.tone}`}>
              {result.overallBand.label}
            </span>
          </div>
          <div className="score-value">
            <span>{result.overallScore}</span>
            <small>/100</small>
          </div>
          <div
            className="risk-meter"
            role="meter"
            aria-label={`Overall risk ${result.overallScore} out of 100, ${result.overallBand.label}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={result.overallScore}
          >
            <span
              className={`risk-meter-fill tone-${result.overallBand.tone}`}
              style={{ width: `${result.overallScore}%` }}
            />
          </div>
          <div className="score-scale" aria-hidden="true">
            <span>Low</span>
            <span>Moderate</span>
            <span>Elevated</span>
            <span>High</span>
          </div>

          <div className="pillar-grid">
            <div className="pillar">
              <span className="pillar-label">Financial risk</span>
              <span className="pillar-value">{result.financialScore}/100</span>
              <span className={`pill tone-${result.financialBand.tone}`}>
                {result.financialBand.label}
              </span>
            </div>
            <div className="pillar">
              <span className="pillar-label">Legal risk</span>
              <span className="pillar-value">{result.legalScore}/100</span>
              <span className={`pill tone-${result.legalBand.tone}`}>
                {result.legalBand.label}
              </span>
            </div>
          </div>
        </div>
      </section>

      {result.blockers.length > 0 ? (
        <div className="blocker-banner" role="note">
          <TriangleAlert size={17} aria-hidden="true" />
          <div>
            <strong>Verdict capped at “More evidence needed”.</strong> Core legal checks are not
            verified ({result.blockers.length} of 5). Resolve them before relying on this
            rating.
          </div>
        </div>
      ) : null}

      <div className="report-grid">
        <section className="panel" aria-labelledby="flags-title">
          <div className="panel-head">
            <div>
              <div className="kicker">What to look out for</div>
              <h2 id="flags-title">Red flags</h2>
            </div>
            <span className="panel-note">{result.redFlags.length} flagged</span>
          </div>

          {result.redFlags.length === 0 ? (
            <p className="empty-positive">
              No material red flags on the information provided. Keep standard diligence and
              documentation in place.
            </p>
          ) : (
            <ol className="flag-list">
              {result.redFlags.map((flag, index) => (
                <li className="flag-item" key={flag.id}>
                  <span className={`flag-num tone-${flag.tone}`}>
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <div className="flag-meta">
                      <span className="flag-source">
                        {flag.source === 'legal' ? 'Legal' : 'Financial'}
                      </span>
                      <span className={`pill tone-${flag.tone}`}>
                        {TONE_LABELS[flag.tone]}
                      </span>
                    </div>
                    <h3>{flag.title}</h3>
                    <p>{flag.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="panel" aria-labelledby="actions-title">
          <div className="panel-head">
            <div>
              <div className="kicker">What to do before investing</div>
              <h2 id="actions-title">Next steps</h2>
            </div>
            <span className="panel-note">{result.actions.length} actions</span>
          </div>

          <ol className="action-list">
            {result.actions.map((action, index) => (
              <li className="action-item" key={action}>
                <span className="action-num">{index + 1}</span>
                <p>{action}</p>
              </li>
            ))}
          </ol>

          <div className="lens-box">
            <span className="mini-label">{lens.label}</span>
            <p>{lens.note}</p>
          </div>
        </section>
      </div>

      <section className="panel" aria-labelledby="financial-title">
        <div className="panel-head">
          <div>
            <div className="kicker">Why the financial score is {result.financialScore}/100</div>
            <h2 id="financial-title">Financial scorecard</h2>
          </div>
          <span className="panel-note">5 dimensions · 20% each</span>
        </div>

        <div className="score-grid">
          {result.financialDimensions.map((dimension) => (
            <article className="score-card" key={dimension.id}>
              <div className="score-card-head">
                <h3>{dimension.label}</h3>
                <span className={`pill tone-${dimension.band.tone}`}>
                  {dimension.score}/100 · {dimension.band.label}
                </span>
              </div>
              <div className="score-metric">
                <span>{dimension.metricLabel}</span>
                <strong>{dimension.metricValue}</strong>
              </div>
              <div
                className="meter"
                role="meter"
                aria-label={`${dimension.label} risk: ${dimension.score} out of 100, ${dimension.band.label}`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={dimension.score}
              >
                <span
                  className={`meter-fill tone-${dimension.band.tone}`}
                  style={{ width: `${dimension.score}%` }}
                />
              </div>
              <p className="score-readout">{dimension.readout}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="panel" aria-labelledby="legal-breakdown-title">
        <div className="panel-head">
          <div>
            <div className="kicker">How the legal rating is built</div>
            <h2 id="legal-breakdown-title">Legal risk breakdown</h2>
          </div>
          <span className="panel-note">
            Legal risk {result.legalScore}/100 · {result.legalBand.label}
          </span>
        </div>

        <p className="section-help">
          Seven areas, weighted to 100%. Each answer scores <strong>Yes = 0</strong>,{' '}
          <strong>Not sure = 75</strong>, <strong>No = 100</strong>. A core check not answered
          Yes caps the verdict at “More evidence needed”.
        </p>

        <div className="legal-report-list">
          {result.legalAreas.map((area, index) => (
            <article className="legal-report-area" key={area.id}>
              <div className="legal-report-head">
                <div className="risk-name-wrap">
                  <span className="risk-index">{String(index + 1).padStart(2, '0')}</span>
                  <h3>{area.label}</h3>
                  <span className="weight-chip">Weight {formatPercent(area.weight, 0)}</span>
                </div>
                <div className="legal-report-score">
                  <span className="score-num">{area.score}/100</span>
                  <span className={`pill tone-${area.band.tone}`}>{area.band.label}</span>
                </div>
              </div>
              <p className="legal-area-desc">{area.description}</p>
              <div
                className="meter"
                role="meter"
                aria-label={`${area.label} legal risk: ${area.score} out of 100, ${area.band.label}`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={area.score}
              >
                <span
                  className={`meter-fill tone-${area.band.tone}`}
                  style={{ width: `${area.score}%` }}
                />
              </div>
              <ul className="legal-checks">
                {area.questions.map((question) => (
                  <li className="legal-check" key={question.id}>
                    <span className={`answer-badge answer-${question.answer}`}>
                      {ANSWER_LABELS[question.answer]}
                    </span>
                    <div>
                      <span className="legal-check-prompt">{question.prompt}</span>
                      <span className="legal-check-hint">
                        {question.triggeredBlocker ? 'Core check — verdict capped. ' : ''}
                        {question.hint}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <p className="panel-foot-note">
          <Info size={14} aria-hidden="true" />
          <span>
            Overall risk = 60% financial score + 40% legal score. This is an illustrative
            model, not a calibrated credit model or legal opinion.
          </span>
        </p>
      </section>

      <details className="figures-used">
        <summary>Figures and assumptions used in this report</summary>
        <div className="figures-grid">
          <div><span>Revenue</span><strong>{formatNairaFull(financials.revenue)}</strong></div>
          <div><span>Net profit</span><strong>{formatNairaFull(financials.netProfit)}</strong></div>
          <div><span>Operating cash flow</span><strong>{formatNairaFull(financials.operatingCashFlow)}</strong></div>
          <div><span>Cash &amp; equivalents</span><strong>{formatNairaFull(financials.cash)}</strong></div>
          <div><span>Receivables</span><strong>{formatNairaFull(financials.receivables)}</strong></div>
          <div><span>Current assets</span><strong>{formatNairaFull(financials.currentAssets)}</strong></div>
          <div><span>Current liabilities</span><strong>{formatNairaFull(financials.currentLiabilities)}</strong></div>
          <div><span>Total debt</span><strong>{formatNairaFull(financials.totalDebt)}</strong></div>
          <div><span>Largest customer share</span><strong>{formatPercent(financials.largestCustomerShare, 0)}</strong></div>
        </div>
      </details>
    </div>
  );
}
