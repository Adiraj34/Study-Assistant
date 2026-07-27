import { useCallback, useEffect, useState } from "react";
import Flashcard from "./Flashcard.jsx";

export default function Flashcards({ cards }) {
  const [index, setIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const total = cards.length;
  const current = cards[index];

  const goNext = useCallback(() => {
    setIsFlipped(false);
    setIndex((i) => Math.min(i + 1, total - 1));
  }, [total]);

  const goPrev = useCallback(() => {
    setIsFlipped(false);
    setIndex((i) => Math.max(i - 1, 0));
  }, []);

  const restart = () => {
    setIsFlipped(false);
    setIndex(0);
  };

  // Keyboard navigation: left/right arrows move between cards, space/enter flips.
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goNext, goPrev]);

  if (total === 0) {
    return (
      <div id="panel-flashcards" role="tabpanel" aria-labelledby="tab-flashcards" className="py-12 text-center text-sm text-ink-soft dark:text-ink-inverted/60">
        No flashcards were generated for this session.
      </div>
    );
  }

  return (
    <div
      id="panel-flashcards"
      role="tabpanel"
      aria-labelledby="tab-flashcards"
      className="animate-fadeIn rounded-b-2xl rounded-tr-2xl border border-ink/10 bg-paper-card p-6 shadow-card dark:border-ink-inverted/10 dark:bg-chalk-surface dark:shadow-cardDark"
    >
      <div className="mb-5 flex items-center justify-between">
        <p className="font-mono text-xs text-ink-soft dark:text-ink-inverted/50" aria-live="polite">
          Card {index + 1} of {total}
        </p>
        <button
          type="button"
          onClick={restart}
          className="text-xs font-medium text-pine underline-offset-2 hover:underline dark:text-highlight"
        >
          Restart
        </button>
      </div>

      {/* Progress dots */}
      <div className="mb-6 flex items-center gap-1.5" aria-hidden="true">
        {cards.map((_, i) => (
          <span
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              i === index ? "bg-pine dark:bg-highlight" : i < index ? "bg-pine/40 dark:bg-highlight/40" : "bg-ink/10 dark:bg-ink-inverted/15"
            }`}
          />
        ))}
      </div>

      <Flashcard question={current.question} answer={current.answer} isFlipped={isFlipped} onFlip={() => setIsFlipped((f) => !f)} />

      <div className="mt-6 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={goPrev}
          disabled={index === 0}
          aria-label="Previous flashcard"
          className="rounded-full border border-ink/15 px-4 py-2 text-sm font-medium text-ink transition hover:bg-ink/5 disabled:cursor-not-allowed disabled:opacity-30 dark:border-ink-inverted/15 dark:text-ink-inverted dark:hover:bg-ink-inverted/10"
        >
          ← Previous
        </button>
        <button
          type="button"
          onClick={goNext}
          disabled={index === total - 1}
          aria-label="Next flashcard"
          className="rounded-full bg-pine px-4 py-2 text-sm font-medium text-white transition hover:bg-pine-dark disabled:cursor-not-allowed disabled:opacity-30"
        >
          Next →
        </button>
      </div>
      <p className="mt-3 text-center text-[11px] text-ink-soft/70 dark:text-ink-inverted/40">
        Use the arrow keys to navigate, click the card to flip it.
      </p>
    </div>
  );
}
