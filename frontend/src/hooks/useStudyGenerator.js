import { useCallback, useEffect, useRef, useState } from "react";
import { generateStudyMaterial, StudyApiError } from "../services/api.js";
import { sanitizeStudyMaterial } from "../utils/validateStudyMaterial.js";
import { useLocalStorage } from "./useLocalStorage.js";

const SESSION_STORAGE_KEY = "study-assistant:last-session";

const FRIENDLY_MESSAGES = {
  network: "Couldn't reach the server. Check your connection or that the backend is running.",
  timeout: "That took too long. The AI service may be busy - try again.",
  rate_limited: "The AI service is temporarily rate-limiting requests. Please wait a moment and try again.",
  invalid: "Those notes couldn't be turned into study material. Try adding more detail.",
  server: "Something went wrong generating your study material. Please try again.",
  aborted: null, // aborted requests are intentionally silent - a newer one is in flight
};

/**
 * Encapsulates the full "generate study material" flow:
 *  - status: "idle" | "loading" | "success" | "error"
 *  - race-condition safety via AbortController + a monotonic request id,
 *    so an older, slow response can never overwrite a newer one
 *  - persists the last successful session to localStorage and restores it
 *    on mount
 */
export function useStudyGenerator() {
  const [studyMaterial, setStudyMaterial, clearStoredSession] = useLocalStorage(SESSION_STORAGE_KEY, null);
  const [status, setStatus] = useState(studyMaterial ? "success" : "idle");
  const [error, setError] = useState(null);

  const abortControllerRef = useRef(null);
  const latestRequestIdRef = useRef(0);
  const rateLimitedRef = useRef(false);

  // Cancel any in-flight request on unmount to avoid setting state on an
  // unmounted component and to free up the network connection.
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const generate = useCallback(
    async (notes) => {
      if (rateLimitedRef.current) {
        setStatus("error");
        setError(FRIENDLY_MESSAGES.rate_limited);
        return;
      }

      // Cancel whatever request is currently in flight - its response,
      // if it ever arrives, must never overwrite this newer one.
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      const requestId = ++latestRequestIdRef.current;

      setStatus("loading");
      setError(null);

      try {
        const raw = await generateStudyMaterial(notes, controller.signal);

        // A newer request may have started while this one was in flight;
        // if so, silently discard this stale result.
        if (requestId !== latestRequestIdRef.current) return;

        const sanitized = sanitizeStudyMaterial(raw);
        if (!sanitized) {
          setStatus("error");
          setError("The AI response didn't contain usable study material. Please try again.");
          return;
        }

        setStudyMaterial(sanitized);
        setStatus("success");
      } catch (err) {
        if (requestId !== latestRequestIdRef.current) return;

        if (err instanceof StudyApiError) {
          if (err.kind === "aborted") return; // superseded by a newer request; stay quiet
          if (err.kind === "rate_limited") {
            rateLimitedRef.current = true;
          }
          setStatus("error");
          setError(FRIENDLY_MESSAGES[err.kind] || err.message);
          return;
        }

        setStatus("error");
        setError("An unexpected error occurred. Please try again.");
      }
    },
    [setStudyMaterial]
  );

  const reset = useCallback(() => {
    abortControllerRef.current?.abort();
    clearStoredSession();
    rateLimitedRef.current = false;
    setStatus("idle");
    setError(null);
  }, [clearStoredSession]);

  return { studyMaterial, status, error, generate, reset };
}
