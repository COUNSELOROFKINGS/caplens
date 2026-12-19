# CapLens

**Evidence before capital.** CapLens is a company research app for finance learners and investors, starting with Nigerian Exchange (NGX) filings. It turns a public filing into a clear financial snapshot, shows what changed, and links every verified figure back to the source PDF.

[Open the live app](https://caplens.netlify.app)

![CapLens landing page](docs/screenshots/landing.png)

## What you can do

- **Find a filing.** Search by company name or ticker for up to four recent statements from a dated snapshot of the NGX public feed, alongside curated reports.
- **Read the original.** Open any indexed statement as a PDF inside CapLens.
- **Analyze verified filings.** See a financial snapshot with reporting period, Group/Company scope and period-over-period changes. Each figure cites its PDF page.
- **Switch the lens.** Finance learner, Creditor and Shareholder views interpret the same verified figures from different perspectives.
- **Read Legal & Governance disclosures.** Cited summaries cover areas such as board composition, litigation and related-party balances. Missing evidence stays labelled as missing.
- **Enter figures manually.** A separate illustrative assessment accepts key financial figures and a legal checklist, and produces a transparent risk breakdown. Manual scoring is a learning tool, not a calibrated credit model.
- **Install it on your phone.** CapLens is an installable PWA with an offline app shell. On Android use the browser install option; on iPhone use Safari → Share → Add to Home Screen.

CapLens does **not** issue buy or sell recommendations. It gives users evidence and better questions to investigate.

## Evidence boundaries

- The filing index is a saved NGX snapshot, not a live search of every registered company in Nigeria.
- Verification applies to a specific PDF. A company may have one verified filing and other unverified reports.
- Unverified filings remain readable but do not show a verified snapshot or rating.
- Legal & Governance summaries describe company disclosures. They are not legal findings, clearance or advice.
- Figures come from the cited public filings. The fictional manual-entry example and its illustrative scoring model are kept separate from verified filing figures.
- The app runs in the browser. Assessment inputs are saved only in local storage; there is no account or backend.

Technical accuracy notes and benchmark scope are documented in [docs/ACCURACY.md](docs/ACCURACY.md).

## Run locally

Requires Node.js 24 (or a recent Node version supported by Vite 8).

```bash
npm ci
npm run dev
```

Open the URL printed by Vite, normally `http://127.0.0.1:5173`.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm test` | Run the Vitest suite |
| `npm run typecheck` | Run strict TypeScript checks |
| `npm run build` | Type-check, build the app, and generate the service worker |
| `npm run preview` | Serve the production build locally |
| `npm run accuracy:check` | Run the extraction and accuracy benchmark tests |

The service worker is registered only in production builds. `npm run build` writes `dist/sw.js` with a versioned precache of the app shell and bundled assets.

## Project map

```text
index.html                 Web app metadata, manifest and phone icons
public/                    Manifest, app icons, favicon and Netlify headers
src/
  main.tsx                 App entry and production service-worker registration
  App.tsx                  Routes, local persistence and page shell
  pwa/install.ts           Browser install-prompt handling
  views/                   Landing, company research, methodology and manual report
  components/              Filing explorer, snapshots, legal disclosures, UI controls
  domain/                  Pure assessment, catalog, extraction and formatting logic
  data/                    Verified filing data, cited legal evidence and fixtures
scripts/
  generate-sw.mjs          Build-time service-worker generator
  build-ngx-index.mjs      Normalizes the saved NGX issuer feed
  refresh-ngx-filings.ps1  Refreshes the NGX filing index
docs/                      Accuracy notes and screenshots
```

## Stack

React 19, TypeScript, Vite 8 and Vitest. The PWA uses a web app manifest, a generated service worker and standard web APIs without an extra runtime dependency.

## Status

CapLens is a research prototype. Coverage and accuracy are reported only for the checked filings and benchmarks described in the accuracy notes. Nothing here is investment, legal, credit or tax advice.

## License

[MIT](LICENSE) © 2026 COUNSELOROFKINGS
