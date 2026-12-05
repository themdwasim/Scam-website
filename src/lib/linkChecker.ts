import type { LinkCheckResponse, Verdict } from "./schema.ts";

const URL_SHORTENERS = new Set([
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "rb.gy",
  "is.gd",
  "cutt.ly",
  "ow.ly",
  "shorturl.at",
  "tiny.cc",
  "goo.gl",
  "buff.ly",
  "rebrand.ly",
]);

const OFFICIAL_BRAND_DOMAINS: Record<string, string[]> = {
  sbi: ["onlinesbi.sbi", "sbi.co.in", "sbi.bank.in"],
  hdfc: ["hdfcbank.com"],
  icici: ["icicibank.com"],
  axis: ["axisbank.com"],
  paytm: ["paytm.com"],
  phonepe: ["phonepe.com"],
  gpay: ["pay.google.com", "google.com"],
  amazon: ["amazon.in", "amazon.com"],
  flipkart: ["flipkart.com"],
  indiapost: ["indiapost.gov.in"],
  irctc: ["irctc.co.in"],
  uidai: ["uidai.gov.in"],
  incometax: ["incometax.gov.in", "incometaxindia.gov.in"],
};

const BRAND_LABELS = [
  "sbi",
  "hdfc",
  "hdfcbank",
  "icici",
  "icicibank",
  "axis",
  "axisbank",
  "paytm",
  "phonepe",
  "gpay",
  "amazon",
  "flipkart",
  "indiapost",
  "irctc",
  "uidai",
  "incometax",
];

const SCAM_URL_WORDS = [
  "kyc",
  "verify",
  "update",
  "refund",
  "claim",
  "reward",
  "secure-login",
  "suspend",
  "blocked",
  "bonus",
  "challan",
  "pan-update",
];

const OFFICIAL_OR_GOV_CLAIM_WORDS = [
  "gov",
  "government",
  "rbi",
  "sbi",
  "hdfc",
  "icici",
  "axis",
  "uidai",
  "aadhaar",
  "incometax",
  "trai",
  "police",
  "cbi",
  "customs",
  "irctc",
  "indiapost",
  "bank",
];

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array<number>(n + 1).fill(0)
  );
  for (let i = 0; i <= m; i += 1) {
    dp[i][0] = i;
  }
  for (let j = 0; j <= n; j += 1) {
    dp[0][j] = j;
  }
  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

function isOfficialDomain(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (host.endsWith(".gov.in") || host.endsWith(".nic.in")) {
    return true;
  }
  for (const domains of Object.values(OFFICIAL_BRAND_DOMAINS)) {
    for (const official of domains) {
      if (host === official || host.endsWith(`.${official}`)) {
        return true;
      }
    }
  }
  return false;
}

export function extractCandidateUrls(input: string): string[] {
  const found = new Set<string>();
  const explicitMatches =
    input.match(/https?:\/\/[^\s<>"{}|\\^`[\]]+/gi) ?? [];
  for (const m of explicitMatches) {
    found.add(m.replace(/[.,;!?)]+$/, ""));
  }

  const bareDomainMatches =
    input.match(
      /\b(?:[a-z0-9-]+\.)+(?:com|in|co\.in|gov\.in|nic\.in|org|net|xyz|top|info|ly|me|io|club|online|site|live|sbi)(?:\/[^\s<>"{}|\\^`[\]]*)?/gi
    ) ?? [];
  for (const raw of bareDomainMatches) {
    const cleaned = raw.replace(/[.,;!?)]+$/, "");
    const alreadyCovered = Array.from(found).some((existing) =>
      existing.toLowerCase().includes(cleaned.toLowerCase())
    );
    if (!alreadyCovered) {
      found.add(`https://${cleaned}`);
    }
  }

  return Array.from(found);
}

function isIpHost(hostname: string): boolean {
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)) {
    return true;
  }
  if (hostname.startsWith("[") && hostname.endsWith("]")) {
    return true;
  }
  return false;
}

