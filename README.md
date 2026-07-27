# Study Assistant

Paste your notes (or just a topic), and get back a structured study set: a
summary, a deck of interactive flashcards, and a scored multiple-choice quiz.
The AI (Google Gemini) is only ever allowed to return JSON — the frontend
never renders raw AI text, and every response is validated before it reaches
a component.

This is **not a chatbot**. It's a single-purpose tool built around one
generation endpoint and a schema that both the backend and frontend enforce.

---

## Features

- **Notes → structured study set** in one request: title, summary,
  flashcards, and a multiple-choice quiz.
- **Interactive flashcards** — flip animation, next/previous, restart,
  progress dots, and left/right arrow-key navigation.
- **Scored quiz** — one question at a time, immediate correct/incorrect
  feedback, final score + percentage, and a "retake wrong answers only" flow.
- **Defense-in-depth against unreliable AI output** — the backend strips
  markdown fences, extracts JSON defensively, and validates with Zod; the
  frontend re-validates and sanitizes again before rendering, and drops
  individual malformed cards/questions instead of failing the whole session.
- **Race-condition safe** — clicking "Generate" repeatedly cannot let an
  older, slower response overwrite a newer one (AbortController + request-id
  guard).
- **Loading / empty / error states** for every failure mode: backend
  offline, network error, timeout, rate limiting, invalid JSON, wrong
  schema, empty AI response, 5xx errors — each with a friendly message and a
  Retry button. The app never crashes.
- **Dark mode** with system-preference detection, persisted to
  `localStorage`, applied before first paint (no flash of the wrong theme).
- **Session persistence** — your last generated study set is restored on
  page refresh.
- **Accessible by default** — semantic HTML, ARIA roles for tabs/radios/live
  regions, full keyboard navigation, visible focus rings, and
  `prefers-reduced-motion` support.
- **Responsive** from 320px mobile up through desktop.

### Screenshots

> _Add screenshots here before submitting:_
> - `docs/screenshot-empty.png` — empty state
> - `docs/screenshot-summary.png` — summary tab
> - `docs/screenshot-flashcard.png` — flashcard flipped to the answer side
> - `docs/screenshot-quiz.png` — quiz question with feedback
> - `docs/screenshot-results.png` — quiz results screen
> - `docs/screenshot-dark.png` — dark mode

---

## Architecture

```
Browser (React)
   │  POST /api/generate { notes }
   ▼
Express API
   │  builds a strict "return JSON only" prompt
   ▼
Gemini API
   │  raw text response (ideally pure JSON, sometimes not)
   ▼
Backend: strip markdown → extract JSON → parse → validate (Zod)
   │  200 { title, summary, flashcards, quiz }  OR  4xx/5xx { error }
   ▼
Frontend: re-validate/sanitize → render Summary / Flashcards / Quiz tabs
```

Each layer assumes the layer before it can fail or lie to it:

- The **backend** never trusts Gemini's raw text — it strips code fences,
  extracts the first balanced `{...}` block, parses it, and validates the
  result against a Zod schema before it will ever send a `200`.
- The **frontend** never trusts the network response either — a second,
  dependency-free sanitation pass drops any individual flashcard or quiz
  question that doesn't match the expected shape, so one bad item can't
  break the whole study set.

## Folder structure

```
study-assistant/
├── backend/
│   ├── controllers/       # request orchestration (generateController.js)
│   ├── routes/             # Express route definitions
│   ├── services/           # Gemini API wrapper (geminiService.js)
│   ├── middleware/         # centralized error handling, 404s
│   ├── schemas/             # Zod schemas (request + AI response)
│   ├── utils/               # defensive JSON extraction
│   ├── app.js               # Express app: middleware, CORS, rate limiting, routes
│   └── server.js            # entrypoint, loads .env, starts listening
└── frontend/
    └── src/
        ├── components/      # small, reusable UI pieces
        ├── pages/           # HomePage composes everything together
        ├── hooks/           # useStudyGenerator, useDarkMode, useLocalStorage
        ├── services/        # api.js — the only place axios is used
        ├── utils/           # client-side response sanitization
        └── index.css        # Tailwind + a few custom utilities
```

---

## Installation

Requires Node.js 18+.

```bash
git clone <this-repo>
cd study-assistant
```

### Environment variables

**Backend** — copy `backend/.env.example` to `backend/.env` and fill in your key:

```bash
cd backend
cp .env.example .env
```

