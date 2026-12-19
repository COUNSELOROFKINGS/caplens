import { useCallback, useEffect, useMemo, useState } from 'react';
import { demoAssessment } from './data/demoAssessment';
import { runAssessment } from './domain/assessment';
import type { AssessmentInput } from './domain/types';
import {
  clearAssessment,
  cloneAssessment,
  loadAssessment,
  saveAssessment,
} from './domain/storage';
import { AppHeader, type Destination } from './components/AppHeader';
import { AssessView } from './views/AssessView';
import { ReportView } from './views/ReportView';
import { RefineryView } from './views/RefineryView';
import { LandingView } from './views/LandingView';
import { MethodologyView } from './views/MethodologyView';

type Route = Destination | 'dangote-refinery' | 'how-we-verify';

function readStep(): Route {
  const raw = window.location.hash.replace(/^#\/?/, '');
  if (raw === 'dangote-refinery') return raw;
  if (raw === 'how-we-verify') return raw;
  if (raw === 'assess') return 'assess';
  if (raw === 'report') return 'report';
  return 'landing';
}

function loadInitialFile(): AssessmentInput {
  try {
    return loadAssessment(window.localStorage) ?? cloneAssessment(demoAssessment);
  } catch {
    return cloneAssessment(demoAssessment);
  }
}

export default function App() {
  const [step, setStep] = useState(readStep);
  const [input, setInput] = useState<AssessmentInput>(loadInitialFile);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [storageError, setStorageError] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [manualReport, setManualReport] = useState<AssessmentInput | null>(null);
  const [launch, setLaunch] = useState<{ company?: string } | null>(null);
  const effectiveStep = step === 'report' && !manualReport ? 'assess' : step;

  const isEdited = useMemo(
    () => JSON.stringify(input) !== JSON.stringify(demoAssessment),
    [input],
  );
  const result = useMemo(() => manualReport && runAssessment(manualReport), [manualReport]);

  useEffect(() => {
    try {
      if (isEdited) {
        saveAssessment(window.localStorage, input);
        setSavedAt(new Date());
      } else {
        clearAssessment(window.localStorage);
        setSavedAt(null);
      }
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [input, isEdited]);

  useEffect(() => {
    const onHashChange = () => setStep(readStep());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((next: Route) => {
    const hash = next === 'landing' ? '#/' : `#/${next}`;
    if (window.location.hash !== hash) {
      window.location.hash = next === 'landing' ? '/' : `/${next}`;
    }
    setStep(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleNavigate = useCallback((next: Destination) => {
    if (next === 'assess') setLaunch(null);
    navigate(next);
  }, [navigate]);

  const startFromLanding = useCallback((company?: string) => {
    navigate('assess');
    setLaunch(company ? { company } : null);
  }, [navigate]);

  const submitManualReport = useCallback(() => {
    if (!input.company.trim()) {
      setEditError('Enter a company name before running the assessment.');
      return;
    }
    setManualReport(cloneAssessment(input));
    navigate('report');
  }, [input, navigate]);

  useEffect(() => {
    if (step === 'report' && !manualReport) {
      window.history.replaceState(null, '', '#/assess');
      setStep('assess');
    }
  }, [step, manualReport]);

  const updateInput = useCallback(
    (updater: (current: AssessmentInput) => AssessmentInput) => {
      const next = updater(input);
      try {
        runAssessment(next);
        setInput(next);
        setEditError(null);
      } catch (error) {
        setEditError(
          error instanceof Error
            ? error.message
            : 'That edit would make the assessment invalid.',
        );
      }
    },
    [input],
  );

  const resetDemo = useCallback(() => {
    if (!isEdited) return;
    if (!window.confirm('Discard local edits and restore the fictional demo file?')) return;
    try {
      clearAssessment(window.localStorage);
    } catch {
      // Storage may be unavailable; the in-memory reset still works.
    }
    setInput(cloneAssessment(demoAssessment));
    setManualReport(null);
    setSavedAt(null);
    setStorageError(false);
    setEditError(null);
  }, [isEdited]);

  const exportReport = useCallback(() => {
    window.print();
  }, []);

  return (
    <div className="app">
      <AppHeader
        step={effectiveStep === 'assess' || effectiveStep === 'report' ? effectiveStep : undefined}
        isLanding={effectiveStep === 'landing'}
        onNavigate={handleNavigate}
        isEdited={isEdited}
        savedAt={savedAt}
        storageError={storageError}
      />

      <main className={`page${effectiveStep === 'landing' ? ' landing-page' : ''}`} id="main">
        {editError ? (
          <div className="workspace-alert" role="alert">
            <span>
              <strong>Edit not applied.</strong> {editError}
            </span>
            <button
              type="button"
              className="alert-dismiss"
              onClick={() => setEditError(null)}
            >
              Dismiss
            </button>
          </div>
        ) : null}

        {effectiveStep === 'landing' ? (
          <LandingView onStart={startFromLanding} />
        ) : effectiveStep === 'how-we-verify' ? (
          <MethodologyView onStart={() => startFromLanding()} />
        ) : effectiveStep === 'dangote-refinery' ? (
          <RefineryView />
        ) : manualReport && result && effectiveStep === 'report' ? (
          <ReportView
            input={manualReport}
            result={result}
            onEdit={() => navigate('assess')}
            onExport={exportReport}
          />
        ) : (
          <AssessView
            input={input}
            isEdited={isEdited}
            startManual={Boolean(manualReport)}
            initialCompanyQuery={launch?.company}
            startFilings={Boolean(launch?.company)}
            lastManualReport={manualReport ? { company: manualReport.company, onOpen: () => navigate('report') } : undefined}
            onUpdate={updateInput}
            onReset={resetDemo}
            onRun={submitManualReport}
          />
        )}
      </main>

      <footer className={`site-footer${effectiveStep === 'landing' ? ' landing-footer' : ''}`}>
        <p>
          <strong>Demonstration only.</strong> CapLens is a prototype. All demo names,
          figures, answers and scores are fictional. Verified filing figures come from the
          cited public documents. The manual scoring model is illustrative and not a
          calibrated credit model or legal opinion; nothing here is an offer of credit,
          investment or legal advice. <a href="#/how-we-verify">How we verify figures</a>.
        </p>
      </footer>
    </div>
  );
}
