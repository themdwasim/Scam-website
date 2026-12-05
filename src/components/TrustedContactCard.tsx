import {
  MessageCircle,
  MessageSquare,
  PhoneCall,
  Trash2,
  UserCheck,
  UserPlus,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import type { TrustedContact } from "../lib/accessibility.ts";

interface TrustedContactSetupProps {
  contact: TrustedContact | null;
  onSave: (contact: TrustedContact | null) => void;
}

export function TrustedContactSetup({
  contact,
  onSave,
}: TrustedContactSetupProps) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(contact?.name ?? "");
  const [phone, setPhone] = useState(contact?.phone ?? "");

  function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    if (!cleanName || !cleanPhone) {
      return;
    }
    onSave({ name: cleanName, phone: cleanPhone });
    setEditing(false);
  }

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 className="flex items-center gap-2 text-[20px] font-bold text-slate-950">
            <UserCheck className="h-5 w-5 text-blue-900" aria-hidden="true" />
            <span>Trusted Family Contact</span>
          </h2>
          <p className="text-[16px] text-slate-600">
            Saved only on this phone. Never sent to any server.
          </p>
        </div>

        {contact && !editing && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setName(contact.name);
                setPhone(contact.phone);
                setEditing(true);
              }}
              className="min-h-[44px] rounded-xl border border-slate-300 px-3.5 py-2 text-[15px] font-bold text-slate-900 hover:bg-slate-100"
            >
              Change
            </button>
            <button
              type="button"
              onClick={() => onSave(null)}
              aria-label="Remove trusted contact"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-300 text-slate-700 hover:bg-red-50 hover:text-red-700"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {contact && !editing ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
          <div>
            <p className="text-[18px] font-bold text-slate-950">
              {contact.name}
            </p>
            <p className="font-mono text-[16px] text-slate-700">
              {contact.phone}
            </p>
          </div>
          <a
            href={`tel:${contact.phone}`}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-[16px] font-bold text-white hover:bg-emerald-800"
          >
            <PhoneCall className="h-4 w-4" aria-hidden="true" />
            <span>Call {contact.name}</span>
          </a>
        </div>
      ) : editing ? (
        <form onSubmit={handleSave} className="mt-4 space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block space-y-1">
              <span className="text-[15px] font-bold text-slate-900">
                Contact name
              </span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Example: Priya (Daughter)"
                className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-[17px] text-slate-950 focus:border-blue-700 focus:bg-white focus:outline-none"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[15px] font-bold text-slate-900">
                Phone number
              </span>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Example: 9876543210"
                className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-[17px] text-slate-950 focus:border-blue-700 focus:bg-white focus:outline-none"
              />
            </label>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="submit"
              className="min-h-[48px] rounded-xl bg-blue-900 px-5 py-2.5 text-[16px] font-bold text-white hover:bg-blue-950"
            >
              Save on this phone
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="min-h-[48px] rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-[16px] font-bold text-slate-800 hover:bg-slate-100"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-4">
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-[17px] font-bold text-slate-900 hover:bg-slate-100"
          >
            <UserPlus className="h-5 w-5 text-blue-900" aria-hidden="true" />
            <span>Add a trusted contact</span>
          </button>
        </div>
      )}
    </section>
  );
}

interface TrustedContactAlertBannerProps {
  contact: TrustedContact | null;
}

export function TrustedContactAlertBanner({
  contact,
}: TrustedContactAlertBannerProps) {
  if (!contact) {
    return null;
  }

  const alertText =
    "I may be getting a scam call. Please call me right now. Do not send money. - sent via Fraud Shield";
  const cleanDigits = contact.phone.replace(/[^\d+]/g, "");
  const waHref = `https://wa.me/${cleanDigits.replace(
    /^\+/,
    ""
  )}?text=${encodeURIComponent(alertText)}`;
  const smsHref = `sms:${cleanDigits}?body=${encodeURIComponent(alertText)}`;

  return (
    <section className="space-y-3 rounded-3xl border border-blue-300 bg-blue-50 p-5 text-blue-950 sm:p-6">
      <div className="space-y-1">
        <h3 className="text-[22px] font-extrabold">
          Alert {contact.name} now
        </h3>
        <p className="text-[17px] font-medium">
          Scammers say &apos;tell no one&apos;. Telling someone breaks the
          trick.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <a
          href={`tel:${cleanDigits}`}
          className="flex min-h-[54px] items-center justify-center gap-2 rounded-xl bg-blue-900 px-4 py-3 text-[17px] font-bold text-white hover:bg-blue-950"
        >
          <PhoneCall className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>Call {contact.name}</span>
        </a>

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[54px] items-center justify-center gap-2 rounded-xl border border-blue-300 bg-white px-4 py-3 text-[17px] font-bold text-slate-900 hover:bg-slate-100"
        >
          <MessageCircle className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>WhatsApp</span>
        </a>

        <a
          href={smsHref}
          className="flex min-h-[54px] items-center justify-center gap-2 rounded-xl border border-blue-300 bg-white px-4 py-3 text-[17px] font-bold text-slate-900 hover:bg-slate-100"
        >
          <MessageSquare className="h-5 w-5 shrink-0 text-blue-800" aria-hidden="true" />
          <span>Send SMS</span>
        </a>
      </div>
    </section>
  );
}
