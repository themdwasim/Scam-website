import { KeyRound, RefreshCw, Share2 } from "lucide-react";
import { useState } from "react";

const SAFE_WORD_IDEAS = [
  "MangoTree",
  "BlueRiver",
  "MorningTea",
  "SilverMoon",
  "BanyanLeaf",
  "GoldenBell",
];

const STORAGE_KEY = "fraud_shield_family_safeword_hint_v1";

export function FamilySafeWordCard() {
  const [safeWord, setSafeWord] = useState<string>(() => {
    if (typeof window === "undefined") {
      return "";
    }
    try {
      return window.localStorage.getItem(STORAGE_KEY) ?? "";
    } catch {
      return "";
    }
  });

  function updateWord(next: string) {
    const cleaned = next.slice(0, 40);
    setSafeWord(cleaned);
    if (typeof window !== "undefined") {
      try {
        if (!cleaned.trim()) {
          window.localStorage.removeItem(STORAGE_KEY);
        } else {
          window.localStorage.setItem(STORAGE_KEY, cleaned);
        }
      } catch {
        // Ignore storage error
      }
    }
  }

  function pickRandomWord() {
    const others = SAFE_WORD_IDEAS.filter((w) => w !== safeWord);
    const chosen = others[Math.floor(Math.random() * others.length)] ?? "MangoTree";
    updateWord(chosen);
  }

  const whatsappRuleMsg =
    "Family safety tip: To stop AI cloned-voice scams, let's agree on a secret Family Safe Word in person. If anyone calls sounding like us asking for urgent money, ask for the Safe Word first!";

  return (
    <section className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="space-y-1">
        <h2 className="flex items-center gap-2 text-[20px] font-bold text-slate-950">
          <KeyRound className="h-5 w-5 text-blue-900" aria-hidden="true" />
          <span>Family Safe Word (Stop AI Voice Scams)</span>
        </h2>
        <p className="text-[16px] leading-relaxed text-slate-700">
          Agree on one secret word with your parents and children. If a caller
          sounds like a relative in an emergency, ask for the Safe Word before
          sending any money. Saved only on this phone.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          aria-label="Your family safe word"
          value={safeWord}
          onChange={(e) => updateWord(e.target.value)}
          placeholder="Type a secret family word (optional)"
          className="min-h-[50px] flex-1 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-[17px] font-semibold text-slate-950 focus:border-blue-700 focus:bg-white focus:outline-none"
        />

        <button
          type="button"
          onClick={pickRandomWord}
          className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-[16px] font-bold text-slate-900 hover:bg-slate-100"
        >
          <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Suggest easy word</span>
        </button>
      </div>

      <a
        href={`https://wa.me/?text=${encodeURIComponent(whatsappRuleMsg)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-[16px] font-bold text-slate-900 hover:bg-slate-100"
      >
        <Share2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
        <span>Share Safe Word tip with family</span>
      </a>
    </section>
  );
}
