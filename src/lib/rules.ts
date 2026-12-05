import type {
  AnalyzeResponse,
  FlagKey,
  GeminiOutput,
  ScamType,
  Verdict,
} from "./schema.ts";

interface RuleGroup {
  id: string;
  points: number;
  patterns: RegExp[];
  reason: string;
  scamTypeHint?: ScamType;
}

const RULE_GROUPS: RuleGroup[] = [
  {
    id: "authority",
    points: 15,
    patterns: [
      /\bcbi\b/i,
      /\bpolice\b/i,
      /\bncb\b/i,
      /\bnarcotics\b/i,
      /\bcustoms\b/i,
      /\btrai\b/i,
      /\brbi\b/i,
      /\bcyber\s*cell\b/i,
      /\benforcement\s*directorate\b/i,
      /\bsupreme\s*court\b/i,
    ],
    reason:
      "The caller claims to be from police, CBI, customs, TRAI, RBI, or a court.",
    scamTypeHint: "DIGITAL_ARREST",
  },
  {
    id: "arrest_threat",
    points: 20,
    patterns: [
      /\bdigital\s*arrest\b/i,
      /\barrest\b/i,
      /\bwarrant\b/i,
      /\bcase\s*filed\b/i,
      /\bfir\b/i,
      /\bmoney\s*laundering\b/i,
      /\bdrugs?\s*(found|in|parcel)?\b/i,
      /\billegal\s*parcel\b/i,
    ],
    reason:
      "They are scaring you with arrest, a police case, or an illegal parcel.",
    scamTypeHint: "DIGITAL_ARREST",
  },
  {
    id: "stay_on_call",
    points: 15,
    patterns: [
      /\bstay\s*on\s*(the\s*)?(line|call|video)\b/i,
      /\bdo\s*not\s*disconnect\b/i,
      /\bvideo\s*call\b/i,
      /\bdo\s*not\s*hang\s*up\b/i,
      /\bdon['’]?t\s*hang\s*up\b/i,
    ],
    reason:
      "Real agencies never hold people on a video call or stop you from hanging up.",
    scamTypeHint: "DIGITAL_ARREST",
  },
  {
    id: "secrecy",
    points: 15,
    patterns: [
      /\bdo\s*not\s*tell\b/i,
      /\bdon['’]?t\s*tell\b/i,
      /\bnot\s*tell\s*(anyone|my\s*family|your\s*family|family)\b/i,
      /\bkeep\s*this\s*confidential\b/i,
      /\bdon['’]?t\s*inform\s*family\b/i,
      /\bdo\s*not\s*inform\s*family\b/i,
      /\bnot\s*call\s*(his|her|their)\s*old\s*number\b/i,
    ],
    reason:
      "Telling you to keep it secret from family is a common scammer trick.",
  },
  {
    id: "money_demand",
    points: 25,
    patterns: [
      /\btransfer\b/i,
      /\bsafe\s*(rbi\s*)?account\b/i,
      /\bverification\s*amount\b/i,
      /\bdeposit\b/i,
      /\bclear\s*your\s*name\b/i,
      /\bsettlement\b/i,
      /\bfine\b/i,
      /\bbail\b/i,
      /\bpay\s*money\b/i,
      /\bneeds?\s*money\b/i,
      /\basked\s*(?:me\s*)?for\s*money\b/i,
      /\bsend\s*(\d[\d,]*\s*(?:rupees|rs\.?|inr)?|money)\b/i,
    ],
    reason:
      "Real police and offices never ask you to transfer money to clear your name.",
  },
  {
    id: "sensitive_data",
    points: 20,
    patterns: [
      /\baadhaar\b/i,
      /\botp\b/i,
      /\bcvv\b/i,
      /\bbank\s*details\b/i,
      /\bpassword\b/i,
      /\bupi\s*pin\b/i,
      /\bpin\b/i,
    ],
    reason:
      "No government office or bank ever asks for your OTP, PIN, or secret details.",
    scamTypeHint: "KYC_BANK",
  },
  {
    id: "urgency_or_link",
    points: 10,
    patterns: [
      /\bwithin\s*1\s*hour\b/i,
      /\bimmediately\b/i,
      /\blast\s*warning\b/i,
      /\bdeadline\b/i,
      /\bexpire\s*today\b/i,
      /\bclick\s*(a|the|this)?\s*link\b/i,
      /\bkyc\b/i,
    ],
    reason:
      "They are using rush deadlines or suspicious links to make you act fast.",
    scamTypeHint: "KYC_BANK",
  },
  {
    id: "courier",
    points: 20,
    patterns: [
      /\bcourier\b/i,
      /\bfedex\b/i,
      /\bdhl\b/i,
      /\bbluedart\b/i,
      /\bparcel\b/i,
      /\bcontraband\b/i,
      /\bpassport\s*(was\s*)?(found|inside)\b/i,
    ],
    reason:
      "Fake courier parcel calls claiming drugs or passports are a major scam in India.",
    scamTypeHint: "COURIER",
  },
  {
    id: "job_fee",
    points: 25,
    patterns: [
      /\bjob\s*offer\b/i,
      /\bregistration\s*fee\b/i,
      /\btraining\s*fee\b/i,
      /\bprocessing\s*fee\b/i,
      /\btask\s*(scam|deposit|bonus)\b/i,
      /\btelegram\s*task\b/i,
      /\blike\s*videos\b/i,
      /\bwork\s*from\s*home\b/i,
    ],
    reason:
      "Real jobs never ask you to pay a registration fee or task deposit to get paid.",
    scamTypeHint: "JOB",
  },
  {
    id: "investment",
    points: 25,
    patterns: [
      /\bguaranteed\s*return/i,
      /\bstock\s*tip/i,
      /\btrading\s*group\b/i,
      /\bvip\s*(trading|signal)\b/i,
      /\bcrypto\s*profit\b/i,
      /\bdouble\s*(your\s*)?money\b/i,
      /\bwhatsapp\s*trading\b/i,
      /\binstitutional\s*account\b/i,
    ],
    reason:
      "Groups promising guaranteed profits or VIP stock tips are classic investment traps.",
    scamTypeHint: "INVESTMENT",
  },
  {
    id: "cloned_voice",
    points: 25,
    patterns: [
      /\bcloned\s*voice\b/i,
      /\bai\s*voice\b/i,
      /\bsounding\s*(just\s*)?like\b/i,
      /\bsounded\s*(just\s*)?like\b/i,
      /\b(?:son|daughter|brother|sister|relative|friend|mom|dad|uncle|aunt)[^.?!]{0,60}(?:accident|hospital|stuck|airport|emergency)\b/i,
    ],
    reason:
      "Scammers copy a relative's voice with AI and fake an urgent emergency for fast money.",
    scamTypeHint: "CLONED_VOICE",
  },
];

const FLAG_REASONS: Record<FlagKey, string> = {
  ARREST_CLAIM:
    "No Indian agency arrests anyone or runs a case over a phone or video call.",
  STAY_ON_CALL:
    "Ordering you to stay on a video call is a pressure tactic used by scammers.",
  SECRECY:
    "Asking you to hide this from family is meant to stop someone from warning you.",
  MONEY_DEMAND:
    "Real officers never ask you to send money to a 'safe' or 'verification' account.",
  SENSITIVE_DATA_REQUEST:
    "No government office or bank will ever ask for your Aadhaar, OTP, or PIN.",
};

const SCAM_ACTIONS = [
  "Hang up the call right now.",
  "Do not send any money or share your OTP, PIN, or Aadhaar.",
  "Call 1930 (the national cyber fraud helpline) for free help.",
  "Tell a trusted family member or friend what happened.",
];

const SUSPICIOUS_ACTIONS = [
  "Hang up or close the message if you feel pressured.",
  "Do not send money, click links, or share your OTP or PIN.",
  "Call 1930 (the national cyber fraud helpline) or check using the agency's official website number.",
  "Talk to a family member before taking any action.",
];

const SAFE_ACTIONS = [
  "No clear scam signs were found, but always stay careful.",
  "Never share an OTP, PIN, or bank password with anyone.",
  "If you ever feel unsure, look up the official number on the bank or agency website and call it yourself.",
];

function stripNegatedSafetyClauses(text: string): string {
  return text
    .replace(
      /\b(?:with\s+no|no|without|never\s+asked\s+for|not\s+asking\s+for|didn['’]?t\s+ask\s+for)\s+(?:link|links|request\s+for\s+money(?:\s+or\s+otp)?|money|otp|pin|aadhaar|bank\s+details)\b/gi,
      " "
    )
    .replace(/\bno\s+request\s+for\s+[^.,;]+/gi, " ");
}

function mapScoreToVerdict(score: number): Verdict {
  if (score >= 60) {
    return "SCAM";
  }
  if (score >= 25) {
    return "SUSPICIOUS";
  }
  return "NO_SIGNS";
}

function detectScamType(
  matchedGroups: Set<string>,
  flags: FlagKey[],
  cleanedText: string
): ScamType {
  if (matchedGroups.has("cloned_voice")) {
    return "CLONED_VOICE";
  }
  if (matchedGroups.has("job_fee")) {
    return "JOB";
  }
  if (matchedGroups.has("investment")) {
    return "INVESTMENT";
  }
  if (
    /\bdigital\s*arrest\b/i.test(cleanedText) ||
    flags.includes("ARREST_CLAIM") ||
    (matchedGroups.has("authority") && matchedGroups.has("arrest_threat"))
  ) {
    if (
      matchedGroups.has("courier") &&
      !/\bdigital\s*arrest\b/i.test(cleanedText)
    ) {
      return "COURIER";
    }
    return "DIGITAL_ARREST";
  }
  if (matchedGroups.has("courier")) {
    return "COURIER";
  }
  if (
    matchedGroups.has("sensitive_data") ||
    matchedGroups.has("urgency_or_link") ||
    flags.includes("SENSITIVE_DATA_REQUEST")
  ) {
    return "KYC_BANK";
  }
  return "OTHER";
}

export function getWhatWouldMakeSafer(
  verdict: Verdict,
  scamType: ScamType
): string {
  if (verdict === "NO_SIGNS") {
    return "To stay extra safe, always open your bank's official app directly instead of tapping message links.";
  }
  switch (scamType) {
    case "CLONED_VOICE":
      return "Hang up and call your relative back directly on their saved phone number before doing anything.";
    case "COURIER":
      return "Check your real order or tracking number only on the official courier website you type yourself.";
    case "JOB":
      return "Check the company's official careers page yourself—real employers never charge joining or task fees.";
    case "INVESTMENT":
      return "Invest only through SEBI-registered brokers and leave any WhatsApp or Telegram tip groups.";
    case "KYC_BANK":
      return "Update KYC or bank details only inside your official bank app or by visiting your bank branch.";
    case "DIGITAL_ARREST":
    default:
      return "Real police send written notices by post or in person—hanging up and calling a family member keeps you safe.";
  }
}

function buildFamilyMessage(verdict: Verdict): string {
  if (verdict === "SCAM") {
    return "Warning: Someone just tried a scam call on me. Real police never arrest on video calls or ask for money. Please watch out and share this with our family.";
  }
  if (verdict === "SUSPICIOUS") {
    return "Heads up: I got a suspicious call or message asking for urgent details. Let's stay careful and never share OTPs, PINs, or money without checking.";
  }
  return "Just checked a message on Fraud Shield and found no scam signs. Still, let's always remember never to share OTPs or PINs.";
}

function ensureRequiredActions(verdict: Verdict, actions: string[]): string[] {
  if (verdict === "NO_SIGNS") {
    return actions.slice(0, 4);
  }

  const normalized = actions.map((a) => a.toLowerCase());
  const result = [...actions];

  const hasHangUp = normalized.some(
    (a) => a.includes("hang up") || a.includes("disconnect")
  );
  const hasNoPay = normalized.some(
    (a) =>
      a.includes("do not send") ||
      a.includes("do not pay") ||
      a.includes("otp") ||
      a.includes("pin")
  );
  const has1930 = normalized.some((a) => a.includes("1930"));

  if (!hasHangUp) {
    result.unshift("Hang up the call right now.");
  }
  if (!hasNoPay) {
    result.push("Do not send money or share your OTP or PIN.");
  }
  if (!has1930) {
    result.push("Call 1930 (the national cyber fraud helpline) right away.");
  }

  return result.slice(0, 4);
}

export function evaluateRules(text: string, flags: FlagKey[]): AnalyzeResponse {
  const cleanedForRules = stripNegatedSafetyClauses(text);
  let score = 0;
  const reasons: string[] = [];
  const matchedGroups = new Set<string>();

  for (const flag of flags) {
    score += 20;
    const reason = FLAG_REASONS[flag];
    if (reason && !reasons.includes(reason)) {
      reasons.push(reason);
    }
  }

  for (const group of RULE_GROUPS) {
    const matched = group.patterns.some((pattern) =>
      pattern.test(cleanedForRules)
    );
    if (matched) {
      matchedGroups.add(group.id);
      score += group.points;
      if (!reasons.includes(group.reason)) {
        reasons.push(group.reason);
      }
    }
  }

  const hasArrest =
    flags.includes("ARREST_CLAIM") ||
    /\b(digital\s*arrest|arrest|warrant|case\s*filed)\b/i.test(cleanedForRules);
  const hasMoney =
    flags.includes("MONEY_DEMAND") ||
    /\b(transfer|safe\s*(rbi\s*)?account|verification\s*amount|clear\s*your\s*name|pay\s*money|send\s*money)\b/i.test(
      cleanedForRules
    );
  const hasPressure =
    flags.includes("STAY_ON_CALL") ||
    flags.includes("SECRECY") ||
    /\b(stay\s*on|video\s*call|do\s*not\s*tell|not\s*tell|confidential)\b/i.test(
      cleanedForRules
    );

  if (hasArrest && hasMoney && hasPressure) {
    score = Math.max(score, 85);
  }
  if (flags.length >= 3) {
    score = Math.max(score, 60);
  }

  const cappedScore = Math.min(100, Math.max(0, score));
  const verdict = mapScoreToVerdict(cappedScore);
  const scamType = detectScamType(matchedGroups, flags, cleanedForRules);

  const finalReasons =
    reasons.length > 0
      ? reasons.slice(0, 4)
      : [
          "We did not spot common scam words or pressure tactics in what you shared.",
          "Real banks and offices send updates without asking for OTPs, PINs, or urgent transfers.",
        ];

  const actions =
    verdict === "SCAM"
      ? SCAM_ACTIONS
      : verdict === "SUSPICIOUS"
      ? SUSPICIOUS_ACTIONS
      : SAFE_ACTIONS;

  return {
    verdict,
    risk_score: cappedScore,
    reasons: finalReasons,
    actions,
    family_message: buildFamilyMessage(verdict),
    source: "rules",
    scam_type: scamType,
    what_would_make_safer: getWhatWouldMakeSafer(verdict, scamType),
  };
}

const VERDICT_RANK: Record<Verdict, number> = {
  NO_SIGNS: 0,
  SUSPICIOUS: 1,
  SCAM: 2,
};

export function mergeVerdicts(
  aiResult: GeminiOutput,
  ruleResult: AnalyzeResponse,
  flags: FlagKey[]
): AnalyzeResponse {
  let finalScore = Math.max(
    Math.round(aiResult.risk_score),
    ruleResult.risk_score
  );

  const hasComboScam =
    flags.includes("ARREST_CLAIM") &&
    flags.includes("MONEY_DEMAND") &&
    (flags.includes("STAY_ON_CALL") || flags.includes("SECRECY"));

  let minVerdict: Verdict = ruleResult.verdict;
  if (flags.length >= 3 && VERDICT_RANK[minVerdict] < VERDICT_RANK.SUSPICIOUS) {
    minVerdict = "SUSPICIOUS";
    finalScore = Math.max(finalScore, 40);
  }
  if (hasComboScam) {
    minVerdict = "SCAM";
    finalScore = Math.max(finalScore, 80);
  }

  let finalVerdict =
    VERDICT_RANK[aiResult.verdict] >= VERDICT_RANK[minVerdict]
      ? aiResult.verdict
      : minVerdict;

  const scoreVerdict = mapScoreToVerdict(finalScore);
  if (VERDICT_RANK[scoreVerdict] > VERDICT_RANK[finalVerdict]) {
    finalVerdict = scoreVerdict;
  }

  const mergedReasons =
    finalVerdict === "SCAM" && aiResult.verdict === "NO_SIGNS"
      ? ruleResult.reasons
      : aiResult.reasons.slice(0, 4);

  const mergedActions = ensureRequiredActions(
    finalVerdict,
    aiResult.verdict === "NO_SIGNS" && finalVerdict !== "NO_SIGNS"
      ? ruleResult.actions
      : aiResult.actions
  );

  const familyMessage =
    aiResult.family_message.slice(0, 280) || ruleResult.family_message;

  const scamType: ScamType =
    aiResult.scam_type && aiResult.scam_type !== "OTHER"
      ? aiResult.scam_type
      : ruleResult.scam_type;

  const response: AnalyzeResponse = {
    verdict: finalVerdict,
    risk_score: Math.min(100, Math.max(0, finalScore)),
    reasons: mergedReasons.length > 0 ? mergedReasons : ruleResult.reasons,
    actions: mergedActions.length > 0 ? mergedActions : ruleResult.actions,
    family_message: familyMessage,
    source: "ai",
    scam_type: scamType,
    what_would_make_safer:
      aiResult.what_would_make_safer ||
      getWhatWouldMakeSafer(finalVerdict, scamType),
  };

  if (aiResult.extracted_text) {
    response.extracted_text = aiResult.extracted_text;
  }
  if (aiResult.document_flags && aiResult.document_flags.length > 0) {
    response.document_flags = aiResult.document_flags;
  }

  return response;
}

export async function analyzeWithFallback(
  text: string,
  flags: FlagKey[],
  callAi?: (text: string, flags: FlagKey[]) => Promise<GeminiOutput | null>
): Promise<AnalyzeResponse> {
  const ruleResult = evaluateRules(text, flags);

  if (!callAi) {
    return ruleResult;
  }

  try {
    const aiResult = await callAi(text, flags);
    if (!aiResult) {
      return ruleResult;
    }
    const baseRuleCheck = aiResult.extracted_text
      ? evaluateRules(`${text} ${aiResult.extracted_text}`.trim(), flags)
      : ruleResult;
    return mergeVerdicts(aiResult, baseRuleCheck, flags);
  } catch {
    return ruleResult;
  }
}

export type PanicAnswer = "YES" | "NO" | "NOT_SURE";

export type PanicQuestionId =
  | "arrest"
  | "stay_on_call"
  | "secrecy"
  | "money_or_otp"
  | "uniform_or_papers"
  | "deadline";

export interface PanicQuestion {
  id: PanicQuestionId;
  question: string;
  yesPoints: number;
  notSurePoints: number;
  yesReason: string;
}

export const PANIC_QUESTIONS: PanicQuestion[] = [
  {
    id: "arrest",
    question: "Did they say you are under arrest or a case is filed?",
    yesPoints: 25,
    notSurePoints: 10,
    yesReason:
      "Real police never put anyone under 'digital arrest' on a phone or video call.",
  },
  {
    id: "stay_on_call",
    question: "Are they asking you to stay on a video or phone call?",
    yesPoints: 20,
    notSurePoints: 10,
    yesReason:
      "Forcing you to stay on a call is a trick to stop you from thinking or asking for help.",
  },
  {
    id: "secrecy",
    question: "Did they tell you not to tell family or friends?",
    yesPoints: 20,
    notSurePoints: 10,
    yesReason:
      "Real police never forbid you from talking to your family.",
  },
  {
    id: "money_or_otp",
    question:
      "Are they asking for money, or your OTP / Aadhaar / bank details?",
    yesPoints: 25,
    notSurePoints: 10,
    yesReason:
      "No government agency ever asks for money, OTPs, or bank details to clear a case.",
  },
  {
    id: "uniform_or_papers",
    question: "Are they in a police-style uniform or showing official papers?",
    yesPoints: 15,
    notSurePoints: 5,
    yesReason:
      "Scammers use fake police uniforms, fake studios, and forged arrest papers.",
  },
  {
    id: "deadline",
    question: 'Did they give a deadline like "pay in 1 hour"?',
    yesPoints: 15,
    notSurePoints: 5,
    yesReason:
      "Giving scary time limits is used to rush you into making a mistake.",
  },
];

export function evaluatePanicAnswers(
  answers: Partial<Record<PanicQuestionId, PanicAnswer>>
): AnalyzeResponse {
  let score = 0;
  const reasons: string[] = [];

  for (const q of PANIC_QUESTIONS) {
    const ans = answers[q.id];
    if (ans === "YES") {
      score += q.yesPoints;
      reasons.push(q.yesReason);
    } else if (ans === "NOT_SURE") {
      score += q.notSurePoints;
    }
  }

  const cappedScore = Math.min(100, Math.max(0, score));
  const verdict = mapScoreToVerdict(cappedScore);
  const scamType: ScamType =
    answers.arrest === "YES" || answers.stay_on_call === "YES"
      ? "DIGITAL_ARREST"
      : answers.money_or_otp === "YES"
      ? "KYC_BANK"
      : "OTHER";

  const finalReasons =
    reasons.length > 0
      ? reasons.slice(0, 4)
      : [
          "Even without clear scam signs, you never have to stay on a stressful call.",
          "Real agencies send written notices and allow you to speak with family.",
        ];

  const actions =
    verdict === "NO_SIGNS"
      ? SAFE_ACTIONS
      : [
          "Hang up now. Nothing bad happens when you disconnect.",
          "Do not send money or share your OTP, PIN, or Aadhaar.",
          "Call 1930 (the national cyber fraud helpline) if you feel unsafe.",
          "Call a trusted family member right away.",
        ];

  return {
    verdict,
    risk_score: cappedScore,
    reasons: finalReasons,
    actions,
    family_message: buildFamilyMessage(verdict),
    source: "rules",
    scam_type: scamType,
    what_would_make_safer: getWhatWouldMakeSafer(verdict, scamType),
  };
}
