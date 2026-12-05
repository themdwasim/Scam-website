import { ArrowLeft, Link2, Loader2, Phone, ShieldAlert } from "lucide-react";
import { useState, type FormEvent } from "react";
import { analyzeCallerNumber, type CallerCheckResult } from "../lib/callerCheck.ts";
import { analyzeLinks } from "../lib/linkChecker.ts";
import { sanitizeInput, type LinkCheckResponse } from "../lib/schema.ts";
import { ActionList } from "./ActionList.tsx";
import { OfficialDirectoryModal } from "./OfficialDirectoryModal.tsx";
import { RiskMeter } from "./RiskMeter.tsx";
import { VerdictCard } from "./VerdictCard.tsx";

interface LinkCheckerPageProps {
  onBackToChecker: () => void;
}

const SAMPLE_LINKS = [
  {
    label: "Fake SBI KYC link",
    value:
      "Dear customer, your SBI KYC expires today. Update at http://sbi-kyc-update.xyz/login immediately.",
  },
  {
    label: "Shortened link SMS",
    value: "Claim your tax refund now: https://bit.ly/3refund-incometax",
  },
  {
    label: "Official UIDAI link",
    value: "Check Aadhaar status only at https://uidai.gov.in",
  },
];

export function LinkCheckerPage({ onBackToChecker }: LinkCheckerPageProps) {
  const [tab, setTab] = useState<"links" | "caller">("links");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<LinkCheckResponse | null>(null);

  const [callerPhone, setCallerPhone] = useState("");
  const [claimedAgency, setClaimedAgency] = useState("");
  const [callerResult, setCallerResult] = useState<CallerCheckResult | null>(
    null
  );
  const [showDirectory, setShowDirectory] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = sanitizeInput(input);
    if (!cleaned || loading) {
      setErrorMsg("Please paste a link or SMS message first.");
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      const response = await fetch("/api/link-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: cleaned }),
      });

      const data = (await response.json()) as
        | LinkCheckResponse
        | { error?: string };

      if (!response.ok) {
        if ("error" in data && typeof data.error === "string") {
          setErrorMsg(data.error);
        } else {
          setResult(analyzeLinks(cleaned));
        }
        return;
      }

      if ("verdict" in data) {
        setResult(data);
      } else {
        setResult(analyzeLinks(cleaned));
      }
    } catch {
      setResult(analyzeLinks(cleaned));
    } finally {
      setLoading(false);
    }
  }

  function handleCallerSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCallerResult(analyzeCallerNumber(callerPhone, claimedAgency));
  }

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <button
          type="button"
          onClick={onBackToChecker}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-[18px] font-bold text-slate-900 hover:bg-slate-100"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          <span>Back to Checker</span>
        </button>

        <h1 className="text-[28px] font-extrabold leading-tight tracking-tight text-slate-950 sm:text-[36px]">
          Link &amp; Caller Checker
        </h1>
        <p className="max-w-2xl text-[18px] leading-relaxed text-slate-700">
          Check suspicious website links or unknown caller phone numbers safely
          without ever opening the link or calling them back.
        </p>

        <div className="inline-flex rounded-2xl bg-slate-200/80 p-1.5">
          <button
            type="button"
            onClick={() => setTab("links")}
            className={`min-h-[46px] rounded-xl px-4 py-2 text-[16px] font-bold whitespace-nowrap transition-colors ${
              tab === "links"
                ? "bg-white text-slate-950 shadow-sm"
                : "text-slate-700 hover:text-slate-950"
            }`}
          >
            Check a Link
          </button>
          <button
            type="button"
            onClick={() => setTab("caller")}
            className={`min-h-[46px] rounded-xl px-4 py-2 text-[16px] font-bold whitespace-nowrap transition-colors ${
              tab === "caller"
                ? "bg-white text-slate-950 shadow-sm"
                : "text-slate-700 hover:text-slate-950"
            }`}
          >
            Check a Caller Number
          </button>
        </div>
      </div>

      {tab === "links" ? (
        <>
          <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6"
          >
            <div className="space-y-2">
              <label
                htmlFor="link-input"
                className="block text-[19px] font-bold text-slate-950"
              >
                Paste a link or SMS containing a link
              </label>
              <textarea
                id="link-input"
                rows={3}
                maxLength={2000}
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  setErrorMsg(null);
                }}
                placeholder="Example: http://sbi-kyc-update.xyz/verify"
                className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3.5 text-[18px] text-slate-950 placeholder:text-slate-500 focus:border-blue-700 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2.5">
              {SAMPLE_LINKS.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  onClick={() => {
                    setInput(sample.value);
                    setErrorMsg(null);
                  }}
                  className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-[15px] font-semibold text-slate-800 hover:bg-slate-100"
                >
                  {sample.label}
                </button>
              ))}
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-[17px] font-semibold text-red-900"
              >
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="flex min-h-[60px] w-full items-center justify-center gap-2.5 rounded-2xl bg-blue-900 px-6 py-4 text-[19px] font-bold text-white transition-colors hover:bg-blue-950 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
            >
              {loading ? (
                <>
                  <Loader2
                    className="h-5 w-5 animate-spin"
                    aria-hidden="true"
                  />
                  <span>Checking link...</span>
                </>
              ) : (
                <>
                  <Link2 className="h-5 w-5" aria-hidden="true" />
                  <span>Check This Link</span>
                </>
              )}
            </button>
          </form>

          {result && (
            <div className="space-y-5">
              <VerdictCard verdict={result.verdict} />

              <div
                role="note"
                className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950"
              >
                <ShieldAlert
                  className="mt-0.5 h-6 w-6 shrink-0 text-amber-700"
                  aria-hidden="true"
                />
                <p className="text-[18px] font-bold">
                  Do not click. Open the official app or type the official
                  website yourself.
                </p>
              </div>

              <RiskMeter score={result.risk_score} verdict={result.verdict} />

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                  <h3 className="mb-3 text-[22px] font-bold text-slate-950">
                    What we noticed
                  </h3>
                  <ul className="space-y-3">
                    {result.reasons.map((reason) => (
                      <li
                        key={reason}
                        className="flex items-start gap-3 text-[18px] leading-relaxed text-slate-800"
                      >
                        <span
                          className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-slate-500"
                          aria-hidden="true"
                        />
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                <ActionList actions={result.actions} />
              </div>
            </div>
          )}
        </>
      ) : (
        <>
          <form
            onSubmit={handleCallerSubmit}
            className="space-y-5 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block space-y-2">
                <span className="text-[18px] font-bold text-slate-950">
                  Phone number that called you
                </span>
                <input
                  type="text"
                  value={callerPhone}
                  onChange={(e) => setCallerPhone(e.target.value)}
                  placeholder="Example: +44 7700 900123 or +91 98xxxxxx10"
                  className="min-h-[52px] w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-[18px] text-slate-950 focus:border-blue-700 focus:bg-white focus:outline-none"
                />
              </label>

              <label className="block space-y-2">
                <span className="text-[18px] font-bold text-slate-950">
                  Who did they claim to be?
                </span>
                <input
                  type="text"
                  value={claimedAgency}
                  onChange={(e) => setClaimedAgency(e.target.value)}
                  placeholder="Example: CBI / Police / SBI / WhatsApp video"
                  className="min-h-[52px] w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-[18px] text-slate-950 focus:border-blue-700 focus:bg-white focus:outline-none"
                />
              </label>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setCallerPhone("+44 7418 392011");
                  setClaimedAgency("Mumbai CBI Police WhatsApp video call");
                }}
                className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-[15px] font-semibold text-slate-800 hover:bg-slate-100"
              >
                Foreign number claiming CBI
              </button>
              <button
                type="button"
                onClick={() => {
                  setCallerPhone("9876543210");
                  setClaimedAgency("TRAI / SBI KYC Department");
                }}
                className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-[15px] font-semibold text-slate-800 hover:bg-slate-100"
              >
                Mobile number claiming TRAI
              </button>
            </div>

            <button
              type="submit"
              disabled={!callerPhone.trim()}
              className="flex min-h-[60px] w-full items-center justify-center gap-2.5 rounded-2xl bg-blue-900 px-6 py-4 text-[19px] font-bold text-white transition-colors hover:bg-blue-950 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
            >
              <Phone className="h-5 w-5" aria-hidden="true" />
              <span>Check This Caller Number</span>
            </button>
          </form>

          {callerResult && (
            <div className="space-y-5">
              <VerdictCard verdict={callerResult.verdict} />
              <RiskMeter
                score={callerResult.risk_score}
                verdict={callerResult.verdict}
              />

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                  <h3 className="mb-3 text-[22px] font-bold text-slate-950">
                    Why we think so
                  </h3>
                  <ul className="space-y-3">
                    {callerResult.reasons.map((reason) => (
                      <li
                        key={reason}
                        className="flex items-start gap-3 text-[18px] leading-relaxed text-slate-800"
                      >
                        <span
                          className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-slate-500"
                          aria-hidden="true"
                        />
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                <ActionList actions={callerResult.actions} />
              </div>

              <button
                type="button"
                onClick={() => setShowDirectory(true)}
                className="min-h-[54px] w-full rounded-2xl border border-slate-300 bg-white px-5 py-3 text-[18px] font-bold text-blue-900 hover:bg-slate-100"
              >
                View Official Verified Bank &amp; Government Helplines
              </button>
            </div>
          )}
        </>
      )}

      {showDirectory && (
        <OfficialDirectoryModal onClose={() => setShowDirectory(false)} />
      )}
    </div>
  );
}
