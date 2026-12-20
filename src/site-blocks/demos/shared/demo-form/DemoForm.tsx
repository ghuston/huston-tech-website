"use client";

import { useEffect, useId, useRef, useState } from "react";
import { field } from "@/edit-mode/markers";

export type DemoFormField = { label: string; type: "name" | "text" | "email" | "tel" | "long" | "yesno"; required?: boolean; help?: string };

type Props = {
  fields: readonly DemoFormField[];
  submitLabel: string;
  successTitle: string;
  successBody: string;
  /** Where the fields sit in the block's content, for Edit mode's marks: "" in the form block, "/form" when a block holds the form in an object. */
  base?: string;
  /** The same for the words: the pointers of the button and the success words, relative to the block. */
  wordsBase?: string;
};

const autoFor: Record<DemoFormField["type"], string | undefined> = { name: "given-name", text: undefined, email: "email", tel: "tel", long: undefined, yesno: undefined };

/**
 * A form that sends nothing (docs/demos.md). It has no `action`, no `method`, no fetch and no storage. The browser checks
 * the answers (required, email and phone shapes); on a valid submit it shows the success state the real form would show,
 * plus the line that says nothing was sent, and moves focus there.
 */
export function DemoForm({ fields, submitLabel, successTitle, successBody, base = "/fields", wordsBase = "" }: Props) {
  const id = useId();
  const [done, setDone] = useState(false);
  const doneRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const refocus = useRef(false);

  useEffect(() => {
    if (done || !refocus.current) return;
    refocus.current = false;
    formRef.current?.querySelector<HTMLElement>("input, textarea")?.focus();
  }, [done]);

  if (done) {
    return (
      <div className="demo-done" role="status" tabIndex={-1} ref={doneRef}>
        <p className="demo-done-title">
          {successTitle}
        </p>
        <p>{successBody}</p>
        <p className="demo-done-note">Demo form. Nothing was sent.</p>
        <button type="button" className="demo-linkbutton" onClick={() => {
            refocus.current = true;
            setDone(false);
          }}>
          Fill it in again
        </button>
      </div>
    );
  }

  return (
    <form
      className="demo-form"
      ref={formRef}
      onSubmit={(event) => {
        event.preventDefault();
        setDone(true);
        requestAnimationFrame(() => doneRef.current?.focus());
      }}
    >
      {fields.map((item, index) => {
        const fieldId = `${id}-${index}`;
        const helpId = `${fieldId}-help`;
        const mark = field(`${base}/${index}/label`);
        const required = item.required === true;
        const describedBy = item.help === undefined ? undefined : helpId;
        if (item.type === "yesno") {
          return (
            <fieldset className="demo-field demo-choice" key={index} aria-describedby={describedBy}>
              <legend {...mark}>{item.label}</legend>
              {item.help === undefined ? null : (
                <p className="demo-help" id={helpId} {...field(`${base}/${index}/help`)}>
                  {item.help}
                </p>
              )}
              <div className="demo-choice-row">
                {["Yes", "No"].map((answer, answerIndex) => (
                  <label key={answer} className="demo-radio">
                    <input type="radio" name={`${id}-${index}`} value={answer} required={required && answerIndex === 0} />
                    <span>{answer}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          );
        }
        return (
          <div className="demo-field" key={index}>
            <label htmlFor={fieldId} {...mark}>
              {item.label}
            </label>
            {item.help === undefined ? null : (
              <p className="demo-help" id={helpId} {...field(`${base}/${index}/help`)}>
                {item.help}
              </p>
            )}
            {item.type === "long" ? (
              <textarea id={fieldId} rows={4} required={required} aria-describedby={describedBy} />
            ) : (
              <input
                id={fieldId}
                type={item.type === "email" ? "email" : item.type === "tel" ? "tel" : "text"}
                autoComplete={autoFor[item.type]}
                required={required}
                aria-describedby={describedBy}
              />
            )}
          </div>
        );
      })}
      <button type="submit" className="demo-button demo-press" {...field(`${wordsBase}/submitLabel`)}>
        {submitLabel}
      </button>
      <p className="demo-form-note">Demo form. Nothing is sent or saved.</p>
    </form>
  );
}
