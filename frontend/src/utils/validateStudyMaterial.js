/**
 * Even though the backend validates AI output with Zod, the frontend never
 * fully trusts network data either. This is a lightweight, dependency-free
 * re-check before anything is rendered, so a corrupted response can never
 * crash a component.
 */

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function sanitizeFlashcard(card) {
  if (!card || typeof card !== "object") return null;
  if (!isNonEmptyString(card.question) || !isNonEmptyString(card.answer)) return null;
  return { question: card.question.trim(), answer: card.answer.trim() };
}

function sanitizeQuizQuestion(q) {
  if (!q || typeof q !== "object") return null;
  if (!isNonEmptyString(q.question)) return null;
  if (!Array.isArray(q.options) || q.options.length !== 4) return null;
  if (!q.options.every(isNonEmptyString)) return null;
  if (!isNonEmptyString(q.correctAnswer)) return null;
  if (!q.options.includes(q.correctAnswer)) return null;

  return {
    question: q.question.trim(),
    options: q.options.map((o) => o.trim()),
    correctAnswer: q.correctAnswer.trim(),
  };
}

/**
 * Takes whatever the API returned and produces a guaranteed-safe shape
 * to render, dropping any individual malformed cards/questions rather
 * than failing the whole session.
 */
export function sanitizeStudyMaterial(raw) {
  if (!raw || typeof raw !== "object") {
    return null;
  }

  const title = isNonEmptyString(raw.title) ? raw.title.trim() : "Untitled Study Session";
  const summary = isNonEmptyString(raw.summary) ? raw.summary.trim() : "";

  const flashcards = Array.isArray(raw.flashcards) ? raw.flashcards.map(sanitizeFlashcard).filter(Boolean) : [];

  const quiz = Array.isArray(raw.quiz) ? raw.quiz.map(sanitizeQuizQuestion).filter(Boolean) : [];

  if (!summary && flashcards.length === 0 && quiz.length === 0) {
    return null;
  }

  return { title, summary, flashcards, quiz };
}
