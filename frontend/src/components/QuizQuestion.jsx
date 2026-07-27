export default function QuizQuestion({ question, options, correctAnswer, selected, onSelect, questionNumber, total }) {
  const hasAnswered = selected !== null && selected !== undefined;

  const optionState = (option) => {
    if (!hasAnswered) return "default";
    if (option === correctAnswer) return "correct";
    if (option === selected) return "incorrect";
    return "muted";
  };

  const stateClasses = {
    default:
      "border-ink/15 hover:border-pine hover:bg-pine/5 dark:border-ink-inverted/15 dark:hover:border-highlight dark:hover:bg-highlight/5",
    correct: "border-pine bg-pine/10 text-pine dark:border-highlight dark:bg-highlight/10 dark:text-highlight",
    incorrect: "border-wrong bg-wrong/10 text-wrong",
    muted: "border-ink/10 opacity-50 dark:border-ink-inverted/10",
  };

  return (
    <fieldset>
      <legend className="mb-1 font-mono text-xs text-ink-soft dark:text-ink-inverted/50">
        Question {questionNumber} of {total}
      </legend>
      <p className="mb-4 font-display text-lg font-semibold text-ink dark:text-ink-inverted">{question}</p>

      <div className="flex flex-col gap-2.5" role="radiogroup" aria-label={question}>
        {options.map((option, i) => {
          const state = optionState(option);
          return (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={selected === option}
              disabled={hasAnswered}
              onClick={() => onSelect(option)}
              className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition disabled:cursor-default ${stateClasses[state]}`}
            >
              <span
                aria-hidden="true"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-current text-xs font-mono"
              >
                {String.fromCharCode(65 + i)}
              </span>
              <span className="text-ink dark:text-ink-inverted">{option}</span>
              {state === "correct" && (
                <span aria-hidden="true" className="ml-auto">
                  ✓
                </span>
              )}
              {state === "incorrect" && (
                <span aria-hidden="true" className="ml-auto">
                  ✕
                </span>
              )}
            </button>
          );
        })}
      </div>

      {hasAnswered && (
        <p role="status" className="mt-3 text-sm font-medium" aria-live="polite">
          {selected === correctAnswer ? (
            <span className="text-pine dark:text-highlight">Correct!</span>
          ) : (
            <span className="text-wrong">
              Not quite. The correct answer is <span className="font-semibold">{correctAnswer}</span>.
            </span>
          )}
        </p>
      )}
    </fieldset>
  );
}
