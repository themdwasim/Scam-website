import type { FlagKey } from "./schema.ts";

export interface ExampleScenario {
  id:
    | "scam"
    | "suspicious"
    | "safe"
    | "courier"
    | "job"
    | "cloned_voice";
  chipLabel: string;
  text: string;
  flags: FlagKey[];
}

export const BUILTIN_EXAMPLES: ExampleScenario[] = [
  {
    id: "scam",
    chipLabel: "Scam example",
    text: "A man in police uniform on video call said a parcel in my name has drugs. He said I am under digital arrest, must stay on the call, not tell my family, and transfer 85,000 rupees to a safe RBI account.",
    flags: ["ARREST_CLAIM", "STAY_ON_CALL", "SECRECY", "MONEY_DEMAND"],
  },
  {
    id: "suspicious",
    chipLabel: "Suspicious example",
    text: "I got an SMS saying my KYC will expire today and I must click a link to update my bank details.",
    flags: ["SENSITIVE_DATA_REQUEST"],
  },
  {
    id: "safe",
    chipLabel: "Safe example",
    text: "My bank sent an SMS saying my statement is ready, with no link and no request for money or OTP.",
    flags: [],
  },
  {
    id: "courier",
    chipLabel: "Fake courier call",
    text: "A caller from FedEx courier said a parcel with my Aadhaar has illegal drugs and passport. They connected me to a customs officer on video call and told me to pay a fine immediately.",
    flags: ["ARREST_CLAIM", "STAY_ON_CALL", "MONEY_DEMAND"],
  },
  {
    id: "job",
    chipLabel: "Fake job offer",
    text: "I got a WhatsApp job offer to like videos from home and earn 5,000 rupees daily. Now they want a 2,500 rupee registration fee and Telegram task deposit before paying me.",
    flags: ["MONEY_DEMAND"],
  },
  {
    id: "cloned_voice",
    chipLabel: "Cloned relative voice",
    text: "Someone called sounding just like my son's voice crying that he had an accident at the airport. He asked me to send 40,000 rupees by UPI right now and not call his old number.",
    flags: ["SECRECY", "MONEY_DEMAND"],
  },
];
