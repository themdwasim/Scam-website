import { ThinkingLevel, Type } from "@google/genai";
import { getGeminiClient } from "./geminiClient.ts";
import { buildAnalysisUserPrompt, FRAUD_SHIELD_SYSTEM_PROMPT } from "./prompt.ts";
import { analyzeRateLimiter } from "./rateLimit.ts";
import { analyzeWithFallback } from "./rules.ts";
import {
  AnalyzeRequestSchema,
  GeminiOutputSchema,
  SCAM_TYPE_VALUES,
  sanitizeInput,
  validateImagePayload,
  type AllowedImageMimeType,
  type AnalyzeResponse,
  type FlagKey,
  type GeminiOutput,
} from "./schema.ts";

const GEMINI_TIMEOUT_MS = 8000;

async function callGeminiWithTimeout(
  text: string,
  flags: FlagKey[],
  image?: { base64: string; mimeType: AllowedImageMimeType }
): Promise<GeminiOutput | null> {
  const ai = getGeminiClient();
  if (!ai) {
    return null;
  }

  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<null>((resolve) => {
    timeoutId = setTimeout(() => resolve(null), GEMINI_TIMEOUT_MS);
  });

  const promptText = buildAnalysisUserPrompt(text, flags, Boolean(image));
  const contents = image
    ? {
        parts: [
          {
            inlineData: {
              mimeType: image.mimeType,
              data: image.base64,
            },
          },
          { text: promptText },
        ],
      }
    : promptText;

  const apiPromise = (async (): Promise<GeminiOutput | null> => {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents,
        config: {
          systemInstruction: FRAUD_SHIELD_SYSTEM_PROMPT,
          responseMimeType: "application/json",
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              verdict: {
                type: Type.STRING,
                enum: ["SCAM", "SUSPICIOUS", "NO_SIGNS"],
              },
              risk_score: {
                type: Type.INTEGER,
              },
              scam_type: {
                type: Type.STRING,
                enum: [...SCAM_TYPE_VALUES],
              },
              reasons: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              actions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              family_message: {
                type: Type.STRING,
              },
              what_would_make_safer: {
                type: Type.STRING,
              },
              extracted_text: {
                type: Type.STRING,
              },
              document_flags: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: [
              "verdict",
              "risk_score",
              "scam_type",
              "reasons",
              "actions",
              "family_message",
            ],
          },
        },
      });

      const rawText = (response.text ?? "").trim();
      if (!rawText) {
        return null;
      }

      const parsedJson = JSON.parse(rawText) as unknown;
      const validated = GeminiOutputSchema.safeParse(parsedJson);
      if (!validated.success) {
        return null;
      }
      return validated.data;
    } catch {
      return null;
    }
  })();

  try {
    return await Promise.race([apiPromise, timeoutPromise]);
  } finally {
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
    }
  }
}

export interface HandleAnalyzeOutcome {
  status: number;
  headers?: Record<string, string>;
  body: AnalyzeResponse | { error: string };
}

export async function handleAnalyzeRequest(
  rawBody: unknown,
  clientIp: string
): Promise<HandleAnalyzeOutcome> {
  const rate = analyzeRateLimiter.check(clientIp);
  if (!rate.allowed) {
    return {
      status: 429,
      headers: {
        "Retry-After": String(rate.retryAfterSeconds),
      },
      body: {
        error: `You have sent several checks in a row. Please wait ${rate.retryAfterSeconds} seconds and try again. If someone is pressuring you right now, hang up and call 1930.`,
      },
    };
  }

  const parsedRequest = AnalyzeRequestSchema.safeParse(rawBody);
  if (!parsedRequest.success) {
    return {
      status: 400,
      body: {
        error:
          "Please tell us what the caller said, upload an image under 4 MB, or tap at least one warning box.",
      },
    };
  }

  const sanitizedText = sanitizeInput(parsedRequest.data.text);
  const flags = parsedRequest.data.flags;
  const imageValidation = validateImagePayload(
    parsedRequest.data.imageBase64,
    parsedRequest.data.mimeType
  );

  if (!imageValidation.valid) {
    return {
      status: 400,
      body: {
        error:
          imageValidation.error ||
          "Please upload a valid PNG, JPG, or WebP image under 4 MB.",
      },
    };
  }

  const hasImage = Boolean(
    imageValidation.cleanedBase64 && parsedRequest.data.mimeType
  );

  if (sanitizedText.length === 0 && flags.length === 0 && !hasImage) {
    return {
      status: 400,
      body: {
        error:
          "Please type what the caller said, upload a screenshot, or tap one of the warning boxes first.",
      },
    };
  }

  const imagePayload =
    imageValidation.cleanedBase64 && parsedRequest.data.mimeType
      ? {
          base64: imageValidation.cleanedBase64,
          mimeType: parsedRequest.data.mimeType,
        }
      : undefined;

  const result = await analyzeWithFallback(
    sanitizedText,
    flags,
    (t, f) => callGeminiWithTimeout(t, f, imagePayload)
  );

  return {
    status: 200,
    body: result,
  };
}
