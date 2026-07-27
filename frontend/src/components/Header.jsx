import DarkModeToggle from "./DarkModeToggle.jsx";

export default function Header({ isDark, onToggleDark, onReset, hasSession }) {
  return (
    <header className="border-b border-ink/10 dark:border-ink-inverted/10">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-5 sm:px-6">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-pine text-highlight font-display text-lg font-semibold"
          >
            S
          </span>
          <div>
            <h1 className="font-display text-xl font-semibold leading-none text-ink dark:text-ink-inverted">
              Study Assistant
            </h1>
            <p className="text-xs text-ink-soft dark:text-ink-inverted/60">Notes in, study set out.</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {hasSession && (
            <button
              type="button"
              onClick={onReset}
              className="rounded-full px-3 py-2 text-sm font-medium text-ink-soft transition hover:bg-ink/5 hover:text-ink dark:text-ink-inverted/70 dark:hover:bg-ink-inverted/10 dark:hover:text-ink-inverted"
            >
              New session
            </button>
          )}
          <DarkModeToggle isDark={isDark} onToggle={onToggleDark} />
        </div>
      </div>
    </header>
  );
}
