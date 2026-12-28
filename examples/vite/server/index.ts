import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import path from "node:path";
import { Index } from "@upstash/vector";
import express, { type NextFunction, type Request, type Response } from "express";

const url = process.env.UPSTASH_VECTOR_REST_URL;
const token = process.env.UPSTASH_VECTOR_REST_TOKEN;
if (!url || !token) {
  console.error("Set UPSTASH_VECTOR_REST_URL and UPSTASH_VECTOR_REST_TOKEN in .env (see .env.example).");
  process.exit(1);
}

// The index has an embedding model, so we send text instead of vectors
const index = new Index({ url, token });

const MAX_LENGTH = 500;
const isValidText = (value: unknown): value is string =>
  typeof value === "string" && value.trim() !== "" && value.length <= MAX_LENGTH;

const app = express();

app.post("/api/notes", express.json(), async (req, res) => {
  const text: unknown = req.body?.text;
  if (!isValidText(text)) {
    res.status(400).json({ error: `text must have 1 to ${MAX_LENGTH} characters` });
    return;
  }

  const id = randomUUID();
  await index.upsert({ id, data: text });
  res.status(201).json({ id });
});

app.get("/api/search", async (req, res) => {
  const query = req.query.q;
  if (!isValidText(query)) {
    res.status(400).json({ error: `q must have 1 to ${MAX_LENGTH} characters` });
    return;
  }

  const matches = await index.query({ data: query, topK: 3, includeData: true });
  res.json({ results: matches.map(({ id, score, data }) => ({ id, score, text: data })) });
});

app.use("/api", (_req, res) => {
  res.status(404).json({ error: "Not found" });
});

// After `npm run build`, this server also serves the built Vite app
const dist = path.join(import.meta.dirname, "../dist");
if (existsSync(dist)) {
  app.use(express.static(dist));
}

app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  // express.json() rejects a malformed body with a 4xx status
  const status = (error as { status?: number }).status ?? 500;
  if (status >= 500) console.error(error);
  res.status(status).json({ error: status >= 500 ? "Internal server error" : "Invalid request" });
});

const port = Number(process.env.PORT ?? 3001);
const server = app.listen(port, (error) => {
  if (error) throw error;
  console.log(`API listening on http://localhost:${port}`);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, () => server.close());
}
