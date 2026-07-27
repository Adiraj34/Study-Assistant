export default function ErrorState({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 rounded-2xl border border-wrong/30 bg-wrong/5 py-10 text-center animate-fadeIn"
    >
      <span aria-hidden="true" className="text-3xl">
        ⚠️
      </span>
      <p className="font-display text-lg font-semibold text-ink dark:text-ink-inverted">{"Couldn't generate that"}</p>
      <p className="max-w-sm text-sm text-ink-soft dark:text-ink-inverted/70">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-2 rounded-full bg-ink px-5 py-2 text-sm font-semibold text-white transition hover:opacity-90 dark:bg-ink-inverted dark:text-chalk"
        >
          Retry
        </button>
      )}
    </div>
  );
}
