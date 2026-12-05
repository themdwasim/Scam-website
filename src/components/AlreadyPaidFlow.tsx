import {
  Check,
  Clock,
  ExternalLink,
  FileText,
  HeartHandshake,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { CallButton } from "./CallButton.tsx";

interface AlreadyPaidFlowProps {
  onClose: () => void;
  onOpenComplaintHelper: () => void;
}

const CHECKLIST_ITEMS = [
  {
    id: "call_1930",
    title: "1. Call 1930 NOW",
    detail:
      "Speak to the national cyber fraud helpline right away to log the payment.",
  },
  {
    id: "call_bank",
    title: "2. Call your bank's official helpline",
    detail:
      "Ask them to block or hold the transaction and freeze the receiving account.",
  },
  {
    id: "note_ids",
    title: "3. Note the transaction ID, amount, time, and receiver UPI/account",
    detail: "Write down the UTR number or copy it from your banking app.",
  },
  {
    id: "screenshots",
    title: "4. Take screenshots of chats, call logs, and the caller's number",
    detail: "Do not delete any messages or call history yet.",
  },
  {
    id: "file_portal",
    title: "5. File a complaint at cybercrime.gov.in",
    detail: "Use the official national cybercrime website with your details.",
  },
  {
    id: "tell_family",
    title: "6. Tell a family member or friend",
    detail: "Having someone beside you helps you stay calm and handle bank calls.",
  },
];

function formatElapsed(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function AlreadyPaidFlow({
  onClose,
  onOpenComplaintHelper,
}: AlreadyPaidFlowProps) {
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [secondsElapsed, setSecondsElapsed] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsElapsed((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  function toggleItem(id: string) {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="already-paid-flow-title"
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 px-4 py-5 sm:px-6 sm:py-8"
    >
      <div className="mx-auto max-w-2xl space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-3.5 py-2 text-red-950">
            <Clock className="h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
            <span className="text-[16px] font-bold">
              Act fast. Every minute counts.
            </span>
            <span className="font-mono text-[17px] font-extrabold tabular-nums">
              {formatElapsed(secondsElapsed)}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[48px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-[16px] font-bold text-slate-900 hover:bg-slate-100"
          >
            <X className="h-5 w-5" aria-hidden="true" />
            <span>Close</span>
          </button>
        </div>

        <section className="space-y-3 rounded-3xl border border-blue-200 bg-blue-50 p-5 text-blue-950 sm:p-6">
          <div className="flex items-start gap-3">
            <HeartHandshake
              className="mt-0.5 h-7 w-7 shrink-0 text-blue-800"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <h1
                id="already-paid-flow-title"
                className="text-[26px] font-extrabold leading-tight sm:text-[30px]"
              >
                I already sent money — Urgent Steps
              </h1>
              <p className="text-[18px] font-medium leading-relaxed">
                This is not your fault. These criminals are professionals.
                Reporting quickly gives you the best chance.
              </p>
            </div>
          </div>
        </section>

        <CallButton label="Call 1930 NOW" />

        <section
          aria-label="Emergency action checklist"
          className="space-y-3"
        >
          {CHECKLIST_ITEMS.map((item) => {
            const checked = checkedIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => toggleItem(item.id)}
                className={`flex w-full min-h-[68px] items-start gap-4 rounded-2xl border p-4 text-left transition-colors ${
                  checked
                    ? "border-emerald-400 bg-emerald-50 text-emerald-950"
                    : "border-slate-200 bg-white text-slate-900 hover:bg-slate-50"
                }`}
              >
                <span
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 ${
                    checked
                      ? "border-emerald-700 bg-emerald-700 text-white"
                      : "border-slate-400 bg-white text-transparent"
                  }`}
                  aria-hidden="true"
                >
                  <Check className="h-5 w-5 stroke-[3]" />
                </span>
                <span className="space-y-1">
                  <span
                    className={`block text-[18px] font-bold leading-snug ${
                      checked ? "line-through opacity-80" : ""
                    }`}
                  >
                    {item.title}
                  </span>
                  <span className="block text-[16px] text-slate-700">
                    {item.detail}
                  </span>
                </span>
              </button>
            );
          })}
        </section>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={onOpenComplaintHelper}
            className="flex min-h-[60px] w-full items-center justify-center gap-2.5 rounded-2xl bg-blue-900 px-5 py-3.5 text-[18px] font-bold text-white hover:bg-blue-950"
          >
            <FileText className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>Write my complaint text</span>
          </button>

          <a
            href="https://cybercrime.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[60px] w-full items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-5 py-3.5 text-[18px] font-bold text-slate-900 hover:bg-slate-100"
          >
            <span>Open cybercrime.gov.in</span>
            <ExternalLink className="h-5 w-5 shrink-0" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
