import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { analyzeSong } from "./services/analyzer.js";
import { getSourceRegistry } from "./services/sourceRegistry.js";

const requestSchema = z.object({
  song: z.string().trim().min(1).max(200),
  artist: z.string().trim().min(1).max(200),
  lyrics: z.string().max(30000).optional(),
  language: z.string().trim().min(2).max(40).optional(),
  includeVideoCheck: z.boolean().optional().default(true)
}).strict();

export function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.use(helmet());
  app.use(cors({
    origin: process.env.CORS_ORIGIN
      ? process.env.CORS_ORIGIN.split(",").map(v => v.trim())
      : false
  }));
  app.use(express.json({ limit: "40kb" }));
  app.use(rateLimit({
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 60000),
    limit: Number(process.env.RATE_LIMIT_MAX || 30),
    standardHeaders: "draft-7",
    legacyHeaders: false
  }));

  app.get("/", (_req, res) => res.json({
    name: "LYRIC-RATE API",
    version: "3.0.0",
    status: "ready",
    docs: "/api/v1"
  }));

  app.get("/api/v1", (_req, res) => res.json({
    name: "LYRIC-RATE v3.0",
    endpoints: {
      health: "GET /api/v1/health",
      analyze: "POST /api/v1/analyze",
      sources: "GET /api/v1/sources"
    },
    important: "Content analysis is an estimate, not an official age classification."
  }));

  app.get("/api/v1/health", (_req, res) => res.json({
    ok: true,
    service: "lyric-rate-api",
    version: "3.0.0"
  }));

  app.get("/api/v1/sources", (_req, res) => res.json({
    sources: getSourceRegistry(),
    note: "These are starting points for manual verification. This API does not claim to have checked a source live."
  }));

  app.post("/api/v1/analyze", (req, res) => {
    const parsed = requestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: "INVALID_REQUEST",
        message: "Please provide a song and artist. Optional lyrics must be supplied by the user.",
        details: parsed.error.issues.map(i => ({ field: i.path.join("."), message: i.message }))
      });
    }
    return res.json(analyzeSong(parsed.data));
  });

  app.use((req, res) => res.status(404).json({
    error: "NOT_FOUND",
    message: `No route for ${req.method} ${req.path}`
  }));

  app.use((err, _req, res, _next) => {
    console.error("Unhandled API error:", err?.message || err);
    res.status(500).json({
      error: "INTERNAL_ERROR",
      message: "The server could not complete the request."
    });
  });

  return app;
}
