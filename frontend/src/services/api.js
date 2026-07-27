import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5050";
const REQUEST_TIMEOUT_MS = 30000;

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: REQUEST_TIMEOUT_MS,
  headers: { "Content-Type": "application/json" },
});

/**
 * A small typed error thrown by generateStudyMaterial so callers can
 * branch on a stable `kind` instead of parsing axios internals.
 */
export class StudyApiError extends Error {
  constructor(message, kind) {
    super(message);
    this.name = "StudyApiError";
    this.kind = kind; // "network" | "timeout" | "rate_limited" | "server" | "invalid" | "aborted"
  }
}

/**
 * Sends notes to the backend and returns the structured study material.
 *
 * @param {string} notes
 * @param {AbortSignal} [signal] - lets callers cancel stale in-flight requests
 * @returns {Promise<{title: string, summary: string, flashcards: Array, quiz: Array}>}
 */
export async function generateStudyMaterial(notes, signal) {
  try {
    const response = await apiClient.post("/api/generate", { notes }, { signal });
    return response.data;
  } catch (err) {
    if (axios.isCancel(err) || err.code === "ERR_CANCELED") {
      throw new StudyApiError("Request was cancelled", "aborted");
    }
    if (err.code === "ECONNABORTED") {
      throw new StudyApiError("The request took too long. Please try again.", "timeout");
    }
    if (!err.response) {
      throw new StudyApiError(
        "Couldn't reach the server. Check your connection or that the backend is running.",
        "network"
      );
    }

    const status = err.response.status;
    const serverMessage = err.response.data?.error;

    if (status === 429) {
      throw new StudyApiError(serverMessage || "Too many requests. Please wait a moment.", "rate_limited");
    }
    if (status === 400 || status === 422) {
      throw new StudyApiError(serverMessage || "That input couldn't be turned into study material.", "invalid");
    }
    if (status >= 500) {
      throw new StudyApiError(serverMessage || "The server ran into a problem. Please try again.", "server");
    }

    throw new StudyApiError(serverMessage || "Something unexpected happened.", "server");
  }
}
