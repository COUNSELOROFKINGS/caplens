import { ArrowRight, BookOpen, CircleHelp, FileText, ShieldCheck } from 'lucide-react';

interface MethodologyViewProps {
  onStart: () => void;
}

const CHECKS = [
  {
    icon: FileText,
    title: 'Exact printed value',
    body: 'The number shown in CapLens must match the amount printed on the cited PDF page.',
  },
  {
    icon: ShieldCheck,
    title: 'Period and scope',
    body: 'Current and prior periods must match the filing. Group, Company and Bank columns are kept separate.',
  },
  {
    icon: BookOpen,
    title: 'Unit and basis',
    body: 'Naira millions, thousands, per-share and USD amounts are preserved. Audited and unaudited filings are labelled separately.',
  },
];

const AUDIT_STATS = [
  ['50', 'verified filings audited'],
  ['22', 'companies covered'],
  ['571', 'displayed figures and comparisons checked'],
  ['571', 'matched their cited source pages after review'],
  ['1', 'metadata correction (BUA Cement scope)'],
  ['0', 'unresolved fields'],
];

export function MethodologyView({ onStart }: MethodologyViewProps) {
  return (
    <div className="view methodology-page">
      <header className="view-head">
        <div className="eyebrow-row">
          <span>Evidence before capital</span>
          <span className="eyebrow-dot" aria-hidden="true" />
          <span>Verification method</span>
        </div>
        <h1>How we verify figures.</h1>
        <p className="lede">
          Every figure marked <strong>Verified figures available</strong> has been checked
          against the cited PDF page. This page explains what we check and what remains
          outside the verified snapshot.
        </p>
      </header>

      <section className="panel" aria-labelledby="method-checks-title">
        <div className="panel-head">
          <div>
            <div className="kicker">The source-page check</div>
            <h2 id="method-checks-title">What each verified figure passes</h2>
          </div>
          <span className="panel-note">Point-in-time check</span>
        </div>
        <div className="method-grid">
          {CHECKS.map(({ icon: Icon, title, body }) => (
            <article className="method-card" key={title}>
              <span className="method-card-icon"><Icon size={18} aria-hidden="true" /></span>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
        <p className="section-help">
          If a value, page, period or scope cannot be confirmed, CapLens does not show a
          verified snapshot for that filing. The original PDF stays available to read.
        </p>
      </section>

      <section className="panel" aria-labelledby="audit-title">
        <div className="panel-head">
          <div>
            <div className="kicker">Latest source-page audit · 18 December 2026</div>
            <h2 id="audit-title">Independent recheck result</h2>
          </div>
          <span className="panel-note">Baseline audit: 50 filings · 571 fields · 118 filings live</span>
        </div>
        <p className="section-help">
          The cited PDF pages were extracted independently of the CapLens automated
          extractor. The audit checked the printed value, sign, label context, unit, period
          and scope. Layout-dependent fields were reviewed manually.
        </p>
        <p className="section-help">
          A further 68 filings across 20 issuers — 414 headline metrics and
          their printed comparatives — were checked directly against their cited PDF pages
          and bring total verified coverage to 118 filings across 30 companies.
        </p>
        <dl className="method-stat-grid">
          {AUDIT_STATS.map(([value, label]) => (
            <div className="method-stat" key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <p className="filing-analysis-note">
          One metadata correction was made: BUA Cement’s standalone Q3 2026 filing was
          changed from the default Group label to Company. No numeric corrections were
          required. This is a point-in-time source-page audit, not a guarantee against
          later restatements or an audit opinion. UBA’s FY2024 annual report was checked
          from its archived PDF text because the publisher blocked a fresh download.
        </p>
      </section>

      <section className="panel" aria-labelledby="limits-title">
        <div className="panel-head">
          <div>
            <div className="kicker">What the verified label does not mean</div>
            <h2 id="limits-title">Know the boundaries</h2>
          </div>
          <span className="panel-note">Read before relying on a snapshot</span>
        </div>
        <ul className="lens-points">
          <li><strong>A full legal and governance review is not verified.</strong> Any cited disclosure summaries are not legal findings, clearance or advice.</li>
          <li><strong>No overall risk rating is issued yet.</strong> Financial signals alone are labelled “Not rated yet”.</li>
          <li><strong>Unverified filings stay unverified.</strong> You can still read their PDFs, but CapLens does not show figures for them.</li>
          <li><strong>Comparatives follow the filing.</strong> If a later report restates a prior-year line, the snapshot preserves the figure presented in that report.</li>
          <li><strong>Not audit, credit or investment advice.</strong> CapLens helps you locate and read evidence; it does not approve credit or tell you to buy or sell.</li>
        </ul>
      </section>

      <div className="method-actions">
        <div>
          <CircleHelp size={16} aria-hidden="true" />
          <span>Check the original PDF page whenever a decision depends on a figure.</span>
        </div>
        <button type="button" className="btn-primary" onClick={onStart}>
          Check a company <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
