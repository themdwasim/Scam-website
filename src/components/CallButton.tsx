import { PhoneCall } from "lucide-react";

interface CallButtonProps {
  label?: string;
}

export function CallButton({ label = "Call 1930 now" }: CallButtonProps) {
  return (
    <a
      href="tel:1930"
      className="flex min-h-[64px] w-full items-center justify-center gap-3 rounded-2xl bg-emerald-700 px-6 py-4 text-[20px] font-bold text-white shadow-sm transition-colors duration-150 hover:bg-emerald-800 active:bg-emerald-900"
    >
      <PhoneCall className="h-6 w-6 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </a>
  );
}
