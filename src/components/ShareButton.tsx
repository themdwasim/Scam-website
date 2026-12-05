import { Check, Copy, Share2 } from "lucide-react";
import { useState } from "react";

interface ShareButtonProps {
  message: string;
}

export function ShareButton({ message }: ShareButtonProps) {
  const [copied, setCopied] = useState(false);

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;

  async function handleCopy() {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(message);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2500);
      }
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-h-[56px] flex-1 items-center justify-center gap-2.5 rounded-2xl border border-slate-300 bg-white px-5 py-3.5 text-[18px] font-bold text-slate-900 transition-colors duration-150 hover:bg-slate-100"
      >
        <Share2 className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
        <span>Send warning to family</span>
      </a>

      <button
        type="button"
        onClick={handleCopy}
        className="flex min-h-[56px] items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-5 py-3.5 text-[18px] font-bold text-slate-900 transition-colors duration-150 hover:bg-slate-100"
        aria-live="polite"
      >
        {copied ? (
          <>
            <Check className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
            <span>Message copied</span>
          </>
        ) : (
          <>
            <Copy className="h-5 w-5 shrink-0 text-slate-700" aria-hidden="true" />
            <span>Copy message</span>
          </>
        )}
      </button>
    </div>
  );
}
