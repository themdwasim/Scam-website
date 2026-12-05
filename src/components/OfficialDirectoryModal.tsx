import { ExternalLink, PhoneCall, Search, ShieldCheck, X } from "lucide-react";
import { useState } from "react";
import { OFFICIAL_DIRECTORY } from "../lib/officialDirectory.ts";

interface OfficialDirectoryContentProps {
  onClose?: () => void;
}

export function OfficialDirectoryContent({
  onClose,
}: OfficialDirectoryContentProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<
    "all" | "emergency" | "government" | "bank"
  >("all");

  const filtered = OFFICIAL_DIRECTORY.filter((entry) => {
    const matchesCat = category === "all" || entry.category === category;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      entry.name.toLowerCase().includes(q) ||
      entry.note.toLowerCase().includes(q) ||
      (entry.phone ?? "").includes(q);
    return matchesCat && matchesQuery;
  });

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 className="flex items-center gap-2.5 text-[24px] font-extrabold text-slate-950">
            <ShieldCheck
              className="h-7 w-7 text-emerald-700"
              aria-hidden="true"
            />
            <span>Official Verified Helplines</span>
          </h2>
          <p className="text-[17px] text-slate-700">
            Never call a phone number sent in an SMS or given by a video
            caller. Use these verified official numbers instead.
          </p>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Official Helplines"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-900 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-slate-500"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search bank or government helpline"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search bank or helpline (e.g. SBI, Elder, RBI)"
            className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pr-4 pl-11 text-[17px] text-slate-950 focus:border-blue-700 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1">
          {(
            [
              { id: "all", label: "All" },
              { id: "emergency", label: "Emergency" },
              { id: "government", label: "Govt" },
              { id: "bank", label: "Banks" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategory(tab.id)}
              className={`min-h-[40px] rounded-lg px-3 py-1.5 text-[15px] font-bold whitespace-nowrap transition-colors ${
                category === tab.id
                  ? "bg-white text-slate-950 shadow-sm"
                  : "text-slate-700 hover:text-slate-950"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
        {filtered.map((entry) => (
          <div
            key={entry.id}
            className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4"
          >
            <div className="space-y-1">
              <h3 className="text-[18px] font-bold text-slate-950">
                {entry.name}
              </h3>
              <p className="text-[16px] leading-snug text-slate-700">
                {entry.note}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {entry.phone && (
                <a
                  href={`tel:${entry.phone}`}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-[16px] font-bold tabular-nums text-white hover:bg-emerald-800"
                >
                  <PhoneCall className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Call {entry.phone}</span>
                </a>
              )}

              <a
                href={entry.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-[15px] font-bold text-slate-900 hover:bg-slate-100"
              >
                <span>{entry.website.replace(/^https?:\/\/(www\.)?/, "")}</span>
                <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function OfficialDirectoryModal({ onClose }: { onClose: () => void }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Official Verified Helplines"
      className="fixed inset-0 z-50 overflow-y-auto bg-black/50 px-4 py-6 sm:px-6"
    >
      <div className="mx-auto max-w-4xl rounded-3xl bg-slate-50 p-5 sm:p-7">
        <OfficialDirectoryContent onClose={onClose} />
      </div>
    </div>
  );
}
