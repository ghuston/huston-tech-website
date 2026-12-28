/** Each chapter with its answers in short form, then Send. */
import { startQuestions, startUi } from "@/content/start";
import type { StartAnswers, StartScreen } from "@/lib/start-types";
import { isAnswered, screensOf, summary } from "./answers";
import { LinkButton } from "./ui";

/** The ten pairs and twelve cards read best as a few lines, not as twenty-two. */
function rows(screens: StartScreen[], answers: StartAnswers): { label: string; value: string }[] {
  const out: { label: string; value: string }[] = [];
  const pairs = screens.filter((s) => s.kind === "pair").map((s) => summary(s, answers)).filter(Boolean);
  if (pairs.length) out.push({ label: startUi.review.pairs, value: pairs.join(", ") });
  for (const id of ["love", "meh", "no"] as const) {
    const things = screens.filter((s) => s.kind === "verdict" && answers[s.id] === id).map((s) => s.label);
    if (things.length) out.push({ label: startUi.verdicts[id], value: things.join(", ") });
  }
  for (const screen of screens) {
    if (screen.kind === "pair" || screen.kind === "verdict") continue;
    const value = summary(screen, answers);
    if (value) out.push({ label: screen.label, value });
  }
  return out;
}

export function Review({ answers, onEdit }: { answers: StartAnswers; onEdit: (screenId: string) => void }) {
  return (
    <div className="space-y-4">
      {startQuestions.chapters.map((chapter) => {
        const screens = screensOf(chapter.number);
        const skipped = screens.filter((s) => !isAnswered(s, answers)).length;
        const list = rows(screens, answers);
        return (
          <section key={chapter.number} className="rounded-card border border-hairline bg-white p-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-ui text-question font-bold">{chapter.name}</h2>
              <LinkButton onClick={() => onEdit(screens[0]?.id ?? "review")} label={`${startUi.review.edit} ${chapter.name}`} end>
                {startUi.review.edit}
              </LinkButton>
            </div>
            {list.length ? (
              <dl className="mt-2 space-y-2">
                {list.map((row) => (
                  <div key={row.label}>
                    <dt className="text-small text-ink-2">{row.label}</dt>
                    <dd className="line-clamp-3 font-text text-label break-words whitespace-pre-line">{row.value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-2 text-label text-ink-2">{startUi.review.nothing}</p>
            )}
            <p className="mt-3 font-voice text-question italic text-rust">
              {skipped === 0 ? startUi.review.none : skipped === 1 ? startUi.review.skippedOne : startUi.review.skippedMany.replace("{n}", String(skipped))}
            </p>
          </section>
        );
      })}
    </div>
  );
}
