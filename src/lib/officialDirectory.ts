export interface OfficialContactEntry {
  id: string;
  name: string;
  category: "emergency" | "government" | "bank";
  phone?: string;
  website: string;
  note: string;
}

export const OFFICIAL_DIRECTORY: OfficialContactEntry[] = [
  {
    id: "cyber-1930",
    name: "National Cyber Fraud Helpline",
    category: "emergency",
    phone: "1930",
    website: "https://cybercrime.gov.in",
    note: "Call immediately to report online money fraud and help freeze stolen funds.",
  },
  {
    id: "police-112",
    name: "National Police Emergency",
    category: "emergency",
    phone: "112",
    website: "https://112.gov.in",
    note: "24/7 emergency police help across India.",
  },
  {
    id: "elder-14567",
    name: "Elder Line (Senior Citizen Helpline)",
    category: "emergency",
    phone: "14567",
    website: "https://elderline.dosje.gov.in",
    note: "Free guidance and support for senior citizens across India.",
  },
  {
    id: "women-181",
    name: "Women Helpline",
    category: "emergency",
    phone: "181",
    website: "https://wcd.nic.in",
    note: "24-hour support if someone is threatening or blackmailing you.",
  },
  {
    id: "sanchar-saathi",
    name: "Chakshu (Report Fraud Calls & SMS)",
    category: "government",
    website: "https://sancharsaathi.gov.in",
    note: "Official Department of Telecom portal to report fake TRAI, KYC, or police callers.",
  },
  {
    id: "rbi-sachet",
    name: "RBI Sachet Portal",
    category: "government",
    website: "https://sachet.rbi.org.in",
    note: "Check if an investment or deposit scheme is real and report illegal apps.",
  },
  {
    id: "sbi",
    name: "State Bank of India (SBI)",
    category: "bank",
    phone: "18001234",
    website: "https://sbi.co.in",
    note: "Official toll-free SBI helpline (also 1800 2100).",
  },
  {
    id: "hdfc",
    name: "HDFC Bank",
    category: "bank",
    phone: "18002026161",
    website: "https://www.hdfcbank.com",
    note: "Official HDFC Bank customer care and fraud reporting.",
  },
  {
    id: "icici",
    name: "ICICI Bank",
    category: "bank",
    phone: "18001080",
    website: "https://www.icicibank.com",
    note: "Official ICICI Bank toll-free helpline.",
  },
  {
    id: "axis",
    name: "Axis Bank",
    category: "bank",
    phone: "18004195959",
    website: "https://www.axisbank.com",
    note: "Official Axis Bank toll-free helpline.",
  },
  {
    id: "pnb",
    name: "Punjab National Bank (PNB)",
    category: "bank",
    phone: "18001802222",
    website: "https://www.pnbindia.in",
    note: "Official PNB toll-free customer care.",
  },
  {
    id: "bob",
    name: "Bank of Baroda",
    category: "bank",
    phone: "18005700",
    website: "https://www.bankofbaroda.in",
    note: "Official Bank of Baroda toll-free helpline.",
  },
];
