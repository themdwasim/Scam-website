import { AlertTriangle, ShieldAlert, ShieldCheck } from "lucide-react";
import type { Verdict } from "../lib/schema.ts";

interface VerdictCardProps {
  verdict: Verdict;
}

const VERDICT_STYLES: Record<
  Verdict,
  {
    container: string;
    iconWrap: string;
    title: string;
    subtitle: string;
    Icon: typeof ShieldAlert;
  }
> = {
  SCAM: {
    container: "border-red-300 bg-red-50 text-red-950",
    iconWrap: "bg-red-600 text-white",
    title: "THIS IS A SCAM",
    subtitle:
      "Take a breath. You did the right thing by checking. Hang up right now and do not send money.",
    Icon: ShieldAlert,
  },
  SUSPICIOUS: {
    container: "border-amber-300 bg-amber-50 text-amber-950",
    iconWrap: "bg-amber-600 text-white",
    title: "THIS LOOKS SUSPICIOUS",
    subtitle:
      "Take a breath. Do not rush or share any details. Always check by calling the official number yourself.",
    Icon: AlertTriangle,
  },
  NO_SIGNS: {
    container: "border-emerald-300 bg-emerald-50 text-emerald-950",
    iconWrap: "bg-emerald-700 text-white",
    title: "NO SCAM SIGNS FOUND",
    subtitle: "Stay careful. If unsure, call the official number yourself.",
    Icon: ShieldCheck,
  },
};

export function VerdictCard({ verdict }: VerdictCardProps) {
  const config = VERDICT_STYLES[verdict];
  const Icon = config.Icon;

  return (
    <section
      aria-labelledby="verdict-heading"
      className={`rounded-3xl border-2 p-6 sm:p-8 ${config.container}`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
        <div
          className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl ${config.iconWrap}`}
          aria-hidden="true"
        >
          <Icon className="h-9 w-9" />
        </div>
        <div className="space-y-1.5">
          <h2
            id="verdict-heading"
            tabIndex={-1}
            className="text-[28px] font-extrabold tracking-tight leading-tight sm:text-[34px] focus:outline-none"
          >
            {config.title}
          </h2>
          <p className="text-[18px] font-medium leading-relaxed opacity-95">
            {config.subtitle}
          </p>
        </div>
      </div>
    </section>
  );
}
