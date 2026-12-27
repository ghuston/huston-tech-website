/** The first screen: the three needed boxes and the way in. */
import { useState, type SyntheticEvent } from "react";
import { startUi } from "@/content/start";
import { honeypot } from "@/content/contact-fields";
import { START_CAPS, type StartWho } from "@/lib/start-types";
import { Email } from "./Files";
import { Button, Tag, TextBox } from "./ui";

type Errors = Partial<Record<keyof StartWho, string>>;
const EMAIL_RE = /^[^\s@<>()",;:\\]+@[^\s@<>()",;:\\]+\.[^\s@<>()",;:\\]{2,}$/;

export function whoProblems(who: StartWho): Errors {
  const { errors } = startUi.welcome;
  return {
    ...(who.business.trim() ? {} : { business: errors.business }),
    ...(who.firstName.trim() ? {} : { firstName: errors.firstName }),
    ...(EMAIL_RE.test(who.email.trim()) ? {} : { email: errors.email }),
  };
}

export function Welcome({
  who,
  begun,
  busy,
  failure,
  email,
  onFocus,
  onChange,
  onGo,
}: {
  who: StartWho;
  begun: boolean;
  busy: boolean;
  failure: string;
  email: string;
  onFocus: () => void;
  onChange: (who: StartWho) => void;
  onGo: (trap: string) => void;
}) {
  const [errors, setErrors] = useState<Errors>({});
  const [trap, setTrap] = useState("");
  const words = startUi.welcome;

  function submit(event: SyntheticEvent) {
    event.preventDefault();
    const found = whoProblems(who);
    setErrors(found);
    const first = (["business", "firstName", "email"] as const).find((f) => found[f]);
    if (first) document.getElementById(`who-${first}`)?.focus();
    else onGo(trap);
  }

  const set = (field: keyof StartWho) => (value: string) => {
    onChange({ ...who, [field]: value });
    setErrors((all) => ({ ...all, [field]: undefined }));
  };

  return (
    <form method="post" noValidate onSubmit={submit} onFocus={onFocus} className="flex flex-1 flex-col">
      <h1 id="start-question" tabIndex={-1} className="font-ui text-page-title font-bold leading-head outline-none">
        {words.title}
      </h1>
      <p className="mt-3 text-body text-ink-2">{words.intro}</p>
      <noscript>
        <p className="mt-4 text-body">
          {startUi.noScript} <Email address={email} />
        </p>
      </noscript>
      <div className="mt-5">
        <Tag needed />
      </div>
      <div className="mt-3 space-y-4">
        <TextBox id="who-business" label={words.business} value={who.business} onChange={set("business")} autoComplete="organization" maxLength={START_CAPS.business} error={errors.business} required />
        <TextBox id="who-firstName" label={words.firstName} value={who.firstName} onChange={set("firstName")} autoComplete="given-name" maxLength={START_CAPS.firstName} error={errors.firstName} required />
        <TextBox id="who-email" label={words.email} type="email" value={who.email} onChange={set("email")} autoComplete="email" maxLength={START_CAPS.email} error={errors.email} required />
      </div>
      {/* Spam trap: hidden from people and screen readers, out of the tab order. */}
      <div aria-hidden="true" className="sr-only">
        <label htmlFor="who-trap">{honeypot.label}</label>
        <input id="who-trap" name={honeypot.name} type="text" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
      </div>
      <Button type="submit" primary busy={busy} className="mt-6 w-full">
        {begun ? words.resume : words.go}
      </Button>
      <p role="alert" className="text-label text-rust">
        {failure}
      </p>
      <p className="mt-3 text-center text-small text-ink-2">{words.private}</p>
    </form>
  );
}
