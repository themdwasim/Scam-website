import type { Verdict } from "../lib/schema.ts";

interface RiskMeterProps {
  score: number;
  verdict: Verdict;
}

export function RiskMeter({ score, verdict }: RiskMeterProps) {
  const clamped = Math.min(100, Math.max(0, Math.round(score)));

  const barColor =
    verdict === "SCAM"
      ? "bg-red-600"
      : verdict === "SUSPICIOUS"
      ? "bg-amber-600"
      : "bg-emerald-600";

  const riskLabel =
    verdict === "SCAM"
      ? "High danger"
      : verdict === "SUSPICIOUS"
      ? "Be careful"
      : "Low risk";

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-[18px] font-bold text-slate-900">
          Risk level: {riskLabel}
        </span>
        <span className="font-mono text-[20px] font-bold tabular-nums text-slate-900">
          {clamped} / 100
        </span>
      </div>

      <div
        role="progressbar"
        aria-label="Scam risk score"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-4 w-full overflow-hidden rounded-full bg-slate-200"
      >
        <div
          className={`h-full rounded-full transition-transform duration-300 ${barColor}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
