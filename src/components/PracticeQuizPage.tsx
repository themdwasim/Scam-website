import {
  ArrowLeft,
  Award,
  CheckCircle2,
  RotateCcw,
  Share2,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { PRACTICE_QUIZ_SCENARIOS } from "../lib/practiceQuiz.ts";

interface PracticeQuizPageProps {
  onBackToChecker: () => void;
}

export function PracticeQuizPage({ onBackToChecker }: PracticeQuizPageProps) {
  const [index, setIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<"SCAM" | "SAFE" | null>(
    null
  );
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const scenario = PRACTICE_QUIZ_SCENARIOS[index];
  const total = PRACTICE_QUIZ_SCENARIOS.length;

  function handleAnswer(choice: "SCAM" | "SAFE") {
    if (selectedChoice !== null) {
      return;
    }
    setSelectedChoice(choice);
    if (choice === scenario.answer) {
      setScore((prev) => prev + 1);
    }
  }

  function handleNext() {
    if (index + 1 < total) {
      setIndex(index + 1);
      setSelectedChoice(null);
    } else {
      setFinished(true);
    }
  }

  function handleRestart() {
    setIndex(0);
    setSelectedChoice(null);
    setScore(0);
    setFinished(false);
  }

  const shareText = `I scored ${score} out of ${total} and earned the Scam Spotter badge on Fraud Shield! Try this quick practice quiz to spot digital arrest scams.`;

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <button
          type="button"
          onClick={onBackToChecker}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-[18px] font-bold text-slate-900 hover:bg-slate-100"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          <span>Back to Checker</span>
        </button>

        <h1 className="text-[28px] font-extrabold leading-tight tracking-tight text-slate-950 sm:text-[36px]">
          Spot the Scam Practice Quiz
        </h1>
        <p className="max-w-2xl text-[18px] leading-relaxed text-slate-700">
          Practice with 8 real-life messages and calls. Nothing leaves your
          phone.
        </p>
      </div>

      {finished ? (
        <section className="space-y-6 rounded-3xl border border-emerald-300 bg-emerald-50 p-6 text-emerald-950 sm:p-8">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-700 text-white">
              <Award className="h-9 w-9" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <p className="text-[16px] font-bold uppercase tracking-wide text-emerald-800">
                Badge Earned: Scam Spotter
              </p>
              <h2 className="text-[30px] font-extrabold tabular-nums">
                You scored {score} out of {total}
              </h2>
              <p className="text-[18px] font-medium">
                {score >= 6
                  ? "Great job! Share this with your parents and family so they know the warning signs too."
                  : "Good practice! Every red flag you learn makes scammers powerless."}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[56px] flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-5 py-3.5 text-[18px] font-bold text-white hover:bg-emerald-800"
            >
              <Share2 className="h-5 w-5" aria-hidden="true" />
              <span>Share on WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={handleRestart}
              className="flex min-h-[56px] flex-1 items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-5 py-3.5 text-[18px] font-bold text-slate-900 hover:bg-slate-100"
            >
              <RotateCcw className="h-5 w-5" aria-hidden="true" />
              <span>Play again</span>
            </button>
          </div>
        </section>
      ) : (
        <div className="space-y-5">
          <div className="flex items-center justify-between text-[17px] font-bold text-slate-800">
            <span>
              Scenario {index + 1} of {total}
            </span>
            <span className="tabular-nums">Score: {score}</span>
          </div>

          <section className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
            <p className="text-[15px] font-bold text-blue-900">
              {scenario.category}
            </p>
            <p className="text-[21px] font-bold leading-relaxed text-slate-950">
              {scenario.prompt}
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                disabled={selectedChoice !== null}
                onClick={() => handleAnswer("SCAM")}
                className={`min-h-[64px] rounded-2xl px-6 py-4 text-[20px] font-extrabold transition-colors ${
                  selectedChoice === "SCAM"
                    ? scenario.answer === "SCAM"
                      ? "bg-emerald-700 text-white"
                      : "bg-red-600 text-white"
                    : "bg-red-600 text-white hover:bg-red-700 disabled:opacity-60"
                }`}
              >
                Scam
              </button>
              <button
                type="button"
                disabled={selectedChoice !== null}
                onClick={() => handleAnswer("SAFE")}
                className={`min-h-[64px] rounded-2xl border-2 px-6 py-4 text-[20px] font-extrabold transition-colors ${
                  selectedChoice === "SAFE"
                    ? scenario.answer === "SAFE"
                      ? "border-emerald-700 bg-emerald-700 text-white"
                      : "border-red-600 bg-red-600 text-white"
                    : "border-slate-300 bg-white text-slate-950 hover:bg-slate-100 disabled:opacity-60"
                }`}
              >
                Safe
              </button>
            </div>

            {selectedChoice !== null && (
              <div
                className={`space-y-3 rounded-2xl border p-5 ${
                  selectedChoice === scenario.answer
                    ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                    : "border-amber-300 bg-amber-50 text-amber-950"
                }`}
              >
                <div className="flex items-center gap-2.5 text-[20px] font-extrabold">
                  {selectedChoice === scenario.answer ? (
                    <>
                      <CheckCircle2 className="h-6 w-6 text-emerald-700" aria-hidden="true" />
                      <span>Correct! It is {scenario.answer}.</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-6 w-6 text-amber-700" aria-hidden="true" />
                      <span>Actually, this one is {scenario.answer}.</span>
                    </>
                  )}
                </div>
                <p className="text-[18px] leading-relaxed">
                  {scenario.explanation}
                </p>
                <p className="text-[16px] font-bold">
                  Red flag taught: {scenario.redFlagTaught}
                </p>
                <button
                  type="button"
                  onClick={handleNext}
                  className="mt-2 min-h-[54px] w-full rounded-xl bg-blue-900 px-5 py-3 text-[18px] font-bold text-white hover:bg-blue-950"
                >
                  {index + 1 < total ? "Next scenario" : "See my score"}
                </button>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
