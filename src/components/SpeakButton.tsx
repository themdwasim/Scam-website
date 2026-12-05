import { Square, Volume2 } from "lucide-react";
import { useEffect, useState } from "react";

interface SpeakButtonProps {
  textToRead: string;
}

export function SpeakButton({ textToRead }: SpeakButtonProps) {
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    setSupported(
      typeof window !== "undefined" && "speechSynthesis" in window
    );
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  if (!supported) {
    return null;
  }

  function handleToggleSpeak() {
    if (!("speechSynthesis" in window)) {
      return;
    }

    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = "en-IN";
    utterance.rate = 0.95;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  return (
    <button
      type="button"
      onClick={handleToggleSpeak}
      aria-pressed={speaking}
      className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white px-5 py-3 text-[18px] font-bold text-slate-900 transition-colors duration-150 hover:bg-slate-100"
    >
      {speaking ? (
        <>
          <Square className="h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
          <span>Stop reading</span>
        </>
      ) : (
        <>
          <Volume2 className="h-5 w-5 shrink-0 text-blue-800" aria-hidden="true" />
          <span>Read result aloud</span>
        </>
      )}
    </button>
  );
}
