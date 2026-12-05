# Fraud Shield

**Spot it. Stop it. Before it costs anything.**

Fraud Shield helps ordinary people in India check scary phone calls, video calls, screenshots, and links for "digital arrest" and related scams in under 10 seconds — privately, freely, and in plain English.

---

## Screenshots

- **Home, Panic Button & Screenshot Checker (`/`):** `[Screenshot placeholder: Checker screen with Panic Mode button, voice input, and screenshot upload]`
- **Panic Mode & Verdict Screen:** `[Screenshot placeholder: Step-by-step call wizard with breathing guide, Hang Up Now banner, and Trusted Contact alert]`
- **Link & Website Checker (`/links`):** `[Screenshot placeholder: Non-fetching URL heuristic analyzer verdict]`
- **I Already Sent Money & Complaint Helper:** `[Screenshot placeholder: Running timer checklist and cybercrime.gov.in report generator]`
- **Spot the Scam Quiz (`/practice`) & 4 Red Flags (`/learn`):** `[Screenshot placeholder: Illustrated red flag cards and 8-scenario quiz]`

---

## The Problem: "Digital Arrest" & Related Scams in India

Across India, organized fraud networks impersonate **Police, CBI, NCB, Customs, TRAI, RBI, Enforcement Directorate, or Supreme Court** officials — or run **fake courier drug calls, job registration fee traps, WhatsApp trading groups, and AI cloned-voice family emergencies**. Elderly parents, students, job seekers, and first-time smartphone users are kept panicked and isolated so they never stop to verify.

### Which Stage of the Scam Cycle It Targets: **THE HOOK**

Fraud Shield intervenes right at **The Hook** — the moment the caller tries to create fear, urgency, and secrecy before money leaves the bank.

---

## Feature List

1. **10-Second Scam Checker (`/`):** Text/paste check, 5 one-tap warning cards, 6 built-in demo examples, and scam category detection (`DIGITAL_ARREST`, `KYC_BANK`, `COURIER`, `JOB`, `INVESTMENT`, `CLONED_VOICE`).
2. **Screenshot & Photo Analyzer:** Client-side compression (max 1280px, ~1.5MB) + Gemini multimodal inspection for fake warrants, fake letterheads, and payment demands (4MB limit, processed in memory only).
3. **Panic Mode ("I'M ON A CALL RIGHT NOW"):** Full-screen 6-question YES/NO/NOT SURE wizard with a 30-second breathing guide and instant offline rule scoring.
4. **Voice Input & Read Aloud:** Browser Web Speech API (`en-IN`) microphone dictation + SpeechSynthesis `"Read result aloud"` support.
5. **Link & Website Checker (`/links` & Home):** Instant, non-fetching heuristic analyzer checking `.gov.in` / official bank domains, URL shorteners, IP hosts, punycode, `@` tricks, and brand typosquatting via edit distance.
6. **"I Already Sent Money" Flow & Complaint Helper:** Live timer checklist (`1930`, bank freeze, screenshots, `cybercrime.gov.in`) plus AI/template complaint summary generator with Copy and `.txt` download.
7. **Trusted Family Contact Alert:** Saves one contact in `localStorage` only (`"Saved only on this phone"`) with one-tap Call, WhatsApp, and SMS alert buttons on `SCAM`/`SUSPICIOUS` results.
8. **"Spot the Scam" Practice Quiz (`/practice`):** 8 local real-world scenarios with explanations and a `Scam Spotter` badge.
9. **4 Red Flags Guide (`/learn`):** Illustrated cards explaining the 4 core rules and post-payment steps.
10. **Installable Offline-Ready PWA & Accessibility Bar:** `A- / A / A+` text sizing, High Contrast mode, Simple Mode, Service Worker caching for offline Panic/Learn/Practice, and footer emergency numbers (`1930`, `112`, `cybercrime.gov.in`).
11. **Caller Number Checker (`/links`):** Local heuristic check for foreign country codes (`+44`, `+1`, etc.) or personal 10-digit mobiles claiming to be CBI, Police, TRAI, or banks.
12. **Official Verified Helplines Directory:** Searchable verified numbers (`1930`, `112`, `14567` Elder Line, `181`, Chakshu, RBI Sachet, SBI, HDFC, ICICI, Axis, PNB, Bank of Baroda) so users never call back a scammer's number.
13. **Safe Reply Scripts & Family Safe Word:** Spoken/copyable hang-up lines on `SCAM`/`SUSPICIOUS` results, plus a local-only Family Safe Word setup to defeat AI cloned-voice calls.
14. **Printable Family Safety Card (`/learn`):** One-tap print stylesheet turning the 4 Red Flags and verified helplines into a clean home reference sheet.

---

## Architecture

```mermaid
flowchart LR
  U[User on Phone or Desktop] --> UI[React + Tailwind PWA]
  UI -->|Offline: Panic / Learn / Practice| SW[Service Worker Cache]
  UI -->|POST /api/analyze text + image| API1[/api/analyze/]
  UI -->|POST /api/link-check| API2[/api/link-check/]
  UI -->|POST /api/complaint-helper| API3[/api/complaint-helper/]
  API1 --> RL[Sanitize + 4MB Check + Rate Limit]
  RL --> RULES[Deterministic Rule Engine]
  RL --> GEMINI[Google Gemini AI]
  RULES --> MERGE[Safety Verdict Merger]
  GEMINI --> MERGE
  MERGE --> UI
  API2 --> HEUR[Non-Fetching Link Heuristics] --> UI
  API3 --> GEMINI
  API3 --> TPL[Template Fallback] --> UI
```

---

## Privacy & Safety

- **Zero Server Storage:** No database, no accounts, no cookies, no analytics, and no logging of user text, screenshots, or complaint details.
- **Local-Only Preferences:** Accessibility toggles and an optional single trusted contact live exclusively in `localStorage` on the user's phone.
- **Server-Side Key & Rate Limiting:** `GEMINI_API_KEY` stays strictly on the server; all API routes enforce Zod schema validation and 20 req/min/IP rate limiting.
- **Offline & API Fallback:** Panic Mode, Link Checker, Quiz, and the deterministic Rule Engine continue working even if Gemini times out or the device is offline.

---

## Local Setup

1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and add your Gemini API key:
   ```bash
   cp .env.example .env
   ```
   Set `GEMINI_API_KEY=your_key_here`.
3. Start the server on port `3000`:
   ```bash
   npm run dev
   ```

---

## Deploy to Vercel

1. Push the repository to a public GitHub repo.
2. Import the repo in Vercel (build command `npm run build`, output directory `dist`).
3. Add `GEMINI_API_KEY` under **Settings → Environment Variables**.
4. Deploy and test on a mobile phone (including "Add to Home Screen").

---

## Tests & Verification

```bash
npm test
npm run lint
npm run build
```

---

## Responsible Use and Limitations

- **Guidance Only:** Fraud Shield is an educational and early-warning aid, **not a legal, banking, or police service**, and cannot guarantee catching every scam script or guaranteeing recovery of lost funds.
- **When in Doubt:** Hang up immediately, never transfer money or share an OTP/PIN, call **1930** (National Cyber Fraud Helpline) or **112** (Emergency), and file at **cybercrime.gov.in**.
