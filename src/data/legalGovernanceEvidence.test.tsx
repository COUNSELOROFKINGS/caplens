import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { LegalGovernanceGuide } from '../components/LegalGovernanceGuide';
import { findLegalGovernanceEvidence, LEGAL_GOVERNANCE_EVIDENCE } from './legalGovernanceEvidence';

it('resolves reviewed legal disclosures by company name or ticker', () => {
  const dangote = findLegalGovernanceEvidence('DANGCEM');
  expect(dangote?.company).toBe('Dangote Cement Plc');
  expect(dangote?.items.map(({ sourceUrl }) => sourceUrl.split('#page=')[1])).toEqual(['89', '85']);
  const mtnn = findLegalGovernanceEvidence('MTN Nigeria');
  expect(mtnn?.items.map(({ sourceUrl }) => sourceUrl.split('#page=')[1])).toEqual(['175', '152', '23', '50']);
  expect(findLegalGovernanceEvidence('PZ Cussons Nigeria Plc')).toBeUndefined();
});

it('covers priority and additional verified companies with cited disclosures and explicit filing basis', () => {
  expect(LEGAL_GOVERNANCE_EVIDENCE.map(({ ticker }) => ticker)).toEqual([
    'DANGCEM', 'MTNN', 'UBA', 'ZENITHBANK', 'ACCESSCORP', 'NESTLE', 'GTCO', 'FIDELITYBK', 'FCMB',
    'BUACEMENT', 'SEPLAT', 'FIRSTHOLDCO', 'STANBIC', 'NB', 'TOTAL', 'INTBREW', 'BUAFOODS',
    'TRANSPOWER', 'NAHCO', 'GUINNESS', 'ETI', 'DPRP', 'TRANSCORP', 'ARADEL', 'OANDO', 'WEMABANK',
    'UNILEVER', 'CADBURY', 'BETAGLAS', 'AIICO',
  ]);
  expect(LEGAL_GOVERNANCE_EVIDENCE.reduce((count, entry) => count + entry.items.length, 0)).toBe(101);
  for (const entry of LEGAL_GOVERNANCE_EVIDENCE) {
    expect(entry.items.length).toBeGreaterThanOrEqual(1);
    for (const item of entry.items) {
      expect(item.sourceUrl).toMatch(/#page=[1-9]\d*$/);
      expect(item.sourceLabel).toContain('PDF p.');
      expect(item.summary.length).toBeGreaterThan(40);
    }
  }
  expect(findLegalGovernanceEvidence('FCMB Group Plc')?.reviewedDocument).toContain('Unaudited');
  expect(findLegalGovernanceEvidence('Nestlé Nigeria Plc')?.scope).toBe('Company');
  expect(findLegalGovernanceEvidence('FBN Holdings')?.ticker).toBe('FIRSTHOLDCO');
  expect(findLegalGovernanceEvidence('TotalEnergies')?.reviewedDocument).toContain('Unaudited');
  expect(findLegalGovernanceEvidence('NAHCO Aviance')?.reviewedDocument).toContain('auditor’s report not included');
  expect(findLegalGovernanceEvidence('BUA Foods')?.items).toHaveLength(1);
  expect(findLegalGovernanceEvidence('ETI')?.reviewedDocument).toContain('Unaudited');
  expect(findLegalGovernanceEvidence('Guinness Nigeria')?.reviewedDocument).toContain('18 months');
  expect(findLegalGovernanceEvidence('Dangote Refinery')?.reviewedDocument).toContain('Unaudited');
});

it('shows cited company disclosures without turning them into a legal verdict', () => {
  const html = renderToStaticMarkup(<LegalGovernanceGuide company="Dangote Cement Plc" />);
  expect(html).toContain('2 disclosures reviewed');
  expect(html).toContain('Pending litigation and other claims');
  expect(html).toContain('₦457.4bn');
  expect(html).toContain('PDF p. 89');
  expect(html).toContain('not legal advice');
  expect(html).toContain('Other legal and governance areas have not been reviewed');
  expect(html).not.toContain('CapLens has not verified legal or governance findings for Dangote');
});

it('keeps the generic checklist for companies without reviewed disclosures', () => {
  const html = renderToStaticMarkup(<LegalGovernanceGuide company="PZ Cussons Nigeria Plc" />);
  expect(html).toContain('Not yet verified');
  expect(html).toContain('Litigation &amp; disputes');
  expect(html).toContain('document checklist');
});

it('uses a singular disclosure count for a one-item ownership review', () => {
  const html = renderToStaticMarkup(<LegalGovernanceGuide company="BUA Foods Plc" />);
  expect(html).toContain('1 disclosure reviewed');
  expect(html).not.toContain('1 disclosures reviewed');
  expect(html).toContain('Concentrated ownership and free float');
});
