import { useState } from "react";

const MAX_CHARS = 20000;
const MIN_CHARS = 10;

export default function NotesForm({ onSubmit, isLoading }) {
  const [notes, setNotes] = useState("");

  const trimmedLength = notes.trim().length;
  const isTooShort = trimmedLength > 0 && trimmedLength < MIN_CHARS;
  const isEmpty = trimmedLength === 0;
  const isTooLong = notes.length > MAX_CHARS;
  const canSubmit = !isEmpty && !isTooShort && !isTooLong && !isLoading;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    onSubmit(notes.trim());
  };

  return (
    <form onSubmit={handleSubmit} className="animate-fadeIn">
      <label htmlFor="notes-input" className="mb-2 block font-display text-lg font-semibold text-ink dark:text-ink-inverted">
        Paste your notes or a topic
      </label>
      <textarea
        id="notes-input"
        name="notes"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Paste lecture notes, a textbook passage, or just a topic like 'the causes of World War I'..."
        rows={10}
        maxLength={MAX_CHARS + 500}
        disabled={isLoading}
        aria-describedby="notes-char-count notes-help"
        className="w-full resize-y rounded-2xl border border-ink/15 bg-white/70 p-4 font-body text-sm leading-relaxed text-ink shadow-sm outline-none transition focus:border-pine focus:ring-2 focus:ring-pine/30 disabled:opacity-60 dark:border-ink-inverted/15 dark:bg-chalk-surface/70 dark:text-ink-inverted dark:placeholder:text-ink-inverted/30"
      />

      <div className="mt-2 flex items-center justify-between text-xs">
        <p id="notes-help" className="text-ink-soft dark:text-ink-inverted/50">
          At least {MIN_CHARS} characters. The more detail, the better the study set.
        </p>
        <p
          id="notes-char-count"
          className={`font-mono ${isTooLong ? "text-wrong" : "text-ink-soft dark:text-ink-inverted/50"}`}
          aria-live="polite"
        >
          {notes.length.toLocaleString()} / {MAX_CHARS.toLocaleString()}
        </p>
      </div>

      <button
        type="submit"
        disabled={!canSubmit}
        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-pine px-6 py-3 font-body text-sm font-semibold text-white transition hover:bg-pine-dark disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
      >
        {isLoading ? "Generating…" : "Generate study set"}
      </button>
    </form>
  );
}
