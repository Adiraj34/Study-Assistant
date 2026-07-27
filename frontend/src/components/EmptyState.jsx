export default function EmptyState() {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-ink/15 py-14 text-center animate-fadeIn dark:border-ink-inverted/15">
      <svg
        aria-hidden="true"
        width="56"
        height="56"
        viewBox="0 0 56 56"
        fill="none"
        className="text-pine/60 dark:text-pine-light/60"
      >
        <rect x="8" y="10" width="32" height="40" rx="3" stroke="currentColor" strokeWidth="2" />
        <rect x="16" y="6" width="32" height="40" rx="3" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="2" />
        <line x1="22" y1="18" x2="38" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <line x1="22" y1="25" x2="38" y2="25" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <line x1="22" y1="32" x2="32" y2="32" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <p className="font-display text-lg font-semibold text-ink dark:text-ink-inverted">Nothing generated yet</p>
      <p className="max-w-sm text-sm text-ink-soft dark:text-ink-inverted/60">
        Paste your notes above and hit <span className="font-medium">Generate study set</span> to get a summary,
        flashcards, and a quiz you can study from right here.
      </p>
    </div>
  );
}
