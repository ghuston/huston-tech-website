/** The two screens of sites to peek at: a tapped card grows its reactions. */
import Image from "next/image";
import { useState } from "react";
import { startUi } from "@/content/start";
import { START_CAPS, type StartScreen, type StartSiteGroup } from "@/lib/start-types";
import { asSites, type SiteAnswer } from "./answers";
import { ChipPick, focusNext, LinkButton, TextBox } from "./ui";

const action =
  "inline-flex min-h-13 items-center justify-center rounded-btn border px-3 py-1.5 text-center font-ui text-label font-semibold leading-fine transition-transform duration-(--duration-feedback) active:scale-95";

type SitesScreen = Extract<StartScreen, { kind: "sites" }>;

function SiteCard({
  site,
  reasons,
  value,
  onChange,
}: {
  site: StartSiteGroup["sites"][number];
  reasons: SitesScreen["reasons"];
  value: SiteAnswer | undefined;
  onChange: (value: SiteAnswer | undefined) => void;
}) {
  const [open, setOpen] = useState(Boolean(value));
  const set = (patch: SiteAnswer) => onChange({ ...value, ...patch });
  return (
    <li className={`rounded-card border bg-white p-3 ${value?.verdict ? "border-ink ring-1 ring-ink" : "border-hairline"}`}>
      <div className="flex gap-3">
        {site.image ? (
          <Image
            src={site.image.src}
            width={site.image.width}
            height={site.image.height}
            alt=""
            loading="lazy"
            unoptimized
            className="h-28 w-20 shrink-0 split:h-36 split:w-28 rounded-field border border-hairline object-cover object-top"
          />
        ) : null}
        <div className="min-w-0 flex-1">
          <p className="font-ui text-control font-semibold leading-fine">{site.name}</p>
          <p className="mt-1 text-small text-ink-2">{site.line}</p>
        </div>
      </div>
      <div className="mt-3 flex gap-2.5">
        <a
          href={site.href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => setOpen(true)}
          className={`${action} shrink-0 flex-col border-ink-2 bg-white text-ink active:bg-tint`}
        >
          <span>
            {startUi.peek}
            <span className="sr-only"> {startUi.peekName.replace("{name}", site.name)},</span>
          </span>{" "}
          <span className="flex items-center gap-1 text-fine font-normal text-ink-2">
            {startUi.newTab}
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 3H3v10h10v-3M9 3h4v4M13 3L7.5 8.5" />
            </svg>
          </span>
        </a>
        <button
          type="button"
          id={`tell-${site.id}`}
          aria-expanded={open}
          aria-label={`${startUi.tell}: ${site.name}`}
          onClick={() => setOpen((was) => !was)}
          className={[action, "min-w-0 flex-1", open ? "border-ink bg-ink text-silver" : "border-ink-2 bg-white text-ink active:bg-tint"].join(" ")}
        >
          {startUi.tell}
        </button>
      </div>
      {open ? (
        <div className="mt-3 space-y-4 border-t border-hairline pt-3">
          <fieldset>
            <legend className="sr-only">{site.name}</legend>
            <div className="flex flex-wrap gap-2.5">
              {(
                [
                  ["like", startUi.like],
                  ["no", startUi.notForMe],
                ] as const
              ).map(([id, label]) => (
                <ChipPick key={id} type="radio" name={`verdict-${site.id}`} value={id} checked={value?.verdict === id} onToggle={() => set({ verdict: id })}>
                  {label}
                </ChipPick>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="font-ui text-label font-medium">
              {startUi.about}
              <span className="sr-only"> ({site.name})</span>
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {reasons.map((reason) => {
                const on = value?.reasons?.includes(reason.id) ?? false;
                return (
                  <ChipPick
                    key={reason.id}
                    type="checkbox"
                    name={`reasons-${site.id}`}
                    value={reason.id}
                    checked={on}
                    onToggle={(next) => set({ reasons: next ? [...(value?.reasons ?? []), reason.id] : (value?.reasons ?? []).filter((r) => r !== reason.id) })}
                  >
                    {reason.label}
                  </ChipPick>
                );
              })}
            </div>
          </fieldset>
          <TextBox id={`note-${site.id}`} label={`${startUi.note} (${site.name})`} value={value?.note ?? ""} maxLength={START_CAPS.note} onChange={(note) => set({ note })} />
          {value ? (
            <LinkButton
              onClick={() => {
                onChange(undefined);
                focusNext(`#tell-${site.id}`);
              }}
            >
              {startUi.clear}
            </LinkButton>
          ) : null}
        </div>
      ) : null}
    </li>
  );
}

export function Sites({ screen, answer, onChange }: { screen: SitesScreen; answer: Parameters<typeof asSites>[0]; onChange: (value: Record<string, SiteAnswer>) => void }) {
  const all = asSites(answer);
  const set = (id: string, value: SiteAnswer | undefined) => {
    const next = { ...all };
    if (value) next[id] = value;
    else delete next[id];
    onChange(next);
  };
  return (
    <div className="space-y-6">
      {screen.groups.map((group, i) => (
        <section key={group.heading ?? i}>
          {group.heading ? <h2 className="mb-2 font-ui text-question font-semibold">{group.heading}</h2> : null}
          <ul className="space-y-3">
            {group.sites.map((site) => (
              <SiteCard key={site.id} site={site} reasons={screen.reasons} value={all[site.id]} onChange={(value) => set(site.id, value)} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
