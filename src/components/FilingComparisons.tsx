import type { FilingComparison } from '../domain/financialSources';

interface FilingComparisonsProps {
  comparisons?: FilingComparison[];
}

export function FilingComparisons({ comparisons }: FilingComparisonsProps) {
  if (!comparisons || comparisons.length === 0) return null;
  return (
    <div className="filing-comparisons">
      <h4>Compared with prior-year period</h4>
      <p className="filing-analysis-note">
        Prior-year figures come from the same filing’s comparative column.
      </p>
      <ul className="comparison-list">
        {comparisons.map((comparison) => (
          <li className="comparison-row" key={comparison.label}>
            <span className="comparison-label">{comparison.label}</span>
            <span className="comparison-values">
              {comparison.current} <small>vs {comparison.previous}</small>
              <br />
              <small>{comparison.note} · <a href={comparison.sourceUrl} target="_blank" rel="noreferrer" aria-label={`Source page for ${comparison.label} comparison`}>PDF page {comparison.sourceUrl.split('#page=')[1]}</a></small>
            </span>
            <span className={`comparison-change is-${comparison.direction}`}>
              {comparison.direction === 'up'
                ? '▲'
                : comparison.direction === 'down'
                  ? '▼'
                  : '■'}{' '}
              {comparison.change}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
