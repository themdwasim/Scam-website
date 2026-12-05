import "dotenv/config";
import express from "express";
import fs from "fs";
import http from "node:http";
import path from "path";
import { fileURLToPath } from "url";
import { handleAnalyzeRequest } from "./src/lib/analyzeHandler.ts";
import { handleComplaintRequest } from "./src/lib/complaintHandler.ts";
import { handleLinkCheckRequest } from "./src/lib/linkCheckHandler.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === "production";

function extractClientIp(req: express.Request): string {
  const forwardedFor = req.headers["x-forwarded-for"];
  const firstIp = Array.isArray(forwardedFor)
    ? forwardedFor[0]
    : typeof forwardedFor === "string"
    ? forwardedFor.split(",")[0]
    : undefined;
  return (firstIp || req.ip || "unknown").trim();
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.set("trust proxy", 1);

  app.post("/api/analyze", express.json({ limit: "6mb" }), async (req, res) => {
    const outcome = await handleAnalyzeRequest(req.body, extractClientIp(req));
    if (outcome.headers) {
      for (const [key, value] of Object.entries(outcome.headers)) {
        res.setHeader(key, value);
      }
    }
    res.status(outcome.status).json(outcome.body);
  });

  app.post("/api/link-check", express.json({ limit: "16kb" }), (req, res) => {
    const outcome = handleLinkCheckRequest(req.body, extractClientIp(req));
    if (outcome.headers) {
      for (const [key, value] of Object.entries(outcome.headers)) {
        res.setHeader(key, value);
      }
    }
    res.status(outcome.status).json(outcome.body);
  });

  app.post(
    "/api/complaint-helper",
    express.json({ limit: "16kb" }),
    async (req, res) => {
      const outcome = await handleComplaintRequest(
        req.body,
        extractClientIp(req)
      );
      if (outcome.headers) {
        for (const [key, value] of Object.entries(outcome.headers)) {
          res.setHeader(key, value);
        }
      }
      res.status(outcome.status).json(outcome.body);
    }
  );

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const hmrDisabled = process.env.DISABLE_HMR === "true";
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: hmrDisabled ? false : { server: httpServer },
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      const indexPath = path.join(distDir, "index.html");
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send("Application build not found.");
      }
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Fraud Shield server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start Fraud Shield server:", err);
  process.exit(1);
});
