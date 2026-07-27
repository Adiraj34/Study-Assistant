export default function LoadingState() {
  return (
    <div role="status" aria-live="polite" className="flex flex-col items-center justify-center gap-4 py-16 text-center animate-fadeIn">
      <div className="relative h-14 w-14" aria-hidden="true">
        <div className="absolute inset-0 animate-spin rounded-full border-4 border-pine/20 border-t-pine" />
      </div>
      <p className="font-display text-lg text-ink dark:text-ink-inverted">Reading your notes…</p>
      <p className="max-w-xs text-sm text-ink-soft dark:text-ink-inverted/60">
        Building a summary, flashcards, and quiz. This usually takes a few seconds.
      </p>
    </div>
  );
}
