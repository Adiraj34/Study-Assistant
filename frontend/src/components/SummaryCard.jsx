export default function SummaryCard({ title, summary }) {
  return (
    <div
      id="panel-summary"
      role="tabpanel"
      aria-labelledby="tab-summary"
      className="animate-fadeIn rounded-b-2xl rounded-tr-2xl border border-ink/10 bg-paper-card p-6 shadow-card dark:border-ink-inverted/10 dark:bg-chalk-surface dark:shadow-cardDark"
    >
      <h2 className="font-display text-2xl font-bold text-ink dark:text-ink-inverted">{title}</h2>
      <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-ink-soft dark:text-ink-inverted/80">{summary}</p>
    </div>
  );
}
