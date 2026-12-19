import { useEffect, useId, useState } from 'react';

interface NumberFieldProps {
  label: string;
  value: number;
  onCommit: (value: number) => void;
  /** Divide the stored value by this for display (e.g. 1_000_000 for ₦m). */
  scale?: number;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
  hint?: string;
  displayDigits?: number;
}

function formatDraft(value: number, digits: number): string {
  return String(Number(value.toFixed(digits)));
}

function rangeMessage(min?: number, max?: number): string {
  if (min !== undefined && max !== undefined) return `Enter a value from ${min} to ${max}.`;
  if (min !== undefined) return `Enter a value of at least ${min}.`;
  if (max !== undefined) return `Enter a value up to ${max}.`;
  return 'Enter a valid number.';
}

export function NumberField({
  label,
  value,
  onCommit,
  scale = 1,
  min,
  max,
  step = 1,
  suffix,
  hint,
  displayDigits = 4,
}: NumberFieldProps) {
  const id = useId();
  const [draft, setDraft] = useState(() => formatDraft(value / scale, displayDigits));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) setDraft(formatDraft(value / scale, displayDigits));
  }, [value, scale, displayDigits, focused]);

  const parsed = draft.trim() === '' ? null : Number(draft);
  const inRange =
    parsed !== null &&
    Number.isFinite(parsed) &&
    (min === undefined || parsed >= min) &&
    (max === undefined || parsed <= max);

  const commit = (next: number) => {
    onCommit(scale === 1 ? next : Math.round(next * scale));
  };

  const handleChange = (raw: string) => {
    setDraft(raw);
    if (raw.trim() === '') return;
    const next = Number(raw);
    if (
      Number.isFinite(next) &&
      (min === undefined || next >= min) &&
      (max === undefined || next <= max)
    ) {
      commit(next);
    }
  };

  const handleBlur = () => {
    setFocused(false);
    if (inRange && parsed !== null) {
      const nextValue = scale === 1 ? parsed : Math.round(parsed * scale);
      setDraft(formatDraft(nextValue / scale, displayDigits));
      if (nextValue !== value) commit(parsed);
    } else {
      setDraft(formatDraft(value / scale, displayDigits));
    }
  };

  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <div className="field-control">
        <input
          id={id}
          className="field-input"
          type="number"
          inputMode="decimal"
          value={draft}
          min={min}
          max={max}
          step={step}
          onFocus={() => setFocused(true)}
          onBlur={handleBlur}
          onChange={(event) => handleChange(event.target.value)}
        />
        {suffix ? (
          <span className="field-suffix" aria-hidden="true">
            {suffix}
          </span>
        ) : null}
      </div>
      {!inRange && draft.trim() !== '' ? (
        <span className="field-error">{rangeMessage(min, max)}</span>
      ) : hint ? (
        <span className="field-hint">{hint}</span>
      ) : null}
    </div>
  );
}
