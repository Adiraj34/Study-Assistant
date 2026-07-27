export default function DarkModeToggle({ isDark, onToggle }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={onToggle}
      className="relative inline-flex h-8 w-14 items-center rounded-full bg-ink/10 transition-colors duration-300 dark:bg-ink-inverted/15"
    >
      <span
        className={`inline-flex h-6 w-6 transform items-center justify-center rounded-full bg-white text-xs shadow transition-transform duration-300 dark:bg-chalk-surface ${
          isDark ? "translate-x-7" : "translate-x-1"
        }`}
        aria-hidden="true"
      >
        {isDark ? "🌙" : "☀️"}
      </span>
    </button>
  );
}
