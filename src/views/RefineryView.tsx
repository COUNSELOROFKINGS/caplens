import { refineryEvidence, refineryFigures as f, refineryFilingUrl, refineryPageUrl, refinerySnapshot } from '../data/dangoteRefinery';
import { formatMultiple, formatNairaFull, formatPercent } from '../domain/format';
import { LegalGovernanceGuide } from '../components/LegalGovernanceGuide';

const money = (thousands: number) => formatNairaFull(thousands * 1_000);

export function RefineryView() {
  const s = refinerySnapshot();
  return (
    <div className="view">
      <header className="view-head">
        <div className="eyebrow-row">Finance learner · Worked example</div>
        <h1>Worked example: Dangote Refinery</h1>
        <p className="lede">
          Dangote Petroleum Refinery and Petrochemicals FZE — not Dangote Cement or
          Dangote Industries. Nine months ended 30 September 2026.
        </p>
        <p className="section-help">
          Unaudited interim figures. Amounts below are converted from the filing’s
          ₦ thousands to whole naira.
        </p>
        <a href={refineryFilingUrl} target="_blank" rel="noreferrer">Open the original NGX filing</a>
        <p className="section-help">
          This is one detailed learning example, not a special risk rating. To use the same
          Financial Snapshot for verified filings from other companies, <a href="#/assess">search by company name</a>.
        </p>
      </header>
      <section className="panel" aria-labelledby="refinery-numbers">
        <div className="panel-head"><h2 id="refinery-numbers">Numbers you can verify</h2></div>
        <dl className="figures-grid">
          {([
            ['Revenue', f.revenue, 4],
            ['Profit after tax', f.netProfit, 4],
            ['Operating cash flow', f.operatingCashFlow, 8],
            ['Cash and equivalents', f.cash, 5],
            ['Current assets', f.currentAssets, 5],
            ['Current liabilities', f.currentLiabilities, 5],
            ['Trade and other receivables', f.receivables, 5],
            ['Borrowings (current + non-current)', s.borrowings, 5],
          ] as const).map(([label, amount, page]) => (
            <div key={label}>
              <dt>{label} · <a href={refineryPageUrl(page)} target="_blank" rel="noreferrer" aria-label={`Filing page ${page}: ${label}`}>p. {page}</a></dt>
              <dd><strong>{money(amount)}</strong></dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="panel" aria-labelledby="refinery-summary">
        <div className="panel-head"><h2 id="refinery-summary">What the figures say</h2></div>
        <ul>
          <li>Revenue rose {formatPercent(s.revenueGrowth)} in naira versus the same nine months in 2025.</li>
          <li>Net margin went from {formatPercent(s.previousNetMargin)} to {formatPercent(s.netMargin)}. That means the refinery went from a loss to reporting about ₦{Math.round(s.netMargin * 100)} in profit per ₦100 of revenue.</li>
          <li>Operations generated {money(f.operatingCashFlow)} in cash, up from {money(s.previousOperatingCashFlow)} in the comparable period. That was {formatPercent(s.cashConversion, 0)} of current-period reported profit. The cash-flow statement shows that rising receivables absorbed cash during the period.</li>
          <li>At 30 September 2026, current assets were {formatMultiple(s.currentRatio, 2)} current liabilities. That is a balance-sheet snapshot, not proof of repayment capacity.</li>
        </ul>
        <p className="panel-foot-note">
          No overall risk score, legal rating or investment verdict. This is a nine-month
          filing, not a full-year assessment. This walkthrough does not verify all legal checks
          or establish the largest customer’s revenue share. No fictional values fill those gaps.
        </p>
      </section>
      <section className="panel" aria-labelledby="refinery-evidence">
        <div className="panel-head"><h2 id="refinery-evidence">Check against the filing</h2></div>
        <p className="section-help">
          {refineryEvidence.length} manually transcribed source values. Compare them against
          the original filing below. This is not an automated extraction benchmark or an
          audit of the company’s accounts.
        </p>
        <p className="section-help">
          Use the naira column (₦’000), not the US dollar column. Figures in parentheses are negative.
          Links jump to the PDF page; the labels use the printed page numbers.
        </p>
        <div className="filing-table-wrap" tabIndex={0} role="region" aria-label="Source values, scroll horizontally if needed">
          <table className="filing-table">
            <caption className="sr-only">Dangote Refinery inputs as printed and converted</caption>
            <thead><tr>
              <th scope="col">Filing line</th><th scope="col">Period</th>
              <th scope="col">As filed (₦’000)</th><th scope="col">Whole naira</th><th scope="col">Source</th>
            </tr></thead>
            <tbody>
              {refineryEvidence.map(([key, label, page, period]) => (
                <tr key={key}>
                  <th scope="row">{label}</th><td>{period}</td>
                  <td>{f[key] < 0 ? `(${Math.abs(f[key]).toLocaleString('en-GB')})` : f[key].toLocaleString('en-GB')}</td>
                  <td>{money(f[key])}</td>
                  <td><a href={refineryPageUrl(page)} target="_blank" rel="noreferrer" aria-label={`Filing page ${page}: ${label}, ${period}`}>p. {page}</a></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <details className="doc-help filing-method">
          <summary>How the ratios and borrowing total are calculated</summary>
          <ul>
            <li>Revenue growth = 2026 nine-month revenue ÷ 2025 nine-month revenue − 1 ({formatPercent(s.revenueGrowth)}).</li>
            <li>Net margin = profit or loss for the period ÷ revenue for the same period ({formatPercent(s.netMargin)} in 2026; {formatPercent(s.previousNetMargin)} in 2025).</li>
            <li>Cash conversion = 2026 nine-month operating cash flow ÷ 2026 nine-month profit ({formatPercent(s.cashConversion)}).</li>
            <li>Current ratio = current assets ÷ current liabilities as at 30 September 2026 ({formatMultiple(s.currentRatio, 2)}).</li>
            <li>Borrowings = current plus non-current borrowings ({money(s.borrowings)}). This is a sum of two reported lines, not a separate line or a measure of net debt.</li>
          </ul>
        </details>
      </section>
      <LegalGovernanceGuide company="Dangote Refinery" />
    </div>
  );
}
