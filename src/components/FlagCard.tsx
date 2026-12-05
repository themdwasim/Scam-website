import {
  Check,
  EyeOff,
  IndianRupee,
  KeyRound,
  ShieldAlert,
  Video,
} from "lucide-react";
import type { FlagKey } from "../lib/schema.ts";

interface FlagCardProps {
  id: FlagKey;
  label: string;
  selected: boolean;
  onToggle: (id: FlagKey) => void;
}

const FLAG_ICONS: Record<FlagKey, typeof ShieldAlert> = {
  ARREST_CLAIM: ShieldAlert,
  STAY_ON_CALL: Video,
  SECRECY: EyeOff,
  MONEY_DEMAND: IndianRupee,
  SENSITIVE_DATA_REQUEST: KeyRound,
};

export function FlagCard({ id, label, selected, onToggle }: FlagCardProps) {
  const Icon = FLAG_ICONS[id];

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onToggle(id)}
      className={`group flex w-full min-h-[60px] items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left transition-colors duration-150 ${
        selected
          ? "border-blue-700 bg-blue-50 text-slate-950 shadow-sm"
          : "border-slate-200 bg-white text-slate-900 hover:border-slate-300 hover:bg-slate-50"
      }`}
    >
      <span className="flex items-center gap-3.5">
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors duration-150 ${
            selected
              ? "bg-blue-700 text-white"
              : "bg-slate-100 text-slate-700 group-hover:bg-slate-200"
          }`}
          aria-hidden="true"
        >
          <Icon className="h-5 w-5" />
        </span>
        <span className="text-[18px] font-semibold leading-snug">{label}</span>
      </span>

      <span
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors duration-150 ${
          selected
            ? "border-blue-700 bg-blue-700 text-white"
            : "border-slate-300 bg-white text-transparent"
        }`}
        aria-hidden="true"
      >
        <Check className="h-4 w-4 stroke-[3]" />
      </span>
    </button>
  );
}
