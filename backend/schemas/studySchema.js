import { z } from "zod";

/**
 * Schema for a single flashcard.
 * Both question and answer must be non-empty strings.
 */
const flashcardSchema = z.object({
  question: z.string().trim().min(1, "Flashcard question cannot be empty"),
  answer: z.string().trim().min(1, "Flashcard answer cannot be empty"),
});

/**
 * Schema for a single quiz question.
 * Exactly 4 options are required, and correctAnswer must be one of them.
 * We use a superRefine (instead of a plain object) so we can cross-check
 * correctAnswer against the options array in one place.
 */
const quizQuestionSchema = z
  .object({
    question: z.string().trim().min(1, "Quiz question cannot be empty"),
    options: z
      .array(z.string().trim().min(1, "Option cannot be empty"))
      .length(4, "Each quiz question must have exactly 4 options"),
    correctAnswer: z.string().trim().min(1, "correctAnswer cannot be empty"),
  })
  .superRefine((data, ctx) => {
    if (!data.options.includes(data.correctAnswer)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "correctAnswer must match one of the provided options",
        path: ["correctAnswer"],
      });
    }
  });

/**
 * Top-level schema for the full study-material payload Gemini must return.
 * flashcards/quiz are allowed to be empty arrays (Gemini may occasionally
 * return fewer items) but must always be present and be arrays.
 */
export const studyMaterialSchema = z.object({
  title: z.string().trim().min(1, "title cannot be empty"),
  summary: z.string().trim().min(1, "summary cannot be empty"),
  flashcards: z.array(flashcardSchema).default([]),
  quiz: z.array(quizQuestionSchema).default([]),
});

/**
 * Schema for the explicit failure shape the prompt asks Gemini to return
 * when it cannot generate study material at all.
 */
export const aiErrorSchema = z.object({
  error: z.string().trim().min(1),
});

/**
 * Schema for the incoming request body of POST /api/generate.
 */
export const generateRequestSchema = z.object({
  notes: z
    .string()
    .trim()
    .min(10, "Please provide at least 10 characters of notes")
    .max(20000, "Notes must be under 20,000 characters"),
});
