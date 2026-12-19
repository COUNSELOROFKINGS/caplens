import {
  useEffect,
  useId,
  useMemo,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  CircleHelp,
  FileText,
  GraduationCap,
  Landmark,
  Pause,
  Play,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { InstallAppButton } from '../components/InstallAppButton';
import { LandingLensLab } from '../components/LandingLensLab';
import { searchCompanies } from '../domain/companySearch';
import { findCompanyFilings, verifiedFilingAnalysis } from '../domain/financialSources';

interface LandingViewProps {
  onStart: (company?: string) => void;
}

const TRY_COMPANIES = ['Dangote Cement Plc', 'MTN Nigeria Communications Plc', 'United Bank for Africa Plc'];

const SAMPLE_PREVIEW_LABELS = ['Revenue', 'Profit for the period', 'Operating cash flow', 'Earnings per share'];

const TICKER_TERMS = [
  ['Revenue', false],
  ['Profit for the period', true],
  ['Operating cash flow', false],
  ['Earnings per share', true],
  ['Total assets', false],
  ['Customer deposits', true],
  ['Borrowings', false],
  ['Total equity', true],
] as const;

function LandingSearch({ onStart }: LandingViewProps) {
  const inputId = useId();
  const listId = useId();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const suggestions = useMemo(() => searchCompanies(query), [query]);
  const showList = open && suggestions.length > 0;

  function choose(company: string) {
    setQuery(company);
    setOpen(false);
    onStart(company);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (event.key === 'Tab') {
      setOpen(false);
      return;
    }
    if (suggestions.length === 0) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => (showList ? (index + 1) % suggestions.length : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => (showList ? (index - 1 + suggestions.length) % suggestions.length : suggestions.length - 1));
    } else if (event.key === 'Enter' && showList) {
      event.preventDefault();
      const company = suggestions[activeIndex];
      if (company) choose(company.name);
    }
  }

  return (
    <form
      className="landing-search"
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        if (showList && suggestions[activeIndex]) choose(suggestions[activeIndex].name);
        else onStart(query.trim() || undefined);
      }}
    >
      <label className="landing-search-label" htmlFor={inputId}>Search a company</label>
      <div className="landing-search-control">
        <Search size={20} aria-hidden="true" />
        <input
          id={inputId}
          type="text"
          role="combobox"
          aria-expanded={showList}
          aria-controls={showList ? listId : undefined}
          aria-autocomplete="list"
          aria-haspopup="listbox"
          aria-activedescendant={showList ? `${listId}-option-${activeIndex}` : undefined}
          autoComplete="off"
          spellCheck={false}
          placeholder="e.g. Dangote Cement or UBA"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActiveIndex(0);
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          onBlur={() => setOpen(false)}
        />
        <button type="submit" className="landing-search-submit">
          Check a company
          <ArrowRight size={17} aria-hidden="true" />
        </button>
        {showList ? (
          <ul id={listId} className="landing-suggestions" role="listbox" aria-label="Company suggestions">
            {suggestions.map((company, index) => (
              <li
                key={company.id}
                id={`${listId}-option-${index}`}
                role="option"
                aria-selected={index === activeIndex}
                className={`landing-suggestion${index === activeIndex ? ' is-active' : ''}`}
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => choose(company.name)}
              >
                <span>
                  <strong>{company.name}</strong>
                  <small>{company.ticker ? `${company.ticker} · ` : ''}{company.sector}</small>
                </span>
                <span className="landing-suggestion-source">
                  {company.source === 'NGX listed-company snapshot' ? 'NGX' : 'Public info'}
                </span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <p className="landing-search-hint">
        Start typing for suggestions. You can also enter any company name.
      </p>
    </form>
  );
}

function SnapshotPreview() {
  const filing = findCompanyFilings('Dangote Cement Plc')?.filings[0];
  const analysis = filing && verifiedFilingAnalysis(filing);
  if (!analysis) return null;

  function tiltPreview(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType === 'touch' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (event.clientX - bounds.left) / bounds.width));
    const y = Math.min(1, Math.max(0, (event.clientY - bounds.top) / bounds.height));
    const style = event.currentTarget.style;
    style.setProperty('--landing-tilt-x', `${((0.5 - y) * 3.2).toFixed(2)}deg`);
    style.setProperty('--landing-tilt-y', `${((x - 0.5) * 4).toFixed(2)}deg`);
    style.setProperty('--landing-glare-x', `${(x * 100).toFixed(1)}%`);
    style.setProperty('--landing-glare-y', `${(y * 100).toFixed(1)}%`);
  }

  function resetPreviewTilt(event: ReactPointerEvent<HTMLDivElement>) {
    const style = event.currentTarget.style;
    style.removeProperty('--landing-tilt-x');
    style.removeProperty('--landing-tilt-y');
    style.removeProperty('--landing-glare-x');
    style.removeProperty('--landing-glare-y');
  }

  const rows = SAMPLE_PREVIEW_LABELS.flatMap((label) => {
    const metric = analysis.metrics.find((item) => item.label === label);
    const comparison = analysis.comparisons?.find((item) => item.label === label);
    if (!metric || !comparison) return [];
    const page = metric.sourceUrl?.split('#page=')[1];
    return [{ metric, comparison, page }];
  });
  return (
    <div
      className="landing-preview-wrap"
      onPointerMove={tiltPreview}
      onPointerLeave={resetPreviewTilt}
      onPointerCancel={resetPreviewTilt}
    >
      <div className="landing-preview" aria-label="Example verified snapshot from Dangote Cement's nine-month 2026 filing">
        <div className="landing-preview-topline">
          <span className="landing-preview-brand"><BrandMark className="landing-preview-mark" /> CapLens snapshot</span>
          <span className="landing-preview-verified"><Check size={13} aria-hidden="true" /> Verified</span>
        </div>
        <div className="landing-preview-title">
          <span className="landing-preview-kicker">Dangote Cement Plc · Group</span>
          <h2>Nine months ended 30 Sep 2026</h2>
        </div>
        <div className="landing-preview-rows">
          {rows.map(({ metric, comparison, page }) => (
            <div className="landing-preview-row" key={metric.label}>
              <div>
                <span className="landing-preview-label">{metric.label}</span>
                <span className={`landing-preview-change is-${comparison.direction}`}>{comparison.change} <small>vs 9M 2025</small></span>
              </div>
              <div className="landing-preview-value">
                <strong>{metric.value}</strong>
                {metric.sourceUrl && (
                  <a href={metric.sourceUrl} target="_blank" rel="noreferrer">PDF p. {page}</a>
                )}
              </div>
            </div>
          ))}
        </div>
        <p className="landing-preview-foot">
          <span>Only verified figures from this filing.</span>
          <span>Source pages included.</span>
        </p>
      </div>
    </div>
  );
}

