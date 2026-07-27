function splitIntoSentences(text) {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
}

function summarizeNotes(notes) {
  const sentences = splitIntoSentences(notes);
  const keyPoints = sentences.slice(0, 3).join(" ");
  return keyPoints.length > 220 ? `${keyPoints.slice(0, 217)}...` : keyPoints;
}

function buildFlashcards(notes) {
  const sentences = splitIntoSentences(notes);
  const concepts = sentences
    .map((sentence) => sentence.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .slice(0, 8);

  return concepts.map((concept, index) => ({
    question: `What is the main idea of: ${concept}`,
    answer: concept,
  }));
}

function buildQuiz(notes) {
  const sentences = splitIntoSentences(notes);
  const concepts = sentences.filter(Boolean).slice(0, 6);

  return concepts.map((concept, index) => ({
    question: `Which statement best describes ${concept.slice(0, 40)}${concept.length > 40 ? "..." : ""}?`,
    options: [
      `${concept} (primary idea)`,
      `A related but less central idea about ${concept.slice(0, 20)}`,
      `An unrelated statement`,
      `A summary of the opposite concept`,
    ],
    correctAnswer: `${concept} (primary idea)`,
  }));
}

export function generateFallbackStudyMaterial(notes) {
  const cleanedNotes = (notes || "").trim();
  const title = cleanedNotes ? "Study Set from Notes" : "Study Set";
  const summary = summarizeNotes(cleanedNotes || "These notes describe a core topic and should be reviewed carefully.");

  return {
    title,
    summary,
    flashcards: buildFlashcards(cleanedNotes || summary),
    quiz: buildQuiz(cleanedNotes || summary),
  };
}
