const shortDate = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata',
});

export function shortIpoDate(raw?: string | null) {
  const date = raw ? new Date(raw) : null;
  return date && Number.isFinite(date.getTime()) ? shortDate.format(date) : raw || '—';
}

export function IpoTimeline({ status, dates, declared }: {
  status: string;
  dates: (string | null | undefined)[];
  declared?: boolean;
}) {
  const labels = dates.length === 6
    ? ['Open', 'Close', 'Allotment', 'Refund', 'Demat', 'Listing']
    : ['Open', 'Close', 'Allotment', 'Listing'];
  const stage = status?.toLowerCase();
  const next = stage === 'upcoming' ? 0 : stage === 'open' ? 1
    : stage === 'closed' ? (declared ? labels.length - 1 : 2)
    : stage === 'listed' ? labels.length : -1;

  return (
    <ol aria-label="IPO schedule" className={`grid pt-2 text-center text-xs ${dates.length === 6 ? 'grid-cols-3 gap-y-5 sm:grid-cols-6' : 'grid-cols-4'}`}>
      {labels.map((label, index) => {
        const raw = dates[index];
        const current = index === next;
        const passed = index < next && (index < 3 || stage === 'listed');
        return (
          <li key={label} aria-current={current ? 'step' : undefined}
            className={current ? 'font-semibold text-emerald-700 dark:text-emerald-300' : 'text-slate-500 dark:text-slate-400'}>
            <div aria-hidden className={`mb-2 h-0.5 ${passed ? 'bg-emerald-600' : 'bg-slate-200 dark:bg-slate-700'}`}>
              <div className={`mx-auto size-2.5 -translate-y-1 rounded-full ${current ? 'bg-emerald-600 ring-4 ring-emerald-500/20' : passed ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-600'}`} />
            </div>
            {label}
            <div className="mt-1 font-semibold text-slate-800 dark:text-slate-200">
              {shortIpoDate(raw)}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
