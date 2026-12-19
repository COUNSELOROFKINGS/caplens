interface ManualReportShortcutProps {
  lastReport?: { company: string; onOpen: () => void };
}

export function ManualReportShortcut({ lastReport }: ManualReportShortcutProps) {
  if (!lastReport) return null;
  return (
    <button type="button" className="btn-secondary" onClick={lastReport.onOpen}>
      Open last manual report: {lastReport.company}
    </button>
  );
}
