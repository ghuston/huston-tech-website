/** Five short bars, one a chapter, filling as the client goes. */
import { startQuestions, startUi } from "@/content/start";

export function Progress({ chapter, position, count, status }: { chapter: number; position: number; count: number; status: string }) {
  const name = startQuestions.chapters.find((c) => c.number === chapter)?.name ?? "";
  const total = startQuestions.chapters.length;
  return (
    <div>
      <div aria-hidden="true" className="flex gap-1.5">
        {startQuestions.chapters.map((c) => {
          const fill = c.number < chapter ? 1 : c.number === chapter ? position / count : 0;
          return (
            <span key={c.number} className="h-2 flex-1 overflow-hidden rounded-pill bg-hairline">
              <span className="block h-full origin-left bg-green transition-transform duration-(--duration-enter)" style={{ transform: `scaleX(${fill})` }} />
            </span>
          );
        })}
      </div>
      <div className="mt-2 flex items-baseline justify-between gap-3">
        <p className="min-w-0 font-ui text-label">
          <span className="sr-only">{startUi.chapterOf.replace("{n}", String(chapter)).replace("{total}", String(total))}: </span>
          <span className="font-semibold">{name}</span>{" "}
          <span className="ml-2 text-ink-2">{startUi.stepOf.replace("{n}", String(position)).replace("{total}", String(count))}</span>
        </p>
        <p role="status" className="shrink-0 text-small text-ink-2">
          {status}
        </p>
      </div>
    </div>
  );
}

/** The chapter names beside the card on a wide screen. A picture of the progress marker, so it is not read twice. */
export function ChapterList({ chapter, doneThrough }: { chapter: number; doneThrough: number }) {
  return (
    <ol aria-hidden="true" className="space-y-4">
      {startQuestions.chapters.map((c) => {
        const done = c.number <= doneThrough;
        const current = c.number === chapter && !done;
        return (
          <li key={c.number} className={`flex items-center gap-3 font-ui text-chip ${current ? "font-bold text-ink" : "text-ink-2"}`}>
            <span className={`flex size-6 shrink-0 items-center justify-center rounded-pill border ${done ? "border-green bg-green text-white" : current ? "border-ink ring-2 ring-ink" : "border-ink-2"}`}>
              {done ? (
                <svg viewBox="0 0 16 16" className="size-3.5 fill-none stroke-current" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 8.5l3.2 3.2L13 4.8" />
                </svg>
              ) : (
                <span className="text-fine">{c.number}</span>
              )}
            </span>
            {c.name}
          </li>
        );
      })}
    </ol>
  );
}
