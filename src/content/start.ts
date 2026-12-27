// PLACEHOLDER from Builder W: Builder S's file replaces this at merge.
import type { StartQuestions } from "../lib/start-types.ts";

export const startQuestions: StartQuestions = {
  version: 1,
  chapters: [
    { number: 1, name: "You and your business", opens: "", closes: "" },
    { number: 2, name: "Your vibe", opens: "", closes: "" },
    { number: 3, name: "Sites you like", opens: "", closes: "" },
    { number: 4, name: "Getting found", opens: "", closes: "" },
    { number: 5, name: "What you've got", opens: "", closes: "" },
  ],
  screens: [
    { id: "do", chapter: 1, kind: "text", size: "long", needed: true, question: "What do you do? Say it like you'd tell a neighbor.", label: "What they do", brief: "snapshot" },
    { id: "website", chapter: 1, kind: "choice", question: "Do you have a website now?", label: "Website now", brief: "needs", options: [{ id: "yes", label: "Yes" }, { id: "no", label: "No" }], follows: [{ id: "url", kind: "link", label: "Its address", when: ["yes"] }] },
    { id: "facts", chapter: 4, kind: "facts", question: "The facts, as they should appear everywhere", label: "The facts", brief: "facts", fields: [{ id: "phone", kind: "short", label: "Phone" }] },
  ],
};
