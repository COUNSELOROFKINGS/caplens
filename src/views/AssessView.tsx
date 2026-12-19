import { useEffect, useId, useRef, useState } from 'react';
import {
  ArrowRight,
  Calculator,
  GraduationCap,
  Info,
  Landmark,
  RotateCcw,
  Search,
} from 'lucide-react';
import type {
  AssessmentInput,
  FinancialInputs,
  InvestorType,
  LegalAnswer,
} from '../domain/types';
import { LEGAL_AREAS, LEGAL_QUESTIONS } from '../domain/assessment';
import { formatNairaFull, formatPercent } from '../domain/format';
import { CompanyNameField } from '../components/CompanyNameField';
import { FilingExplorer } from '../components/FilingExplorer';
import { ManualReportShortcut } from '../components/ManualReportShortcut';
import { NumberField } from '../components/NumberField';

interface AssessViewProps {
  input: AssessmentInput;
  isEdited: boolean;
  startManual?: boolean;
  initialCompanyQuery?: string;
  startFilings?: boolean;
  lastManualReport?: { company: string; onOpen: () => void };
  onUpdate: (updater: (current: AssessmentInput) => AssessmentInput) => void;
  onReset: () => void;
  onRun: () => void;
}

const ANSWER_LABELS: Record<LegalAnswer, string> = {
  yes: 'Yes',
  unsure: 'Not sure',
  no: 'No',
};

const INVESTOR_OPTIONS: { id: InvestorType; title: string; detail: string }[] = [
  {
    id: 'creditor',
    title: 'Creditor (lender)',
    detail: 'Providing debt — a loan, bond, lease or trade credit. You are repaid interest and principal before shareholders.',
  },
  {
    id: 'shareholder',
    title: 'Shareholder (equity investor)',
    detail: 'Buying ownership in the company. You share residual profits and losses, vote on key matters and are paid last.',
  },
];

function TextField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        className="field-input"
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}

