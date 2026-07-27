const TABS = [
  { id: "summary", label: "Summary" },
  { id: "flashcards", label: "Flashcards" },
  { id: "quiz", label: "Quiz" },
];

export default function TabNav({ activeTab, onChange, flashcardCount, quizCount }) {
  const counts = { summary: null, flashcards: flashcardCount, quiz: quizCount };

  return (
    <div role="tablist" aria-label="Study material sections" className="flex gap-1 border-b border-ink/10 dark:border-ink-inverted/10">
      {TABS.map((tab) => {
        const isActive = tab.id === activeTab;
        const count = counts[tab.id];
        return (
          <button
            key={tab.id}
            id={`tab-${tab.id}`}
            role="tab"
            type="button"
            aria-selected={isActive}
            aria-controls={`panel-${tab.id}`}
            onClick={() => onChange(tab.id)}
            className={`relative -mb-px flex items-center gap-1.5 rounded-t-lg px-4 py-2.5 font-display text-sm font-semibold transition ${
              isActive
                ? "border border-b-0 border-ink/10 bg-paper-card text-pine dark:border-ink-inverted/10 dark:bg-chalk-surface dark:text-highlight"
                : "text-ink-soft hover:text-ink dark:text-ink-inverted/50 dark:hover:text-ink-inverted"
            }`}
          >
            {tab.label}
            {count !== null && count > 0 && (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-mono ${
                  isActive ? "bg-pine/10 text-pine dark:bg-highlight/15 dark:text-highlight" : "bg-ink/5 text-ink-soft dark:bg-ink-inverted/10 dark:text-ink-inverted/50"
                }`}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
