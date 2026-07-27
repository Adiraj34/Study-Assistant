export default function Flashcard({ question, answer, isFlipped, onFlip }) {
  return (
    <div className="perspective mx-auto w-full max-w-md">
      <button
        type="button"
        onClick={onFlip}
        aria-pressed={isFlipped}
        aria-label={isFlipped ? "Showing answer. Press to show question." : "Showing question. Press to show answer."}
        className="preserve-3d relative grid w-full min-h-[16rem] cursor-pointer grid-cols-1 grid-rows-1 rounded-2xl text-left transition-transform duration-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-pine"
        style={{ transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)" }}
      >
        {/* Question face */}
        <div className="backface-hidden col-start-1 row-start-1 flex max-h-[28rem] min-h-[16rem] flex-col justify-between overflow-y-auto rounded-2xl border border-ink/10 bg-paper-card p-6 shadow-card dark:border-ink-inverted/10 dark:bg-chalk-surface dark:shadow-cardDark">
          <span aria-hidden="true" className="absolute left-5 top-5 h-3 w-3 rounded-full border border-ink/20 bg-paper dark:border-ink-inverted/20 dark:bg-chalk" />
          <div className="mt-6 flex flex-1 items-center justify-center text-center">
            <p className="whitespace-pre-line break-words font-display text-lg font-semibold text-ink dark:text-ink-inverted">
              {question}
            </p>
          </div>
          <p className="mt-4 text-center text-xs uppercase tracking-wide text-ink-soft/70 dark:text-ink-inverted/40">
            Tap to reveal answer
          </p>
        </div>

        {/* Answer face */}
        <div className="backface-hidden rotate-y-180 col-start-1 row-start-1 flex max-h-[28rem] min-h-[16rem] flex-col justify-between overflow-y-auto rounded-2xl border border-pine/30 bg-pine/5 p-6 shadow-card dark:border-highlight/30 dark:bg-highlight/5 dark:shadow-cardDark">
          <span aria-hidden="true" className="absolute left-5 top-5 h-3 w-3 rounded-full border border-ink/20 bg-paper dark:border-ink-inverted/20 dark:bg-chalk" />
          <div className="mt-6 flex flex-1 items-center justify-center text-center">
            <p className="whitespace-pre-line break-words text-base leading-relaxed text-ink dark:text-ink-inverted">
              <span className="bg-highlight/60 px-1 dark:bg-highlight/30">{answer}</span>
            </p>
          </div>
          <p className="mt-4 text-center text-xs uppercase tracking-wide text-ink-soft/70 dark:text-ink-inverted/40">
            Tap to see question
          </p>
        </div>
      </button>
    </div>
  );
}