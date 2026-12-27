/**
 * Every call the questionnaire makes to its Worker routes (spec section 8), in one place. The key only ever travels in
 * the X-Start-Key header. A failure carries the Worker's plain line when it sent one.
 */
import { honeypot } from "@/content/contact-fields";
import {
  START_KEY_HEADER,
  type StartBeginBody,
  type StartEntryView,
  type StartFile,
  type StartSaveBody,
  type StartSendAnswer,
  type StartSendBody,
  type StartWho,
} from "@/lib/start-types";

export type Failure = { ok: false; status: number; message?: string };
export type Result<T> = ({ ok: true } & T) | Failure;

async function call<T>(path: string, init: RequestInit): Promise<Result<T>> {
  let response: Response;
  try {
    response = await fetch(path, { credentials: "same-origin", cache: "no-store", ...init });
  } catch {
    return { ok: false, status: 0 };
  }
  const body = (await response.json().catch(() => null)) as ({ ok?: boolean; message?: unknown } & Record<string, unknown>) | null;
  if (response.ok && body?.ok === true) return body as unknown as { ok: true } & T;
  return { ok: false, status: response.status, message: typeof body?.message === "string" ? body.message : undefined };
}

const json = (body: unknown, key?: string | null): RequestInit => ({
  method: "POST",
  headers: { "content-type": "application/json", ...(key ? { [START_KEY_HEADER]: key } : {}) },
  body: JSON.stringify(body),
});

export const begin = (who: StartWho, turnstileToken: string, trap: string) => {
  const body: StartBeginBody = { ...who, turnstileToken, [honeypot.name]: trap };
  return call<{ key: string | null; emailed: boolean }>("/api/start/begin", json(body));
};

export const readEntry = (key: string) => call<{ entry: StartEntryView }>("/api/start/entry", { headers: { [START_KEY_HEADER]: key } });

export const save = (key: string, body: StartSaveBody, keepalive = false) => call<{ updatedAt: string }>("/api/start/save", { ...json(body, key), keepalive });

export const send = (key: string | null, body: StartSendBody) => call<Omit<StartSendAnswer, "ok">>("/api/start/send", json(body, key));

export const sendFile = (key: string, file: File) =>
  call<{ file: StartFile }>("/api/start/file", {
    method: "POST",
    headers: { "content-type": "application/octet-stream", "X-File-Name": encodeURIComponent(file.name), [START_KEY_HEADER]: key },
    body: file,
  });

export const filesDone = (key: string) => call<object>("/api/start/files-done", json({}, key));
