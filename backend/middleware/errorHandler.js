/**
 * Catches any error thrown/passed to next() in route handlers and returns
 * a consistent JSON error shape instead of letting Express crash or leak
 * a stack trace to the client.
 */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  console.error("Unhandled error:", err);

  if (res.headersSent) {
    return;
  }

  // Malformed JSON body sent by the client (express.json() throws a SyntaxError)
  if (err.type === "entity.parse.failed" || err instanceof SyntaxError) {
    return res.status(400).json({ error: "Request body must be valid JSON" });
  }

  res.status(500).json({ error: "Something went wrong on the server. Please try again." });
}

/**
 * Catches requests to routes that don't exist.
 */
export function notFoundHandler(req, res) {
  res.status(404).json({ error: `No route found for ${req.method} ${req.originalUrl}` });
}
