import { BUILTIN_EXAMPLES, type ExampleScenario } from "../lib/examples.ts";

interface ExampleChipsProps {
  activeId: ExampleScenario["id"] | null;
  onSelect: (example: ExampleScenario) => void;
}

export function ExampleChips({ activeId, onSelect }: ExampleChipsProps) {
  return (
    <div className="space-y-2">
      <p className="text-[16px] font-semibold text-slate-700">
        Try an example
      </p>
      <div className="flex flex-wrap gap-2.5">
        {BUILTIN_EXAMPLES.map((example) => {
          const isActive = activeId === example.id;
          return (
            <button
              key={example.id}
              type="button"
              onClick={() => onSelect(example)}
              className={`min-h-[48px] rounded-xl border px-4 py-2.5 text-[16px] font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 ${
                isActive
                  ? "border-blue-700 bg-blue-700 text-white"
                  : "border-slate-300 bg-white text-slate-800 hover:border-slate-400 hover:bg-slate-100"
              }`}
            >
              {example.chipLabel}
            </button>
          );
        })}
      </div>
    </div>
  );
}