export function LandingView({ onStart }: LandingViewProps) {
  const [tickerPaused, setTickerPaused] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0);
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  return (
    <div className="landing">
      <div className="landing-progress" aria-hidden="true">
        <span style={{ transform: `scaleX(${scrollProgress})` }} />
      </div>
      <section
        className="landing-hero"
        aria-labelledby="landing-title"
        onPointerMove={(event) => {
          if (event.pointerType === 'touch' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
          const bounds = event.currentTarget.getBoundingClientRect();
          event.currentTarget.style.setProperty('--landing-pointer-x', `${event.clientX - bounds.left}px`);
          event.currentTarget.style.setProperty('--landing-pointer-y', `${event.clientY - bounds.top}px`);
        }}
      >
        <div className="landing-lens-ring" aria-hidden="true" />
        <div className="landing-wrap landing-hero-grid">
          <div className="landing-hero-copy">
            <div className="landing-eyebrow"><span>Company research for finance learners and investors</span></div>
            <h1 id="landing-title">Understand a company <em>before you invest.</em></h1>
            <p className="landing-hero-lead">
              Open a verified Nigerian company filing and see the figures that matter: what the company earned,
              what changed, and where to check every number in the original PDF.
            </p>
            <LandingSearch onStart={onStart} />
            <div className="landing-try">
              <span>Try</span>
              {TRY_COMPANIES.map((company) => (
                <button key={company} type="button" onClick={() => onStart(company)}>
                  {company === 'MTN Nigeria Communications Plc' ? 'MTN Nigeria' : company === 'United Bank for Africa Plc' ? 'UBA' : company}
                </button>
              ))}
            </div>
            <div className="landing-hero-actions">
              <InstallAppButton />
              <a className="landing-text-link" href="#/dangote-refinery">
                See a worked example: Dangote Refinery
                <ArrowRight size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
          <div className="landing-hero-visual">
            <SnapshotPreview />
          </div>
        </div>
        <div className="landing-wrap landing-hero-facts" aria-label="How CapLens handles evidence">
          <span><Check size={15} aria-hidden="true" /> Figures cited to PDF pages</span>
          <span><Check size={15} aria-hidden="true" /> Missing evidence labelled</span>
          <span><Check size={15} aria-hidden="true" /> No buy-or-sell verdicts</span>
        </div>
      </section>

      <section className="landing-ticker" aria-label="Financial statement terms CapLens helps you read">
        <h2 className="sr-only">Financial statement terms</h2>
        <div className={`landing-ticker-track${tickerPaused ? ' is-paused' : ''}`}>
          {[0, 1].map((copy) => (
            <div className="landing-ticker-group" key={copy} aria-hidden={copy === 1}>
              {TICKER_TERMS.map(([term, outline]) => (
                <span className="landing-ticker-item" key={term}>
                  <span className={`landing-ticker-word${outline ? ' is-outline' : ''}`}>{term}</span>
                  <span className="landing-ticker-sep" aria-hidden="true">/</span>
                </span>
              ))}
            </div>
          ))}
        </div>
        <button
          type="button"
          className="landing-ticker-toggle"
          aria-pressed={tickerPaused}
          aria-label={tickerPaused ? 'Play moving financial terms' : 'Pause moving financial terms'}
          onClick={() => setTickerPaused((paused) => !paused)}
        >
          {tickerPaused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
        </button>
      </section>

      <section className="landing-section landing-how" id="how-it-works" aria-labelledby="how-title">
        <div className="landing-wrap">
          <div className="landing-section-head">
            <div className="landing-eyebrow landing-eyebrow-dark">How CapLens works</div>
            <h2 id="how-title">From annual report to a clearer question.</h2>
            <p>Start with a company name. CapLens helps you find the filing and shows what has been verified.</p>
          </div>
          <div className="landing-steps">
            <article className="landing-step">
              <div className="landing-step-icon"><Search size={23} aria-hidden="true" /></div>
              <span className="landing-step-num">01</span>
              <h3>Search a company</h3>
              <p>Choose from the company directory or enter a name manually. CapLens opens its indexed filings.</p>
            </article>
            <article className="landing-step">
              <div className="landing-step-icon"><FileText size={23} aria-hidden="true" /></div>
              <span className="landing-step-num">02</span>
              <h3>Open a verified filing</h3>
              <p>Only filings checked figure by figure get a snapshot. Everything else stays available to read as a PDF.</p>
            </article>
            <article className="landing-step">
              <div className="landing-step-icon"><BookOpen size={23} aria-hidden="true" /></div>
              <span className="landing-step-num">03</span>
              <h3>Read the figures in context</h3>
              <p>See what changed, switch between learner, creditor and shareholder views, and open the source page.</p>
            </article>
          </div>
          <p className="landing-section-note">The filing index is a saved NGX snapshot, not a live search of every company in Nigeria.</p>
        </div>
      </section>

      <section className="landing-section landing-audience" aria-labelledby="audience-title">
        <div className="landing-wrap">
          <div className="landing-section-head landing-section-head-light">
            <div className="landing-eyebrow">One snapshot, three reading lenses</div>
            <h2 id="audience-title">Built for the questions you&apos;re asking.</h2>
            <p>Learn how a filing works, or look at the company as someone providing capital.</p>
          </div>
          <div className="landing-audience-grid">
            <article className="landing-audience-card landing-audience-card-light">
              <div className="landing-audience-icon"><GraduationCap size={25} aria-hidden="true" /></div>
              <span className="landing-audience-tag">Finance learner</span>
              <h3>Learn to read the numbers.</h3>
              <p>Build the habit of checking revenue, profit, cash flow and debt, and understand why each one matters.</p>
            </article>
            <article className="landing-audience-card landing-audience-card-dark">
              <div className="landing-audience-icon"><Landmark size={25} aria-hidden="true" /></div>
              <span className="landing-audience-tag">Creditor or shareholder</span>
              <h3>Look for what protects your position.</h3>
              <p>Switch to the creditor lens for repayment and liquidity, or the shareholder lens for earnings, returns and risk.</p>
            </article>
          </div>
        </div>
      </section>

      <LandingLensLab />

      <section className="landing-section landing-trust" id="why-trust" aria-labelledby="trust-title">
        <div className="landing-wrap landing-trust-grid">
          <div className="landing-trust-intro">
            <div className="landing-eyebrow landing-eyebrow-dark">What the labels mean</div>
            <h2 id="trust-title">Know what has been checked.</h2>
            <p>CapLens is useful only when you can tell the difference between a verified figure, a checklist item and a missing answer.</p>
            <a className="landing-method-link" href="#/how-we-verify">
              Read the verification method and audit result
            </a>
          </div>
          <div className="landing-trust-list">
            <article>
              <div className="landing-trust-icon"><ShieldCheck size={22} aria-hidden="true" /></div>
              <div>
                <h3>Verified means cited.</h3>
                <p>Figures are manually checked against a specific filing and linked to the PDF page where they appear.</p>
              </div>
            </article>
            <article>
              <div className="landing-trust-icon"><CircleHelp size={22} aria-hidden="true" /></div>
              <div>
                <h3>Unverified stays blank.</h3>
                <p>If evidence has not been checked, we say so. We don&apos;t fill gaps with demo figures or a score.</p>
              </div>
            </article>
            <article>
              <div className="landing-trust-icon"><BookOpen size={22} aria-hidden="true" /></div>
              <div>
                <h3>Ratings are illustrative.</h3>
                <p>The manual risk report is a learning tool, not a credit rating, legal opinion or instruction to invest.</p>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="landing-section landing-close" aria-labelledby="close-title">
        <div className="landing-wrap landing-close-inner">
          <div>
            <div className="landing-eyebrow">Start with evidence</div>
            <h2 id="close-title">Start with a company. See what the filing says.</h2>
          </div>
          <div className="landing-close-actions">
            <button type="button" className="landing-close-button" onClick={() => onStart()}>
              Check a company <ArrowRight size={18} aria-hidden="true" />
            </button>
            <a href="#/dangote-refinery">See a worked example</a>
          </div>
        </div>
      </section>
    </div>
  );
}
