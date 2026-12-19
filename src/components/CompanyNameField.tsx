import { useEffect, useId, useMemo, useState, type KeyboardEvent, type ReactNode } from 'react';
import { COMPANY_DIRECTORY_META, type CompanySuggestion } from '../data/companyDirectory';
import { searchCompanies } from '../domain/companySearch';

interface CompanyNameFieldProps {
  value: string;
  onChange: (value: string) => void;
  onSelect: (company: CompanySuggestion) => void;
  action?: ReactNode;
}

function sourceShortLabel(company: CompanySuggestion): string {
  if (company.source === 'NGX listed-company snapshot') return 'NGX';
  if (company.source === 'Public filing (NGX)') return 'Filing';
  return 'Public info';
}

export function CompanyNameField({ value, onChange, onSelect, action }: CompanyNameFieldProps) {
  const inputId = useId();
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const suggestions = useMemo(() => searchCompanies(value), [value]);
  const showList = open && suggestions.length > 0;
  const showEmpty = open && value.trim().length >= 2 && suggestions.length === 0;

  useEffect(() => {
    setActiveIndex(0);
  }, [value]);

  function select(company: CompanySuggestion) {
    onSelect(company);
    setOpen(false);
    setActiveIndex(0);
  }

  function handleChange(next: string) {
    onChange(next);
    setOpen(true);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (event.key === 'Tab') {
      setOpen(false);
      return;
    }
    if (suggestions.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        setActiveIndex(0);
      } else {
        setActiveIndex((index) => (index + 1) % suggestions.length);
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => (index - 1 + suggestions.length) % suggestions.length);
    } else if (event.key === 'Enter' && showList) {
      event.preventDefault();
      const company = suggestions[activeIndex];
      if (company) select(company);
    }
  }

  return (
    <div className="field">
      <label className="field-label" htmlFor={inputId}>
        Company name
      </label>
      <div className="company-name-actions">
      <div className="company-combobox">
        <input
          id={inputId}
          className="field-input"
          type="text"
          role="combobox"
          aria-expanded={showList}
          aria-controls={showList ? listId : undefined}
          aria-autocomplete="list"
          aria-haspopup="listbox"
          aria-activedescendant={
            showList ? `${listId}-option-${activeIndex}` : undefined
          }
          autoComplete="off"
          spellCheck={false}
          value={value}
          onChange={(event) => handleChange(event.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => setOpen(false)}
        />

        {showList || showEmpty ? (
          <div className="suggestions-panel">
            {showList ? (
              <ul id={listId} className="suggestions-list" role="listbox" aria-label="Company suggestions">
                {suggestions.map((company, index) => (
                  <li
                    key={company.id}
                    id={`${listId}-option-${index}`}
                    role="option"
                    aria-selected={index === activeIndex}
                    className={`suggestion-item${index === activeIndex ? ' is-active' : ''}`}
                    onMouseDown={(event) => event.preventDefault()}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => select(company)}
                  >
                    <span className="suggestion-main">
                      <span className="suggestion-name">{company.name}</span>
                      <span className="suggestion-meta">
                        {company.ticker ? `${company.ticker} · ` : ''}
                        {company.sector}
                      </span>
                    </span>
                    <span className="suggestion-source">{sourceShortLabel(company)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="suggestions-empty">
                No company in the demo directory matches “{value.trim()}”. You can keep typing
                and enter it manually.
              </div>
            )}
            <div className="suggestions-footer">
              <strong>{COMPANY_DIRECTORY_META.label}</strong> · {COMPANY_DIRECTORY_META.note}
            </div>
          </div>
        ) : null}
      </div>
      {action}
      </div>
      <span className="field-hint">
        Start typing 2+ letters for up to 15 suggestions, or enter any company manually.
      </span>
    </div>
  );
}
