import { analyzeLinks } from "./linkChecker.ts";
import { analyzeRateLimiter } from "./rateLimit.ts";
import {
  LinkCheckRequestSchema,
  sanitizeInput,
  type LinkCheckResponse,
} from "./schema.ts";

export interface HandleLinkCheckOutcome {
  status: number;
  headers?: Record<string, string>;
  body: LinkCheckResponse | { error: string };
}

export function handleLinkCheckRequest(
  rawBody: unknown,
  clientIp: string
): HandleLinkCheckOutcome {
  const rate = analyzeRateLimiter.check(`link:${clientIp}`);
  if (!rate.allowed) {
    return {
      status: 429,
      headers: {
        "Retry-After": String(rate.retryAfterSeconds),
      },
      body: {
        error: `Please wait ${rate.retryAfterSeconds} seconds before checking another link.`,
      },
    };
  }

  const parsed = LinkCheckRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return {
      status: 400,
      body: {
        error: "Please paste a website link or SMS message to check.",
      },
    };
  }

  const sanitized = sanitizeInput(parsed.data.input);
  if (!sanitized) {
    return {
      status: 400,
      body: {
        error: "Please paste a website link or SMS message to check.",
      },
    };
  }

  return {
    status: 200,
    body: analyzeLinks(sanitized),
  };
}