export function AssessView({ input, isEdited, startManual = false, initialCompanyQuery, startFilings = false, lastManualReport, onUpdate, onReset, onRun }: AssessViewProps) {
  const financials = input.financials;
  const [mode, setMode] = useState<'choose' | 'filings' | 'manual'>(startManual ? 'manual' : startFilings ? 'filings' : 'choose');
  const [companyQuery, setCompanyQuery] = useState(initialCompanyQuery ?? (isEdited ? input.company : ''));
  const showLookup = mode === 'filings';
  const showManual = mode === 'manual';
  const manualHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (showManual) manualHeading.current?.focus();
  }, [showManual]);

  function showManualEntry() {
    if (showManual) manualHeading.current?.focus();
    else setMode('manual');
  }

  function update<K extends keyof AssessmentInput>(key: K, value: AssessmentInput[K]) {
    onUpdate((current) => ({ ...current, [key]: value }));
  }

  function updateFinancial<K extends keyof FinancialInputs>(key: K, value: FinancialInputs[K]) {
    onUpdate((current) => ({
      ...current,
      financials: { ...current.financials, [key]: value },
    }));
  }

  function setAnswer(questionId: string, answer: LegalAnswer) {
    onUpdate((current) => ({
      ...current,
      legalAnswers: { ...current.legalAnswers, [questionId]: answer },
    }));
  }

  const moneyProps = {
    scale: 1_000_000,
    step: 0.5,
    suffix: '₦m',
  } as const;

  return (
    <div className="view assess-view">
      <header className="view-head">
        <div className="eyebrow-row">
          <span>For finance learners &amp; investors</span>
          <span className="eyebrow-dot" aria-hidden="true" />
          <span>Company risk check</span>
        </div>
        <h1>Understand a company before you invest.</h1>
        <p className="lede">
          Find a company&apos;s financial statements and analyze a verified filing to see the key
          figures and what changed. Or enter figures manually for a separate, illustrative risk check.
        </p>
        <div className="audience-row" aria-label="Who this is for">
          <span className="audience-chip">
            <GraduationCap size={14} aria-hidden="true" />
            Finance learners
          </span>
          <span className="audience-chip">
            <Landmark size={14} aria-hidden="true" />
            Creditors &amp; shareholders
          </span>
        </div>
        <p className="lede assess-intro-note">
          New here? Follow a detailed <a href="#/dangote-refinery">worked example using Dangote Refinery’s filing</a>.
          To explore other companies, search below and select a verified filing.
        </p>
      </header>

      <section className="panel assess-search-panel" aria-labelledby="company-title">
        <div className="panel-head">
          <div className="assess-panel-title">
            <span className="assess-panel-icon" aria-hidden="true">
              <Search size={20} />
            </span>
            <div>
              <div className="kicker">Company research</div>
              <h2 id="company-title">Who are we looking at?</h2>
            </div>
          </div>
          <span className="panel-note">
            {showManual
              ? 'Manual scoring is illustrative'
              : showLookup
                ? 'Cited filings only'
                : 'Choose a starting point'}
          </span>
        </div>

        <div className="input-grid input-grid-2">
          <CompanyNameField
            value={showManual ? input.company : companyQuery}
            onChange={(company) => showManual ? update('company', company) : setCompanyQuery(company)}
            onSelect={(company) => {
              if (!showManual) {
                setCompanyQuery(company.name);
                return;
              }
              onUpdate((current) => ({
                ...current,
                company: company.name,
                sector: company.sector || current.sector,
                jurisdiction: company.jurisdiction || current.jurisdiction,
              }));
            }}
            action={
              <button
                type="button"
                className="btn-primary btn-find"
                aria-expanded={showLookup}
                aria-controls={showLookup ? 'financial-source-results' : undefined}
                  onClick={() => {
                    if (showManual) setCompanyQuery(input.company);
                    setMode(showLookup ? 'choose' : 'filings');
                  }}
              >
                <Search size={16} aria-hidden="true" />
                Find financial statements
              </button>
            }
          />
          {showManual && <TextField
            label="Sector"
            value={input.sector}
            onChange={(sector) => update('sector', sector)}
          />}
          {showManual && <TextField
            label="Jurisdiction"
            value={input.jurisdiction}
            onChange={(jurisdiction) => update('jurisdiction', jurisdiction)}
          />}
        </div>

        <button
          type="button"
          className="btn-secondary manual-entry-toggle"
          aria-expanded={showManual}
          aria-controls={showManual ? 'manual-assessment' : undefined}
          onClick={() => showManual ? setMode('choose') : showManualEntry()}
        >
          <Calculator size={16} aria-hidden="true" />
          {showManual ? 'Hide manual entry' : 'Enter figures manually'}
        </button>
        {showLookup && <FilingExplorer key={companyQuery} company={companyQuery} />}

        {showManual && <div className="investor-field">
          <span className="field-label">You are assessing as</span>
          <div className="investor-toggle" role="group" aria-label="Your position as a capital provider">
            {INVESTOR_OPTIONS.map((option) => {
              const active = input.investorType === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  className={`investor-option${active ? ' is-active' : ''}`}
                  aria-pressed={active}
                  onClick={() => update('investorType', option.id)}
                >
                  <strong>{option.title}</strong>
                  <span>{option.detail}</span>
                </button>
              );
            })}
          </div>
        </div>}
      </section>

      {showManual && <div id="manual-assessment" className="view">
      <section className="panel" aria-labelledby="manual-financials-title">
        <div className="panel-head">
          <div>
            <div className="kicker">Manual entry · Starts with fictional demo figures</div>
            <h2 id="manual-financials-title" tabIndex={-1} ref={manualHeading}>Enter figures manually</h2>
          </div>
          <span className="panel-note">₦ millions · latest annual figures</span>
        </div>

        <p className="section-help">
          Copy the key figures from the income statement, balance sheet and cash-flow
          statement. Losses and cash burn can be entered as negative numbers.
        </p>

        <div className="input-grid">
          <NumberField
            label="Revenue"
            value={financials.revenue}
            {...moneyProps}
            min={0.1}
            hint={`= ${formatNairaFull(financials.revenue)}`}
            onCommit={(value) => updateFinancial('revenue', value)}
          />
          <NumberField
            label="Net profit (after tax)"
            value={financials.netProfit}
            {...moneyProps}
            hint={`Losses negative · ${formatNairaFull(financials.netProfit)}`}
            onCommit={(value) => updateFinancial('netProfit', value)}
          />
          <NumberField
            label="Operating cash flow"
            value={financials.operatingCashFlow}
            {...moneyProps}
            hint={`Cash burn negative · ${formatNairaFull(financials.operatingCashFlow)}`}
            onCommit={(value) => updateFinancial('operatingCashFlow', value)}
          />
          <NumberField
            label="Cash & equivalents"
            value={financials.cash}
            {...moneyProps}
            min={0}
            hint={`= ${formatNairaFull(financials.cash)}`}
            onCommit={(value) => updateFinancial('cash', value)}
          />
          <NumberField
            label="Receivables"
            value={financials.receivables}
            {...moneyProps}
            min={0}
            hint={`= ${formatNairaFull(financials.receivables)}`}
            onCommit={(value) => updateFinancial('receivables', value)}
          />
          <NumberField
            label="Current assets"
            value={financials.currentAssets}
            {...moneyProps}
            min={0}
            hint={`= ${formatNairaFull(financials.currentAssets)}`}
            onCommit={(value) => updateFinancial('currentAssets', value)}
          />
          <NumberField
            label="Current liabilities"
            value={financials.currentLiabilities}
            {...moneyProps}
            min={0}
            hint={`= ${formatNairaFull(financials.currentLiabilities)}`}
            onCommit={(value) => updateFinancial('currentLiabilities', value)}
          />
          <NumberField
            label="Total debt"
            value={financials.totalDebt}
            {...moneyProps}
            min={0}
            hint={`Interest-bearing · ${formatNairaFull(financials.totalDebt)}`}
            onCommit={(value) => updateFinancial('totalDebt', value)}
          />
          <NumberField
            label="Largest customer share of revenue"
            value={financials.largestCustomerShare * 100}
            min={0}
            max={100}
            step={1}
            suffix="%"
            displayDigits={1}
            hint="Share of revenue from the single biggest customer"
            onCommit={(percent) => updateFinancial('largestCustomerShare', percent / 100)}
          />
        </div>

        <p className="panel-foot-note">
          <Info size={14} aria-hidden="true" />
          <span>
            Don&apos;t have an exact figure? Estimate from the statements — the report will
            show what needs checking.
          </span>
        </p>
      </section>

      <section className="panel" aria-labelledby="legal-title">
        <div className="panel-head">
          <div>
            <div className="kicker">From company &amp; legal documents</div>
            <h2 id="legal-title">Legal checklist</h2>
          </div>
          <span className="panel-note">Yes = 0 · Not sure = 75 · No = 100 risk points</span>
        </div>

        <p className="section-help">
          Answer from the company&apos;s documents. <strong>Not sure counts against the
          company</strong> — missing evidence is itself a risk. Core checks can cap the final
          verdict.
        </p>

        <details className="doc-help">
          <summary>What documents help answer these?</summary>
          <div className="doc-help-grid">
            <div>
              <h4>Financial</h4>
              <ul>
                <li>Audited or management financial statements (2–3 years if possible)</li>
                <li>Bank statements for the last 12 months</li>
                <li>Aged receivables and payables</li>
                <li>Debt and security schedule</li>
              </ul>
            </div>
            <div>
              <h4>Legal &amp; corporate</h4>
              <ul>
                <li>Incorporation certificate, status report and share register</li>
                <li>Board resolution and borrowing powers</li>
                <li>Tax clearance certificate and latest returns</li>
                <li>Operating licences and permits</li>
                <li>Court and insolvency search results</li>
              </ul>
            </div>
            <div>
              <h4>Commercial &amp; security</h4>
              <ul>
                <li>Top customer and supplier contracts</li>
                <li>Revenue by customer</li>
                <li>Land title, asset register and charge search</li>
                <li>Related-party schedule and bank mandate</li>
              </ul>
            </div>
          </div>
        </details>

        <div className="legal-area-list">
          {LEGAL_AREAS.map((area, index) => {
            const questions = LEGAL_QUESTIONS.filter(
              (question) => question.areaId === area.id,
            );
            return (
              <article className="legal-area-card" key={area.id}>
                <div className="legal-area-head">
                  <div className="risk-name-wrap">
                    <span className="risk-index">{String(index + 1).padStart(2, '0')}</span>
                    <h3>{area.label}</h3>
                  </div>
                  <span className="weight-chip">Weight {formatPercent(area.weight, 0)}</span>
                </div>
                <p className="legal-area-desc">{area.description}</p>

                <div className="legal-question-list">
                  {questions.map((question) => {
                    const answer = input.legalAnswers[question.id] ?? 'unsure';
                    return (
                      <div className="legal-question" key={question.id}>
                        <div className="legal-question-text">
                          <p id={`question-${question.id}`}>
                            {question.prompt}
                            {question.blocker ? (
                              <span className="core-tag">Core check</span>
                            ) : null}
                          </p>
                          <span className="legal-hint">{question.hint}</span>
                        </div>
                        <div
                          className="answer-group"
                          role="group"
                          aria-labelledby={`question-${question.id}`}
                        >
                          {(['yes', 'unsure', 'no'] as const).map((option) => (
                            <button
                              key={option}
                              type="button"
                              className={`answer-btn answer-${option}${
                                answer === option ? ' is-active' : ''
                              }`}
                              aria-pressed={answer === option}
                              onClick={() => setAnswer(question.id, option)}
                            >
                              {ANSWER_LABELS[option]}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <div className="assess-actions no-print">
        <div className="assess-actions-copy">
          <strong>
            {isEdited
              ? 'Your edits are saved in this browser.'
              : 'Demo data is loaded — replace it with your company.'}
          </strong>
          <span>Nothing is uploaded; this prototype runs entirely on this device.</span>
        </div>
        <div className="assess-actions-buttons">
          <ManualReportShortcut lastReport={lastManualReport} />
          <button
            type="button"
            className="btn-secondary"
            onClick={onReset}
            disabled={!isEdited}
          >
            <RotateCcw size={14} aria-hidden="true" />
            Reset demo
          </button>
          <button type="button" className="btn-primary" onClick={onRun}>
            Run manual assessment
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
      </div>}
    </div>
  );
}
