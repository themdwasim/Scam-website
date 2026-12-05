import { ThinkingLevel } from "@google/genai";
import { getGeminiClient } from "./geminiClient.ts";
import {
  buildComplaintReportPrompt,
  buildTemplateComplaintReport,
  COMPLAINT_HELPER_SYSTEM_PROMPT,
} from "./prompt.ts";
import { analyzeRateLimiter } from "./rateLimit.ts";
import {
  ComplaintHelperRequestSchema,
  sanitizeInput,
  type ComplaintHelperInput,
  type ComplaintHelperResponse,
} from "./schema.ts";

const GEMINI_TIMEOUT_MS = 8000;

function sanitizeComplaintFields(
  data: ComplaintHelperInput
): ComplaintHelperInput {
  return {
    dateTime: sanitizeInput(data.dateTime).slice(0, 120),
    callerContact: sanitizeInput(data.callerContact).slice(0, 120),
    channel: sanitizeInput(data.channel).slice(0, 80),
    pretendedAgency: sanitizeInput(data.pretendedAgency).slice(0, 120),
    amountLost: sanitizeInput(data.amountLost).slice(0, 80),
    transactionId: sanitizeInput(data.transactionId).slice(0, 120),
    receiverAccount: sanitizeInput(data.receiverAccount).slice(0, 160),
    description: sanitizeInput(data.description).slice(0, 1500),
  };
}

export interface HandleComplaintOutcome {
  status: number;
  headers?: Record<string, string>;
  body: ComplaintHelperResponse | { error: string };
}

export async function handleComplaintRequest(
  rawBody: unknown,
  clientIp: string
): Promise<HandleComplaintOutcome> {
  const rate = analyzeRateLimiter.check(`complaint:${clientIp}`);
  if (!rate.allowed) {
    return {
      status: 429,
      headers: {
        "Retry-After": String(rate.retryAfterSeconds),
      },
      body: {
        error: `Please wait ${rate.retryAfterSeconds} seconds and try again.`,
      },
    };
  }

  const parsed = ComplaintHelperRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return {
      status: 400,
      body: {
        error: "Please check the complaint form details and try again.",
      },
    };
  }

  const cleanInput = sanitizeComplaintFields(parsed.data);
  const templateFallback = buildTemplateComplaintReport(cleanInput);
  const ai = getGeminiClient();

  if (!ai) {
    return {
      status: 200,
      body: {
        report_text: templateFallback,
        source: "template",
      },
    };
  }

  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<null>((resolve) => {
    timeoutId = setTimeout(() => resolve(null), GEMINI_TIMEOUT_MS);
  });

  const apiPromise = (async (): Promise<string | null> => {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: buildComplaintReportPrompt(cleanInput),
        config: {
          systemInstruction: COMPLAINT_HELPER_SYSTEM_PROMPT,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });
      const text = (response.text ?? "").trim();
      return text || null;
    } catch {
      return null;
    }
  })();

  try {
    const aiText = await Promise.race([apiPromise, timeoutPromise]);
    if (aiText) {
      return {
        status: 200,
        body: {
          report_text: aiText,
          source: "ai",
        },
      };
    }
  } finally {
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
    }
  }

  return {
    status: 200,
    body: {
      report_text: templateFallback,
      source: "template",
    },
  };
}
