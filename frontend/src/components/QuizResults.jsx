export default function QuizResults({ questions, answers, onRetakeAll, onRetakeWrong }) {
  const total = questions.length;
  const correctCount = questions.reduce((sum, q, i) => (answers[i] === q.correctAnswer ? sum + 1 : sum), 0);
  const percentage = Math.round((correctCount / total) * 100);
  const wrongCount = total - correctCount;

  return (
    <div className="animate-popIn text-center">
      <p className="font-display text-4xl font-bold text-ink dark:text-ink-inverted">{percentage}%</p>
      <p className="mt-1 text-sm text-ink-soft dark:text-ink-inverted/60">
        {correctCount} of {total} correct
      </p>

      <div className="mx-auto mt-6 max-w-sm divide-y divide-ink/10 rounded-xl border border-ink/10 text-left text-sm dark:divide-ink-inverted/10 dark:border-ink-inverted/10">
        {questions.map((q, i) => {
          const isCorrect = answers[i] === q.correctAnswer;
          return (
            <div key={i} className="flex items-start gap-3 px-4 py-3">
              <span aria-hidden="true" className={isCorrect ? "text-pine dark:text-highlight" : "text-wrong"}>
                {isCorrect ? "✓" : "✕"}
              </span>
              <div>
                <p className="text-ink dark:text-ink-inverted">{q.question}</p>
                {!isCorrect && (
                  <p className="mt-1 text-xs text-ink-soft dark:text-ink-inverted/50">
                    Your answer: {answers[i] ?? "skipped"} &middot; Correct: {q.correctAnswer}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onRetakeAll}
          className="rounded-full bg-pine px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-pine-dark"
        >
          Retake quiz
        </button>
        {wrongCount > 0 && (
          <button
            type="button"
            onClick={onRetakeWrong}
            className="rounded-full border border-ink/15 px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-ink/5 dark:border-ink-inverted/15 dark:text-ink-inverted dark:hover:bg-ink-inverted/10"
          >
            Retake wrong answers ({wrongCount})
          </button>
        )}
      </div>
    </div>
  );
}