| Variable | Description | Default |
|---|---|---|
| `GEMINI_API_KEY` | Your Google Gemini API key ([get one here](https://aistudio.google.com/app/apikey)) | _required_ |
| `GEMINI_MODEL` | Gemini model name | `gemini-1.5-flash` |
| `PORT` | Port the backend listens on | `5000` |
| `CLIENT_ORIGIN` | Comma-separated allowed CORS origins | `http://localhost:5173` |

**Frontend** — copy `frontend/.env.example` to `frontend/.env` if your backend
isn't on the default URL:

```bash
cd frontend
cp .env.example .env
```

| Variable | Description | Default |
|---|---|---|
| `VITE_API_BASE_URL` | Backend base URL | `http://localhost:5000` |

### Running the backend

```bash
cd backend
npm install
npm run dev      # or: npm start
```

The API starts on `http://localhost:5000`. Health check: `GET /api/health`.

### Running the frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

---

## AI prompt used

The backend sends Gemini a system instruction that pins down the exact
output contract (see `backend/services/geminiService.js`):

- Return **only** valid JSON — no markdown, no code fences, no commentary.
- Match the schema exactly: `title`, `summary`, `flashcards[]`,
  `quiz[]` (each quiz question has exactly 4 `options` and a
  `correctAnswer` that must equal one of them).
- Generate 6–10 flashcards and 5–8 quiz questions when the input supports it.
- If generation isn't possible, return `{"error": "Unable to generate"}`
  instead of inventing content.

Gemini's `responseMimeType: "application/json"` generation config is also
set as a first line of defense, on top of the prompt instruction.

## AI usage note

This assignment (and the resulting codebase) was produced with AI
assistance across the prompt design, backend defensive-parsing logic, and
frontend component structure. All generated code was reviewed and tested
locally, including exercising the JSON-extraction fallback paths against
deliberately malformed inputs and manually verifying the backend's error
responses for missing API keys, invalid request bodies, and short input.

## Failure handling strategy

| Failure | Where it's caught | User sees |
|---|---|---|
| Gemini wraps JSON in ` ```json ` fences | `utils/jsonExtractor.js` strips fences before parsing | Nothing — handled silently |
| Gemini adds prose before/after the JSON | `extractFirstJsonObject` pulls the first balanced `{...}` block | Nothing — handled silently |
| Gemini returns invalid JSON entirely | `safeParseAiJson` returns `success: false` | 502 "response that could not be understood" + Retry |
| Gemini returns valid JSON with missing/wrong fields | Zod schema validation in the controller | 502 with the specific field errors + Retry |
| Gemini returns `{"error": "..."}` | `aiErrorSchema` check before the main schema | 422 "couldn't generate from these notes" + Retry |
| Gemini returns empty `flashcards`/`quiz` | Explicit post-validation check | 422 "couldn't generate flashcards or quiz" + Retry |
| Missing `GEMINI_API_KEY` | Checked before calling the SDK | 500 "server not configured" + Retry |
| Gemini rate limit / quota | Error code mapping in `geminiService.js` | 429 "too many requests" + Retry |
| Backend unreachable / offline | Axios throws with no `err.response` | "Couldn't reach the server" + Retry |
| Request timeout (30s) | Axios `timeout` config | "That took too long" + Retry |
| Stale/duplicate requests (double-click Generate) | `AbortController` + monotonic request-id in `useStudyGenerator` | Only the newest response is ever applied |
| Malformed data slips past the backend anyway | `sanitizeStudyMaterial` on the frontend drops bad items | Session still renders with the valid items only |
| Any unexpected server exception | Express `errorHandler` middleware | 500 generic message, never a stack trace or crash |

## Assumptions

- A Gemini API key is available and has quota; the app degrades gracefully
  (clear error message) if not, rather than failing to start.
- "Notes" can be anything from raw pasted text to a one-line topic — the
  only hard constraint is a 10–20,000 character range.
- One study session is kept in memory/localStorage at a time; generating a
  new one replaces the last.

## Known limitations

- No user accounts — sessions are per-browser via `localStorage`, not
  synced across devices.
- No persistence of quiz history over time (only the current session's
  results are shown).
- Rate limiting is IP-based and in-memory, so it resets on server restart
  and won't work correctly behind multiple backend instances without a
  shared store.
- Long notes (tens of thousands of characters) are truncated by the
  20,000-character request limit rather than chunked/summarized in stages.

## Future improvements

- Export a study set to PDF or Anki-compatible flashcard format.
- Support file uploads (PDF/DOCX) as the notes source.
- Spaced-repetition scheduling across multiple sessions.
- Difficulty levels for generated quizzes.
- Streaming the AI response so the summary appears before flashcards/quiz
  finish generating.

## Time spent

Approximately 8 hours.
