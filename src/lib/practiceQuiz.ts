export interface QuizScenario {
  id: string;
  category: string;
  prompt: string;
  answer: "SCAM" | "SAFE";
  explanation: string;
  redFlagTaught: string;
}

export const PRACTICE_QUIZ_SCENARIOS: QuizScenario[] = [
  {
    id: "digital-arrest",
    category: "Video Call",
    prompt:
      "A man in a police uniform calls on WhatsApp video. He shows an arrest paper and says you are under 'digital arrest' until you pay a bail deposit.",
    answer: "SCAM",
    explanation:
      "No Indian agency ever arrests anyone over a video call or asks for money to avoid arrest.",
    redFlagTaught: "Fake arrest + video call + money demand",
  },
  {
    id: "fake-kyc-sms",
    category: "SMS Alert",
    prompt:
      "An SMS says: 'Your bank KYC expires in 2 hours. Click bit.ly/sbi-kyc-now to avoid account block.'",
    answer: "SCAM",
    explanation:
      "Banks never ask you to update KYC through shortened links or sudden 2-hour threats.",
    redFlagTaught: "Shortened link + rush deadline",
  },
  {
    id: "courier-drugs",
    category: "Phone Call",
    prompt:
      "An automated call says your FedEx parcel to Taiwan was stopped with illegal drugs and your Aadhaar, and tells you to press 1 to speak to Narcotics Police.",
    answer: "SCAM",
    explanation:
      "Scammers invent fake drug parcels to scare you into transferring money to 'clear' your name.",
    redFlagTaught: "Fake courier + narcotics threat",
  },
  {
    id: "fake-job-fee",
    category: "WhatsApp Message",
    prompt:
      "A recruiter offers Rs. 4,000 a day to rate hotels online, but asks you to pay a Rs. 2,000 'refundable registration fee' first.",
    answer: "SCAM",
    explanation:
      "Real employers never ask job seekers to pay registration fees or task deposits.",
    redFlagTaught: "Upfront fee for easy daily pay",
  },
  {
    id: "investment-group",
    category: "Group Chat",
    prompt:
      "You are added to a VIP stock trading WhatsApp group promising 300% guaranteed returns if you transfer money to a special app.",
    answer: "SCAM",
    explanation:
      "Nobody can guarantee 300% stock returns—these apps show fake profits and block withdrawals.",
    redFlagTaught: "Guaranteed huge returns",
  },
  {
    id: "cloned-voice",
    category: "Urgent Call",
    prompt:
      "A voice sounding just like your relative cries that they are in a hospital after an accident and asks for Rs. 35,000 by UPI right now from a stranger's number.",
    answer: "SCAM",
    explanation:
      "Criminals can mimic voices with AI. Always hang up and call your relative's saved number first.",
    redFlagTaught: "Voice panic + unknown number + urgent UPI",
  },
  {
    id: "trai-sim-block",
    category: "Phone Call",
    prompt:
      "A caller claiming to be from TRAI says your mobile number will be disconnected in 1 hour for illegal ads unless you share your Aadhaar and stay on the call.",
    answer: "SCAM",
    explanation:
      "TRAI never calls individuals to threaten SIM disconnection or ask for Aadhaar details.",
    redFlagTaught: "Fake government threat + urgency",
  },
  {
    id: "genuine-bank-alert",
    category: "SMS Alert",
    prompt:
      "Your bank sends an SMS from its official sender ID: 'Your monthly e-statement for April is ready on your official mobile banking app. Never share OTP or PIN.'",
    answer: "SAFE",
    explanation:
      "It has no suspicious link, no fear tactic, and does not ask for money, OTP, or PIN.",
    redFlagTaught: "Official info with zero links or demands",
  },
];
