import { z } from "zod";

export const FLAG_VALUES = [
  "ARREST_CLAIM",
  "STAY_ON_CALL",
  "SECRECY",
  "MONEY_DEMAND",
  "SENSITIVE_DATA_REQUEST",
] as const;

export type FlagKey = (typeof FLAG_VALUES)[number];

export const FlagSchema = z.enum(FLAG_VALUES);

export const VERDICT_VALUES = ["SCAM", "SUSPICIOUS", "NO_SIGNS"] as const;

export type Verdict = (typeof VERDICT_VALUES)[number];

export const VerdictSchema = z.enum(VERDICT_VALUES);

export const SCAM_TYPE_VALUES = [
  "DIGITAL_ARREST",
  "KYC_BANK",
  "COURIER",
  "JOB",
  "INVESTMENT",
  "CLONED_VOICE",
  "OTHER",
] as const;

export type ScamType = (typeof SCAM_TYPE_VALUES)[number];

export const ScamTypeSchema = z.enum(SCAM_TYPE_VALUES);

export const SCAM_TYPE_LABELS: Record<ScamType, string> = {
  DIGITAL_ARREST: "Digital Arrest Scam",
  KYC_BANK: "Bank / KYC Scam",
  COURIER: "Fake Courier / Parcel Scam",
  JOB: "Fake Job / Task Scam",
  INVESTMENT: "Fake Investment / Trading Scam",
  CLONED_VOICE: "Fake Family / Voice Scam",
  OTHER: "General Check",
};

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
] as const;

export type AllowedImageMimeType = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // 4 MB

export function getDecodedBase64ByteLength(base64: string): number {
  const cleaned = base64.replace(/^data:[^;]+;base64,/, "").replace(/\s+/g, "");
  if (!cleaned) {
    return 0;
  }
  let padding = 0;
  if (cleaned.endsWith("==")) {
    padding = 2;
  } else if (cleaned.endsWith("=")) {
    padding = 1;
  }
  return Math.max(0, Math.floor((cleaned.length * 3) / 4) - padding);
}

export function validateImagePayload(
  imageBase64?: string,
  mimeType?: string
): { valid: boolean; cleanedBase64?: string; error?: string } {
  if (!imageBase64) {
    return { valid: true };
  }
  if (
    !mimeType ||
    !ALLOWED_IMAGE_MIME_TYPES.includes(mimeType as AllowedImageMimeType)
  ) {
    return {
      valid: false,
      error: "Please upload a PNG, JPG, or WebP image.",
    };
  }
  const cleaned = imageBase64
    .replace(/^data:[^;]+;base64,/, "")
    .replace(/\s+/g, "");
  if (!cleaned || !/^[A-Za-z0-9+/=]+$/.test(cleaned)) {
    return {
      valid: false,
      error: "The uploaded image could not be read. Please try another photo.",
    };
  }
  const byteSize = getDecodedBase64ByteLength(cleaned);
  if (byteSize > MAX_IMAGE_BYTES) {
    return {
      valid: false,
      error: "Image is over 4 MB. Please choose a smaller screenshot or photo.",
    };
  }
  return { valid: true, cleanedBase64: cleaned };
}

export const AnalyzeRequestSchema = z.object({
  text: z.string().max(2000).optional().default(""),
  flags: z.array(FlagSchema).max(5).optional().default([]),
  imageBase64: z.string().max(6_000_000).optional(),
  mimeType: z.enum(ALLOWED_IMAGE_MIME_TYPES).optional(),
});

export const GeminiOutputSchema = z.object({
  verdict: VerdictSchema,
  risk_score: z.number().min(0).max(100),
  reasons: z.array(z.string().trim().min(1)).min(1).max(4),
  actions: z.array(z.string().trim().min(1)).min(1).max(4),
  family_message: z.string().trim().min(1).max(280),
  scam_type: ScamTypeSchema.optional().default("OTHER"),
  extracted_text: z.string().trim().max(1000).optional(),
  document_flags: z.array(z.string().trim().min(1)).max(6).optional(),
  what_would_make_safer: z.string().trim().max(260).optional(),
});

export type GeminiOutput = z.infer<typeof GeminiOutputSchema>;

export interface AnalyzeResponse {
  verdict: Verdict;
  risk_score: number;
  reasons: string[];
  actions: string[];
  family_message: string;
  source: "ai" | "rules";
  scam_type: ScamType;
  what_would_make_safer: string;
  extracted_text?: string;
  document_flags?: string[];
}

export const LinkCheckRequestSchema = z.object({
  input: z.string().trim().min(1).max(2000),
});

export interface LinkCheckResponse {
  verdict: Verdict;
  risk_score: number;
  reasons: string[];
  actions: string[];
  analyzed_urls: string[];
}

export const ComplaintHelperRequestSchema = z.object({
  dateTime: z.string().max(120).optional().default(""),
  callerContact: z.string().max(120).optional().default(""),
  channel: z.string().max(80).optional().default(""),
  pretendedAgency: z.string().max(120).optional().default(""),
  amountLost: z.string().max(80).optional().default(""),
  transactionId: z.string().max(120).optional().default(""),
  receiverAccount: z.string().max(160).optional().default(""),
  description: z.string().max(1500).optional().default(""),
});

export type ComplaintHelperInput = z.infer<typeof ComplaintHelperRequestSchema>;

export interface ComplaintHelperResponse {
  report_text: string;
  source: "ai" | "template";
}

export interface FlagOption {
  id: FlagKey;
  label: string;
}

export const FLAG_OPTIONS: FlagOption[] = [
  {
    id: "ARREST_CLAIM",
    label: "They say I am under arrest or a case is filed",
  },
  {
    id: "STAY_ON_CALL",
    label: "They told me to stay on the video call",
  },
  {
    id: "SECRECY",
    label: "They told me not to tell anyone",
  },
  {
    id: "MONEY_DEMAND",
    label: "They asked me to send money to 'verify' or 'clear' my name",
  },
  {
    id: "SENSITIVE_DATA_REQUEST",
    label: "They asked for my Aadhaar, OTP, PIN or bank details",
  },
];

export function sanitizeInput(raw: string): string {
  const withoutControl = raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return withoutControl.slice(0, 2000);
}
