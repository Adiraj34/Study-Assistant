import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import generateRoutes from "./routes/generateRoutes.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

const app = express();

// --- CORS ---------------------------------------------------------------
const allowedOrigins = (
  process.env.CLIENT_ORIGIN || "http://localhost:5173"
)
  .split(",")
  .map((origin) => origin.trim());

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.options("*", cors());
// --- Body parsing ---------------------------------------------------------
app.use(express.json({ limit: "1mb" }));

// --- Rate limiting (protects the Gemini quota from abuse/duplicate spam) --
const generateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  limit: 10, // 10 requests per minute per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests. Please wait a moment and try again." },
});
app.use("/api/generate", generateLimiter);

// --- Health check ---------------------------------------------------------
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

// --- Routes ----------------------------------------------------------------
app.use("/api", generateRoutes);

// --- 404 + error handling ---------------------------------------------------
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
