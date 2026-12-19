import { Check, Home, Search } from 'lucide-react';
import { BrandMark } from './BrandMark';

export type Step = 'assess' | 'report';
export type Destination = Step | 'landing';

interface AppHeaderProps {
  step?: Step;
  isLanding?: boolean;
  onNavigate: (step: Destination) => void;
  isEdited: boolean;
  savedAt: Date | null;
  storageError: boolean;
}

export function AppHeader({
  step,
  isLanding = false,
  onNavigate,
  isEdited,
  savedAt,
  storageError,
}: AppHeaderProps) {
  const savedTime = savedAt
    ? savedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : null;

  return (
    <header className={`site-header${isLanding ? ' is-landing' : ''}`}>
      <div className="header-inner">
        <button
          type="button"
          className="brand-button"
          onClick={() => onNavigate('landing')}
          aria-label="CapLens — go to home page"
        >
          <BrandMark className="brand-mark" />
          <span className="brand-copy">
            <span className="brand-name">
              Cap<span>Lens</span>
            </span>
            <span className="brand-tag">Evidence before capital</span>
          </span>
        </button>

        <div className="header-right">
          {!isLanding && step && <span
            className={`save-chip${storageError ? ' is-error' : ''}`}
            aria-live="polite"
            title={
              storageError
                ? 'This browser blocked local storage. Inputs will be lost when the page closes.'
                : 'Inputs are saved only in this browser and never uploaded.'
            }
          >
            {storageError ? null : <Check size={12} aria-hidden="true" />}
            {storageError
              ? 'Not saved'
              : isEdited
                ? savedTime
                  ? `Saved locally · ${savedTime}`
                  : 'Saving locally'
                : 'Demo data'}
          </span>}

          {isLanding ? (
            <nav className="landing-header-nav" aria-label="Landing page">
              <button type="button" onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}>
                How it works
              </button>
              <button type="button" onClick={() => document.getElementById('why-trust')?.scrollIntoView({ behavior: 'smooth' })}>
                Why trust it
              </button>
              <button type="button" className="landing-header-cta" onClick={() => onNavigate('assess')}>
                Check a company
              </button>
            </nav>
          ) : <nav className="step-nav" aria-label="Main navigation">
            <button
              type="button"
              className="step-btn"
              onClick={() => onNavigate('landing')}
            >
              <Home size={14} aria-hidden="true" />
              Home
            </button>
            <button
              type="button"
              className={`step-btn${step === 'assess' ? ' is-active' : ''}`}
              aria-current={step === 'assess' ? 'page' : undefined}
              onClick={() => onNavigate('assess')}
            >
              <Search size={14} aria-hidden="true" />
              Company search
            </button>
            {step === 'report' && <><span className="step-sep" aria-hidden="true">
              →
            </span>
            <span className="step-btn is-active" aria-current="step">
              Manual report
            </span>
            </>}
          </nav>}
        </div>
      </div>
    </header>
  );
}
