import { useMemo, useState } from "react";
import QuizQuestion from "./QuizQuestion.jsx";
import QuizResults from "./QuizResults.jsx";

export default function Quiz({ questions: allQuestions }) {
  const [activeQuestions, setActiveQuestions] = useState(allQuestions);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isComplete, setIsComplete] = useState(false);

  const total = activeQuestions.length;
  const current = activeQuestions[index];
  const selected = answers[index] ?? null;

  const handleSelect = (option) => {
    if (selected !== null) return; // already answered - lock the choice
    setAnswers((prev) => ({ ...prev, [index]: option }));
  };

  const handleNext = () => {
    if (index + 1 < total) {
      setIndex((i) => i + 1);
    } else {
      setIsComplete(true);
    }
  };

  const restart = (questions) => {
    setActiveQuestions(questions);
    setIndex(0);
    setAnswers({});
    setIsComplete(false);
  };

  const wrongQuestions = useMemo(
    () => activeQuestions.filter((q, i) => answers[i] !== q.correctAnswer),
    [activeQuestions, answers]
  );

  if (allQuestions.length === 0) {
    return (
      <div id="panel-quiz" role="tabpanel" aria-labelledby="tab-quiz" className="py-12 text-center text-sm text-ink-soft dark:text-ink-inverted/60">
        No quiz questions were generated for this session.
      </div>
    );
  }

  return (
    <div
      id="panel-quiz"
      role="tabpanel"
      aria-labelledby="tab-quiz"
      className="animate-fadeIn rounded-b-2xl rounded-tr-2xl border border-ink/10 bg-paper-card p-6 shadow-card dark:border-ink-inverted/10 dark:bg-chalk-surface dark:shadow-cardDark"
    >
      {isComplete ? (
        <QuizResults
          questions={activeQuestions}
          answers={answers}
          onRetakeAll={() => restart(allQuestions)}
          onRetakeWrong={() => restart(wrongQuestions)}
        />
      ) : (
        <>
          <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-ink/10 dark:bg-ink-inverted/10" aria-hidden="true">
            <div
              className="h-full rounded-full bg-pine transition-all duration-300 dark:bg-highlight"
              style={{ width: `${((index + (selected !== null ? 1 : 0)) / total) * 100}%` }}
            />
          </div>

          <QuizQuestion
            question={current.question}
            options={current.options}
            correctAnswer={current.correctAnswer}
            selected={selected}
            onSelect={handleSelect}
            questionNumber={index + 1}
            total={total}
          />

          {selected !== null && (
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="rounded-full bg-pine px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-pine-dark"
              >
                {index + 1 === total ? "See results" : "Next question →"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
