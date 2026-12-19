import { useMemo, useState } from 'react';
import { GraduationCap, Landmark, ShieldCheck, TrendingUp } from 'lucide-react';
import {
  findCompanyFilings,
  verifiedFilingAnalysis,
  type LensId,
} from '../domain/financialSources';

const COMPANIES = [
  { name: 'Dangote Cement Plc', short: 'Dangote Cement' },
  { name: 'MTN Nigeria Communications Plc', short: 'MTN Nigeria' },
  { name: 'United Bank for Africa Plc', short: 'UBA' },
  { name: 'Zenith Bank Plc', short: 'Zenith Bank' },
  { name: 'Fidelity Bank Plc', short: 'Fidelity Bank' },
  { name: 'FCMB Group Plc', short: 'FCMB Group' },
] as const;

const LENSES: readonly {
  id: LensId;
  label: string;
  question: string;
  icon: typeof GraduationCap;
}[] = [
  {
    id: 'learner',
    label: 'Finance learner',
    question: 'What do these numbers actually mean?',
    icon: GraduationCap,
  },
  {
    id: 'creditor',
    label: 'Creditor',
    question: 'Can the company repay what it owes?',
    icon: Landmark,
  },
  {
    id: 'shareholder',
    label: 'Shareholder',
    question: 'What drives the equity story?',
    icon: TrendingUp,
  },
];

export function LandingLensLab() {
  const [selectedCompany, setSelectedCompany] = useState<string>(COMPANIES[0].name);
  const [selectedLens, setSelectedLens] = useState<LensId>('learner');

  const active = useMemo(() => {
    const catalog = findCompanyFilings(selectedCompany);
    const filing = catalog?.filings[0];
    const analysis = filing && verifiedFilingAnalysis(filing);
    const company = COMPANIES.find(({ name }) => name === selectedCompany);
    if (!catalog || !filing || !analysis) return null;
    return {
      company: company?.short ?? catalog.company,
      filing,
      analysis,
      metrics: analysis.metrics.slice(0, 3),
      points: analysis.points[selectedLens],
      context: analysis.metrics[0]?.note?.split(' · ').slice(0, 2).join(' · ') ?? filing.period,
    };
  }, [selectedCompany, selectedLens]);

  if (!active) return null;
  const activeLens = LENSES.find(({ id }) => id === selectedLens) ?? LENSES[0];

  return (
    <section className="landing-section landing-lens-section" aria-labelledby="lens-lab-title">
      <div className="landing-wrap">
        <div className="landing-section-head">
          <div className="landing-eyebrow">Real filings · three investor lenses</div>
          <h2 id="lens-lab-title">Turn one filing into better questions.</h2>
          <p>Pick a company, choose the lens that matches your seat at the table, and see what changes.</p>
        </div>

        <div className="lens-lab">
          <div className="lens-lab-companies" role="tablist" aria-label="Choose a verified company">
            {COMPANIES.map(({ name, short }) => {
              const selected = name === selectedCompany;
              return (
                <button
                  key={name}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  className={`lens-company${selected ? ' is-active' : ''}`}
                  onClick={() => setSelectedCompany(name)}
                >
                  {short}
                </button>
              );
            })}
          </div>

          <div className="lens-lab-board">
            <div className="lens-lab-glow" aria-hidden="true" />
            <div className="lens-lab-top">
              <div>
                <div className="lens-lab-kicker">{active.context}</div>
                <h3>{active.company}</h3>
              </div>
              <span className="lens-lab-verified">
                <ShieldCheck size={15} aria-hidden="true" />
                Verified figures
              </span>
            </div>

            <div className="lens-lab-tabs" role="tablist" aria-label="Choose an investor lens">
              {LENSES.map(({ id, label, icon: Icon }) => {
                const selected = id === selectedLens;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    className={`lens-tab${selected ? ' is-active' : ''}`}
                    onClick={() => setSelectedLens(id)}
                  >
                    <Icon size={17} aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            <div className="lens-lab-content" key={`${selectedCompany}-${selectedLens}`} aria-live="polite">
              <div className="lens-lab-copy">
                <div className="lens-lab-question">{activeLens.question}</div>
                <ul>
                  {active.points.slice(0, 2).map((point) => <li key={point}>{point}</li>)}
                </ul>
              </div>
              <div className="lens-lab-metrics">
                {active.metrics.map((metric) => {
                  const page = metric.sourceUrl?.split('#page=')[1];
                  return (
                    <article className="lens-metric" key={metric.label}>
                      <span>{metric.label}</span>
                      <strong>{metric.value}</strong>
                      {metric.sourceUrl && page && (
                        <a href={metric.sourceUrl} target="_blank" rel="noreferrer">
                          PDF p. {page}
                        </a>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>

            <p className="lens-lab-foot">
              Verified figures from this filing only. Source pages linked. Not investment advice.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
