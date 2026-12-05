interface ActionListProps {
  actions: string[];
}

export function ActionList({ actions }: ActionListProps) {
  return (
    <section
      aria-labelledby="actions-heading"
      className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <h3
        id="actions-heading"
        className="mb-4 text-[22px] font-bold text-slate-950"
      >
        What to do right now
      </h3>
      <ol className="space-y-3.5">
        {actions.map((step, index) => (
          <li key={`${index}-${step}`} className="flex items-start gap-3.5">
            <span
              className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-900 text-[16px] font-bold tabular-nums text-white"
              aria-hidden="true"
            >
              {index + 1}
            </span>
            <span className="text-[18px] font-medium leading-relaxed text-slate-900">
              {step}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
