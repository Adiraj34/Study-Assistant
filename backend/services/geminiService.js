import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY;
const configuredModelName = process.env.GEMINI_MODEL?.trim();

let genAI = null;
if (apiKey) {
  genAI = new GoogleGenerativeAI(apiKey);
}

export function getModelCandidates(preferredModel = configuredModelName) {
  const candidates = [];

  if (preferredModel) {
    candidates.push(preferredModel);
  }

  const fallbackModels = ["gemini-2.0-flash", "gemini-2.0-flash-lite"];
  for (const model of fallbackModels) {
    if (!candidates.includes(model)) {
      candidates.push(model);
    }
  }

  return candidates;
}

const SYSTEM_INSTRUCTION = `You are a study-material generator. You convert study notes or topics into structured JSON only.

Rules you must always follow:
- Return ONLY valid JSON. No markdown. No code fences. No explanations. No extra text before or after the JSON.
- Match this exact schema:
{
  "title": "string",
  "summary": "string",
  "flashcards": [
    { "question": "string", "answer": "string" }
  ],
  "quiz": [
    { "question": "string", "options": ["string", "string", "string", "string"], "correctAnswer": "string" }
  ]
}
- Generate between 6 and 10 flashcards and between 5 and 8 quiz questions whenever the input material supports it.
- Every quiz question must have exactly 4 options, and "correctAnswer" must be an exact copy of one of those 4 options.
- The "summary" should be 3-6 sentences capturing the core ideas.
- If you cannot generate study material from the input (e.g. it is empty, nonsensical, or not study-related), return exactly: {"error": "Unable to generate"}
- Never wrap the JSON in backticks or add the word "json" before it.`;

/**
 * Calls Gemini with the user's notes and returns the raw text response.
 * Throws a descriptive Error on network/API failure so the controller
 * can translate it into the right HTTP status code.
 *
 * @param {string} notes
 * @returns {Promise<string>} raw text response from Gemini
 */
export async function generateStudyMaterialFromNotes(notes) {
  if (!genAI) {
    const err = new Error("GEMINI_API_KEY is not configured on the server");
    err.code = "MISSING_API_KEY";
    throw err;
  }

  const prompt = `Generate study material (title, summary, flashcards, quiz) from the following notes:\n\n${notes}`;

  let lastError = null;

  for (const modelName of getModelCandidates()) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        systemInstruction: SYSTEM_INSTRUCTION,
        generationConfig: {
          temperature: 0.4,
          responseMimeType: "application/json",
        },
      });

      const result = await model.generateContent(prompt);
      return result.response.text();
    } catch (err) {
      lastError = err;
      const status = err?.status;
      const message = err?.message || "";
      const isModelNotFound = status === 404 || /models\/.* is not found|not found for API version/i.test(message);
      const isQuotaExceeded = status === 429 || /quota|rate limit/i.test(message);

      if (!isModelNotFound && !isQuotaExceeded) {
        throw normalizeGeminiError(err);
      }
    }
  }

  throw normalizeGeminiError(lastError || new Error("Gemini request failed"));

  function normalizeGeminiError(err) {
    // Normalize a few common Gemini SDK failure modes so the controller
    // can map them to sensible HTTP status codes.
    const wrapped = new Error(err.message || "Gemini request failed");
    if (err.status === 429 || /rate.?limit/i.test(err.message || "")) {
      wrapped.code = "RATE_LIMITED";
    } else if (err.status === 401 || err.status === 403) {
      wrapped.code = "AUTH_ERROR";
    } else if (/timeout/i.test(err.message || "")) {
      wrapped.code = "TIMEOUT";
    } else {
      wrapped.code = "UPSTREAM_ERROR";
    }
    throw wrapped;
  }
}
