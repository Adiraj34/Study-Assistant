import "dotenv/config";
import app from "./app.js";

const PORT = process.env.PORT || 5050;

if (!process.env.GEMINI_API_KEY) {
  console.warn(
    "[warning] GEMINI_API_KEY is not set. Requests to /api/generate will fail until it is configured in backend/.env"
  );
}

app.listen(PORT, () => {
  console.log(`Study Assistant API listening on http://localhost:${PORT}`);
});
