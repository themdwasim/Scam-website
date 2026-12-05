import type { Verdict } from "./schema.ts";

export interface CallerCheckResult {
  verdict: Verdict;
  risk_score: number;
  reasons: string[];
  actions: string[];
}

export function analyzeCallerNumber(
  rawPhone: string,
  claimedIdentity: string
): CallerCheckResult {
  const phone = rawPhone.replace(/[\s()-]/g, "").trim();
  const claim = claimedIdentity.trim().toLowerCase();

  let score = 0;
  const reasons: string[] = [];

  const isForeignCode =
    /^\+(?!91)\d{1,3}/.test(phone) || /^00(?!91)\d{1,3}/.test(phone);
  const claimsIndianAgency =
    /\b(police|cbi|ncb|customs|trai|rbi|court|cyber|ed|aadhaar|income\s*tax|sbi|hdfc|icici|bank)\b/i.test(
      claim
    );

  if (isForeignCode) {
    score += 40;
    reasons.push(
      "This number starts with a foreign country code (not India +91)."
    );
    if (claimsIndianAgency) {
      score += 35;
      reasons.push(
        "Indian police, CBI, TRAI, or Indian banks NEVER call from foreign phone numbers."
      );
    }
  }

  const normalizedIndianMobile = phone.replace(/^(?:\+91|0)/, "");
  const looksLikePersonalMobile = /^[6-9]\d{9}$/.test(normalizedIndianMobile);

  if (looksLikePersonalMobile && claimsIndianAgency) {
    score += 35;
    reasons.push(
      "This is an ordinary 10-digit mobile number. Real government offices and banks do not issue arrest orders or KYC threats from personal mobile numbers."
    );
  }

  if (/^140\d{7}$/.test(normalizedIndianMobile)) {
    score += 20;
    reasons.push(
      "Numbers starting with 140 are telemarketing lines, never official police or court numbers."
    );
  }

  if (
    /whatsapp|skype|telegram|video/i.test(claim) &&
    claimsIndianAgency
  ) {
    score += 30;
    reasons.push(
      "Real government offices never summon or question citizens over WhatsApp, Skype, or Telegram video calls."
    );
  }

  if (!phone) {
    return {
      verdict: "SUSPICIOUS",
      risk_score: 30,
      reasons: ["Please enter the phone number shown on your screen."],
      actions: [
        "Do not call back unknown numbers from a scary SMS or video call.",
        "Use the Official Verified Numbers list instead.",
      ],
    };
  }

  if (reasons.length === 0) {
    if (
      /^1930$|^112$|^181$|^14567$|^1800\d{4,7}$/.test(normalizedIndianMobile)
    ) {
      reasons.push(
        "This format matches a short emergency or toll-free helpline, though scammers can sometimes spoof caller IDs."
      );
      reasons.push(
        "If someone asked for money, OTP, or secrecy, hang up and dial the official number yourself."
      );
      score = 10;
    } else {
      reasons.push(
        "We could not verify this number against official records. Scammers can also fake caller IDs."
      );
      score = 25;
    }
  }

  const cappedScore = Math.min(100, Math.max(0, score));
  const verdict: Verdict =
    cappedScore >= 60 ? "SCAM" : cappedScore >= 25 ? "SUSPICIOUS" : "NO_SIGNS";

  const actions =
    verdict === "NO_SIGNS"
      ? [
          "Still stay careful—scammers can fake caller IDs.",
          "If unsure, hang up and dial the official number from our Verified Directory.",
        ]
      : [
          "Hang up and block this number right away.",
          "Do not call back numbers sent in messages or video chats.",
          "Dial the official number from our Verified Directory or call 1930.",
        ];

  return {
    verdict,
    risk_score: cappedScore,
    reasons: reasons.slice(0, 4),
    actions,
  };
}
