# Accuracy and evidence notes

CapLens separates verified filing facts from illustrative tools. This note describes what has been checked and what the checks do not prove.

## Verified filing snapshots

- The current demo dataset contains **118 verified filings across 30 companies**.
- Each displayed figure is tied to a specific filing, reporting period and Group or Company scope, with a link to the PDF page used.
- Snapshot comparisons use the same filing's published comparative column or corresponding prior period where available. Balance-sheet lines without a prior-period column are not treated as year-on-year changes.
- Values preserve their source units, including naira, naira per share and US dollars where a company reports in dollars. No currency conversion is applied.
- Verification applies to the specific PDF. Other reports from the same company remain unverified and do not receive a snapshot or rating.

## Source-page audit

An independent source-page recheck covered a baseline of **50 verified filings across 22 companies and 571 displayed figures or comparisons**. Each cited page was checked separately from the CapLens extraction fixtures for value, sign, label context, unit, period and scope.

- 571 of 571 displayed fields matched their cited source pages after review.
- No numeric corrections were required.
- One metadata correction changed a standalone filing's scope label from Group to Company.
- Additional filings were checked directly against their cited pages as coverage expanded. Those later additions are not part of the earlier independent baseline sample.

This is a point-in-time source check, not an audit opinion or a guarantee against later restatement. The counts above describe the checked sample, not every PDF in the NGX index.

## Legal & Governance disclosures

- The evidence layer contains **101 cited disclosures across 30 companies**, drawn from FY2025 or latest-year filings.
- Each item is a neutral summary of a specific company disclosure with a direct PDF page link and an explicit filing basis.
- A disclosure or claim reported by a company is not a finding that the company broke the law or acted improperly. Unreviewed areas remain labelled as unreviewed.
- These summaries are not legal advice, legal clearance or a legal opinion.

## Experimental extraction benchmarks

The repository also contains offline extraction research and fixtures. Those experiments evaluate field detection on specific checked sets; they are not the source of a general production accuracy claim. Results depend on the benchmark, reporting layout and review rules. Missing expected fields count as misses, and incorrect or spurious populated fields count against strict accuracy.

## Manual assessment

Manual entry and its weighted financial and legal checklist are illustrative educational tools. The scoring thresholds are heuristics, not a calibrated credit, legal or investment model. They do not produce a recommendation to buy, sell or lend.

## What is not claimed

CapLens does not claim complete NGX coverage, real-time filing ingestion, audit assurance, creditworthiness accuracy or investment-suitability accuracy. Verified facts, missing evidence, manual calculations and unverified documents are kept distinct in the interface.
