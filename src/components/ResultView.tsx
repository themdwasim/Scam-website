import {
  ArrowLeft,
  ExternalLink,
  FileImage,
  PhoneOff,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { useState } from "react";
import type { TrustedContact } from "../lib/accessibility.ts";
import { SCAM_TYPE_LABELS, type AnalyzeResponse } from "../lib/schema.ts";
import { ActionList } from "./ActionList.tsx";
import { CallButton } from "./CallButton.tsx";
import { OfficialDirectoryModal } from "./OfficialDirectoryModal.tsx";
import { RiskMeter } from "./RiskMeter.tsx";
import { SafeReplyScripts } from "./SafeReplyScripts.tsx";
import { ShareButton } from "./ShareButton.tsx";
import { SpeakButton } from "./SpeakButton.tsx";
import { TrustedContactAlertBanner } from "./TrustedContactCard.tsx";
import { VerdictCard } from "./VerdictCard.tsx";

interface ResultViewProps {
  result: AnalyzeResponse;
  fromPanicMode: boolean;
  trustedContact: TrustedContact | null;
  onCheckAnother: () => void;
  onAlreadyPaid: () => void;
}

export function ResultView({
  result,
  fromPanicMode,
  trustedContact,
  onCheckAnother,
  onAlreadyPaid,
}: ResultViewProps) {
  const [feedbackGiven, setFeedbackGiven] = useState<"up" | "down" | null>(
    null
  );
  const [showDirectory, setShowDirectory] = useState(false);

  const spokenSummary = `${
    result.verdict === "SCAM"
      ? "This is a scam."
      : result.verdict === "SUSPICIOUS"
      ? "This looks suspicious."
      : "No scam signs found. Stay careful."
  } Risk score ${result.risk_score} out of 100. Why we think so: ${result.reasons.join(
    " "
  )} What to do right now: ${result.actions.join(" ")}`;

  const showAlertBanner =
    result.verdict === "SCAM" || result.verdict === "SUSPICIOUS";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onCheckAnother}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-[18px] font-bold text-slate-900 transition-colors duration-150 hover:bg-slate-100"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          <span>Check another</span>
        </button>

        <SpeakButton textToRead={spokenSummary} />
      </div>

      {fromPanicMode && result.verdict !== "NO_SIGNS" && (
        <div className="flex items-center gap-4 rounded-3xl bg-red-700 p-6 text-white">
          <PhoneOff className="h-10 w-10 shrink-0" aria-hidden="true" />
          <p className="text-[28px] font-extrabold leading-tight sm:text-[34px]">
            HANG UP NOW. Nothing bad happens if you end the call.
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[16px] font-semibold text-slate-700">
        <span>Category: {SCAM_TYPE_LABELS[result.scam_type]}</span>
        {result.source === "rules" && (
          <>
            <span aria-hidden="true">·</span>
            <span>Quick check mode (instant rules check)</span>
          </>
        )}
      </div>

      <VerdictCard verdict={result.verdict} />

      <RiskMeter score={result.risk_score} verdict={result.verdict} />

      {(result.extracted_text ||
        (result.document_flags && result.document_flags.length > 0)) && (
        <section
          aria-labelledby="image-findings-heading"
          className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
        >
          <h3
            id="image-findings-heading"
            className="flex items-center gap-2.5 text-[22px] font-bold text-slate-950"
          >
            <FileImage className="h-6 w-6 text-blue-900" aria-hidden="true" />
            <span>What we found in your image</span>
          </h3>

          {result.extracted_text && (
            <p className="text-[18px] leading-relaxed text-slate-800">
              {result.extracted_text}
            </p>
          )}

          {result.document_flags && result.document_flags.length > 0 && (
            <ul className="space-y-1.5 text-[17px] font-semibold text-slate-900">
              {result.document_flags.map((flag) => (
                <li key={flag} className="flex items-start gap-2.5">
                  <span
                    className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-red-600"
                    aria-hidden="true"
                  />
                  <span>{flag}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section
          aria-labelledby="reasons-heading"
          className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
        >
          <h3
            id="reasons-heading"
            className="mb-4 text-[22px] font-bold text-slate-950"
          >
            Why we think so
          </h3>
          <ul className="space-y-3">
            {result.reasons.map((reason, index) => (
              <li
                key={`${index}-${reason}`}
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

      <section className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5">
        <ShieldCheck
          className="mt-0.5 h-6 w-6 shrink-0 text-blue-900"
          aria-hidden="true"
        />
        <div className="space-y-1">
          <p className="text-[18px] font-bold text-slate-950">
            What would make this safer?
          </p>
          <p className="text-[18px] leading-relaxed text-slate-800">
            {result.what_would_make_safer}
          </p>
        </div>
      </section>

      {showAlertBanner && (
        <>
          <TrustedContactAlertBanner contact={trustedContact} />
          <SafeReplyScripts />
        </>
      )}

      <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <CallButton label="Call 1930 now" />

          <a
            href="https://cybercrime.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[64px] w-full items-center justify-center gap-2.5 rounded-2xl border border-slate-300 bg-slate-50 px-5 py-4 text-[18px] font-bold text-slate-900 transition-colors duration-150 hover:bg-slate-100"
          >
            <span>Report online at cybercrime.gov.in</span>
            <ExternalLink className="h-5 w-5 shrink-0" aria-hidden="true" />
          </a>
        </div>

        <button
          type="button"
          onClick={onAlreadyPaid}
          className="flex min-h-[56px] w-full items-center justify-center rounded-2xl border border-red-300 bg-red-50 px-5 py-3.5 text-[18px] font-bold text-red-900 transition-colors hover:bg-red-100"
        >
          I already sent money — Get urgent steps
        </button>

        <ShareButton message={result.family_message} />

        <p className="pt-1 text-[17px] font-medium leading-relaxed text-slate-800">
          If you already sent money, call 1930 immediately. Fast reporting can
          help freeze the money.
        </p>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
          <p className="text-[16px] font-semibold text-slate-800">
            Was this helpful?
          </p>
          {feedbackGiven ? (
            <p className="text-[16px] font-bold text-emerald-800">
              Thank you for letting us know. Stay safe!
            </p>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Yes, this was helpful"
                onClick={() => setFeedbackGiven("up")}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-[16px] font-bold text-slate-900 hover:bg-slate-100"
              >
                <ThumbsUp className="h-4 w-4" aria-hidden="true" />
                <span>Yes</span>
              </button>
              <button
                type="button"
                aria-label="No, this was not helpful"
                onClick={() => setFeedbackGiven("down")}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-[16px] font-bold text-slate-900 hover:bg-slate-100"
              >
                <ThumbsDown className="h-4 w-4" aria-hidden="true" />
                <span>No</span>
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowDirectory(true)}
          className="flex min-h-[52px] w-full items-center justify-center rounded-2xl border border-slate-300 bg-white px-5 py-3 text-[17px] font-bold text-blue-900 hover:bg-slate-100"
        >
          Check Official Bank &amp; Government Helplines
        </button>

        <p className="text-[15px] text-slate-600">
          Fraud Shield is a guide, not a legal or police service.
        </p>
      </div>

      {showDirectory && (
        <OfficialDirectoryModal onClose={() => setShowDirectory(false)} />
      )}
    </div>
  );
}
