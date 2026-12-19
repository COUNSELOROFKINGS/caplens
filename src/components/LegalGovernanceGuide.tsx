import { LEGAL_AREAS, LEGAL_QUESTIONS } from '../domain/assessment';
import { findLegalGovernanceEvidence } from '../data/legalGovernanceEvidence';

export function LegalGovernanceGuide({ company }: { company: string }) {
  const evidence = findLegalGovernanceEvidence(company);
  return (
    <details className="research-disclosure">
      <summary>
        <strong>Legal &amp; Governance</strong>
        <span className={`research-status${evidence ? ' is-reviewed' : ''}`}>
          {evidence
            ? `${evidence.items.length} disclosure${evidence.items.length === 1 ? '' : 's'} reviewed`
            : 'Not yet verified'}
        </span>
      </summary>
      <div className="research-disclosure-body">
        {evidence ? (
          <>
            <p>
              Reviewed against {evidence.company}&apos;s {evidence.reviewedDocument}
              {' '}({evidence.scope} scope) on {evidence.reviewedOn}. These are summaries of
              disclosures in the filing, not legal findings or clearance.
            </p>
            <div className="legal-evidence-list">
              {evidence.items.map((item) => (
                <article className="legal-evidence-item" key={item.id}>
                  <div className="legal-evidence-head">
                    <h4>{item.title}</h4>
                    <span className="legal-evidence-area">{item.areaLabel}</span>
                  </div>
                  <p>{item.summary}</p>
                  <a href={item.sourceUrl} target="_blank" rel="noreferrer">
                    {item.sourceLabel}
                  </a>
                </article>
              ))}
            </div>
            <p className="filing-analysis-note">
              Other legal and governance areas have not been reviewed for this company. This
              is not legal advice, and a disclosed claim or governance fact is not a finding
              that the company has breached a law or acted improperly.
            </p>
          </>
        ) : (
          <>
            <p>
              CapLens has not verified legal or governance findings for {company}. That does
              not mean there are no issues. A verified financial snapshot does not verify these checks.
            </p>
            <h4>What to check and which documents to look for</h4>
            <ul className="legal-guide-grid">
              {LEGAL_AREAS.map((area) => (
                <li key={area.id}>
                  <strong>{area.label}</strong>
                  <p>{area.description}</p>
                  <ul>
                    {LEGAL_QUESTIONS.filter(({ areaId }) => areaId === area.id).map(({ id, hint }) => (
                      <li key={id}>{hint.replace(/^Check: /, '')}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
            <p className="filing-analysis-note">This is a document checklist, not a legal finding or rating.</p>
          </>
        )}
      </div>
    </details>
  );
}
