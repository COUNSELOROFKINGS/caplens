import { useId } from 'react';
import { Activity, Info, Scale, ShieldCheck, TrendingUp } from 'lucide-react';
import type { OverviewDimensionId, RiskOverviewResult } from '../domain/riskOverview';

const DIMENSION_ICONS: Record<OverviewDimensionId, typeof Activity> = {
  performance: TrendingUp,
  'cash-quality': Activity,
  'liquidity-leverage': Scale,
  'legal-governance': ShieldCheck,
};

export function RiskOverview({ overview }: { overview: RiskOverviewResult }) {
  const headingId = useId();
  return (
    <section className="risk-overview" aria-labelledby={headingId}>
      <div className="risk-overview-head">
        <div>
          <div className="risk-overview-kicker">Evidence-backed overview</div>
          <h4 id={headingId}>Risk overview</h4>
        </div>
        <div className="risk-overview-overall">
          <span>Overall risk</span>
          <strong>{overview.overall.status}</strong>
          <small>{overview.overall.detail}</small>
        </div>
      </div>
      <div className="risk-overview-grid">
        {overview.dimensions.map((dimension) => {
          const Icon = DIMENSION_ICONS[dimension.id];
          return (
            <article className={`risk-dimension is-${dimension.tone}`} key={dimension.id}>
              <div className="risk-dimension-label">
                <span className="risk-dimension-icon"><Icon size={15} aria-hidden="true" /></span>
                <span>{dimension.label}</span>
              </div>
              <strong>{dimension.status}</strong>
              <p>{dimension.detail}</p>
            </article>
          );
        })}
      </div>
      <p className="risk-overview-note">
        <Info size={13} aria-hidden="true" />
        <span>Plain evidence signals only. This is not an overall score, credit rating or investment recommendation.</span>
      </p>
    </section>
  );
}
