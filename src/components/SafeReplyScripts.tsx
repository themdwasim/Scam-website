import { Check, Copy, MessageSquareQuote, Volume2, Square } from "lucide-react";
import { useEffect, useState } from "react";

interface ReplyScript {
  id: string;
  situation: string;
  script: string;
}

const SAFE_REPLY_SCRIPTS: ReplyScript[] = [
  {
    id: "fake-police",
    situation: "Fake police, CBI, or court video call",
    script:
      "I do not discuss legal matters on phone or video calls. Send an official written notice by post to my address. Goodbye.",
  },
  {
    id: "fake-courier",
    situation: "Fake courier or customs parcel call",
    script:
      "I will check my parcel directly on the official courier website myself. Do not call this number again.",
  },
  {
    id: "relative-voice",
    situation: "Someone sounding like a relative asking for urgent money",
    script:
      "I am hanging up right now and calling your own saved phone number to check on you.",
  },
  {
    id: "bank-kyc",
    situation: "Fake bank or KYC urgency call",
    script:
      "I never share OTP, PIN, or Aadhaar on a call. I will visit my bank branch or use my official bank app.",
  },
];

export function SafeReplyScripts() {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [speechSupported, setSpeechSupported] = useState(false);

  useEffect(() => {
    setSpeechSupported(
      typeof window !== "undefined" && "speechSynthesis" in window
    );
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  async function handleCopy(item: ReplyScript) {
    try {
      await navigator.clipboard.writeText(item.script);
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(null);
    }
  }

  function handleSpeak(item: ReplyScript) {
    if (!("speechSynthesis" in window)) {
      return;
    }
    if (speakingId === item.id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(item.script);
    utter.lang = "en-IN";
    utter.rate = 0.92;
    utter.onend = () => setSpeakingId(null);
    utter.onerror = () => setSpeakingId(null);
    setSpeakingId(item.id);
    window.speechSynthesis.speak(utter);
  }

  return (
    <section
      aria-labelledby="safe-scripts-heading"
      className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <div className="space-y-1">
        <h3
          id="safe-scripts-heading"
          className="flex items-center gap-2.5 text-[22px] font-bold text-slate-950"
        >
          <MessageSquareQuote
            className="h-6 w-6 text-blue-900"
            aria-hidden="true"
          />
          <span>What to say before hanging up</span>
        </h3>
        <p className="text-[17px] text-slate-700">
          You never owe a scammer politeness. Read one line below and hang up
          immediately.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {SAFE_REPLY_SCRIPTS.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4"
          >
            <div className="space-y-1.5">
              <p className="text-[14px] font-bold text-blue-900">
                {item.situation}
              </p>
              <p className="text-[18px] font-bold leading-snug text-slate-950">
                &ldquo;{item.script}&rdquo;
              </p>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {speechSupported && (
                <button
                  type="button"
                  onClick={() => handleSpeak(item)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-[15px] font-bold text-slate-900 hover:bg-slate-100"
                >
                  {speakingId === item.id ? (
                    <>
                      <Square className="h-4 w-4 text-red-700" aria-hidden="true" />
                      <span>Stop</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-4 w-4 text-blue-900" aria-hidden="true" />
                      <span>Hear it</span>
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => void handleCopy(item)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-[15px] font-bold text-slate-900 hover:bg-slate-100"
              >
                {copiedId === item.id ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copy line</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
