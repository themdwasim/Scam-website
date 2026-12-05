import { Check, Copy, Download, FileText, Loader2, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { buildTemplateComplaintReport } from "../lib/prompt.ts";
import type {
  ComplaintHelperInput,
  ComplaintHelperResponse,
} from "../lib/schema.ts";

interface ComplaintHelperProps {
  onClose?: () => void;
  embedded?: boolean;
}

const INITIAL_FORM: ComplaintHelperInput = {
  dateTime: "",
  callerContact: "",
  channel: "Video call",
  pretendedAgency: "",
  amountLost: "",
  transactionId: "",
  receiverAccount: "",
  description: "",
};

export function ComplaintHelper({
  onClose,
  embedded = false,
}: ComplaintHelperProps) {
  const [form, setForm] = useState<ComplaintHelperInput>(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [reportText, setReportText] = useState("");
  const [copied, setCopied] = useState(false);

  function updateField(field: keyof ComplaintHelperInput, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleGenerate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) {
      return;
    }
    setLoading(true);

    try {
      const response = await fetch("/api/complaint-helper", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!response.ok) {
        setReportText(buildTemplateComplaintReport(form));
        return;
      }
      const data = (await response.json()) as ComplaintHelperResponse;
      setReportText(data.report_text || buildTemplateComplaintReport(form));
    } catch {
      setReportText(buildTemplateComplaintReport(form));
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    if (!reportText) {
      return;
    }
    try {
      await navigator.clipboard.writeText(reportText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  function handleDownload() {
    if (!reportText) {
      return;
    }
    const blob = new Blob([reportText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "fraud-shield-complaint-summary.txt";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  const content = (
    <div className="space-y-5 rounded-3xl border border-slate-200 bg-white p-5 sm:p-7">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-[24px] font-extrabold text-slate-950">
            Complaint Helper (cybercrime.gov.in)
          </h2>
          <p className="text-[17px] text-slate-700">
            Fill in whatever you know (all boxes are optional). Nothing is
            saved.
          </p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Complaint Helper"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-900 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <form onSubmit={handleGenerate} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block space-y-1.5">
            <span className="text-[16px] font-bold text-slate-900">
              Date &amp; time of contact
            </span>
            <input
              type="text"
              value={form.dateTime}
              onChange={(e) => updateField("dateTime", e.target.value)}
              placeholder="Example: 5 Dec, 11:30 AM"
              className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-[17px] text-slate-950 focus:border-blue-700 focus:bg-white focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-[16px] font-bold text-slate-900">
              Caller phone number or ID
            </span>
            <input
              type="text"
              value={form.callerContact}
              onChange={(e) => updateField("callerContact", e.target.value)}
              placeholder="Example: +91 98xxxxxx10"
              className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-[17px] text-slate-950 focus:border-blue-700 focus:bg-white focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-[16px] font-bold text-slate-900">
              How they contacted you
            </span>
            <select
              value={form.channel}
              onChange={(e) => updateField("channel", e.target.value)}
              className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-[17px] text-slate-950 focus:border-blue-700 focus:bg-white focus:outline-none"
            >
              <option value="Video call">Video call</option>
              <option value="Phone call">Phone call</option>
              <option value="WhatsApp">WhatsApp</option>
              <option value="SMS">SMS</option>
              <option value="Other">Other</option>
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-[16px] font-bold text-slate-900">
              Who they pretended to be
            </span>
            <input
              type="text"
              value={form.pretendedAgency}
              onChange={(e) => updateField("pretendedAgency", e.target.value)}
              placeholder="Example: CBI / FedEx / Bank"
              className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-[17px] text-slate-950 focus:border-blue-700 focus:bg-white focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-[16px] font-bold text-slate-900">
              Amount lost (if any)
            </span>
            <input
              type="text"
              value={form.amountLost}
              onChange={(e) => updateField("amountLost", e.target.value)}
              placeholder="Example: Rs. 25,000"
              className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-[17px] text-slate-950 focus:border-blue-700 focus:bg-white focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-[16px] font-bold text-slate-900">
              Transaction ID / UTR
            </span>
            <input
              type="text"
              value={form.transactionId}
              onChange={(e) => updateField("transactionId", e.target.value)}
              placeholder="Example: 432109876543"
              className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-[17px] text-slate-950 focus:border-blue-700 focus:bg-white focus:outline-none"
            />
          </label>
        </div>

        <label className="block space-y-1.5">
          <span className="text-[16px] font-bold text-slate-900">
            Receiver UPI ID or bank account
          </span>
          <input
            type="text"
            value={form.receiverAccount}
            onChange={(e) => updateField("receiverAccount", e.target.value)}
            placeholder="Example: xyz@upi or Account no."
            className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-[17px] text-slate-950 focus:border-blue-700 focus:bg-white focus:outline-none"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-[16px] font-bold text-slate-900">
            Short description of what happened
          </span>
          <textarea
            rows={3}
            maxLength={1500}
            value={form.description}
            onChange={(e) => updateField("description", e.target.value)}
            placeholder="Example: They claimed a parcel had drugs and pressured me to send money."
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-[17px] text-slate-950 focus:border-blue-700 focus:bg-white focus:outline-none"
          />
        </label>

        <button
          type="submit"
          disabled={loading}
          className="flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-2xl bg-blue-900 px-6 py-3.5 text-[18px] font-bold text-white hover:bg-blue-950 disabled:bg-slate-400"
        >
          {loading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              <span>Writing your report...</span>
            </>
          ) : (
            <>
              <FileText className="h-5 w-5" aria-hidden="true" />
              <span>Generate my report</span>
            </>
          )}
        </button>
      </form>

      {reportText && (
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <label className="block space-y-2">
            <span className="text-[17px] font-bold text-slate-950">
              Ready to paste into cybercrime.gov.in
            </span>
            <textarea
              readOnly
              rows={8}
              value={reportText}
              className="w-full rounded-xl border border-slate-300 bg-white p-3.5 text-[16px] leading-relaxed text-slate-900"
            />
          </label>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleCopy}
              className="flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-[17px] font-bold text-slate-900 hover:bg-slate-100"
            >
              {copied ? (
                <>
                  <Check className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                  <span>Report copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-5 w-5" aria-hidden="true" />
                  <span>Copy report</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownload}
              className="flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-[17px] font-bold text-slate-900 hover:bg-slate-100"
            >
              <Download className="h-5 w-5" aria-hidden="true" />
              <span>Download as .txt</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );

  if (embedded) {
    return content;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Complaint Helper"
      className="fixed inset-0 z-50 overflow-y-auto bg-black/50 px-4 py-6 sm:px-6"
    >
      <div className="mx-auto max-w-2xl">{content}</div>
    </div>
  );
}
