import {
  ArrowLeft,
  ExternalLink,
  IndianRupee,
  KeyRound,
  Printer,
  ShieldAlert,
  Users,
  VideoOff,
} from "lucide-react";
import { useState } from "react";
import { CallButton } from "./CallButton.tsx";
import { OfficialDirectoryContent } from "./OfficialDirectoryModal.tsx";

interface LearnPageProps {
  onBackToChecker: () => void;
}

interface RedFlagCardData {
  id: string;
  number: string;
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
  FallbackIcon: typeof VideoOff;
}

const RED_FLAG_CARDS: RedFlagCardData[] = [
  {
    id: "video-arrest",
    number: "Red Flag 1",
    title: "No agency arrests people over a video call.",
    description:
      "Real police, CBI, NCB, customs, or courts never put anyone under 'digital arrest' on WhatsApp, Skype, or a phone call.",
    imageSrc: "/src/assets/images/flag_video_call_1796451358603.jpg",
    imageAlt:
      "Illustration showing a smartphone video call blocked by a protective shield",
    FallbackIcon: VideoOff,
  },
  {
    id: "money-clear",
    number: "Red Flag 2",
    title: "Real police never ask for money to clear a case.",
    description:
      "There is no such thing as a 'safe RBI account' or 'verification deposit'. Anyone asking for money to close a case is a scammer.",
    imageSrc: "/src/assets/images/flag_money_demand_1796451358539.jpg",
    imageAlt:
      "Illustration showing a shield stopping a suspicious money transfer",
    FallbackIcon: IndianRupee,
  },
  {
    id: "secrecy-pressure",
    number: "Red Flag 3",
    title: "'Stay on the line' and 'tell no one' are pressure tricks.",
    description:
      "Scammers stop you from talking to family because one calm conversation with someone you trust breaks their lie.",
    imageSrc: "/src/assets/images/flag_secrecy_pressure_1796451359318.jpg",
    imageAlt:
      "Illustration showing a family standing together protected by a calm green shield",
    FallbackIcon: Users,
  },
  {
    id: "otp-pin",
    number: "Red Flag 4",
    title: "Government offices never ask for your OTP or bank PIN.",
    description:
      "Never share your Aadhaar photo, bank password, UPI PIN, card CVV, or one-time code with anyone on a call or link.",
    imageSrc: "/src/assets/images/flag_otp_pin_1796451360099.jpg",
    imageAlt:
      "Illustration showing a smartphone passcode safely locked behind a shield",
    FallbackIcon: KeyRound,
  },
];

const ALREADY_PAID_STEPS = [
  "Call 1930 right away. Reporting in the first hour helps cyber police freeze stolen money before it leaves the bank.",
  "Tell your bank immediately to block your card, UPI, or net banking and mark the transfer as fraud.",
  "Keep screenshots of the call, chat, phone number, and payment receipt as proof.",
  "File a full complaint online at cybercrime.gov.in as soon as you can.",
];

function FlagIllustration({ card }: { card: RedFlagCardData }) {
  const [failed, setFailed] = useState(false);
  const Icon = card.FallbackIcon;

  if (failed) {
    return (
      <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 rounded-2xl bg-slate-100 p-6 text-slate-700">
        <Icon className="h-12 w-12 text-blue-900" aria-hidden="true" />
        <span className="text-[16px] font-semibold">{card.number}</span>
      </div>
    );
  }

  return (
    <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl bg-slate-100">
      <img
        src={card.imageSrc}
        alt={card.imageAlt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
      />
    </div>
  );
}

export function LearnPage({ onBackToChecker }: LearnPageProps) {
  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToChecker}
            className="no-print inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-[18px] font-bold text-slate-900 transition-colors duration-150 hover:bg-slate-100"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            <span>Back to Checker</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="no-print inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-[17px] font-bold text-slate-900 transition-colors duration-150 hover:bg-slate-100"
          >
            <Printer className="h-5 w-5 text-blue-900" aria-hidden="true" />
            <span>Print Family Safety Card</span>
          </button>
        </div>

        <h1 className="text-[28px] font-extrabold leading-tight tracking-tight text-slate-950 sm:text-[36px]">
          The 4 red flags of a digital arrest scam
        </h1>
        <p className="max-w-2xl text-[18px] leading-relaxed text-slate-700">
          Know these four warning signs so you can spot a fake call in seconds
          and help protect your parents and family.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {RED_FLAG_CARDS.map((card) => (
          <article
            key={card.id}
            className="flex flex-col justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6"
          >
            <div className="space-y-4">
              <FlagIllustration card={card} />
              <div className="space-y-2">
                <p className="text-[15px] font-bold text-blue-900">
                  {card.number}
                </p>
                <h2 className="text-[22px] font-bold leading-snug text-slate-950">
                  {card.title}
                </h2>
                <p className="text-[18px] leading-relaxed text-slate-700">
                  {card.description}
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>

      <section
        aria-labelledby="already-paid-heading"
        className="space-y-6 rounded-3xl border border-amber-300 bg-amber-50 p-6 sm:p-8"
      >
        <div className="flex items-start gap-4">
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-600 text-white"
            aria-hidden="true"
          >
            <ShieldAlert className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h2
              id="already-paid-heading"
              className="text-[26px] font-extrabold leading-tight text-amber-950"
            >
              What to do if you already paid
            </h2>
            <p className="text-[18px] font-medium text-amber-900">
              Do not blame yourself. Act quickly — fast steps can help freeze
              the money.
            </p>
          </div>
        </div>

        <ol className="space-y-3.5">
          {ALREADY_PAID_STEPS.map((step, index) => (
            <li key={step} className="flex items-start gap-3.5">
              <span
                className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-900 text-[16px] font-bold tabular-nums text-white"
                aria-hidden="true"
              >
                {index + 1}
              </span>
              <span className="text-[18px] font-medium leading-relaxed text-amber-950">
                {step}
              </span>
            </li>
          ))}
        </ol>

        <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
          <CallButton label="Call 1930 now" />
          <a
            href="https://cybercrime.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[64px] w-full items-center justify-center gap-2.5 rounded-2xl border border-slate-300 bg-white px-5 py-4 text-[18px] font-bold text-slate-900 transition-colors duration-150 hover:bg-slate-100"
          >
            <span>Report at cybercrime.gov.in</span>
            <ExternalLink className="h-5 w-5 shrink-0" aria-hidden="true" />
          </a>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-slate-50 p-5 sm:p-7">
        <OfficialDirectoryContent />
      </section>
    </div>
  );
}
