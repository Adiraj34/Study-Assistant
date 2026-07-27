/**
 * Gemini is instructed to return raw JSON only, but in practice it can still
 * wrap the payload in markdown code fences, prepend an explanation, or add
 * trailing commentary. This module defensively extracts and parses whatever
 * JSON object it can find, without ever throwing on malformed input.
 */

/**
 * Strips common markdown code-fence wrappers ( ```json ... ``` or ``` ... ``` )
 * from a string, if present.
 */
function stripCodeFences(text) {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  return fenced ? fenced[1] : text;
}

/**
 * Finds the first balanced {...} block in a string. This lets us recover
 * a JSON object even if the model added stray prose before/after it.
 */
function extractFirstJsonObject(text) {
  const start = text.indexOf("{");
  if (start === -1) return null;

  let depth = 0;
  let inString = false;
  let escapeNext = false;

  for (let i = start; i < text.length; i++) {
    const char = text[i];

    if (escapeNext) {
      escapeNext = false;
      continue;
    }
    if (char === "\\") {
      escapeNext = true;
      continue;
    }
    if (char === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;

    if (char === "{") depth++;
    if (char === "}") {
      depth--;
      if (depth === 0) {
        return text.slice(start, i + 1);
      }
    }
  }

  return null; // no balanced object found
}

/**
 * Attempts to turn a raw LLM text response into a parsed JS object.
 *
 * @param {string} rawText - the raw text content returned by Gemini
 * @returns {{ success: true, data: object } | { success: false, error: string }}
 */
export function safeParseAiJson(rawText) {
  if (typeof rawText !== "string" || rawText.trim().length === 0) {
    return { success: false, error: "Empty response from AI model" };
  }

  const withoutFences = stripCodeFences(rawText.trim());

  // First, try parsing directly (the happy path: Gemini returned pure JSON).
  try {
    const parsed = JSON.parse(withoutFences);
    return { success: true, data: parsed };
  } catch {
    // fall through to extraction strategy below
  }

  // Fallback: pull out the first balanced JSON object we can find.
  const extracted = extractFirstJsonObject(withoutFences);
  if (!extracted) {
    return { success: false, error: "No JSON object found in AI response" };
  }

  try {
    const parsed = JSON.parse(extracted);
    return { success: true, data: parsed };
  } catch (err) {
    return { success: false, error: `Failed to parse extracted JSON: ${err.message}` };
  }
}
