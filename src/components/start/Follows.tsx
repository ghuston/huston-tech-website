/** One small extra under a choice, a list row or the facts: a box, a date or a row of chips. */
import { START_CAPS, type StartFollow } from "@/lib/start-types";
import { ChipPick, NoPasswords, TextBox } from "./ui";

/** Chips fields that take one answer (saved as a one-item list, like every chips field). */
const ONE_PICK = new Set(["where", "mark"]);

export function Follow({
  follow,
  id,
  value,
  onChange,
  groupLabel,
}: {
  follow: StartFollow;
  id: string;
  value: string | string[] | undefined;
  onChange: (value: string | string[]) => void;
  /** Tells rows apart for screen readers ("Favorite 2"). */
  groupLabel?: string;
}) {
  if (follow.kind === "chips") {
    const picks = Array.isArray(value) ? value : [];
    const one = ONE_PICK.has(follow.id);
    return (
      <fieldset>
        <legend className="font-ui text-label font-medium text-ink">
          {follow.label}
          {groupLabel ? <span className="sr-only"> ({groupLabel})</span> : null}
        </legend>
        <div className="mt-2 flex flex-wrap gap-2.5">
          {(follow.options ?? []).map((option) => (
            <ChipPick
              key={option.id}
              type={one ? "radio" : "checkbox"}
              name={id}
              value={option.id}
              checked={picks.includes(option.id)}
              onToggle={(on) => onChange(one ? [option.id] : on ? [...picks, option.id] : picks.filter((p) => p !== option.id))}
            >
              {option.label}
            </ChipPick>
          ))}
        </div>
      </fieldset>
    );
  }
  const text = typeof value === "string" ? value : "";
  const link = follow.kind === "link";
  return (
    <div>
      <TextBox
        id={id}
        label={follow.label}
        value={text}
        onChange={onChange}
        multiline={follow.kind === "long"}
        rows={3}
        type={follow.kind === "date" ? "date" : "text"}
        inputMode={link ? "url" : follow.id === "phone" ? "tel" : follow.id === "email" ? "email" : follow.id === "since" ? "numeric" : undefined}
        maxLength={follow.kind === "date" ? undefined : follow.kind === "long" ? START_CAPS.long : link ? START_CAPS.link : START_CAPS.short}
        autoComplete="off"
      />
      {follow.noPasswords ? <NoPasswords /> : null}
    </div>
  );
}