export function analyzeLinks(rawInput: string): LinkCheckResponse {
  const input = rawInput.trim();
  const candidates = extractCandidateUrls(input);
  let score = 0;
  const reasons: string[] = [];

  const addReason = (reason: string, points: number) => {
    score += points;
    if (!reasons.includes(reason)) {
      reasons.push(reason);
    }
  };

  if (candidates.length === 0) {
    return {
      verdict: "SUSPICIOUS",
      risk_score: 30,
      reasons: [
        "We could not find a full website link in what you pasted.",
        "Never tap unknown links—open your official bank or government app yourself.",
      ],
      actions: [
        "Do not click. Open the official app or type the official website yourself.",
        "If the message claims urgency or asks for OTP, ignore it.",
      ],
      analyzed_urls: [],
    };
  }

  const claimsOfficialInText = OFFICIAL_OR_GOV_CLAIM_WORDS.some((word) =>
    new RegExp(`\\b${word}\\b`, "i").test(input)
  );

  for (const rawUrl of candidates) {
    let parsed: URL | null = null;
    try {
      parsed = new URL(rawUrl);
    } catch {
      addReason("This web address is malformed or hides where it really goes.", 30);
      continue;
    }

    const hostname = parsed.hostname.toLowerCase();
    const fullLower = rawUrl.toLowerCase();

    if (/^http:\/\//i.test(rawUrl)) {
      addReason(
        "The link uses old 'http://' instead of secure 'https://'.",
        15
      );
    }

    if (rawUrl.includes("@")) {
      addReason(
        "The link contains an '@' symbol, a trick used to disguise the real website.",
        30
      );
    }

    if (URL_SHORTENERS.has(hostname)) {
      addReason(
        `It uses a link shortener (${hostname}), which hides the real destination website.`,
        35
      );
    }

    if (isIpHost(hostname)) {
      addReason(
        "The link points to a raw number address instead of a real organization name.",
        35
      );
    }

    if (hostname.includes("xn--") || /[^\u0000-\u007F]/.test(rawUrl)) {
      addReason(
        "The web address uses lookalike characters that try to mimic a trusted site.",
        35
      );
    }

    const hyphenCount = (hostname.match(/-/g) ?? []).length;
    const dotCount = (hostname.match(/\./g) ?? []).length;
    if (hyphenCount >= 3 || dotCount >= 4) {
      addReason(
        "The web address has unusually many dashes or sub-parts, common in fake pages.",
        20
      );
    }

    const matchedScamWords = SCAM_URL_WORDS.filter((word) =>
      fullLower.includes(word)
    );
    if (matchedScamWords.length > 0 && !isOfficialDomain(hostname)) {
      addReason(
        `The link uses common trap words (${matchedScamWords
          .slice(0, 3)
          .join(", ")}) on an unofficial site.`,
        25
      );
    }

    const hostClaimsOfficial = OFFICIAL_OR_GOV_CLAIM_WORDS.some((word) =>
      hostname.includes(word)
    );
    if ((claimsOfficialInText || hostClaimsOfficial) && !isOfficialDomain(hostname)) {
      addReason(
        "It mentions a bank or government office, but the website is NOT an official .gov.in or verified bank domain.",
        35
      );
    }

    if (!isOfficialDomain(hostname)) {
      const hostTokens = hostname
        .split(/[.-]/)
        .filter((token) => token.length >= 3);
      for (const token of hostTokens) {
        let matchedBrand: string | null = null;
        for (const brand of BRAND_LABELS) {
          if (token === brand) {
            matchedBrand = brand;
            break;
          }
          const dist = levenshtein(token, brand);
          const maxDist = brand.length <= 4 ? 1 : 2;
          if (dist > 0 && dist <= maxDist) {
            matchedBrand = brand;
            break;
          }
        }
        if (matchedBrand) {
          addReason(
            `The address looks like a fake spelling or copy of '${matchedBrand}'.`,
            40
          );
          break;
        }
      }
    }
  }

  const cappedScore = Math.min(100, Math.max(0, score));
  const verdict: Verdict =
    cappedScore >= 60 ? "SCAM" : cappedScore >= 25 ? "SUSPICIOUS" : "NO_SIGNS";

  const finalReasons =
    reasons.length > 0
      ? reasons.slice(0, 4)
      : [
          "No obvious fake-link tricks were spotted in this address.",
          "Even when a link looks normal, typing the website yourself is always safer.",
        ];

  const actions =
    verdict === "NO_SIGNS"
      ? [
          "Do not click. Open the official app or type the official website yourself.",
          "Never enter your OTP, UPI PIN, or password after tapping any SMS link.",
        ]
      : [
          "Do not click. Open the official app or type the official website yourself.",
          "Delete the message or block the sender.",
          "If you already entered bank details or paid, call 1930 immediately.",
        ];

  return {
    verdict,
    risk_score: cappedScore,
    reasons: finalReasons,
    actions,
    analyzed_urls: candidates,
  };
}
