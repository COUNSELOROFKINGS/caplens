import type { FilingAnalysis } from '../domain/financialSources';
import { FilingSourcePage } from './FilingEvidence';

export function FilingSnapshotFigures({ analysis }: { analysis: FilingAnalysis }) {
  const comparisons = new Map(analysis.comparisons?.map((comparison) => [comparison.label, comparison]));
  return (
    <>
      <dl className="filing-metrics">
        {analysis.metrics.map((metric) => {
          const comparison = comparisons.get(metric.label);
          return (
            <div className="filing-metric" key={metric.label}>
              <dt>{metric.label}</dt>
              <dd><strong>{metric.value}</strong></dd>
              {metric.note && <dd><small>{metric.note}</small></dd>}
              {comparison && (
                <dd className="filing-metric-change">
                  <small>Prior: {comparison.previous} · Change: {comparison.change}</small>
                  <small>{comparison.note}</small>
                  {comparison.sourceUrl !== metric.sourceUrl && (
                    <FilingSourcePage label={`${metric.label} comparison`} url={comparison.sourceUrl} />
                  )}
                </dd>
              )}
              {metric.sourceUrl && <dd><FilingSourcePage label={metric.label} url={metric.sourceUrl} /></dd>}
            </div>
          );
        })}
      </dl>
      {comparisons.size === 0 && <p className="filing-analysis-note">No verified prior-period comparison is available in this snapshot.</p>}
    </>
  );
}
