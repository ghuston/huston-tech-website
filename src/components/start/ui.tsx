/** The questionnaire's controls: real radios, checkboxes, buttons and boxes, drawn as cards and chips. */
import type { MouseEvent, ReactNode } from "react";
import { startUi } from "@/content/start";

/**
 * Focus for when the button just pressed is about to go: after the screen has redrawn, the first of these that is there,
 * else the question, so a keyboard or screen reader never drops to the top of the page.
 */
export function focusNext(...selectors: string[]) {
  window.setTimeout(() => {
    const found = [...selectors, "#start-question"].map((selector) => document.querySelector<HTMLElement>(selector)).find(Boolean);
    found?.focus();
  }, 0);
}

const focusRing = "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-rust";

export function Tag({ needed }: { needed: boolean }) {
  return (
    <span
      className={`inline-flex rounded-pill px-3 py-1.5 font-ui text-tag font-semibold ${needed ? "bg-ink text-silver" : "bg-tint text-green"}`}
    >
      {needed ? startUi.needed : startUi.optional}
    </span>
  );
}

/** The drawn tick that pops onto a chosen card, so the state never rests on color alone. */
function Tick({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute -top-2 -right-2 z-10 flex size-7 items-center justify-center rounded-pill bg-ink text-silver shadow-chip transition-transform duration-(--duration-panel) ${on ? "scale-100" : "scale-0"}`}
    >
      <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 8.5l3.2 3.2L13 4.8" />
      </svg>
    </span>
  );
}

type PickProps = {
  type: "radio" | "checkbox";
  name: string;
  value: string;
  checked: boolean;
  disabled?: boolean;
  onToggle: (checked: boolean) => void;
  /** A tap or a click (never an arrow key or Space), for the screens that move on by themselves. */
  onTap?: () => void;
};

function Control({ type, name, value, checked, disabled, onToggle }: PickProps) {
  return (
    <input
      type={type}
      name={name}
      value={value}
      checked={checked}
      disabled={disabled}
      onChange={(event) => onToggle(event.target.checked)}
      className="peer sr-only"
    />
  );
}

/** A tap has a pointer behind it (`detail` counts its clicks); the keyboard's synthetic click does not. */
const tapped = (onTap: (() => void) | undefined) => (event: MouseEvent) => {
  if (event.detail > 0) onTap?.();
};

export function CardPick({ children, className = "", tick = true, ...pick }: PickProps & { children: ReactNode; className?: string; tick?: boolean }) {
  return (
    <label className="relative flex" onClick={tapped(pick.onTap)}>
      <Control {...pick} />
      <span
        className={`flex w-full cursor-pointer rounded-card border bg-white transition-transform duration-(--duration-feedback) active:scale-[0.97] peer-disabled:cursor-not-allowed peer-disabled:opacity-60 ${focusRing} ${
          pick.checked ? "border-ink bg-tint ring-2 ring-ink" : "border-ink-2"
        } ${className}`}
      >
        {children}
      </span>
      {tick ? <Tick on={pick.checked} /> : null}
    </label>
  );
}

export function ChipPick({ children, ...pick }: PickProps & { children: ReactNode }) {
  return (
    <label className="relative inline-flex" onClick={tapped(pick.onTap)}>
      <Control {...pick} />
      <span
        className={`inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-pill border px-4.5 font-ui text-chip font-medium transition-transform duration-(--duration-feedback) active:scale-95 peer-disabled:cursor-not-allowed peer-disabled:opacity-60 ${focusRing} ${
          pick.checked ? "border-ink bg-ink text-silver" : "border-ink-2 bg-white text-ink"
        }`}
      >
        {pick.checked ? <span aria-hidden="true" className="size-2 rounded-pill bg-rust ring-1 ring-silver" /> : null}
        {children}
      </span>
    </label>
  );
}

const box = "mt-2 block w-full rounded-field border border-ink-2 bg-white px-3.5 font-text text-control text-ink focus:border-ink aria-[invalid=true]:border-rust";

export function TextBox({
  id,
  label,
  value,
  onChange,
  multiline,
  rows = 5,
  type = "text",
  maxLength,
  autoComplete,
  inputMode,
  hideLabel,
  error,
  describedBy,
  required,
  readOnly,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  rows?: number;
  type?: "text" | "email" | "date";
  maxLength?: number;
  autoComplete?: string;
  inputMode?: "url" | "tel" | "email" | "numeric";
  /** The screen's heading already says it: the label is there for screen readers only. */
  hideLabel?: boolean;
  error?: string;
  describedBy?: string;
  required?: boolean;
  readOnly?: boolean;
}) {
  const described = [describedBy, error ? `${id}-error` : undefined].filter(Boolean).join(" ") || undefined;
  const shared = {
    id,
    value,
    maxLength,
    autoComplete,
    required,
    readOnly,
    "aria-required": required ? ("true" as const) : undefined,
    "aria-invalid": error ? ("true" as const) : undefined,
    "aria-describedby": described,
    "aria-labelledby": hideLabel ? "start-question" : undefined,
  };
  return (
    <div>
      {hideLabel ? null : (
        <label htmlFor={id} className="block font-ui text-label font-medium text-ink">
          {label}
        </label>
      )}
      {multiline ? (
        <textarea {...shared} rows={rows} onChange={(event) => onChange(event.target.value)} className={`${box} py-3`} />
      ) : (
        <input {...shared} type={type} inputMode={inputMode} onChange={(event) => onChange(event.target.value)} className={`${box} h-13`} />
      )}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-2 text-label text-rust">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function NoPasswords() {
  return <p className="mt-2 text-small text-ink-2">{startUi.noPasswords}</p>;
}

export function Button({
  children,
  primary,
  type = "button",
  onClick,
  className = "",
  busy,
}: {
  children: ReactNode;
  primary?: boolean;
  type?: "button" | "submit";
  onClick?: () => void;
  className?: string;
  busy?: boolean;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      aria-disabled={busy ? "true" : undefined}
      aria-busy={busy ? "true" : undefined}
      className={`inline-flex min-h-13.5 items-center justify-center rounded-btn border px-5 font-ui text-btn font-semibold transition-transform duration-(--duration-feedback) active:scale-[0.97] aria-disabled:cursor-wait aria-disabled:opacity-70 ${
        primary ? "border-ink bg-ink text-silver" : "border-ink-2 bg-white text-ink"
      } ${className}`}
    >
      {children}
    </button>
  );
}

export function LinkButton({ children, onClick, label, focused, end }: { children: ReactNode; onClick: () => void; label?: string; focused?: boolean; end?: boolean }) {
  return (
    // `focused`: it replaces the button just pressed, so focus follows instead of falling to the page.
    <button autoFocus={focused} type="button" onClick={onClick} aria-label={label} className={`min-h-11 min-w-11 font-ui text-label font-medium text-green underline underline-offset-quarter-em ${end ? "text-right" : "text-left"}`}>
      {children}
    </button>
  );
}
