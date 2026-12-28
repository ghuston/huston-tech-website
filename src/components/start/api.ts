/**
 * Every call the questionnaire makes to its Worker routes (spec section 8), in one place. The key only ever travels in
 * the X-Start-Key header. A failure carries the Worker's plain line when it sent one.
 */
import { honeypot } from "../../content/contact-fields.ts";
import {
  START_KEY_HEADER,
  type StartBeginAnswer,
  type StartBeginBody,
  type StartEntryAnswer,
  type StartFileAnswer,
  type StartFilesDoneAnswer,
  type StartSaveAnswer,
  type StartSaveBody,
  type StartSendAnswer,
  type StartSendBody,
  type StartWho,
} from "../../lib/start-types.ts";

export type Failure = { ok: false; status: number; message?: string; updatedAt?: string };
export type Result<T extends { ok: true }> = T | Failure;

async function call<T extends { ok: true }>(path: string, init: RequestInit, patience = 30_000): Promise<Result<T>> {
  let response: Response;
  try {
    // A call that never answers would hold up every call behind it. The tab-closing save is left to the browser.
    const signal = init.keepalive ? undefined : AbortSignal.timeout?.(patience);
    response = await fetch(path, { credentials: "same-origin", cache: "no-store", signal, ...init });
  } catch {
    return { ok: false, status: 0 };
  }
  const body = (await response.json().catch(() => null)) as ({ ok?: boolean; message?: unknown } & Record<string, unknown>) | null;
  if (response.ok && body?.ok === true) return body as unknown as T;
  return {
    ok: false,
    status: response.status,
    message: typeof body?.message === "string" ? body.message : undefined,
    ...(typeof body?.updatedAt === "string" ? { updatedAt: body.updatedAt } : {}),
  };
}

const json = (body: unknown, key?: string | null): RequestInit => ({
  method: "POST",
  headers: { "content-type": "application/json", ...(key ? { [START_KEY_HEADER]: key } : {}) },
  body: JSON.stringify(body),
});

export const begin = (who: StartWho, turnstileToken: string, trap: string) => {
  const body: StartBeginBody = { ...who, turnstileToken, [honeypot.name]: trap };
  return call<StartBeginAnswer>("/api/start/begin", json(body));
};

/**
 * Every call that carries a key takes its turn, so a Send waits for the save in flight and no save starts until the Send
 * has answered. A page holds one questionnaire, so one line is enough. `call` never throws, so the line never breaks.
 */
let line: Promise<unknown> = Promise.resolve();
let sends = 0;

function inTurn<T>(run: () => Promise<T>): Promise<T> {
  const next = line.then(run);
  line = next.catch(() => {});
  return next;
}

export const readEntry = (key: string) => inTurn(() => call<StartEntryAnswer>("/api/start/entry", { headers: { [START_KEY_HEADER]: key } }));

export const save = (key: string, body: StartSaveBody, keepalive = false): Promise<Result<StartSaveAnswer>> => {
  const request = () => call<StartSaveAnswer>("/api/start/save", { ...json(body, key), keepalive });
  if (!keepalive) return inTurn(request);
  // The tab is closing, so there is no later turn: it goes now, unless a Send is already carrying these answers.
  return sends > 0 ? Promise.resolve({ ok: false, status: 0 }) : request();
};

export const send = (key: string | null, body: StartSendBody) => {
  sends += 1;
  return inTurn(() => call<StartSendAnswer>("/api/start/send", json(body, key))).finally(() => {
    sends -= 1;
  });
};

export const sendFile = (key: string, file: File) =>
  inTurn(() =>
    call<StartFileAnswer>(
      "/api/start/file",
      {
        method: "POST",
        headers: { "content-type": "application/octet-stream", "X-File-Name": encodeURIComponent(file.name), [START_KEY_HEADER]: key },
        body: file,
      },
      // A big photo on a slow phone takes a while.
      300_000,
    ),
  );

export const filesDone = (key: string) => inTurn(() => call<StartFilesDoneAnswer>("/api/start/files-done", json({}, key)));

/** The waits before the second and third try. */
const NOTE_WAITS = [3_000, 10_000];
const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Tells the Worker the batch is in, three times if it takes that. "left" when the page went away first; the Worker then
 * reports the files on the client's next visit.
 */
export async function filesDoneUntilHeard(key: string, page: EventTarget, wait = sleep): Promise<"told" | "failed" | "left"> {
  let left = false;
  let leave = () => {};
  const gone = new Promise<void>((resolve) => (leave = resolve));
  const onLeave = () => {
    left = true;
    leave();
  };
  page.addEventListener("pagehide", onLeave);
  try {
    for (const delay of [0, ...NOTE_WAITS]) {
      if (delay) await Promise.race([wait(delay), gone]);
      if (left) return "left";
      if ((await filesDone(key)).ok) return "told";
    }
    return "failed";
  } finally {
    page.removeEventListener("pagehide", onLeave);
  }
}
