import { describe, expect, it } from 'vitest';
import { demoAssessment } from '../data/demoAssessment';
import { LEGAL_QUESTIONS } from './assessment';
import {
  ASSESSMENT_STORAGE_KEY,
  clearAssessment,
  cloneAssessment,
  loadAssessment,
  parseAssessmentInput,
  saveAssessment,
  type StorageLike,
} from './storage';

function memoryStorage(): StorageLike {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
    removeItem: (key) => {
      data.delete(key);
    },
  };
}

describe('cloneAssessment', () => {
  it('returns a deep copy that can be edited without touching the source', () => {
    const copy = cloneAssessment(demoAssessment);
    copy.financials.revenue = 1;
    copy.legalAnswers['OWN-1'] = 'no';

    expect(demoAssessment.financials.revenue).toBe(420_000_000);
    expect(demoAssessment.legalAnswers['OWN-1']).toBe('yes');
  });
});

describe('parseAssessmentInput', () => {
  it('round-trips a valid assessment', () => {
    expect(parseAssessmentInput(JSON.stringify(demoAssessment))).toEqual(demoAssessment);
  });

  it('loads older saved assessments without retaining the removed amount', () => {
    const draft = { ...demoAssessment, company: 'Saved company' };
    expect(parseAssessmentInput(JSON.stringify({ ...draft, investmentAmount: 100_000 })))
      .toEqual(draft);
  });

  it('fills missing legal answers with Not sure', () => {
    const parsed = parseAssessmentInput(
      JSON.stringify({ ...demoAssessment, legalAnswers: { 'OWN-1': 'no' } }),
    );
    expect(parsed).not.toBeNull();
    expect(parsed?.legalAnswers['OWN-1']).toBe('no');
    expect(parsed?.legalAnswers['CON-1']).toBe('unsure');
    expect(Object.keys(parsed?.legalAnswers ?? {})).toHaveLength(LEGAL_QUESTIONS.length);
  });

  it.each([
    ['malformed JSON', '{not json'],
    ['non-object payload', '[]'],
    ['missing company', JSON.stringify({ ...demoAssessment, company: undefined })],
    ['unknown investor type', JSON.stringify({ ...demoAssessment, investorType: 'trader' })],
    [
      'missing financial field',
      JSON.stringify({
        ...demoAssessment,
        financials: { ...demoAssessment.financials, revenue: undefined },
      }),
    ],
    [
      'invalid legal answer',
      JSON.stringify({
        ...demoAssessment,
        legalAnswers: { ...demoAssessment.legalAnswers, 'OWN-1': 'maybe' },
      }),
    ],
    [
      'figures that fail the engine',
      JSON.stringify({
        ...demoAssessment,
        financials: { ...demoAssessment.financials, revenue: 0 },
      }),
    ],
  ])('rejects %s', (_label, raw) => {
    expect(parseAssessmentInput(raw)).toBeNull();
  });
});

describe('assessment storage', () => {
  it('saves, loads and clears an assessment', () => {
    const storage = memoryStorage();
    const edited = { ...cloneAssessment(demoAssessment), company: 'Edited Co' };

    saveAssessment(storage, edited);
    expect(storage.getItem(ASSESSMENT_STORAGE_KEY)).toContain('Edited Co');
    expect(loadAssessment(storage)).toEqual(edited);

    clearAssessment(storage);
    expect(loadAssessment(storage)).toBeNull();
  });

  it('returns null instead of throwing on corrupt or unavailable storage', () => {
    const corrupt = memoryStorage();
    corrupt.setItem(ASSESSMENT_STORAGE_KEY, '{bad');
    expect(loadAssessment(corrupt)).toBeNull();

    const unavailable: StorageLike = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
      removeItem: () => {
        throw new Error('blocked');
      },
    };
    expect(loadAssessment(unavailable)).toBeNull();
  });
});
