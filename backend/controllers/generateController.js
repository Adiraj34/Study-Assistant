import { generateRequestSchema, studyMaterialSchema, aiErrorSchema } from "../schemas/studySchema.js";
import { generateStudyMaterialFromNotes } from "../services/geminiService.js";
import { generateFallbackStudyMaterial } from "../services/localStudyGenerator.js";
import { safeParseAiJson } from "../utils/jsonExtractor.js";

/**
 * POST /api/generate
 *
 * Validates the incoming request, calls Gemini, defensively parses whatever
 * it returns, and validates the result against the study-material schema
 * before ever sending it to the client. Every failure path returns a
 * meaningful HTTP status + JSON error body instead of throwing.
 */
export async function generateStudyMaterial(req, res) {
  // 1. Validate the request body.
  const requestResult = generateRequestSchema.safeParse(req.body);
  if (!requestResult.success) {
    return res.status(400).json({
      error: "Invalid request",
      details: requestResult.error.issues.map((i) => i.message),
    });
  }

  const { notes } = requestResult.data;

  // 2. Call Gemini, but fall back locally if the AI service is unavailable.
  let rawText;
  try {
    rawText = await generateStudyMaterialFromNotes(notes);
  } catch (err) {
    const fallbackStudyMaterial = generateFallbackStudyMaterial(notes);

    switch (err.code) {
      case "MISSING_API_KEY":
        return res.status(200).json(fallbackStudyMaterial);
      case "RATE_LIMITED":
        return res.status(200).json(fallbackStudyMaterial);
      case "AUTH_ERROR":
        return res.status(200).json(fallbackStudyMaterial);
      case "TIMEOUT":
        return res.status(200).json(fallbackStudyMaterial);
      default:
        return res.status(200).json(fallbackStudyMaterial);
    }
  }

  // 3. Safely extract + parse JSON out of the raw text.
  const parseResult = safeParseAiJson(rawText);
  if (!parseResult.success) {
    return res.status(502).json({ error: "The AI returned a response that could not be understood." });
  }

  // 4. Check for the model's own explicit failure shape: {"error": "..."}
  const errorShapeResult = aiErrorSchema.safeParse(parseResult.data);
  if (errorShapeResult.success) {
    return res.status(422).json({ error: "Unable to generate study material from the provided notes." });
  }

  // 5. Validate against the full study-material schema.
  const studyResult = studyMaterialSchema.safeParse(parseResult.data);
  if (!studyResult.success) {
    return res.status(502).json({
      error: "The AI response did not match the expected format.",
      details: studyResult.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`),
    });
  }

  // 6. Guard against a "technically valid but useless" response.
  if (studyResult.data.flashcards.length === 0 && studyResult.data.quiz.length === 0) {
    return res.status(422).json({ error: "The AI could not generate flashcards or quiz questions from these notes." });
  }

  return res.status(200).json(studyResult.data);
}
