import { ArrowLeft, HeartHandshake, PhoneCall, Wind, X } from "lucide-react";
import { useEffect, useState } from "react";
import {
  PANIC_QUESTIONS,
  evaluatePanicAnswers,
  type PanicAnswer,
  type PanicQuestionId,
} from "../lib/rules.ts";
import type { AnalyzeResponse } from "../lib/schema.ts";

interface PanicModeWizardProps {
  onClose: () => void;
  onComplete: (result: AnalyzeResponse) => void;
}

export function PanicModeWizard({
  onClose,
  onComplete,
}: PanicModeWizardProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<
    Partial<Record<PanicQuestionId, PanicAnswer>>
  >({});
  const [breathSecondsLeft, setBreathSecondsLeft] = useState(30);
  const [breathingActive, setBreathingActive] = useState(true);

  useEffect(() => {
    if (!breathingActive || breathSecondsLeft <= 0) {
      return;
    }
    const timer = window.setInterval(() => {
      setBreathSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [breathingActive, breathSecondsLeft]);

  const currentQuestion = PANIC_QUESTIONS[stepIndex];
  const progressPercent = Math.round(
    ((stepIndex + 1) / PANIC_QUESTIONS.length) * 100
  );

  // 10-second breathing cycle: 0-3s Breathe in (4s), 4-9s Breathe out (6s)
  const elapsed = 30 - breathSecondsLeft;
  const cyclePos = elapsed % 10;
  const breathCue =
    breathSecondsLeft === 0
      ? "Take one more slow breath. You are in control."
      : cyclePos < 4
      ? "Breathe in slowly (4 seconds)..."
      : "Breathe out gently (6 seconds)...";

  function handleAnswer(choice: PanicAnswer) {
    const nextAnswers = {
      ...answers,
      [currentQuestion.id]: choice,
    };
    setAnswers(nextAnswers);

    if (stepIndex + 1 < PANIC_QUESTIONS.length) {
      setStepIndex(stepIndex + 1);
    } else {
      const verdict = evaluatePanicAnswers(nextAnswers);
      onComplete(verdict);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="panic-wizard-title"
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 px-4 py-5 sm:px-6 sm:py-8"
    >
      <div className="mx-auto flex max-w-2xl flex-col gap-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {stepIndex > 0 && (
              <button
                type="button"
                onClick={() => setStepIndex(stepIndex - 1)}
                className="inline-flex min-h-[48px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-[16px] font-bold text-slate-900 hover:bg-slate-100"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back</span>
              </button>
            )}
            <a
              href="tel:1930"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-[16px] font-bold text-white hover:bg-emerald-800"
            >
              <PhoneCall className="h-4 w-4" aria-hidden="true" />
              <span>Call 1930</span>
            </a>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[48px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-[16px] font-bold text-slate-900 hover:bg-slate-100"
          >
            <X className="h-5 w-5" aria-hidden="true" />
            <span>Close</span>
          </button>
        </div>

        <section className="rounded-3xl border border-blue-200 bg-blue-50 p-5 text-blue-950">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Wind className="h-5 w-5 shrink-0 text-blue-800" aria-hidden="true" />
              <span className="text-[16px] font-bold">
                30-second calm check
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[16px] font-bold tabular-nums text-blue-900">
                {breathSecondsLeft}s
              </span>
              {breathSecondsLeft === 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setBreathSecondsLeft(30);
                    setBreathingActive(true);
                  }}
                  className="rounded-lg bg-white px-2.5 py-1 text-[14px] font-bold text-blue-900 border border-blue-200"
                >
                  Restart
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setBreathingActive((prev) => !prev)}
                  className="rounded-lg bg-white px-2.5 py-1 text-[14px] font-bold text-blue-900 border border-blue-200"
                >
                  {breathingActive ? "Pause" : "Resume"}
                </button>
              )}
            </div>
          </div>
          <p className="mt-2 text-[17px] font-semibold leading-snug">
            Breathe in 4 seconds, out 6. Scammers want you panicked. Slow down.
          </p>
          <p className="mt-1 text-[16px] font-bold text-blue-800">
            {breathCue}
          </p>
        </section>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-[16px] font-bold text-slate-800">
            <span>
              Question {stepIndex + 1} of {PANIC_QUESTIONS.length}
            </span>
            <span className="tabular-nums">{progressPercent}%</span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={stepIndex + 1}
            aria-valuemin={1}
            aria-valuemax={PANIC_QUESTIONS.length}
            className="h-3.5 w-full overflow-hidden rounded-full bg-slate-200"
          >
            <div
              className="h-full rounded-full bg-red-600 transition-all duration-200"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <section className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex items-center gap-2.5 text-emerald-800">
            <HeartHandshake className="h-5 w-5 shrink-0" aria-hidden="true" />
            <p className="text-[17px] font-bold">
              You are safe. Nothing bad happens if you hang up.
            </p>
          </div>

          <h2
            id="panic-wizard-title"
            className="text-[26px] font-extrabold leading-tight text-slate-950 sm:text-[32px]"
          >
            {currentQuestion.question}
          </h2>

          <div className="grid grid-cols-1 gap-3.5 pt-2">
            <button
              type="button"
              onClick={() => handleAnswer("YES")}
              className="min-h-[68px] w-full rounded-2xl bg-red-600 px-6 py-4 text-[22px] font-extrabold text-white transition-colors hover:bg-red-700"
            >
              YES
            </button>
            <button
              type="button"
              onClick={() => handleAnswer("NO")}
              className="min-h-[68px] w-full rounded-2xl border-2 border-slate-300 bg-white px-6 py-4 text-[22px] font-extrabold text-slate-950 transition-colors hover:bg-slate-100"
            >
              NO
            </button>
            <button
              type="button"
              onClick={() => handleAnswer("NOT_SURE")}
              className="min-h-[64px] w-full rounded-2xl border border-slate-300 bg-slate-100 px-6 py-4 text-[20px] font-bold text-slate-900 transition-colors hover:bg-slate-200"
            >
              NOT SURE
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
