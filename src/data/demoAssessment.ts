import type { AssessmentInput } from '../domain/types';

/**
 * Illustrative agricultural-processing file for the demo.
 * Every name, figure and answer in this file is fictional and exists only to
 * show the assessment format. None of it is real company or investment data.
 */
export const demoAssessment: AssessmentInput = {
  id: 'KV-001',
  company: 'Kano Valley Agro Processing Ltd',
  sector: 'Agricultural processing',
  jurisdiction: 'Nigeria',
  preparedOn: '17 December 2026',
  investorType: 'creditor',
  financials: {
    revenue: 420_000_000,
    netProfit: 21_000_000,
    operatingCashFlow: 58_000_000,
    cash: 18_000_000,
    receivables: 96_000_000,
    currentAssets: 165_000_000,
    currentLiabilities: 130_000_000,
    totalDebt: 110_000_000,
    largestCustomerShare: 0.38,
  },
  legalAnswers: {
    'OWN-1': 'yes',
    'OWN-2': 'unsure',
    'CON-1': 'no',
    'CON-2': 'unsure',
    'SEC-1': 'yes',
    'SEC-2': 'unsure',
    'LIT-1': 'yes',
    'LIT-2': 'unsure',
    'REG-1': 'yes',
    'REG-2': 'unsure',
    'TAX-1': 'yes',
    'TAX-2': 'yes',
    'GOV-1': 'no',
    'GOV-2': 'yes',
  },
};
