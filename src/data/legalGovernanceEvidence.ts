import { normalizeCompanyQuery } from '../domain/companySearch';

export type LegalEvidenceArea =
  | 'litigation'
  | 'contingent-liabilities'
  | 'related-parties'
  | 'governance'
  | 'going-concern'
  | 'regulatory'
  | 'ownership'
  | 'contracts'
  | 'security'
  | 'tax';

export interface LegalEvidenceItem {
  id: string;
  area: LegalEvidenceArea;
  areaLabel: string;
  title: string;
  status: 'disclosure_found' | 'no_disclosure_located';
  summary: string;
  sourceLabel: string;
  sourceUrl: string;
}

export interface CompanyLegalEvidence {
  company: string;
  ticker: string;
  aliases: readonly string[];
  reviewedDocument: string;
  reviewedOn: string;
  scope: 'Group' | 'Company';
  items: readonly LegalEvidenceItem[];
}

const DANGCEM_FY2025_URL =
  'https://doclib.ngxgroup.com/Financial_NewsDocs/DANGOTE_CEMENT_PLC_-_2025_AUDITED_FINANCIAL_STATEMENTS.pdf';
const MTNN_FY2025_URL =
  'https://doclib.ngxgroup.com/Financial_NewsDocs/MTN_Nigeria_-_2025_AFS.pdf';
const UBA_FY2025_URL =
  'https://doclib.ngxgroup.com/Financial_NewsDocs/46757_UNITED_BANK_FOR_AFRICA_PLC-_QUARTER_5_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_APRIL_2026.pdf';
const ZENITH_FY2025_URL =
  'https://doclib.ngxgroup.com/Financial_NewsDocs/46591_ZENITH_BANK_PLC-_QUARTER_5_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_APRIL_2026.pdf';
const ACCESS_FY2025_URL =
  'https://doclib.ngxgroup.com/Financial_NewsDocs/46923_ACCESS_HOLDINGS_PLC-_QUARTER_5_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_MAY_2026.pdf';
const NESTLE_FY2025_URL =
  'https://doclib.ngxgroup.com/Financial_NewsDocs/Nestle_Nigeria_Plc_Audited_Financial_Statement_for_the_Year_ended_31_Dec_2025.pdf';
const GTCO_FY2025_URL =
  'https://doclib.ngxgroup.com/Financial_NewsDocs/46482_GUARANTY_TRUST_HOLDING_COMPANY_PLC-_QUARTER_5_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_MARCH_2026.pdf';
const FIDELITY_FY2025_URL =
  'https://doclib.ngxgroup.com/Financial_NewsDocs/46985_FIDELITY_BANK_PLC-_QUARTER_5_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_MAY_2026.pdf';
const FCMB_FY2025_URL =
  'https://doclib.ngxgroup.com/Financial_NewsDocs/45833_FCMB_GROUP_PLC-_YEAR_END_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_JANUARY_2026.pdf';
const BUACEMENT_FY2025_URL =
  'https://doclib.ngxgroup.com/Financial_NewsDocs/BUA_Cement_-_2025_AFS.pdf';
const SEPLAT_FY2025_URL =
  'https://doclib.ngxgroup.com/Financial_NewsDocs/Seplat_Energy_Plc_2025_AFS.pdf';
const FIRSTHOLDCO_FY2025_URL =
  'https://doclib.ngxgroup.com/Financial_NewsDocs/45902_FIRST_HOLDCO_PLC-_YEAR_END_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_JANUARY_2026.pdf';
const STANBIC_FY2025_URL =
  'https://doclib.ngxgroup.com/Financial_NewsDocs/46694_STANBIC_IBTC__HOLDINGS_PLC-_QUARTER_5_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_APRIL_2026.pdf';
const NB_FY2025_URL =
  'https://doclib.ngxgroup.com/Financial_NewsDocs/46018_NIGERIAN_BREWERIES_PLC.-_QUARTER_5_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_FEBRUARY_2026.pdf';
const TOTAL_FY2025_URL =
  'https://doclib.ngxgroup.com/Financial_NewsDocs/45840_TOTALENERGIES_MARKETING_NIGERIA_PLC-_YEAR_END_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_JANUARY_2026.pdf';
const INTBREW_FY2025_URL =
  'https://doclib.ngxgroup.com/Financial_NewsDocs/45920_INTERNATIONAL_BREWERIES_PLC.-_YEAR_END_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_JANUARY_2026.pdf';
const BUAFOODS_FY2025_URL =
  'https://doclib.ngxgroup.com/Financial_NewsDocs/45828_BUA_FOODS_PLC-_YEAR_END_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_JANUARY_2026.pdf';
const TRANSPOWER_FY2025_URL =
  'https://doclib.ngxgroup.com/Financial_NewsDocs/45984_TRANSCORP_POWER_PLC-_QUARTER_5_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_FEBRUARY_2026.pdf';
const NAHCO_FY2025_URL =
  'https://doclib.ngxgroup.com/Financial_NewsDocs/45882_NIGERIAN_AVIATION_HANDLING_COMPANY_PLC-_YEAR_END_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_JANUARY_2026.pdf';

