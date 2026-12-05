import { Mic, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface VoiceInputButtonProps {
  onTranscript: (spokenText: string) => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstanceLike;

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") {
    return null;
  }
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function VoiceInputButton({ onTranscript }: VoiceInputButtonProps) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);

  useEffect(() => {
    setSupported(getSpeechRecognitionCtor() !== null);
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  if (!supported) {
    return null;
  }

  function handleToggle() {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      return;
    }

    const recognition = new Ctor();
    recognition.lang = "en-IN";
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      const pieces: string[] = [];
      for (let i = 0; i < event.results.length; i += 1) {
        const res = event.results[i];
        if (res.isFinal && res[0]?.transcript) {
          pieces.push(res[0].transcript.trim());
        }
      }
      if (pieces.length > 0) {
        onTranscript(pieces.join(" "));
      }
    };

    recognition.onerror = () => {
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;
    setListening(true);
    try {
      recognition.start();
    } catch {
      setListening(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleToggle}
        aria-pressed={listening}
        className={`inline-flex min-h-[48px] items-center gap-2 rounded-xl border px-4 py-2 text-[16px] font-bold transition-colors ${
          listening
            ? "border-red-500 bg-red-600 text-white hover:bg-red-700"
            : "border-slate-300 bg-white text-slate-900 hover:bg-slate-100"
        }`}
      >
        {listening ? (
          <>
            <Square className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Stop voice</span>
          </>
        ) : (
          <>
            <Mic className="h-5 w-5 shrink-0 text-blue-900" aria-hidden="true" />
            <span>Speak instead</span>
          </>
        )}
      </button>

      {listening && (
        <span
          role="status"
          className="text-[15px] font-bold text-red-700"
        >
          Listening... speak clearly now
        </span>
      )}
    </div>
  );
}
