import { Download, WifiOff, X } from "lucide-react";
import { useState } from "react";
import { useOnlineStatus, usePWAInstall } from "../hooks/usePWAInstall.ts";

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 text-[14px] font-bold text-blue-950 whitespace-nowrap shrink-0 transition-colors hover:bg-blue-100"
      >
        <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Add to Home Screen</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-[14px] font-bold text-slate-900 whitespace-nowrap shrink-0 hover:bg-slate-100"
        >
          <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Save App</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          >
            <div className="w-full max-w-sm space-y-4 rounded-3xl bg-white p-6 shadow-xl">
              <div className="flex items-start justify-between gap-3">
                <h3
                  id="ios-install-title"
                  className="text-[20px] font-bold text-slate-950"
                >
                  Save Fraud Shield on iPhone
                </h3>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setShowIOSGuide(false)}
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <ol className="space-y-2 text-[16px] leading-relaxed text-slate-800">
                <li>1. Tap the Share button at the bottom of Safari.</li>
                <li>2. Scroll down and tap Add to Home Screen.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="min-h-[48px] w-full rounded-xl bg-blue-900 px-4 py-2.5 text-[16px] font-bold text-white"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

export function OfflineBanner() {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      className="border-b border-amber-300 bg-amber-100 px-4 py-2.5 text-center text-[15px] font-bold text-amber-950"
    >
      <span className="inline-flex items-center gap-2">
        <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          You are offline. Panic Mode, Red Flags, Quiz, and Quick Rules still
          work.
        </span>
      </span>
    </div>
  );
}