export const LEGAL_GOVERNANCE_EVIDENCE: readonly CompanyLegalEvidence[] = [
  {
    company: 'Dangote Cement Plc',
    ticker: 'DANGCEM',
    aliases: ['Dangote Cement'],
    reviewedDocument: 'Audited financial statements for the year ended 31 December 2025',
    reviewedOn: '18 December 2026',
    scope: 'Group',
    items: [
      {
        id: 'dangcem-fy2025-litigation',
        area: 'litigation',
        areaLabel: 'Litigation & claims',
        title: 'Pending litigation and other claims',
        status: 'disclosure_found',
        summary:
          'Note 36 reports contingent liabilities for pending litigation and other claims of ₦457.4bn for the Group and ₦76.9bn for the Company (2024: ₦308.2bn and ₦78.5bn). The directors state that, after assessment, they believe no material loss is expected to arise.',
        sourceLabel: 'FY2025 audited financial statements · Note 36 · PDF p. 89',
        sourceUrl: `${DANGCEM_FY2025_URL}#page=89`,
      },
      {
        id: 'dangcem-fy2025-related-parties',
        area: 'related-parties',
        areaLabel: 'Related parties',
        title: 'Related-party balances and transactions',
        status: 'disclosure_found',
        summary:
          'Note 31 discloses trading transactions, outstanding balances and loans involving the parent company, affiliates and subsidiaries. It reports Group loans from related parties of ₦372.96bn (2024: ₦200.44bn).',
        sourceLabel: 'FY2025 audited financial statements · Note 31 · PDF p. 85',
        sourceUrl: `${DANGCEM_FY2025_URL}#page=85`,
      },
    ],
  },
  {
    company: 'MTN Nigeria Communications Plc',
    ticker: 'MTNN',
    aliases: ['MTN Nigeria'],
    reviewedDocument: 'Audited consolidated and separate financial statements for the year ended 31 December 2025',
    reviewedOn: '18 December 2026',
    scope: 'Group',
    items: [
      {
        id: 'mtnn-fy2025-litigation',
        area: 'litigation',
        areaLabel: 'Litigation & claims',
        title: 'Claims and litigation',
        status: 'disclosure_found',
        summary:
          'Note 55 reports ₦1.00bn (2024: ₦3.99bn) in contingent liabilities from claims and litigation in the ordinary course of business. The directors state that, based on legal advice, they do not expect material liabilities and no provision has been made.',
        sourceLabel: 'FY2025 audited financial statements · Note 55 · PDF p. 175',
        sourceUrl: `${MTNN_FY2025_URL}#page=175`,
      },
      {
        id: 'mtnn-fy2025-related-parties',
        area: 'related-parties',
        areaLabel: 'Related parties',
        title: 'Related-party transactions',
        status: 'disclosure_found',
        summary:
          'Note 45 identifies MTN International (Mauritius) Limited as the holding company and MTN Group Limited as ultimate holding company. It discloses related-party transactions and states that their terms are at arm’s length.',
        sourceLabel: 'FY2025 audited financial statements · Note 45 · PDF p. 152',
        sourceUrl: `${MTNN_FY2025_URL}#page=152`,
      },
      {
        id: 'mtnn-fy2025-governance',
        area: 'governance',
        areaLabel: 'Board & governance',
        title: 'Board composition',
        status: 'disclosure_found',
        summary:
          'The corporate governance report states that, as at 31 December 2025, the Board had 16 members: 14 non-executive directors (including five independent) and two executive directors; four members were female. One director resigned on 31 October 2025.',
        sourceLabel: 'FY2025 audited financial statements · Corporate governance report · PDF p. 23',
        sourceUrl: `${MTNN_FY2025_URL}#page=23`,
      },
      {
        id: 'mtnn-fy2025-going-concern',
        area: 'going-concern',
        areaLabel: 'Going concern',
        title: 'Directors’ going-concern assessment',
        status: 'disclosure_found',
        summary:
          'The statement of directors’ responsibilities says the directors assessed the Company’s ability to continue as a going concern and have no reason to believe it will not remain a going concern for at least twelve months from the date of the statement.',
        sourceLabel: 'FY2025 audited financial statements · Statement of directors’ responsibilities · PDF p. 50',
        sourceUrl: `${MTNN_FY2025_URL}#page=50`,
      },
    ],
  },
  {
    company: 'United Bank for Africa Plc',
    ticker: 'UBA',
    aliases: ['United Bank of Africa Plc'],
    reviewedDocument: 'Audited financial statements for the year ended 31 December 2025',
    reviewedOn: '18 December 2026',
    scope: 'Group',
    items: [
      {
        id: 'uba-fy2025-governance',
        area: 'governance',
        areaLabel: 'Board & governance',
        title: 'Board composition',
        status: 'disclosure_found',
        summary:
          'The corporate governance report states that, as at 31 December 2025, the Board had 15 members: a Non-Executive Chairman, the Group Managing Director, seven other Non-Executive Directors (including three Independent Non-Executive Directors) and seven Executive Directors (including the GMD/CEO). Seven directors were female, constituting 46.67% of the Board.',
        sourceLabel: 'FY2025 audited financial statements · Corporate governance report · PDF p. 13',
        sourceUrl: `${UBA_FY2025_URL}#page=13`,
      },
      {
        id: 'uba-fy2025-litigation',
        area: 'litigation',
        areaLabel: 'Litigation & claims',
        title: 'Legal cases and claims',
        status: 'disclosure_found',
        summary:
          'Note 41 states the Group was involved in 1,737 legal cases (2024: 1,703), with claims estimated at ₦2.511tn (2024: ₦1.325tn). The directors, having sought professional legal advice, believe no significant liability will crystallise beyond provisions already made.',
        sourceLabel: 'FY2025 audited financial statements · Note 41 · PDF p. 185',
        sourceUrl: `${UBA_FY2025_URL}#page=185`,
      },
      {
        id: 'uba-fy2025-related-parties',
        area: 'related-parties',
        areaLabel: 'Related parties',
        title: 'Related-party balances and key-management loans',
        status: 'disclosure_found',
        summary:
          'Note 42 discloses related-party transactions and balances, including internal transfer-pricing charges and loans to key management personnel. It states that loans to key management personnel are on the same terms as other employee loans and are secured; no impairment losses were recorded (2024: nil).',
        sourceLabel: 'FY2025 audited financial statements · Note 42 · PDF p. 189',
        sourceUrl: `${UBA_FY2025_URL}#page=189`,
      },
    ],
  },
  {
    company: 'Zenith Bank Plc',
    ticker: 'ZENITHBANK',
    aliases: ['Zenith Bank', 'Zenith'],
    reviewedDocument: 'Annual report and audited financial statements for the year ended 31 December 2025',
    reviewedOn: '18 December 2026',
    scope: 'Group',
    items: [
      {
        id: 'zenith-fy2025-governance',
        area: 'governance',
        areaLabel: 'Board & governance',
        title: 'Board structure',
        status: 'disclosure_found',
        summary:
          'The corporate governance report states the Board is made up of a Non-Executive Chairman, eight Non-Executive Directors and five Executive Directors including the GMD/CEO; four of the Non-Executive Directors are Independent Directors.',
        sourceLabel: 'FY2025 annual report · Corporate governance report · PDF p. 11',
        sourceUrl: `${ZENITH_FY2025_URL}#page=11`,
      },
      {
        id: 'zenith-fy2025-litigation',
        area: 'litigation',
        areaLabel: 'Litigation & claims',
        title: 'Legal proceedings',
        status: 'disclosure_found',
        summary:
          'Note 38 states the Group is involved in several litigation suits in the ordinary course of business; total claims against the Group are estimated at ₦1.9tn (2024: ₦1.3tn). Based on solicitors’ opinion, probable liability is not expected to exceed ₦1.7bn (2024: ₦692m), and a provision has been recognised.',
        sourceLabel: 'FY2025 annual report · Note 38 · PDF p. 273',
        sourceUrl: `${ZENITH_FY2025_URL}#page=273`,
      },
      {
        id: 'zenith-fy2025-related-parties',
        area: 'related-parties',
        areaLabel: 'Related parties',
        title: 'Related-party balances and loans',
        status: 'disclosure_found',
        summary:
          'Note 37 discloses balances and transactions with subsidiaries, directors and other related parties. It states that loans to related parties are secured over real estate and other assets, are performing and no lifetime impairment has been recognised (2024: nil).',
        sourceLabel: 'FY2025 annual report · Note 37 · PDF p. 272',
        sourceUrl: `${ZENITH_FY2025_URL}#page=272`,
      },
    ],
  },
  {
    company: 'Access Holdings Plc',
    ticker: 'ACCESSCORP',
    aliases: ['Access Holdings', 'Access'],
    reviewedDocument: 'Audited financial statements for the year ended 31 December 2025',
    reviewedOn: '18 December 2026',
    scope: 'Group',
    items: [
      {
        id: 'access-fy2025-governance',
        area: 'governance',
        areaLabel: 'Board & governance',
        title: 'Board composition and independence',
        status: 'disclosure_found',
        summary:
          'The corporate governance report states that in 2025 the Board had more Non-Executive Directors than Executive Directors, with three of the Non-Executive Directors being independent.',
        sourceLabel: 'FY2025 audited financial statements · Corporate governance report · PDF p. 24',
        sourceUrl: `${ACCESS_FY2025_URL}#page=24`,
      },
      {
        id: 'access-fy2025-litigation',
        area: 'litigation',
        areaLabel: 'Litigation & claims',
        title: 'Claims and legal proceedings',
        status: 'disclosure_found',
        summary:
          'Note 39 states the Group is party to numerous legal actions arising from normal operations. The directors, based on counsel, do not expect a material adverse effect and a provision of ₦8.63bn was made at 31 December 2025. For the Company, two legal cases as defendant have claims estimated at ₦1.05tn; management says the timing or amount of any outflow cannot be reliably estimated and no provision was recognised.',
        sourceLabel: 'FY2025 audited financial statements · Note 39 · PDF p. 287',
        sourceUrl: `${ACCESS_FY2025_URL}#page=287`,
      },
      {
        id: 'access-fy2025-related-parties',
        area: 'related-parties',
        areaLabel: 'Related parties',
        title: 'Loans and balances with related parties',
        status: 'disclosure_found',
        summary:
          'Note 43 discloses loans, deposits and other balances with directors, key management personnel, associates and subsidiaries. It states loans to directors and other key management personnel amounted to ₦1,740m, were at arm’s length, had an average interest rate of 27.2% and average tenor of 3.5 years, and were collateralised. It also states there were no borrowings from related parties during the year.',
        sourceLabel: 'FY2025 audited financial statements · Note 43 · PDF p. 292',
        sourceUrl: `${ACCESS_FY2025_URL}#page=292`,
      },
    ],
  },
  {
    company: 'Nestlé Nigeria Plc',
    ticker: 'NESTLE',
    aliases: ['Nestle Nigeria Plc', 'Nestle Nigeria', 'Nestlé Nigeria'],
    reviewedDocument: 'Annual report and audited financial statements for the year ended 31 December 2025',
    reviewedOn: '18 December 2026',
    scope: 'Company',
    items: [
      {
        id: 'nestle-fy2025-litigation',
        area: 'litigation',
        areaLabel: 'Litigation & claims',
        title: 'Pending litigation and claims',
        status: 'disclosure_found',
        summary:
          'Note 30 states pending litigation contingent liabilities were ₦3.9bn (2024: ₦3.7bn) and contingent assets ₦141.8m (2024: ₦79.6m). The directors, based on independent legal advice, do not expect any material loss and no provision was made.',
        sourceLabel: 'FY2025 annual report · Note 30 · PDF p. 83',
        sourceUrl: `${NESTLE_FY2025_URL}#page=83`,
      },
      {
        id: 'nestle-fy2025-related-parties',
        area: 'related-parties',
        areaLabel: 'Related parties',
        title: 'Related-party and key-management transactions',
        status: 'disclosure_found',
        summary:
          'Note 31 discloses transactions with related parties and key management personnel. Key management personnel compensation was ₦2,043,340k (2024: ₦1,914,370k), comprising director emoluments and other key management personnel.',
        sourceLabel: 'FY2025 annual report · Note 31 · PDF p. 84',
        sourceUrl: `${NESTLE_FY2025_URL}#page=84`,
      },
      {
        id: 'nestle-fy2025-going-concern',
        area: 'going-concern',
        areaLabel: 'Going concern',
        title: 'Directors’ going-concern assessment',
        status: 'disclosure_found',
        summary:
          'The statement of directors’ responsibilities says the directors assessed the Company’s ability to continue as a going concern and have no reason to believe it will not remain a going concern in the year ahead.',
        sourceLabel: 'FY2025 annual report · Statement of directors’ responsibilities · PDF p. 15',
        sourceUrl: `${NESTLE_FY2025_URL}#page=15`,
      },
    ],
  },
  {
    company: 'Guaranty Trust Holding Company Plc',
    ticker: 'GTCO',
    aliases: ['GTCO', 'Guaranty Trust Holding Company'],
    reviewedDocument: 'Audited financial statements for the year ended 31 December 2025',
    reviewedOn: '18 December 2026',
    scope: 'Group',
    items: [
      {
        id: 'gtco-fy2025-governance',
        area: 'governance',
        areaLabel: 'Board & governance',
        title: 'Board independence and committees',
        status: 'disclosure_found',
        summary:
          'The corporate governance report states that two Non-Executive Directors are Independent Directors, and that the Board exercises oversight through four standing Board committees in addition to the Statutory Audit Committee.',
        sourceLabel: 'FY2025 audited financial statements · Corporate governance report · PDF p. 15',
        sourceUrl: `${GTCO_FY2025_URL}#page=15`,
      },
      {
        id: 'gtco-fy2025-going-concern',
        area: 'going-concern',
        areaLabel: 'Going concern',
        title: 'Directors’ going-concern assessment',
        status: 'disclosure_found',
        summary:
          'The statement of directors’ responsibilities says the directors assessed the Company’s ability to continue as a going concern, have no reason to believe it will not remain a going concern in the years ahead, and have a reasonable expectation that it has adequate resources to continue operations for the foreseeable future.',
        sourceLabel: 'FY2025 audited financial statements · Statement of directors’ responsibilities · PDF p. 54',
        sourceUrl: `${GTCO_FY2025_URL}#page=54`,
      },
      {
        id: 'gtco-fy2025-contingent-liabilities',
        area: 'contingent-liabilities',
        areaLabel: 'Contingent liabilities',
        title: 'Guarantees and letters of credit',
        status: 'disclosure_found',
        summary:
          'The contingent liabilities and commitments note reports transaction-related bonds and guarantees of ₦437.7bn for the Group (2024: ₦592.9bn). It describes guarantees and letters of credit as instruments issued to support customer performance to third parties.',
        sourceLabel: 'FY2025 audited financial statements · Contingent liabilities and commitments · PDF p. 290',
        sourceUrl: `${GTCO_FY2025_URL}#page=290`,
      },
      {
        id: 'gtco-fy2025-related-parties',
        area: 'related-parties',
        areaLabel: 'Related parties',
        title: 'Director- and insider-related facilities',
        status: 'disclosure_found',
        summary:
          'Note 44 discloses related-party transactions and key management personnel. It states the Group granted credit facilities to director-related and insider-related companies at rates and terms comparable to other facilities in the Company’s portfolio.',
        sourceLabel: 'FY2025 audited financial statements · Note 44 · PDF p. 295',
        sourceUrl: `${GTCO_FY2025_URL}#page=295`,
      },
    ],
  },
  {
    company: 'Fidelity Bank Plc',
    ticker: 'FIDELITYBK',
    aliases: ['Fidelity Bank'],
    reviewedDocument: 'Audited financial statements for the year ended 31 December 2025',
    reviewedOn: '18 December 2026',
    scope: 'Group',
    items: [
      {
        id: 'fidelity-fy2025-governance',
        area: 'governance',
        areaLabel: 'Board & governance',
        title: 'Board composition',
        status: 'disclosure_found',
        summary:
          'The corporate governance report states the Board is composed of 14 directors: seven executives including the MD/CEO and seven Non-Executive Directors including three Independent Non-Executive Directors. It states that the roles of Chairman and MD/CEO are held by different individuals.',
        sourceLabel: 'FY2025 audited financial statements · Corporate governance report · PDF p. 19',
        sourceUrl: `${FIDELITY_FY2025_URL}#page=19`,
      },
      {
        id: 'fidelity-fy2025-litigation',
        area: 'litigation',
        areaLabel: 'Litigation & claims',
        title: 'Claims and litigation',
        status: 'disclosure_found',
        summary:
          'Note 37 states the Bank was involved in 90 cases as defendant (2024: 81) and 16 as plaintiff (2024: 14). Claims against the Bank were estimated at ₦491.8bn (2024: ₦14bn), while claims by the Bank and counterclaims were estimated at ₦5.3bn (2024: ₦3.99bn). Management estimated a potential loss of ₦19.816bn (2024: ₦2.274bn) and made a provision.',
        sourceLabel: 'FY2025 audited financial statements · Note 37 · PDF p. 174',
        sourceUrl: `${FIDELITY_FY2025_URL}#page=174`,
      },
      {
        id: 'fidelity-fy2025-related-parties',
        area: 'related-parties',
        areaLabel: 'Related parties',
        title: 'Insider-related deposits and interest',
        status: 'disclosure_found',
        summary:
          'Note 38 discloses deposits, loans and interest with key management personnel and insider-related parties. It reports total deposits from related parties of ₦13.13bn (2024: ₦772.08m) and related interest expense of ₦310.87m (2024: ₦149.51m).',
        sourceLabel: 'FY2025 audited financial statements · Note 38 · PDF p. 175',
        sourceUrl: `${FIDELITY_FY2025_URL}#page=175`,
      },
    ],
  },
  {
    company: 'FCMB Group Plc',
    ticker: 'FCMB',
    aliases: ['FCMB Group'],
    reviewedDocument: 'Unaudited consolidated and separate financial statements for the year ended 31 December 2025',
    reviewedOn: '18 December 2026',
    scope: 'Group',
    items: [
      {
        id: 'fcmb-fy2025-litigation',
        area: 'litigation',
        areaLabel: 'Litigation & claims',
        title: 'Legal proceedings',
        status: 'disclosure_found',
        summary:
          'Note 45 states the Group was involved in 429 cases as defendant (2024: 557) and 104 as plaintiff (2024: 25). Claims against the Group were estimated at ₦152.21bn (2024: ₦39.54bn) and claims by the Group at ₦22bn (2024: ₦17.69bn). The directors state they do not expect a material adverse effect. This filing is explicitly unaudited.',
        sourceLabel: 'FY2025 unaudited financial statements · Note 45 · PDF p. 44',
        sourceUrl: `${FCMB_FY2025_URL}#page=44`,
      },
      {
        id: 'fcmb-fy2025-ownership',
        area: 'ownership',
        areaLabel: 'Group structure',
        title: 'Ultimate parent and subsidiaries',
        status: 'disclosure_found',
        summary:
          'Note 46 states FCMB Group Plc is the ultimate parent company and lists its subsidiaries. It states that transactions between FCMB Group Plc and its subsidiaries that are eliminated on consolidation are not separately disclosed in the consolidated financial statements.',
        sourceLabel: 'FY2025 unaudited financial statements · Note 46 · PDF p. 45',
        sourceUrl: `${FCMB_FY2025_URL}#page=45`,
      },
    ],
  },
  {
    company: 'BUA Cement Plc',
    ticker: 'BUACEMENT',
    aliases: ['BUA Cement'],
    reviewedDocument: 'Annual report and audited financial statements for the year ended 31 December 2025',
    reviewedOn: '18 December 2026',
    scope: 'Company',
    items: [
      {
        id: 'buacement-fy2025-governance',
        area: 'governance',
        areaLabel: 'Board & governance',
        title: 'Board composition and independence',
        status: 'disclosure_found',
        summary:
          'The corporate governance report states that, as at 31 December 2025, the Board had nine directors: four Non-Executive Directors, three Independent Non-Executive Directors and two Executive Directors.',
        sourceLabel: 'FY2025 annual report · Corporate governance report · PDF p. 10',
        sourceUrl: `${BUACEMENT_FY2025_URL}#page=10`,
      },
      {
        id: 'buacement-fy2025-related-parties',
        area: 'related-parties',
        areaLabel: 'Related parties',
        title: 'Controlling shareholder and related-party balances',
        status: 'disclosure_found',
        summary:
          'Note 31 identifies Alhaji Abdul Samad Rabiu CFR, CON as the ultimate controlling party. Receivables from related parties were ₦50.41bn (2024: ₦22.77bn), with no amounts due to related parties and no impairment charge. Key management compensation was ₦1.52bn (2024: ₦1.25bn).',
        sourceLabel: 'FY2025 annual report · Note 31 · PDF p. 81',
        sourceUrl: `${BUACEMENT_FY2025_URL}#page=81`,
      },
      {
        id: 'buacement-fy2025-litigation',
        area: 'litigation',
        areaLabel: 'Litigation & claims',
        title: 'Pending litigation and legal advice',
        status: 'disclosure_found',
        summary:
          'Note 32 lists pending litigation arising in the ordinary course of business, including community and land-related claims. It states that, based on legal advice, the probability of a material claim crystallising is low and no provision has been recognised. One community claim seeks ₦200m in damages plus ₦3m in costs.',
        sourceLabel: 'FY2025 annual report · Note 32(a) · PDF p. 82',
        sourceUrl: `${BUACEMENT_FY2025_URL}#page=82`,
      },
      {
        id: 'buacement-fy2025-tax',
        area: 'tax',
        areaLabel: 'Tax',
        title: 'Contingent tax exposure under NTA 2025',
        status: 'disclosure_found',
        summary:
          'Note 32(b) states that the Nigerian Tax Act 2025 is effective from 1 January 2026 and that its application to the year ended 31 December 2025 is contested. If the Nigeria Revenue Service’s position prevails, the Company estimates development levy would increase by ₦2.87bn, reducing profit and net assets by that amount; it expects no impact on company income tax or deferred tax liabilities.',
        sourceLabel: 'FY2025 annual report · Note 32(b) · PDF p. 83',
        sourceUrl: `${BUACEMENT_FY2025_URL}#page=83`,
      },
      {
        id: 'buacement-fy2025-going-concern',
        area: 'going-concern',
        areaLabel: 'Going concern',
        title: 'Directors’ going-concern assessment',
        status: 'disclosure_found',
        summary:
          'The statement of directors’ responsibilities says nothing has come to the directors’ attention to indicate that the Company will not remain a going concern for at least twelve months from the date of the statement.',
        sourceLabel: 'FY2025 annual report · Statement of directors’ responsibilities · PDF p. 23',
        sourceUrl: `${BUACEMENT_FY2025_URL}#page=23`,
      },
    ],
  },
  {
    company: 'Seplat Energy Plc',
    ticker: 'SEPLAT',
    aliases: ['Seplat Energy', 'Seplat'],
    reviewedDocument: 'Audited financial statements for the year ended 31 December 2025',
    reviewedOn: '18 December 2026',
    scope: 'Group',
    items: [
      {
        id: 'seplat-fy2025-governance',
        area: 'governance',
        areaLabel: 'Board & governance',
        title: 'Board composition',
        status: 'disclosure_found',
        summary:
          'The General Information section lists 13 directors: an Independent Chairman, three Executive Directors including the CEO, a Senior Independent Non-Executive Director, four Non-Executive Directors and four further Independent Non-Executive Directors.',
        sourceLabel: 'FY2025 audited financial statements · General information · PDF p. 16',
        sourceUrl: `${SEPLAT_FY2025_URL}#page=16`,
      },
      {
        id: 'seplat-fy2025-going-concern',
        area: 'going-concern',
        areaLabel: 'Going concern',
        title: 'Directors’ going-concern assessment',
        status: 'disclosure_found',
        summary:
          'The statement of directors’ responsibilities says nothing has come to the directors’ attention to indicate that the Group will not remain a going concern for at least twelve months from the date of the statement.',
        sourceLabel: 'FY2025 audited financial statements · Statement of directors’ responsibilities · PDF p. 40',
        sourceUrl: `${SEPLAT_FY2025_URL}#page=40`,
      },
      {
        id: 'seplat-fy2025-related-parties',
        area: 'related-parties',
        areaLabel: 'Related parties',
        title: 'Related-party transactions and key-management pay',
        status: 'disclosure_found',
        summary:
          'Note 42 states there were no related-party transactions in the period. Note 43.1 separately reports key management compensation of ₦5.49bn (2024: ₦5.67bn).',
        sourceLabel: 'FY2025 audited financial statements · Notes 42 and 43.1 · PDF p. 160',
        sourceUrl: `${SEPLAT_FY2025_URL}#page=160`,
      },
      {
        id: 'seplat-fy2025-contingent-liabilities',
        area: 'contingent-liabilities',
        areaLabel: 'Contingent liabilities',
        title: 'Contingent legal liabilities',
        status: 'disclosure_found',
        summary:
          'Group Note 44.1 reports estimated contingent liabilities of ₦395.77bn and $275.75m (2024: ₦724m and $0.471m) for legal suits in which the Group is defendant. It states the liabilities are possible occurrences, no provision has been made, and management and the Group’s solicitors expect no loss.',
        sourceLabel: 'FY2025 audited financial statements · Note 44.1 · PDF p. 161',
        sourceUrl: `${SEPLAT_FY2025_URL}#page=161`,
      },
    ],
  },
  {
    company: 'First HoldCo Plc',
    ticker: 'FIRSTHOLDCO',
    aliases: ['First HoldCo', 'FirstHoldCo', 'First Holdco Plc', 'FBN Holdings Plc', 'FBN Holdings'],
    reviewedDocument: 'Unaudited consolidated and separate financial statements for the year ended 31 December 2025',
    reviewedOn: '18 December 2026',
    scope: 'Group',
    items: [
      {
        id: 'firstholdco-fy2025-governance',
        area: 'governance',
        areaLabel: 'Board & governance',
        title: 'Directors and board changes',
        status: 'disclosure_found',
        summary:
          'The Directors and Advisors section lists the Group Chairman, Group Managing Director, six Non-Executive Directors (three designated Independent) and an Executive Director/CFO noted as retired effective 15 August 2025.',
        sourceLabel: 'FY2025 unaudited financial statements · Directors and advisors · PDF p. 2',
        sourceUrl: `${FIRSTHOLDCO_FY2025_URL}#page=2`,
      },
      {
        id: 'firstholdco-fy2025-ownership',
        area: 'ownership',
        areaLabel: 'Ownership & free float',
        title: 'Substantial shareholders and free float',
        status: 'disclosure_found',
        summary:
          'The shareholding declaration reports 58.34% free float and says the Company is compliant with the Nigerian Exchange’s Premium Board free-float requirements. Disclosed substantial holdings total 41.59%, including RC Investment Management at 23.47% (described as an independent bridge holder) and Femi Otedola’s direct and indirect holdings.',
        sourceLabel: 'FY2025 unaudited financial statements · Shareholding structure declaration · PDF p. 4',
        sourceUrl: `${FIRSTHOLDCO_FY2025_URL}#page=4`,
      },
      {
        id: 'firstholdco-fy2025-going-concern',
        area: 'going-concern',
        areaLabel: 'Going concern',
        title: 'Going-concern basis of preparation',
        status: 'disclosure_found',
        summary:
          'The accounting policies state that the consolidated financial statements were prepared on the going-concern principle, and that the directors believe the underlying assumptions are appropriate.',
        sourceLabel: 'FY2025 unaudited financial statements · Note 2.1.1 · PDF p. 13',
        sourceUrl: `${FIRSTHOLDCO_FY2025_URL}#page=13`,
      },
      {
        id: 'firstholdco-fy2025-regulatory',
        area: 'regulatory',
        areaLabel: 'Regulatory',
        title: 'Regulatory penalty disclosed',
        status: 'disclosure_found',
        summary:
          'Note 41 states that during the year ended 31 December 2025 the Company paid a ₦1.7m penalty to NGX Regulation Limited for the late submission of its 2024 FY audited financial statements.',
        sourceLabel: 'FY2025 unaudited financial statements · Note 41 · PDF p. 44',
        sourceUrl: `${FIRSTHOLDCO_FY2025_URL}#page=44`,
      },
    ],
  },
  {
    company: 'Stanbic IBTC Holdings Plc',
    ticker: 'STANBIC',
    aliases: ['Stanbic IBTC Holdings', 'Stanbic IBTC', 'Stanbic'],
    reviewedDocument: 'Audited consolidated and separate financial statements for the year ended 31 December 2025',
    reviewedOn: '18 December 2026',
    scope: 'Group',
    items: [
      {
        id: 'stanbic-fy2025-governance',
        area: 'governance',
        areaLabel: 'Board & governance',
        title: 'Board structure and composition',
        status: 'disclosure_found',
        summary:
          'The corporate governance report states the Company has a unitary Board with separate Chairman and CEO roles. It lists nine directors as at 31 December 2025: the non-executive Chairman, the CEO, one other Executive Director and six Non-Executive Directors, three of whom are Independent.',
        sourceLabel: 'FY2025 audited financial statements · Corporate governance report · PDF p. 10',
        sourceUrl: `${STANBIC_FY2025_URL}#page=10`,
      },
      {
        id: 'stanbic-fy2025-going-concern',
        area: 'going-concern',
        areaLabel: 'Going concern',
        title: 'Directors’ going-concern assessment',
        status: 'disclosure_found',
        summary:
          'The statement of directors’ responsibilities says the directors assessed the Company’s ability to continue as a going concern and have no reason to believe it will not remain a going concern in the year ahead.',
        sourceLabel: 'FY2025 audited financial statements · Statement of directors’ responsibilities · PDF p. 8',
        sourceUrl: `${STANBIC_FY2025_URL}#page=8`,
      },
      {
        id: 'stanbic-fy2025-contingent-liabilities',
        area: 'contingent-liabilities',
        areaLabel: 'Contingent liabilities',
        title: 'Letters of credit, bonds and guarantees',
        status: 'disclosure_found',
        summary:
          'Note 32.1 reports Group contingent liabilities of ₦635.74bn (2024: ₦585.32bn), comprising letters of credit of ₦341.13bn and bonds and guarantees of ₦294.60bn. The note says cash requirements are expected to be considerably below nominal amounts and that expected credit losses of ₦1.21bn are included in provisions.',
        sourceLabel: 'FY2025 audited financial statements · Note 32.1 · PDF p. 133',
        sourceUrl: `${STANBIC_FY2025_URL}#page=133`,
      },
      {
        id: 'stanbic-fy2025-litigation',
        area: 'litigation',
        areaLabel: 'Litigation & claims',
        title: 'Legal proceedings and AMCON clawback claim',
        status: 'disclosure_found',
        summary:
          'Note 32.5 reports 456 cases with aggregate claims against the Group of ₦524.95bn, $1.302bn and £1,556.07. It says claims are generally considered to have a low likelihood of success and the Group is actively defending them, raising provisions where appropriate. Note 32.6 also describes AMCON’s ₦5.7bn clawback claim, which the Bank denies; trial was ongoing.',
        sourceLabel: 'FY2025 audited financial statements · Notes 32.5 and 32.6 · PDF p. 134',
        sourceUrl: `${STANBIC_FY2025_URL}#page=134`,
      },
      {
        id: 'stanbic-fy2025-related-parties',
        area: 'related-parties',
        areaLabel: 'Related parties',
        title: 'Parent company and related-party balances',
        status: 'disclosure_found',
        summary:
          'Note 38 states the Company is 68.46% owned by Stanbic Africa Holdings Limited and that Standard Bank Group Limited is the ultimate parent. It discloses balances and transactions with Standard Bank of South Africa and other group entities, including Group amounts due from related parties of ₦424.32bn (2024: ₦147.35bn).',
        sourceLabel: 'FY2025 audited financial statements · Note 38 · PDF p. 149',
        sourceUrl: `${STANBIC_FY2025_URL}#page=149`,
      },
    ],
  },
  {
    company: 'Nigerian Breweries Plc',
    ticker: 'NB',
    aliases: ['Nigerian Breweries'],
    reviewedDocument: 'Annual report and audited financial statements for the year ended 31 December 2025',
    reviewedOn: '18 December 2026',
    scope: 'Group',
    items: [
      {
        id: 'nb-fy2025-governance',
        area: 'governance',
        areaLabel: 'Board & governance',
        title: 'Board composition and meetings',
        status: 'disclosure_found',
        summary:
          'The corporate governance report states the Board is made up of eight Non-Executive Directors, including the Chair, and two Executive Directors; four of the Non-Executive Directors qualify as Independent Directors. The Board met six times during the year.',
        sourceLabel: 'FY2025 annual report · Corporate governance report · PDF p. 17',
        sourceUrl: `${NB_FY2025_URL}#page=17`,
      },
      {
        id: 'nb-fy2025-related-parties',
        area: 'related-parties',
        areaLabel: 'Related parties',
        title: 'Related-party balances and key-management pay',
        status: 'disclosure_found',
        summary:
          'Note 35 states that outstanding related-party balances are to be settled in cash within twelve months of the reporting date, that no guarantees were provided or received, and that no impairment was recorded on related-party receivables (2024: nil). Key management compensation was ₦7.62bn (2024: ₦6.87bn).',
        sourceLabel: 'FY2025 annual report · Note 35 · PDF p. 109',
        sourceUrl: `${NB_FY2025_URL}#page=109`,
      },
      {
        id: 'nb-fy2025-going-concern',
        area: 'going-concern',
        areaLabel: 'Going concern',
        title: 'Negative working capital and going-concern assessment',
        status: 'disclosure_found',
        summary:
          'Note 37 states Group and Company current liabilities exceeded current assets by ₦153.9bn and ₦152.6bn respectively (2024: ₦199.9bn and ₦187.9bn). The directors say sufficient credit facilities are available for at least twelve months, with no restrictions on drawdown, and that they have a reasonable expectation the entities can meet obligations as they fall due and continue operating.',
        sourceLabel: 'FY2025 annual report · Note 37 · PDF p. 110',
        sourceUrl: `${NB_FY2025_URL}#page=110`,
      },
    ],
  },
  {
    company: 'TotalEnergies Marketing Nigeria Plc',
    ticker: 'TOTAL',
    aliases: ['TotalEnergies Marketing Nigeria', 'TotalEnergies', 'Total Nigeria Plc'],
    reviewedDocument: 'Unaudited financial statements for the year ended 31 December 2025',
    reviewedOn: '18 December 2026',
    scope: 'Company',
    items: [
      {
        id: 'total-fy2025-ownership',
        area: 'ownership',
        areaLabel: 'Ownership & control',
        title: 'Parent company and controlling shareholder',
        status: 'disclosure_found',
        summary:
          'Note 1 states that TotalEnergies Marketing Services (France) owns 61.72% of the Company and is the parent, with TotalEnergies S.A. as the ultimate controlling entity.',
        sourceLabel: 'FY2025 unaudited financial statements · Note 1 · PDF p. 8',
        sourceUrl: `${TOTAL_FY2025_URL}#page=8`,
      },
      {
        id: 'total-fy2025-going-concern',
        area: 'going-concern',
        areaLabel: 'Going concern',
        title: 'Directors’ going-concern review',
        status: 'disclosure_found',
        summary:
          'Note 2.2 states that the directors reviewed the Company’s business activities and concluded it will be able to realise its assets and settle its obligations as they fall due, so the financial statements were prepared on a going-concern basis.',
        sourceLabel: 'FY2025 unaudited financial statements · Note 2.2 · PDF p. 9',
        sourceUrl: `${TOTAL_FY2025_URL}#page=9`,
      },
      {
        id: 'total-fy2025-contingent-liabilities',
        area: 'contingent-liabilities',
        areaLabel: 'Contingent liabilities',
        title: 'Contingent liabilities for legal actions',
        status: 'disclosure_found',
        summary:
          'Note 28 reports contingent liabilities for legal actions against the Company of approximately ₦1.257tn (2024: ₦1.257tn). The directors made no provision, concluding on in-house legal advice that no material losses will crystallise.',
        sourceLabel: 'FY2025 unaudited financial statements · Note 28 · PDF p. 37',
        sourceUrl: `${TOTAL_FY2025_URL}#page=37`,
      },
      {
        id: 'total-fy2025-related-parties',
        area: 'related-parties',
        areaLabel: 'Related parties',
        title: 'Transactions with parent and group entities',
        status: 'disclosure_found',
        summary:
          'Note 34 identifies the parent and TotalEnergies group entities as related parties and discloses purchases, sales, service costs and outstanding balances. It states the Company was charged an accrual of ₦9.57bn (2024: ₦10.58bn) for technical assistance and management fees.',
        sourceLabel: 'FY2025 unaudited financial statements · Note 34 · PDF p. 45',
        sourceUrl: `${TOTAL_FY2025_URL}#page=45`,
      },
      {
        id: 'total-fy2025-key-management',
        area: 'governance',
        areaLabel: 'Key management',
        title: 'Key-management compensation',
        status: 'disclosure_found',
        summary:
          'Note 34.3 reports salaries and allowances of ₦2.03bn and directors’ remuneration of ₦2.14bn within key management compensation for 2025.',
        sourceLabel: 'FY2025 unaudited financial statements · Note 34.3 · PDF p. 46',
        sourceUrl: `${TOTAL_FY2025_URL}#page=46`,
      },
    ],
  },
  {
    company: 'International Breweries Plc',
    ticker: 'INTBREW',
    aliases: ['International Breweries', 'Intbrew'],
    reviewedDocument: 'Unaudited condensed financial statements for the three months ended 31 December 2025',
    reviewedOn: '18 December 2026',
    scope: 'Company',
    items: [
      {
        id: 'intbrew-fy2025-going-concern',
        area: 'going-concern',
        areaLabel: 'Going concern',
        title: 'Directors’ going-concern assessment',
        status: 'disclosure_found',
        summary:
          'Note 2.3 states the condensed financial statements were prepared on a going-concern basis; the directors have no doubt the Company will exist after twelve months and do not intend to cease operations or stop any production lines.',
        sourceLabel: 'Q4 2025 unaudited condensed financial statements · Note 2.3 · PDF p. 10',
        sourceUrl: `${INTBREW_FY2025_URL}#page=10`,
      },
      {
        id: 'intbrew-fy2025-ownership',
        area: 'ownership',
        areaLabel: 'Ownership & free float',
        title: 'Controlling shareholder and free float',
        status: 'disclosure_found',
        summary:
          'Note 10 states AB InBev Nigeria Holdings BV held 96.01% of the Company at 31 December 2025 and that the Company complies with the Main Board free-float requirement.',
        sourceLabel: 'Q4 2025 unaudited condensed financial statements · Note 10 · PDF p. 12',
        sourceUrl: `${INTBREW_FY2025_URL}#page=12`,
      },
      {
        id: 'intbrew-fy2025-related-parties',
        area: 'related-parties',
        areaLabel: 'Related parties',
        title: 'Ultimate parent and related-party balances',
        status: 'disclosure_found',
        summary:
          'Note 15 identifies AB InBev as ultimate parent and SAB-Miller Finance BV and SAB-Miller Plc as related parties. It states outstanding related-party balances are priced on an arm’s-length basis, settled within agreed periods, unsecured and non-interest bearing.',
        sourceLabel: 'Q4 2025 unaudited condensed financial statements · Note 15 · PDF p. 13',
        sourceUrl: `${INTBREW_FY2025_URL}#page=13`,
      },
    ],
  },
  {
    company: 'BUA Foods Plc',
    ticker: 'BUAFOODS',
    aliases: ['BUA Foods'],
    reviewedDocument: 'Unaudited financial statements for the year ended 31 December 2025',
    reviewedOn: '18 December 2026',
    scope: 'Company',
    items: [
      {
        id: 'buafoods-fy2025-ownership',
        area: 'ownership',
        areaLabel: 'Ownership & free float',
        title: 'Concentrated ownership and free float',
        status: 'disclosure_found',
        summary:
          'Note 13 reports Abdulsamad Rabiu CFR, CON held 89.55% directly, directors held 2.79% and free float was 4.73% (850,834,511 units). The Company states it complies with NGX Main Board free-float requirements.',
        sourceLabel: 'FY2025 unaudited financial statements · Note 13 · PDF p. 20',
        sourceUrl: `${BUAFOODS_FY2025_URL}#page=20`,
      },
    ],
  },
  {
    company: 'Transcorp Power Plc',
    ticker: 'TRANSPOWER',
    aliases: ['Transcorp Power', 'Transcorp'],
    reviewedDocument: 'Annual report and audited financial statements for the year ended 31 December 2025',
    reviewedOn: '18 December 2026',
    scope: 'Company',
    items: [
      {
        id: 'transpower-fy2025-governance',
        area: 'governance',
        areaLabel: 'Board & governance',
        title: 'Board composition and role separation',
        status: 'disclosure_found',
        summary:
          'The corporate governance report states that, as at 31 December 2025, the Board had seven members: one Executive Director and six Non-Executive Directors, including two Independent Non-Executive Directors. It also states the roles of Chairman and MD/CEO were held by separate individuals.',
        sourceLabel: 'FY2025 annual report · Corporate governance report · PDF p. 11',
        sourceUrl: `${TRANSPOWER_FY2025_URL}#page=11`,
      },
      {
        id: 'transpower-fy2025-going-concern',
        area: 'going-concern',
        areaLabel: 'Going concern',
        title: 'Directors’ going-concern assessment',
        status: 'disclosure_found',
        summary:
          'The statement of directors’ responsibilities says the directors assessed the Company’s ability to continue as a going concern and have no reason to believe it will not remain a going concern in the year ahead.',
        sourceLabel: 'FY2025 annual report · Statement of directors’ responsibilities · PDF p. 20',
        sourceUrl: `${TRANSPOWER_FY2025_URL}#page=20`,
      },
      {
        id: 'transpower-fy2025-related-parties',
        area: 'related-parties',
        areaLabel: 'Related parties',
        title: 'Parent and related-party balances',
        status: 'disclosure_found',
        summary:
          'Note 23 identifies Transnational Corporation Plc as the parent. It reports receivables from related parties of ₦13.93bn (2024: ₦33.69bn), payables of ₦24.95bn (2024: nil), related-party loans of about ₦13.9bn repayable within one year at 22% interest, and no impairment loss recognised in the current year.',
        sourceLabel: 'FY2025 annual report · Note 23 · PDF p. 74',
        sourceUrl: `${TRANSPOWER_FY2025_URL}#page=74`,
      },
      {
        id: 'transpower-fy2025-contingent-liabilities',
        area: 'contingent-liabilities',
        areaLabel: 'Contingent liabilities',
        title: 'Bank guarantees and legal claim contingency',
        status: 'disclosure_found',
        summary:
          'Note 28 reports bank guarantees of ₦18bn issued to gas suppliers, gas transporters and the system/market operator; none were called during the year and no material outflow is anticipated. It also states legal actions in the ordinary course are not material and counsel considers it only possible, not probable, that they will succeed.',
        sourceLabel: 'FY2025 annual report · Note 28 · PDF p. 77',
        sourceUrl: `${TRANSPOWER_FY2025_URL}#page=77`,
      },
    ],
  },
  {
    company: 'Nigerian Aviation Handling Company Plc',
    ticker: 'NAHCO',
    aliases: ['NAHCO Aviance', 'Nigerian Aviation Handling Company'],
    reviewedDocument: 'Consolidated and separate financial statements for the year ended 31 December 2025 (auditor’s report not included in this PDF)',
    reviewedOn: '18 December 2026',
    scope: 'Group',
    items: [
      {
        id: 'nahco-fy2025-governance',
        area: 'governance',
        areaLabel: 'Board & governance',
        title: 'Board composition',
        status: 'disclosure_found',
        summary:
          'The Corporate Information page lists a Non-Executive Chairman, the Group Managing Director/CEO, two other Executive Directors, five Non-Executive Directors and three Independent Non-Executive Directors.',
        sourceLabel: 'FY2025 financial statements · Corporate information · PDF p. 3',
        sourceUrl: `${NAHCO_FY2025_URL}#page=3`,
      },
      {
        id: 'nahco-fy2025-ownership',
        area: 'ownership',
        areaLabel: 'Ownership & free float',
        title: 'Substantial shareholders and free float',
        status: 'disclosure_found',
        summary:
          'The shareholding declaration reports substantial holdings of 41.29%, directors’ holdings of 2.03% and free float of 56.68% (2024: 55.13%). It states the Company is compliant with NGX Main Board free-float requirements.',
        sourceLabel: 'FY2025 financial statements · Shareholding structure declaration · PDF p. 11',
        sourceUrl: `${NAHCO_FY2025_URL}#page=11`,
      },
      {
        id: 'nahco-fy2025-going-concern',
        area: 'going-concern',
        areaLabel: 'Going concern',
        title: 'Management’s going-concern assessment',
        status: 'disclosure_found',
        summary:
          'Note 2(e) states management assessed the Group’s ability to continue as a going concern, is satisfied it has resources to continue for the foreseeable future, and is not aware of material uncertainties that could cast significant doubt on that ability.',
        sourceLabel: 'FY2025 financial statements · Note 2(e) · PDF p. 13',
        sourceUrl: `${NAHCO_FY2025_URL}#page=13`,
      },
      {
        id: 'nahco-fy2025-related-parties',
        area: 'related-parties',
        areaLabel: 'Related parties',
        title: 'Group holdings and related-party transactions',
        status: 'disclosure_found',
        summary:
          'Note 21 identifies NAHCO Plc as the ultimate controlling party and lists subsidiaries with ownership of 51% to 100%. It discloses payments on behalf of related parties, rent and service charges, and balances; intercompany receivables are eliminated on consolidation.',
        sourceLabel: 'FY2025 financial statements · Note 21 · PDF p. 40',
        sourceUrl: `${NAHCO_FY2025_URL}#page=40`,
      },
    ],
  },
  {
    company: "Guinness Nigeria Plc", ticker: "GUINNESS", aliases: ["Guinness Nigeria"],
    reviewedDocument: "Audited annual report and financial statements for the 18 months ended 31 December 2025",
    reviewedOn: "18 December 2026", scope: "Company",
    items: [
      {
        id: "guinness-governance", area: "governance", areaLabel: "Board & governance",
        title: "Board independence", status: "disclosure_found",
        summary: "The corporate governance report identifies six non-executive directors as independent and describes how directors are selected.",
        sourceLabel: "FY2025 annual report · PDF p. 22",
        sourceUrl: "https://www.guinness-nigeria.com/wp-content/uploads/2026/03/guinness-nigeria-annual-report-2025-3.pdf#page=22",
      },
      {
        id: "guinness-contingent-liabilities", area: "contingent-liabilities", areaLabel: "Contingent liabilities",
        title: "Guarantees and bonds", status: "disclosure_found",
        summary: "The company disclosed ₦13.308bn in guarantee-related contingent liabilities at 31 December 2025. The directors said they did not expect a material loss from those guarantees.",
        sourceLabel: "FY2025 annual report · PDF p. 140",
        sourceUrl: "https://www.guinness-nigeria.com/wp-content/uploads/2026/03/guinness-nigeria-annual-report-2025-3.pdf#page=140",
      },
      {
        id: "guinness-litigation", area: "litigation", areaLabel: "Litigation & claims",
        title: "Pending claims", status: "disclosure_found",
        summary: "The company reports claims arising in the ordinary course of business. The directors, relying on legal advice, assessed an outflow as remote and disclosed nil contingent liabilities for pending litigation and other claims. This does not mean there were no claims.",
        sourceLabel: "FY2025 annual report · PDF p. 141",
        sourceUrl: "https://www.guinness-nigeria.com/wp-content/uploads/2026/03/guinness-nigeria-annual-report-2025-3.pdf#page=141",
      },
    ],
  },
  {
    company: "Ecobank Transnational Incorporated", ticker: "ETI", aliases: ["Ecobank", "Ecobank Group"],
    reviewedDocument: "Unaudited condensed consolidated statements for the nine months ended 30 September 2026",
    reviewedOn: "18 December 2026", scope: "Group",
    items: [
      {
        id: "eti-going-concern", area: "going-concern", areaLabel: "Going concern",
        title: "Directors’ going-concern assessment", status: "disclosure_found",
        summary: "The directors considered financial performance, capital adequacy, liquidity, projected cash flows and covenant compliance when assessing whether to prepare the statements on a going-concern basis.",
        sourceLabel: "9M 2026 unaudited statements · PDF p. 18",
        sourceUrl: "https://doclib.ngxgroup.com/Financial_NewsDocs/48185_ECOBANK_TRANSNATIONAL_INCORPORATED-_QUARTER_3_-_FINANCIAL_STATEMENT_FOR_2026_FINANCIAL_STATEMENTS_OCTOBER_2026.pdf#page=18",
      },
      {
        id: "eti-litigation", area: "litigation", areaLabel: "Litigation & claims",
        title: "Legal proceedings", status: "disclosure_found",
        summary: "The group reports legal proceedings arising from normal operations. Based on available information and legal advice, the directors did not expect a material adverse effect and direct readers to Note 25 for amounts they expect to materialise.",
        sourceLabel: "9M 2026 unaudited statements · PDF p. 51",
        sourceUrl: "https://doclib.ngxgroup.com/Financial_NewsDocs/48185_ECOBANK_TRANSNATIONAL_INCORPORATED-_QUARTER_3_-_FINANCIAL_STATEMENT_FOR_2026_FINANCIAL_STATEMENTS_OCTOBER_2026.pdf#page=51",
      },
      {
        id: "eti-contingent-liabilities", area: "contingent-liabilities", areaLabel: "Contingent liabilities",
        title: "Loan commitments and guarantees", status: "disclosure_found",
        summary: "Note 30 lists US$4.427bn of off-balance-sheet contractual credit commitments, guarantees and other facilities at 30 September 2026. This is the contractual amount, not a reported loss or a litigation total.",
        sourceLabel: "9M 2026 unaudited statements · PDF p. 51",
        sourceUrl: "https://doclib.ngxgroup.com/Financial_NewsDocs/48185_ECOBANK_TRANSNATIONAL_INCORPORATED-_QUARTER_3_-_FINANCIAL_STATEMENT_FOR_2026_FINANCIAL_STATEMENTS_OCTOBER_2026.pdf#page=51",
      },
    ],
  },
  {
    company: "Dangote Petroleum Refinery and Petrochemicals FZE", ticker: "DPRP", aliases: ["Dangote Refinery", "Dangote Petroleum Refinery"],
    reviewedDocument: "Unaudited condensed interim financial statements for the nine months ended 30 September 2026",
    reviewedOn: "18 December 2026", scope: "Company",
    items: [
      {
        id: "dprp-ownership", area: "ownership", areaLabel: "Ownership & control",
        title: "Ultimate parent and controlling party", status: "disclosure_found",
        summary: "The filing identifies Greenview International Corporation as the ultimate parent and Aliko Dangote as the ultimate controlling party of the refinery entity.",
        sourceLabel: "9M 2026 unaudited statements · PDF p. 11",
        sourceUrl: "https://doclib.ngxgroup.com/Financial_NewsDocs/DPRP_-_3RD_QUARTER_2026_UNAUDITED_FINANCIAL_STATEMENTS.pdf#page=11",
      },
      {
        id: "dprp-going-concern", area: "going-concern", areaLabel: "Going concern",
        title: "Basis of preparation", status: "disclosure_found",
        summary: "The interim statements use the going-concern basis. Note 2.3 explains that this assumes resources will be available for future operations and that assets and liabilities will be realised or settled in the ordinary course of business.",
        sourceLabel: "9M 2026 unaudited statements · PDF p. 12",
        sourceUrl: "https://doclib.ngxgroup.com/Financial_NewsDocs/DPRP_-_3RD_QUARTER_2026_UNAUDITED_FINANCIAL_STATEMENTS.pdf#page=12",
      },
      {
        id: "dprp-related-parties", area: "related-parties", areaLabel: "Related parties",
        title: "Sales to and services from related parties", status: "disclosure_found",
        summary: "Note 34 lists transactions with other Dangote entities, including sales of goods and services received. These disclosures relate to the refinery entity and are not a review of other group companies.",
        sourceLabel: "9M 2026 unaudited statements · PDF p. 42",
        sourceUrl: "https://doclib.ngxgroup.com/Financial_NewsDocs/DPRP_-_3RD_QUARTER_2026_UNAUDITED_FINANCIAL_STATEMENTS.pdf#page=42",
      },
    ],
  },
  {
    company: "Transnational Corporation Plc", ticker: "TRANSCORP", aliases: ["Transnational Corporation", "Transnational Corporation Plc"],
    reviewedDocument: "Audited consolidated and separate financial statements for the year ended 31 December 2025",
    reviewedOn: "18 December 2026", scope: "Group",
    items: [
      {
        id: "transcorp-governance", area: "governance", areaLabel: "Board & governance",
        title: "Board composition and independence", status: "disclosure_found",
        summary: "The corporate governance report states that the Board comprised nine members: one Executive Director (the President/Group CEO) and eight Non-Executive Directors, four of whom were Independent Directors.",
        sourceLabel: "FY2025 audited statements · PDF p. 12",
        sourceUrl: "https://doclib.ngxgroup.com/Financial_NewsDocs/Transnational_Corporation_Plc_-_2025_AFS.pdf#page=12",
      },
      {
        id: "transcorp-going-concern", area: "going-concern", areaLabel: "Going concern",
        title: "Directors’ going-concern assessment", status: "disclosure_found",
        summary: "The directors’ responsibilities statement says the directors assessed the Group’s ability to continue as a going concern and have no reason to believe it will not remain a going concern in the year ahead.",
        sourceLabel: "FY2025 audited statements · PDF p. 19",
        sourceUrl: "https://doclib.ngxgroup.com/Financial_NewsDocs/Transnational_Corporation_Plc_-_2025_AFS.pdf#page=19",
      },
      {
        id: "transcorp-related-parties", area: "related-parties", areaLabel: "Related parties",
        title: "Related-party balances and services", status: "disclosure_found",
        summary: "Note 43 discloses related-party transactions and balances. Amounts owed to related parties included ₦35.28bn (2024: ₦8.43bn) to Heirs Energy and related companies, and the Company reports technical and management services agreements with Transcorp Hotels, Transcorp Power and TransAfam Power.",
        sourceLabel: "FY2025 audited statements · PDF p. 130",
        sourceUrl: "https://doclib.ngxgroup.com/Financial_NewsDocs/Transnational_Corporation_Plc_-_2025_AFS.pdf#page=130",
      },
      {
        id: "transcorp-contingent-liabilities", area: "contingent-liabilities", areaLabel: "Contingent liabilities",
        title: "Legal actions and commitments", status: "disclosure_found",
        summary: "Note 42b states the Group is involved in legal actions in the ordinary course of business and that legal counsel considers the likelihood of claims against the Group to be low, with no provision required. Note 42a also reports an outstanding ₦118m capital commitment for the head-office renovation.",
        sourceLabel: "FY2025 audited statements · PDF p. 129",
        sourceUrl: "https://doclib.ngxgroup.com/Financial_NewsDocs/Transnational_Corporation_Plc_-_2025_AFS.pdf#page=129",
      },
    ],
  },
  {
    company: "Aradel Holdings Plc", ticker: "ARADEL", aliases: ["Aradel", "Aradel Holdings"],
    reviewedDocument: "Unaudited consolidated and separate financial statements for the year ended 31 December 2025",
    reviewedOn: "18 December 2026", scope: "Group",
    items: [
      {
        id: "aradel-ownership", area: "ownership", areaLabel: "Ownership & group structure",
        title: "Subsidiaries and effective interests", status: "disclosure_found",
        summary: "Note 39 lists subsidiaries and effective interests, including Aradel Energy, Aradel Gas and Aradel Investments at 100%, Aradel Refineries at 94.98%, ND Western at 81.67% after an additional 40% acquisition in 2025, and Renaissance Africa Energy Holdings at 53.33%.",
        sourceLabel: "FY2025 unaudited statements · PDF p. 27",
        sourceUrl: "https://doclib.ngxgroup.com/Financial_NewsDocs/45966_ARADEL_HOLDINGS_PLC-_YEAR_END_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_FEBRUARY_2026.pdf#page=27",
      },
      {
        id: "aradel-related-parties", area: "related-parties", areaLabel: "Related parties",
        title: "Related-party receivables", status: "disclosure_found",
        summary: "Note 39 reports total receivables from related parties of ₦117.45bn (2024: ₦189.54bn), described as unsecured and bearing interest at commercial rates. It also discloses balances with ND Western Limited and Aradel Refineries Limited.",
        sourceLabel: "FY2025 unaudited statements · PDF p. 27",
        sourceUrl: "https://doclib.ngxgroup.com/Financial_NewsDocs/45966_ARADEL_HOLDINGS_PLC-_YEAR_END_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_FEBRUARY_2026.pdf#page=27",
      },
      {
        id: "aradel-contingent-liabilities", area: "contingent-liabilities", areaLabel: "Environmental & legal provisions",
        title: "Environmental and legal provisions", status: "disclosure_found",
        summary: "Note 32 reports ₦61.72bn in environmental and legal provisions at 31 December 2025, stating that the amount was acquired through a business combination. The note does not quantify individual claims.",
        sourceLabel: "FY2025 unaudited statements · PDF p. 25",
        sourceUrl: "https://doclib.ngxgroup.com/Financial_NewsDocs/45966_ARADEL_HOLDINGS_PLC-_YEAR_END_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_FEBRUARY_2026.pdf#page=25",
      },
    ],
  },
  {
    company: "Oando Plc", ticker: "OANDO", aliases: ["Oando"],
    reviewedDocument: "Unaudited interim consolidated and separate financial statements for the period ended 31 December 2025",
    reviewedOn: "18 December 2026", scope: "Group",
    items: [
      {
        id: "oando-litigation", area: "litigation", areaLabel: "Litigation & claims",
        title: "Shareholder and court proceedings", status: "disclosure_found",
        summary: "Note 31 describes several shareholder and regulatory court matters, including Navida Global applications and an action by Aderemi Engunjobi & Ors. It states that one Navida FOI suit was struck out on 13 June 2025.",
        sourceLabel: "FY2025 unaudited interim statements · PDF p. 30",
        sourceUrl: "https://doclib.ngxgroup.com/Financial_NewsDocs/45938_OANDO_PLC-_YEAR_END_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_FEBRUARY_2026.pdf#page=30",
      },
      {
        id: "oando-related-parties", area: "related-parties", areaLabel: "Related parties",
        title: "Related-party settlements and debt forgiveness", status: "disclosure_found",
        summary: "Note 37 describes related-party settlements and intragroup debt forgiveness, including ₦594.4bn forgiven by subsidiaries in December 2024 and a further ₦86.0bn forgiven by OSNL in 2025, together with an agreed distribution of ordinary shares.",
        sourceLabel: "FY2025 unaudited interim statements · PDF p. 31",
        sourceUrl: "https://doclib.ngxgroup.com/Financial_NewsDocs/45938_OANDO_PLC-_YEAR_END_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_FEBRUARY_2026.pdf#page=31",
      },
    ],
  },
  {
    company: "Wema Bank Plc", ticker: "WEMABANK", aliases: ["Wema Bank", "Wema"],
    reviewedDocument: "Unaudited financial statements for the year ended 31 December 2025",
    reviewedOn: "18 December 2026", scope: "Company",
    items: [
      {
        id: "wemabank-ownership", area: "ownership", areaLabel: "Ownership & free float",
        title: "Substantial shareholders and free float", status: "disclosure_found",
        summary: "The shareholding declaration reports Neemtree Limited held 29.59% and SW8 Investment Ltd held 26.87%, together 56.46% of issued shares. Free float was 37.29%, and the Bank states it was compliant with the NGX Main Board free-float requirement.",
        sourceLabel: "FY2025 unaudited statements · PDF p. 24",
        sourceUrl: "https://doclib.ngxgroup.com/Financial_NewsDocs/45844_WEMA_BANK_PLC.-_YEAR_END_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_JANUARY_2026.pdf#page=24",
      },
      {
        id: "wemabank-litigation", area: "litigation", areaLabel: "Litigation & claims",
        title: "Litigation and claims", status: "disclosure_found",
        summary: "Note 29 states the Bank is party to numerous legal actions in the ordinary course of business. The directors and counsel do not expect a material adverse effect; a ₦1.25bn provision was made, total claims against the Bank were estimated at ₦10.90bn (2024: ₦9.622bn), and the Bank had a counterclaim of ₦11.80bn (2024: ₦16.98bn).",
        sourceLabel: "FY2025 unaudited statements · PDF p. 26",
        sourceUrl: "https://doclib.ngxgroup.com/Financial_NewsDocs/45844_WEMA_BANK_PLC.-_YEAR_END_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_JANUARY_2026.pdf#page=26",
      },
      {
        id: "wemabank-contingent-liabilities", area: "contingent-liabilities", areaLabel: "Contingent liabilities",
        title: "Guarantees, bonds and letters of credit", status: "disclosure_found",
        summary: "Note 29 reports contingent liabilities with a closing balance of ₦663.09bn (2024: ₦387.02bn), including guarantees and indemnities of ₦463.49bn, bonds of ₦93.58bn and clean-line facilities/irrevocable letters of credit of ₦108.17bn, net of expected credit losses.",
        sourceLabel: "FY2025 unaudited statements · PDF p. 26",
        sourceUrl: "https://doclib.ngxgroup.com/Financial_NewsDocs/45844_WEMA_BANK_PLC.-_YEAR_END_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_JANUARY_2026.pdf#page=26",
      },
    ],
  },
  {
    company: "Unilever Nigeria Plc", ticker: "UNILEVER", aliases: ["Unilever", "Unilever Nigeria"],
    reviewedDocument: "Unaudited interim financial statements for the year ended 31 December 2025",
    reviewedOn: "18 December 2026", scope: "Company",
    items: [
      {
        id: "unilever-ownership", area: "ownership", areaLabel: "Ownership & free float",
        title: "Substantial shareholder and free float", status: "disclosure_found",
        summary: "The shareholding pattern reports Unilever Overseas Holdings BV held 75.96%, Stanbic Nominees Limited held 4.39%, and free float was 19.64%.",
        sourceLabel: "FY2025 unaudited statements · PDF p. 26",
        sourceUrl: "https://doclib.ngxgroup.com/Financial_NewsDocs/45780_UNILEVER_NIGERIA_PLC.-_YEAR_END_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_JANUARY_2026.pdf#page=26",
      },
      {
        id: "unilever-related-parties", area: "related-parties", areaLabel: "Related parties",
        title: "Related-party sales and balances", status: "disclosure_found",
        summary: "Note 23 discloses sales of finished goods to Unilever group companies and outstanding related-party balances. Gross receivables from related parties were ₦5.22bn (2024: ₦5.45bn), net of impairment of ₦495.49m, and payables to related parties were ₦5.25bn (2024: ₦7.47bn).",
        sourceLabel: "FY2025 unaudited statements · PDF p. 25",
        sourceUrl: "https://doclib.ngxgroup.com/Financial_NewsDocs/45780_UNILEVER_NIGERIA_PLC.-_YEAR_END_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_JANUARY_2026.pdf#page=25",
      },
    ],
  },
  {
    company: "Cadbury Nigeria Plc", ticker: "CADBURY", aliases: ["Cadbury", "Cadbury Nigeria"],
    reviewedDocument: "Unaudited financial statements for the year ended 31 December 2025",
    reviewedOn: "18 December 2026", scope: "Company",
    items: [
      {
        id: "cadbury-going-concern", area: "going-concern", areaLabel: "Going concern",
        title: "Going-concern basis of preparation", status: "disclosure_found",
        summary: "The accounting policies state that the financial statements were prepared in accordance with the going-concern assumption.",
        sourceLabel: "FY2025 unaudited statements · PDF p. 8",
        sourceUrl: "https://doclib.ngxgroup.com/Financial_NewsDocs/45800_CADBURY_NIGERIA_PLC.-_YEAR_END_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_JANUARY_2026.pdf#page=8",
      },
      {
        id: "cadbury-ownership", area: "ownership", areaLabel: "Ownership & free float",
        title: "Controlling shareholder and free float", status: "disclosure_found",
        summary: "The shareholding structure reports Cadbury Schweppes Overseas Limited held 79.39%, directors held 0.03%, and free float was 20.59%; the filing states the Company complied with free-float requirements.",
        sourceLabel: "FY2025 unaudited statements · PDF p. 23",
        sourceUrl: "https://doclib.ngxgroup.com/Financial_NewsDocs/45800_CADBURY_NIGERIA_PLC.-_YEAR_END_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_JANUARY_2026.pdf#page=23",
      },
      {
        id: "cadbury-contingent-liabilities", area: "contingent-liabilities", areaLabel: "Contingent liabilities",
        title: "Litigation provisions and disclosure limitation", status: "disclosure_found",
        summary: "Note 18 states no contingent liabilities were recognised for pending litigation (2024: nil), and the directors do not expect material loss based on independent legal advice. It also says provisions are included in accrued expenses for certain litigation and regulatory disputes where disclosure could prejudice the Company’s position, so the filing does not quantify those matters under IAS 37.84–85.",
        sourceLabel: "FY2025 unaudited statements · PDF p. 24",
        sourceUrl: "https://doclib.ngxgroup.com/Financial_NewsDocs/45800_CADBURY_NIGERIA_PLC.-_YEAR_END_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_JANUARY_2026.pdf#page=24",
      },
      {
        id: "cadbury-related-parties", area: "related-parties", areaLabel: "Related parties",
        title: "Balances with Mondelez group entities", status: "disclosure_found",
        summary: "Note 21a discloses balances with Mondelez group entities; amounts due to related parties were ₦12.78bn (2024: ₦9.29bn).",
        sourceLabel: "FY2025 unaudited statements · PDF p. 26",
        sourceUrl: "https://doclib.ngxgroup.com/Financial_NewsDocs/45800_CADBURY_NIGERIA_PLC.-_YEAR_END_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_JANUARY_2026.pdf#page=26",
      },
    ],
  },
  {
    company: "Beta Glass Plc", ticker: "BETAGLAS", aliases: ["Beta Glass", "Beta Glass Plc"],
    reviewedDocument: "Unaudited financial statements for the year ended 31 December 2025",
    reviewedOn: "18 December 2026", scope: "Company",
    items: [
      {
        id: "betaglas-going-concern", area: "going-concern", areaLabel: "Going concern",
        title: "Management’s going-concern assessment", status: "disclosure_found",
        summary: "The accounting policies state management assessed the Company’s ability to continue as a going concern, is satisfied it has resources to continue for the foreseeable future, and is not aware of material uncertainties that could cast significant doubt on that ability.",
        sourceLabel: "FY2025 unaudited statements · PDF p. 9",
        sourceUrl: "https://doclib.ngxgroup.com/Financial_NewsDocs/45899_BETA_GLASS_PLC-_YEAR_END_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_JANUARY_2026.pdf#page=9",
      },
      {
        id: "betaglas-ownership", area: "ownership", areaLabel: "Ownership & free float",
        title: "Controlling shareholder and free float", status: "disclosure_found",
        summary: "The shareholding declaration reports Frigoglass Industries (Nigeria) Limited held 61.88%, Frigoinvest Nigeria Holdings B.V. held 8.17%, substantial holdings totalled 70.05%, and free float was 25.50%, compliant with NGX Main Board requirements.",
        sourceLabel: "FY2025 unaudited statements · PDF p. 43",
        sourceUrl: "https://doclib.ngxgroup.com/Financial_NewsDocs/45899_BETA_GLASS_PLC-_YEAR_END_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_JANUARY_2026.pdf#page=43",
      },
      {
        id: "betaglas-related-parties", area: "related-parties", areaLabel: "Related parties",
        title: "Related-party balances and intercompany loan", status: "disclosure_found",
        summary: "Note 29 discloses amounts due to related companies of ₦5.42bn (2024: ₦5.30bn) and amounts due from related companies of ₦51.03bn (2024: ₦36.80bn), including an intercompany loan. It reports impairment provisions of ₦25.38m.",
        sourceLabel: "FY2025 unaudited statements · PDF p. 46",
        sourceUrl: "https://doclib.ngxgroup.com/Financial_NewsDocs/45899_BETA_GLASS_PLC-_YEAR_END_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_JANUARY_2026.pdf#page=46",
      },
      {
        id: "betaglas-litigation", area: "litigation", areaLabel: "Litigation & claims",
        title: "Legal proceedings", status: "disclosure_found",
        summary: "Note 30 reports five litigation matters at 31 December 2025 with total claims of ₦7.59bn (2024: ₦7.59bn). No provision was recognised because no judgments had been delivered, and management expects no material loss based on legal advice.",
        sourceLabel: "FY2025 unaudited statements · PDF p. 46",
        sourceUrl: "https://doclib.ngxgroup.com/Financial_NewsDocs/45899_BETA_GLASS_PLC-_YEAR_END_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_JANUARY_2026.pdf#page=46",
      },
      {
        id: "betaglas-contingent-liabilities", area: "contingent-liabilities", areaLabel: "Contingent liabilities",
        title: "Group note guarantees", status: "disclosure_found",
        summary: "Note 30 states Beta Glass is a guarantor of Frigoglass Group senior secured notes. It also states the guarantees will be released upon completion of the proposed sale of Frigoinvest Nigeria Holdings B.V. to Helios Investment Partners.",
        sourceLabel: "FY2025 unaudited statements · PDF p. 47",
        sourceUrl: "https://doclib.ngxgroup.com/Financial_NewsDocs/45899_BETA_GLASS_PLC-_YEAR_END_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_JANUARY_2026.pdf#page=47",
      },
    ],
  },
  {
    company: "AIICO Insurance Plc", ticker: "AIICO", aliases: ["AIICO", "AIICO Insurance"],
    reviewedDocument: "Unaudited consolidated and separate financial statements for the year ended 31 December 2025",
    reviewedOn: "18 December 2026", scope: "Group",
    items: [
      {
        id: "aiico-ownership", area: "ownership", areaLabel: "Ownership & free float",
        title: "Substantial shareholders and free float", status: "disclosure_found",
        summary: "The shareholding declaration reports AIICO Bahamas Limited held 41.26%, LeapFrog III Nigeria Insurance Holdings Ltd held 30.53%, substantial holdings totalled 71.79%, directors held 0.40%, and free float was 27.81%, compliant with NGX Main Board requirements.",
        sourceLabel: "FY2025 unaudited statements · PDF p. 8",
        sourceUrl: "https://doclib.ngxgroup.com/Financial_NewsDocs/45927_AIICO_INSURANCE_PLC.-_YEAR_END_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_JANUARY_2026.pdf#page=8",
      },
      {
        id: "aiico-going-concern", area: "going-concern", areaLabel: "Going concern",
        title: "Directors’ going-concern assessment", status: "disclosure_found",
        summary: "The statement of directors’ responsibilities says the directors assessed the Group and Company’s ability to continue as a going concern and have no reason to believe they will not remain a going concern in the year ahead.",
        sourceLabel: "FY2025 unaudited statements · PDF p. 9",
        sourceUrl: "https://doclib.ngxgroup.com/Financial_NewsDocs/45927_AIICO_INSURANCE_PLC.-_YEAR_END_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_JANUARY_2026.pdf#page=9",
      },
      {
        id: "aiico-related-parties", area: "related-parties", areaLabel: "Related parties",
        title: "Related-party transactions and guarantees", status: "disclosure_found",
        summary: "Note 27 identifies AIICO Insurance Plc as the ultimate controlling party and discloses related-party transactions and balances. It states no expense was recognised for bad or doubtful debts on related-party amounts and no guarantees were given or received.",
        sourceLabel: "FY2025 unaudited statements · PDF p. 104",
        sourceUrl: "https://doclib.ngxgroup.com/Financial_NewsDocs/45927_AIICO_INSURANCE_PLC.-_YEAR_END_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_JANUARY_2026.pdf#page=104",
      },
      {
        id: "aiico-litigation", area: "litigation", areaLabel: "Litigation & claims",
        title: "Legal proceedings and claims", status: "disclosure_found",
        summary: "Note 28 reports 40 outstanding legal cases at end-2025 with total claims of about ₦4bn; the directors, based on legal opinion, consider the Company has a good chance and do not expect a material adverse effect. The note also describes a Company claim against Megamound Investment Limited and Indemnity Finance Limited to recover an outstanding loan plus interest of ₦1.4bn.",
        sourceLabel: "FY2025 unaudited statements · PDF p. 105",
        sourceUrl: "https://doclib.ngxgroup.com/Financial_NewsDocs/45927_AIICO_INSURANCE_PLC.-_YEAR_END_-_FINANCIAL_STATEMENT_FOR_2025_FINANCIAL_STATEMENTS_JANUARY_2026.pdf#page=105",
      },
    ],
  },
];

export function findLegalGovernanceEvidence(company: string): CompanyLegalEvidence | undefined {
  const query = normalizeCompanyQuery(company);
  if (!query) return undefined;
  return LEGAL_GOVERNANCE_EVIDENCE.find((entry) =>
    [entry.company, entry.ticker, ...entry.aliases].some((name) => normalizeCompanyQuery(name) === query),
  );
}
