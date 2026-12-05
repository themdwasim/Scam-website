export type TextSizeLevel = "normal" | "large" | "xlarge";

export interface AccessibilitySettings {
  textSize: TextSizeLevel;
  highContrast: boolean;
  simpleMode: boolean;
}

export interface TrustedContact {
  name: string;
  phone: string;
}

const SETTINGS_KEY = "fraud_shield_accessibility_v1";
const CONTACT_KEY = "fraud_shield_trusted_contact_v1";

export const DEFAULT_SETTINGS: AccessibilitySettings = {
  textSize: "normal",
  highContrast: false,
  simpleMode: false,
};

export function loadAccessibilitySettings(): AccessibilitySettings {
  if (typeof window === "undefined") {
    return DEFAULT_SETTINGS;
  }
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) {
      return DEFAULT_SETTINGS;
    }
    const parsed = JSON.parse(raw) as Partial<AccessibilitySettings>;
    const textSize: TextSizeLevel =
      parsed.textSize === "large" || parsed.textSize === "xlarge"
        ? parsed.textSize
        : "normal";
    return {
      textSize,
      highContrast: Boolean(parsed.highContrast),
      simpleMode: Boolean(parsed.simpleMode),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveAccessibilitySettings(
  settings: AccessibilitySettings
): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadTrustedContact(): TrustedContact | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(CONTACT_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<TrustedContact>;
    const name = typeof parsed.name === "string" ? parsed.name.trim() : "";
    const phone = typeof parsed.phone === "string" ? parsed.phone.trim() : "";
    if (!name || !phone) {
      return null;
    }
    return { name, phone };
  } catch {
    return null;
  }
}

export function saveTrustedContact(contact: TrustedContact | null): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    if (!contact) {
      window.localStorage.removeItem(CONTACT_KEY);
    } else {
      window.localStorage.setItem(
        CONTACT_KEY,
        JSON.stringify({
          name: contact.name.trim().slice(0, 60),
          phone: contact.phone.trim().slice(0, 24),
        })
      );
    }
  } catch {
    // Ignore storage quota errors
  }
}
