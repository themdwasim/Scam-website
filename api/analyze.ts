import type { IncomingMessage, ServerResponse } from "node:http";
import { handleAnalyzeRequest } from "../src/lib/analyzeHandler.ts";

interface VercelLikeRequest extends IncomingMessage {
  body?: unknown;
}

interface VercelLikeResponse extends ServerResponse {
  status?: (code: number) => VercelLikeResponse;
  json?: (payload: unknown) => void;
}

async function readJsonBody(req: VercelLikeRequest): Promise<unknown> {
  if (req.body !== undefined) {
    return req.body;
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString("utf8");
  if (!raw) {
    return {};
  }
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return {};
  }
}

export default async function handler(
  req: VercelLikeRequest,
  res: VercelLikeResponse
): Promise<void> {
  if (req.method !== "POST") {
    res.statusCode = 405;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ error: "Method not allowed" }));
    return;
  }

  const forwarded = req.headers["x-forwarded-for"];
  const clientIp =
    typeof forwarded === "string"
      ? forwarded.split(",")[0].trim()
      : req.socket?.remoteAddress ?? "unknown";

  const body = await readJsonBody(req);
  const outcome = await handleAnalyzeRequest(body, clientIp);

  res.statusCode = outcome.status;
  res.setHeader("Content-Type", "application/json");
  if (outcome.headers) {
    for (const [key, value] of Object.entries(outcome.headers)) {
      res.setHeader(key, value);
    }
  }
  res.end(JSON.stringify(outcome.body));
}
