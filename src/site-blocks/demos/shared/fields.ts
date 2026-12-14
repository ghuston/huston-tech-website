// Field shapes the demo blocks share. Import-free apart from relative .ts imports (plain Node and Next both load it).
import type { Fields } from "../../../blocks/schema.ts";

/** The kinds of answer a demo form field takes; `name` and `email`/`tel` also tell the browser what the field is for. */
export const DEMO_FIELD_TYPES = ["name", "text", "email", "tel", "long", "yesno"] as const;

/** One field of a demo form. Nothing is sent anywhere (the form is a demo), so these only shape what the visitor can try. */
export const demoFormFieldList = {
  kind: "list",
  label: "Form fields",
  min: 1,
  max: 8,
  of: {
    kind: "object",
    label: "Field",
    fields: {
      label: { kind: "text", label: "Label", max: 60 },
      type: { kind: "choice", label: "Kind of answer", options: DEMO_FIELD_TYPES },
      required: { kind: "boolean", label: "The visitor must answer", required: false },
      help: { kind: "text", label: "Help line under the label", max: 120, required: false },
    },
  },
} as const satisfies Fields[string];

/** The words around a demo form: its button and the real success state shown after it is submitted. */
export const demoFormWords = {
  submitLabel: { kind: "text", label: "Button", max: 40 },
  successTitle: { kind: "text", label: "Success heading", max: 90, editInPlace: false },
  successBody: { kind: "text", label: "Success words", max: 240, editInPlace: false },
} as const satisfies Fields;
