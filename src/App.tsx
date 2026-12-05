import {
  AlertCircle,
  Camera,
  Contrast,
  Eye,
  FileText,
  Link2,
  Loader2,
  Lock,
  PhoneCall,
  RotateCcw,
  Shield,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { AlreadyPaidFlow } from "./components/AlreadyPaidFlow.tsx";
import { ComplaintHelper } from "./components/ComplaintHelper.tsx";
import { ExampleChips } from "./components/ExampleChips.tsx";
import { FamilySafeWordCard } from "./components/FamilySafeWordCard.tsx";
import { FlagCard } from "./components/FlagCard.tsx";
import { LearnPage } from "./components/LearnPage.tsx";
import { LinkCheckerPage } from "./components/LinkCheckerPage.tsx";
import { OfficialDirectoryModal } from "./components/OfficialDirectoryModal.tsx";
import {
  OfflineBanner,
  PWAInstallButton,
} from "./components/PWAInstallButton.tsx";
import { PanicModeWizard } from "./components/PanicModeWizard.tsx";
import { PracticeQuizPage } from "./components/PracticeQuizPage.tsx";
import { ResultView } from "./components/ResultView.tsx";
import { TrustedContactSetup } from "./components/TrustedContactCard.tsx";
import { VoiceInputButton } from "./components/VoiceInputButton.tsx";
import {
  DEFAULT_SETTINGS,
  loadAccessibilitySettings,
  loadTrustedContact,
  saveAccessibilitySettings,
  saveTrustedContact,
  type AccessibilitySettings,
  type TextSizeLevel,
  type TrustedContact,
} from "./lib/accessibility.ts";
import type { ExampleScenario } from "./lib/examples.ts";
import {
  compressImageFile,
  type CompressedImageResult,
} from "./lib/imageUtils.ts";
import { analyzeLinks } from "./lib/linkChecker.ts";
import { evaluateRules } from "./lib/rules.ts";
import {
  FLAG_OPTIONS,
  sanitizeInput,
  type AnalyzeResponse,
  type FlagKey,
  type LinkCheckResponse,
} from "./lib/schema.ts";

type RoutePath = "/" | "/learn" | "/links" | "/practice";

function getInitialRoute(): RoutePath {
  if (typeof window === "undefined") {
    return "/";
  }
  const path = window.location.pathname;
  if (path === "/learn" || path === "/links" || path === "/practice") {
    return path;
  }
  return "/";
}

export default function App() {
  const [route, setRoute] = useState<RoutePath>(getInitialRoute);
  const [text, setText] = useState("");
  const [selectedFlags, setSelectedFlags] = useState<FlagKey[]>([]);
  const [activeExample, setActiveExample] = useState<
    ExampleScenario["id"] | null
  >(null);
  const [uploadedImage, setUploadedImage] =
    useState<CompressedImageResult | null>(null);
  const [imageProcessing, setImageProcessing] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<AnalyzeResponse | null>(null);
  const [fromPanicMode, setFromPanicMode] = useState(false);

  const [showPanicWizard, setShowPanicWizard] = useState(false);
  const [showAlreadyPaid, setShowAlreadyPaid] = useState(false);
  const [showComplaintHelper, setShowComplaintHelper] = useState(false);
  const [showDirectory, setShowDirectory] = useState(false);

  const [quickLinkInput, setQuickLinkInput] = useState("");
  const [quickLinkResult, setQuickLinkResult] =
    useState<LinkCheckResponse | null>(null);

  const [settings, setSettings] = useState<AccessibilitySettings>(() =>
    loadAccessibilitySettings()
  );
  const [trustedContact, setTrustedContact] = useState<TrustedContact | null>(
    () => loadTrustedContact()
  );

  const fileInputRef = useRef<HTMLInputElement>(null);
  const resultSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handlePopState() {
      setRoute(getInitialRoute());
    }
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    saveAccessibilitySettings(settings);
    const root = document.documentElement;
    root.dataset.textSize = settings.textSize;
    root.classList.toggle("high-contrast", settings.highContrast);
  }, [settings]);

  useEffect(() => {
    if (result) {
      const heading = document.getElementById("verdict-heading");
      if (heading) {
        heading.focus();
      } else {
        resultSectionRef.current?.scrollIntoView({ behavior: "smooth" });
      }
    }
  }, [result]);

  function navigateTo(nextRoute: RoutePath) {
    if (typeof window !== "undefined") {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      if (window.location.pathname !== nextRoute) {
        window.history.pushState({}, "", nextRoute);
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    setRoute(nextRoute);
  }

  function toggleFlag(flag: FlagKey) {
    setActiveExample(null);
    setErrorMsg(null);
    setSelectedFlags((prev) =>
      prev.includes(flag) ? prev.filter((item) => item !== flag) : [...prev, flag]
    );
  }

  function handleSelectExample(example: ExampleScenario) {
    setText(example.text);
    setSelectedFlags(example.flags);
    setActiveExample(example.id);
    setErrorMsg(null);
  }

  function handleResetForm() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setResult(null);
    setFromPanicMode(false);
    setErrorMsg(null);
    setText("");
    setSelectedFlags([]);
    setActiveExample(null);
    setUploadedImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    setErrorMsg(null);
    setImageProcessing(true);
    try {
      const compressed = await compressImageFile(file);
      setUploadedImage(compressed);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Could not use this image. Please try another PNG, JPG, or WebP file.";
      setErrorMsg(message);
      setUploadedImage(null);
    } finally {
      setImageProcessing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  function handleVoiceTranscript(spoken: string) {
    setActiveExample(null);
    setErrorMsg(null);
    setText((prev) => (prev.trim() ? `${prev.trim()} ${spoken}` : spoken));
  }

  const trimmedLength = text.trim().length;
  const canSubmit =
    trimmedLength >= 10 || selectedFlags.length > 0 || uploadedImage !== null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit || loading) {
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setFromPanicMode(false);

    const sanitized = sanitizeInput(text);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: sanitized,
          flags: selectedFlags,
          ...(uploadedImage
            ? {
                imageBase64: uploadedImage.base64,
                mimeType: uploadedImage.mimeType,
              }
            : {}),
        }),
      });

      const payload = (await response.json()) as
        | AnalyzeResponse
        | { error?: string };

      if (!response.ok) {
        if ("error" in payload && typeof payload.error === "string") {
          setErrorMsg(payload.error);
        } else {
          setResult(evaluateRules(sanitized, selectedFlags));
        }
        return;
      }

      if ("verdict" in payload) {
        setResult(payload);
      } else {
        setResult(evaluateRules(sanitized, selectedFlags));
      }
    } catch {
      setResult(evaluateRules(sanitized, selectedFlags));
    } finally {
      setLoading(false);
    }
  }

  async function handleQuickLinkCheck(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleaned = sanitizeInput(quickLinkInput);
    if (!cleaned) {
      return;
    }
    try {
      const res = await fetch("/api/link-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: cleaned }),
      });
      if (!res.ok) {
        setQuickLinkResult(analyzeLinks(cleaned));
        return;
      }
      const data = (await res.json()) as LinkCheckResponse;
      setQuickLinkResult(data);
    } catch {
      setQuickLinkResult(analyzeLinks(cleaned));
    }
  }

  function updateTextSize(size: TextSizeLevel) {
    setSettings((prev) => ({ ...prev, textSize: size }));
  }

  function handleSaveTrustedContact(next: TrustedContact | null) {
    setTrustedContact(next);
    saveTrustedContact(next);
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-blue-900 focus:px-4 focus:py-3 focus:text-white"
      >
        Skip to main content
      </a>

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:gap-8 sm:px-6">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              setResult(null);
              navigateTo("/");
            }}
            className="flex items-center gap-2.5 text-[20px] font-extrabold tracking-tight text-slate-950 whitespace-nowrap shrink-0"
          >
            <span
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-900 text-white"
              aria-hidden="true"
            >
              <Shield className="h-5 w-5" />
            </span>
            <span>Fraud Shield</span>
          </a>

          {!settings.simpleMode && (
            <nav
              aria-label="Main navigation"
              className="flex items-center gap-3 overflow-x-auto text-[15px] font-semibold text-slate-700 sm:gap-6 sm:text-[16px]"
            >
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo("/");
                }}
                className={`min-h-[44px] inline-flex items-center whitespace-nowrap shrink-0 hover:text-slate-950 ${
                  route === "/"
                    ? "text-blue-900 underline decoration-2 underline-offset-8"
                    : ""
                }`}
              >
                Checker
              </a>
              <a
                href="/links"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo("/links");
                }}
                className={`min-h-[44px] inline-flex items-center whitespace-nowrap shrink-0 hover:text-slate-950 ${
                  route === "/links"
                    ? "text-blue-900 underline decoration-2 underline-offset-8"
                    : ""
                }`}
              >
                Links
              </a>
              <a
                href="/practice"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo("/practice");
                }}
                className={`min-h-[44px] inline-flex items-center whitespace-nowrap shrink-0 hover:text-slate-950 ${
                  route === "/practice"
                    ? "text-blue-900 underline decoration-2 underline-offset-8"
                    : ""
                }`}
              >
                Practice
              </a>
              <a
                href="/learn"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo("/learn");
                }}
                className={`min-h-[44px] inline-flex items-center whitespace-nowrap shrink-0 hover:text-slate-950 ${
                  route === "/learn"
                    ? "text-blue-900 underline decoration-2 underline-offset-8"
                    : ""
                }`}
              >
                4 Red Flags
              </a>
            </nav>
          )}

          <a
            href="tel:1930"
            className="hidden min-h-[44px] items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-[16px] font-bold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-emerald-800 sm:inline-flex"
          >
            <PhoneCall className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Call 1930</span>
          </a>
        </div>

        <div className="border-t border-slate-100 bg-slate-50/70">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[13px] font-bold text-slate-600">
                Text:
              </span>
              {(
                [
                  { id: "normal", label: "A-" },
                  { id: "large", label: "A" },
                  { id: "xlarge", label: "A+" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={settings.textSize === item.id}
                  onClick={() => updateTextSize(item.id)}
                  className={`min-h-[38px] min-w-[40px] rounded-lg border px-2.5 text-[14px] font-bold transition-colors ${
                    settings.textSize === item.id
                      ? "border-blue-800 bg-blue-900 text-white"
                      : "border-slate-300 bg-white text-slate-800 hover:bg-slate-100"
                  }`}
                >
                  {item.label}
                </button>
              ))}

              <button
                type="button"
                aria-pressed={settings.highContrast}
                onClick={() =>
                  setSettings((prev) => ({
                    ...prev,
                    highContrast: !prev.highContrast,
                  }))
                }
                className={`ml-1 inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 text-[14px] font-bold whitespace-nowrap transition-colors ${
                  settings.highContrast
                    ? "border-slate-950 bg-slate-950 text-white"
                    : "border-slate-300 bg-white text-slate-800 hover:bg-slate-100"
                }`}
              >
                <Contrast className="h-4 w-4" aria-hidden="true" />
                <span>High Contrast</span>
              </button>

              <button
                type="button"
                aria-pressed={settings.simpleMode}
                onClick={() =>
                  setSettings((prev) => ({
                    ...prev,
                    simpleMode: !prev.simpleMode,
                  }))
                }
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 text-[14px] font-bold whitespace-nowrap transition-colors ${
                  settings.simpleMode
                    ? "border-blue-800 bg-blue-900 text-white"
                    : "border-slate-300 bg-white text-slate-800 hover:bg-slate-100"
                }`}
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
                <span>Simple mode</span>
              </button>

              {(settings.textSize !== DEFAULT_SETTINGS.textSize ||
                settings.highContrast ||
                settings.simpleMode) && (
                <button
                  type="button"
                  onClick={() => setSettings(DEFAULT_SETTINGS)}
                  className="min-h-[38px] px-2 text-[13px] font-semibold text-slate-600 underline hover:text-slate-950"
                >
                  Reset view
                </button>
              )}
            </div>

            <PWAInstallButton />
          </div>
        </div>
      </header>

      <OfflineBanner />

      <main
        id="main-content"
        className="mx-auto w-full max-w-5xl flex-1 px-4 pt-6 pb-24 sm:px-6 sm:pt-10"
      >
        {route === "/learn" && !settings.simpleMode ? (
          <LearnPage onBackToChecker={() => navigateTo("/")} />
        ) : route === "/links" && !settings.simpleMode ? (
          <LinkCheckerPage onBackToChecker={() => navigateTo("/")} />
        ) : route === "/practice" && !settings.simpleMode ? (
          <PracticeQuizPage onBackToChecker={() => navigateTo("/")} />
        ) : result ? (
          <div ref={resultSectionRef}>
            <ResultView
              result={result}
              fromPanicMode={fromPanicMode}
              trustedContact={trustedContact}
              onCheckAnother={handleResetForm}
              onAlreadyPaid={() => setShowAlreadyPaid(true)}
            />
          </div>
        ) : (
          <div className="space-y-6">
            <section className="space-y-3">
              <h1 className="text-[28px] font-extrabold leading-tight tracking-tight text-slate-950 sm:text-[36px]">
                Spot a digital arrest scam in seconds
              </h1>
              <p className="max-w-2xl text-[18px] leading-relaxed text-slate-700">
                Got a scary call or message? Check it here. It&apos;s free and
                private.
              </p>
            </section>

            {!settings.simpleMode && (
              <div
                role="note"
                className="flex items-start gap-3.5 rounded-2xl border border-amber-300 bg-amber-100 px-5 py-4 text-amber-950"
              >
                <AlertCircle
                  className="mt-0.5 h-6 w-6 shrink-0 text-amber-800"
                  aria-hidden="true"
                />
                <p className="text-[18px] font-bold leading-snug">
                  If someone is on the line with you right now: HANG UP. Real
                  police never arrest anyone over a video call.
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
              <div
                className={
                  settings.simpleMode
                    ? "mx-auto max-w-2xl space-y-5"
                    : "grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start"
                }
              >
                <div
                  className={`space-y-5 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 ${
                    settings.simpleMode ? "" : "lg:col-span-7"
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="caller-text"
                        className="block text-[19px] font-bold text-slate-950"
                      >
                        What is the caller saying? Type or paste it here.
                      </label>
                      {(text.length > 0 ||
                        selectedFlags.length > 0 ||
                        uploadedImage !== null) && (
                        <button
                          type="button"
                          onClick={handleResetForm}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-[15px] font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        >
                          <RotateCcw className="h-4 w-4" aria-hidden="true" />
                          <span>Clear</span>
                        </button>
                      )}
                    </div>

                    <textarea
                      id="caller-text"
                      name="caller-text"
                      rows={5}
                      maxLength={2000}
                      value={text}
                      onChange={(e) => {
                        setText(e.target.value);
                        setActiveExample(null);
                        setErrorMsg(null);
                      }}
                      placeholder="Example: They said I am under arrest and must pay money to clear my name."
                      className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3.5 text-[18px] leading-relaxed text-slate-950 placeholder:text-slate-500 focus:border-blue-700 focus:bg-white focus:outline-none"
                    />

                    {!settings.simpleMode && (
                      <div className="flex flex-wrap items-center gap-2.5 pt-1">
                        <VoiceInputButton
                          onTranscript={handleVoiceTranscript}
                        />

                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={handleFileChange}
                          className="sr-only"
                          id="screenshot-upload"
                        />
                        <button
                          type="button"
                          disabled={imageProcessing}
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-[16px] font-bold text-slate-900 hover:bg-slate-100 disabled:opacity-60"
                        >
                          <Camera
                            className="h-5 w-5 shrink-0 text-blue-900"
                            aria-hidden="true"
                          />
                          <span>
                            {imageProcessing
                              ? "Preparing image..."
                              : "Upload a screenshot or photo"}
                          </span>
                        </button>
                      </div>
                    )}
                  </div>

                  {!settings.simpleMode && uploadedImage && (
                    <div className="flex items-center justify-between gap-4 rounded-2xl border border-blue-200 bg-blue-50 p-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={uploadedImage.previewUrl}
                          alt="Uploaded screenshot preview"
                          className="h-16 w-16 rounded-xl object-cover border border-slate-200 bg-white"
                        />
                        <div className="text-[15px]">
                          <p className="font-bold text-slate-950">
                            Screenshot ready to check
                          </p>
                          <p className="text-slate-700 tabular-nums">
                            {Math.max(
                              1,
                              Math.round(uploadedImage.byteSize / 1024)
                            )}{" "}
                            KB · Never saved
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setUploadedImage(null)}
                        aria-label="Remove uploaded image"
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}

                  {!settings.simpleMode && (
                    <ExampleChips
                      activeId={activeExample}
                      onSelect={handleSelectExample}
                    />
                  )}

                  {errorMsg && (
                    <div
                      role="alert"
                      className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-[17px] font-semibold text-red-900"
                    >
                      {errorMsg}
                    </div>
                  )}

                  <div className="space-y-3 pt-1">
                    <button
                      type="submit"
                      disabled={!canSubmit || loading}
                      className="flex min-h-[64px] w-full items-center justify-center gap-3 rounded-2xl bg-blue-900 px-6 py-4 text-[20px] font-bold text-white shadow-sm transition-colors duration-150 hover:bg-blue-950 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
                    >
                      {loading ? (
                        <>
                          <Loader2
                            className="h-6 w-6 animate-spin"
                            aria-hidden="true"
                          />
                          <span>Checking... this takes a few seconds.</span>
                        </>
                      ) : (
                        <span>Check Now</span>
                      )}
                    </button>

                    <div className="flex flex-wrap items-center justify-between gap-3 text-[16px] text-slate-600">
                      <span className="inline-flex items-center gap-2 font-medium">
                        <Lock
                          className="h-4 w-4 shrink-0 text-slate-500"
                          aria-hidden="true"
                        />
                        <span>We do not save or share what you type.</span>
                      </span>

                      {!settings.simpleMode && (
                        <button
                          type="button"
                          onClick={() => navigateTo("/learn")}
                          className="min-h-[44px] font-bold text-blue-900 underline decoration-2 underline-offset-4 hover:text-blue-950"
                        >
                          Learn the 4 red flags
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {!settings.simpleMode && (
                  <fieldset className="space-y-3 lg:col-span-5">
                    <legend className="mb-1 text-[19px] font-bold text-slate-950">
                      Or tap any warning signs you see
                    </legend>
                    <div className="space-y-3">
                      {FLAG_OPTIONS.map((flag) => (
                        <FlagCard
                          key={flag.id}
                          id={flag.id}
                          label={flag.label}
                          selected={selectedFlags.includes(flag.id)}
                          onToggle={toggleFlag}
                        />
                      ))}
                    </div>
                  </fieldset>
                )}
              </div>
            </form>

            {!settings.simpleMode && (
              <div className="space-y-6 pt-2">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => setShowAlreadyPaid(true)}
                    className="flex min-h-[64px] items-center justify-center gap-2.5 rounded-2xl border-2 border-red-300 bg-red-50 px-5 py-4 text-[18px] font-extrabold text-red-900 transition-colors hover:bg-red-100"
                  >
                    <ShieldAlert className="h-6 w-6 shrink-0" aria-hidden="true" />
                    <span>I already sent money</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowComplaintHelper(true)}
                    className="flex min-h-[64px] items-center justify-center gap-2.5 rounded-2xl border border-slate-300 bg-white px-5 py-4 text-[18px] font-bold text-slate-900 transition-colors hover:bg-slate-100"
                  >
                    <FileText
                      className="h-6 w-6 shrink-0 text-blue-900"
                      aria-hidden="true"
                    />
                    <span>Write cybercrime report</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowDirectory(true)}
                    className="flex min-h-[64px] items-center justify-center gap-2.5 rounded-2xl border border-slate-300 bg-white px-5 py-4 text-[18px] font-bold text-slate-900 transition-colors hover:bg-slate-100"
                  >
                    <PhoneCall
                      className="h-6 w-6 shrink-0 text-emerald-700"
                      aria-hidden="true"
                    />
                    <span>Official helplines</span>
                  </button>
                </div>

                <section className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-[21px] font-bold text-slate-950">
                        Check a suspicious link or SMS URL
                      </h2>
                      <p className="text-[16px] text-slate-700">
                        Checks the web address safely without opening it.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigateTo("/links")}
                      className="min-h-[44px] font-bold text-blue-900 underline"
                    >
                      Open full Link Checker
                    </button>
                  </div>

                  <form
                    onSubmit={handleQuickLinkCheck}
                    className="flex flex-col gap-3 sm:flex-row"
                  >
                    <input
                      type="text"
                      aria-label="Paste a link or SMS to check"
                      value={quickLinkInput}
                      onChange={(e) => setQuickLinkInput(e.target.value)}
                      placeholder="Paste link here (e.g. http://sbi-kyc.xyz)"
                      className="min-h-[52px] flex-1 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-[17px] text-slate-950 focus:border-blue-700 focus:bg-white focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={!quickLinkInput.trim()}
                      className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-blue-900 px-5 py-2.5 text-[17px] font-bold text-white hover:bg-blue-950 disabled:bg-slate-300 disabled:text-slate-600"
                    >
                      <Link2 className="h-5 w-5" aria-hidden="true" />
                      <span>Check Link</span>
                    </button>
                  </form>

                  {quickLinkResult && (
                    <div
                      className={`space-y-2 rounded-2xl border p-4 ${
                        quickLinkResult.verdict === "SCAM"
                          ? "border-red-300 bg-red-50 text-red-950"
                          : quickLinkResult.verdict === "SUSPICIOUS"
                          ? "border-amber-300 bg-amber-50 text-amber-950"
                          : "border-emerald-300 bg-emerald-50 text-emerald-950"
                      }`}
                    >
                      <p className="text-[18px] font-extrabold">
                        {quickLinkResult.verdict === "SCAM"
                          ? "DANGER: FAKE LINK SIGNS FOUND"
                          : quickLinkResult.verdict === "SUSPICIOUS"
                          ? "THIS LINK LOOKS SUSPICIOUS"
                          : "NO FAKE-LINK SIGNS FOUND"}
                        {" · "}
                        <span className="tabular-nums">
                          {quickLinkResult.risk_score}/100
                        </span>
                      </p>
                      <p className="text-[16px] font-medium">
                        {quickLinkResult.reasons[0]} Do not click—open the
                        official app or type the official website yourself.
                      </p>
                    </div>
                  )}
                </section>

                <TrustedContactSetup
                  contact={trustedContact}
                  onSave={handleSaveTrustedContact}
                />

                <FamilySafeWordCard />
              </div>
            )}
          </div>
        )}
      </main>

      {route === "/" && !result && !showPanicWizard && !showAlreadyPaid && (
        <div className="pointer-events-none fixed right-0 bottom-3 left-0 z-40 flex justify-center px-4">
          <button
            type="button"
            onClick={() => setShowPanicWizard(true)}
            className="pointer-events-auto flex min-h-[54px] items-center justify-center gap-2.5 rounded-2xl bg-red-600 px-6 py-3 text-[17px] font-extrabold tracking-wide text-white shadow-lg transition-colors hover:bg-red-700 active:bg-red-800"
          >
            <ShieldAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>I&apos;M ON A CALL RIGHT NOW</span>
          </button>
        </div>
      )}

      {showPanicWizard && (
        <PanicModeWizard
          onClose={() => setShowPanicWizard(false)}
          onComplete={(panicResult) => {
            setShowPanicWizard(false);
            setFromPanicMode(true);
            setResult(panicResult);
            setRoute("/");
          }}
        />
      )}

      {showAlreadyPaid && (
        <AlreadyPaidFlow
          onClose={() => setShowAlreadyPaid(false)}
          onOpenComplaintHelper={() => {
            setShowAlreadyPaid(false);
            setShowComplaintHelper(true);
          }}
        />
      )}

      {showComplaintHelper && (
        <ComplaintHelper onClose={() => setShowComplaintHelper(false)} />
      )}

      {showDirectory && (
        <OfficialDirectoryModal onClose={() => setShowDirectory(false)} />
      )}

      {!settings.simpleMode && (
        <footer className="border-t border-slate-200 bg-white">
          <div className="mx-auto max-w-5xl space-y-4 px-4 py-8 pb-24 sm:px-6">
            <div className="space-y-2">
              <h2 className="text-[19px] font-bold text-slate-950">
                About Fraud Shield &amp; How It Works
              </h2>
              <p className="max-w-3xl text-[16px] leading-relaxed text-slate-700">
                Fraud Shield checks your description, screenshots, or links
                against proven scam rules and AI language checks at the same
                time. Even when offline or if the AI is busy, built-in safety
                rules protect you right away. Nothing you type or upload is
                saved or logged on any server.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-[16px] font-bold text-slate-900">
              <a href="tel:1930" className="text-emerald-800 hover:underline">
                Cyber Fraud Helpline: 1930
              </a>
              <a href="tel:112" className="text-red-800 hover:underline">
                Police Emergency: 112
              </a>
              <a
                href="https://cybercrime.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-900 hover:underline"
              >
                cybercrime.gov.in
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-[16px] font-semibold text-blue-900">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  setResult(null);
                  navigateTo("/");
                }}
                className="min-h-[44px] inline-flex items-center hover:underline"
              >
                Checker
              </a>
              <a
                href="/links"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo("/links");
                }}
                className="min-h-[44px] inline-flex items-center hover:underline"
              >
                Link Checker
              </a>
              <a
                href="/practice"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo("/practice");
                }}
                className="min-h-[44px] inline-flex items-center hover:underline"
              >
                Practice Quiz
              </a>
              <a
                href="/learn"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo("/learn");
                }}
                className="min-h-[44px] inline-flex items-center hover:underline"
              >
                4 Red Flags
              </a>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
