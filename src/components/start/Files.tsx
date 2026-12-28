/** The files offer after Send (spec section 9): one request per file, a tick or a plain refusal for each. */
import { useRef, useState } from "react";
import { startUi } from "@/content/start";
import { START_FILE_LIMITS, type StartFile } from "@/lib/start-types";
import { beforeAddress, earlierFiles, emailLines } from "./answers";
import * as api from "./api";
import { Button, LinkButton } from "./ui";

type Item = { id: number; key: string; fileId?: string; name: string; bytes: number; state: "sending" | "added" | "refused"; note?: string };

const size = (bytes: number): string =>
  bytes >= 1_000_000 ? startUi.files.mb.replace("{n}", (bytes / 1_000_000).toFixed(1)) : startUi.files.kb.replace("{n}", String(Math.max(1, Math.round(bytes / 1000))));

export function Email({ address, className = "" }: { address: string; className?: string }) {
  return (
    <a href={`mailto:${address}`} className={`font-semibold text-green underline underline-offset-quarter-em ${className}`}>
      {address}
    </a>
  );
}

/** What is being added in this visit. The flow holds it, so it outlives the screen that shows it. */
export function useUploads(fileKey: string | null, email: string, onAdded: (file: StartFile) => void) {
  const [all, setItems] = useState<Item[]>([]);
  const [busy, setBusy] = useState(false);
  /** True while files are in that Grant has not been told about. */
  const [noteMissing, setNoteMissing] = useState(false);
  const counter = useRef(0);
  const sending = useRef(false);
  const lines = emailLines(email);

  async function add(list: readonly File[]) {
    const key = fileKey;
    if (!key || sending.current) return;
    sending.current = true;
    setBusy(true);
    let added = 0;
    for (const file of list) {
      const id = ++counter.current;
      const tooBig = file.size > START_FILE_LIMITS.fileBytes;
      setItems((now) => [...now, { id, key, name: file.name, bytes: file.size, state: tooBig ? "refused" : "sending", note: tooBig ? lines.tooBig : undefined }]);
      if (tooBig) continue;
      const answer = await api.sendFile(key, file);
      setItems((now) =>
        now.map((item) =>
          item.id !== id
            ? item
            : answer.ok
              ? { ...item, state: "added", fileId: answer.file.id, name: answer.file.name }
              : { ...item, state: "refused", note: answer.message ?? lines.failed },
        ),
      );
      if (answer.ok) {
        added += 1;
        onAdded(answer.file);
      }
    }
    sending.current = false;
    setBusy(false);
    if (added === 0) return;
    const note = await api.filesDoneUntilHeard(key, window);
    if (note !== "left") setNoteMissing(note === "failed");
  }

  return { items: all.filter((item) => item.key === fileKey), busy, noteMissing, add };
}

export function FilesOffer({
  offered,
  fileKey,
  email,
  files,
  uploads,
}: {
  offered: boolean;
  fileKey: string | null;
  email: string;
  files: readonly StartFile[];
  uploads: ReturnType<typeof useUploads>;
}) {
  const [declined, setDeclined] = useState(false);
  const [reopened, setReopened] = useState(false);
  const { items, busy, noteMissing, add } = uploads;
  const words = startUi.files;
  const lines = emailLines(email);

  if (!offered || !fileKey)
    return (
      <p className="text-body">
        {lines.unavailable} {email ? <Email address={email} /> : null}
      </p>
    );

  const earlier = earlierFiles(files, items);

  return (
    <div>
      {declined ? (
        <LinkButton
          onClick={() => {
            setDeclined(false);
            setReopened(true);
          }}
          focused
        >
          {words.reopen}
        </LinkButton>
      ) : (
        <>
          <p className="font-ui text-question font-semibold">{words.offer}</p>
          <p className="mt-2 text-small text-ink-2">
            {words.later} {words.kinds}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <label
              className="inline-flex min-h-13.5 flex-1 cursor-pointer items-center justify-center rounded-btn border border-ink bg-ink px-5 font-ui text-btn font-semibold text-silver has-aria-disabled:cursor-wait has-aria-disabled:opacity-70 has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-rust"
            >
              {busy ? words.sending : words.add}
              <input
                type="file"
                autoFocus={reopened}
                multiple
                // Not `disabled`: that would drop keyboard focus to the page while the files go.
                aria-disabled={busy ? "true" : undefined}
                onClick={(event) => {
                  if (busy) event.preventDefault();
                }}
                accept="image/jpeg,image/png,image/webp,image/heic,.heic,application/pdf"
                className="sr-only"
                onChange={(event) => {
                  const list = Array.from(event.target.files ?? []);
                  event.target.value = "";
                  if (list.length) void add(list);
                }}
              />
            </label>
            {items.length === 0 ? (
              <Button onClick={() => setDeclined(true)} className="flex-1">
                {words.notNow}
              </Button>
            ) : null}
          </div>
        </>
      )}
      <ul aria-label={words.listLabel} aria-live="polite" className="mt-4 space-y-2">
        {[
          ...earlier.map((f, i): Item => ({ id: -1 - i, key: fileKey, name: f.name, bytes: f.bytes, state: "added" })),
          ...items,
        ].map((item) => (
          <li key={item.id} className="rounded-card border border-hairline bg-white px-4 py-3">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className={`flex size-7 shrink-0 items-center justify-center rounded-pill ${item.state === "added" ? "bg-green text-white" : item.state === "refused" ? "border-2 border-rust text-rust" : "border border-ink-2"}`}
              >
                <svg viewBox="0 0 16 16" className="size-4 fill-none stroke-current" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
                  {item.state === "added" ? <path d="M3 8.5l3.2 3.2L13 4.8" /> : item.state === "refused" ? <path d="M4 4l8 8M12 4l-8 8" /> : null}
                </svg>
              </span>
              <span className="min-w-0 flex-1 font-ui text-label font-medium break-words">{item.name}</span>
              <span className="shrink-0 text-small text-ink-2">{size(item.bytes)}</span>
            </div>
            <p className={`mt-1 pl-10 text-small ${item.state === "refused" ? "text-rust" : "text-ink-2"}`}>
              {item.state === "added" ? words.added : item.state === "sending" ? words.sending : beforeAddress(item.note ?? "", email)}{" "}
              {item.state === "refused" && email ? <Email address={email} /> : null}
            </p>
          </li>
        ))}
      </ul>
      {noteMissing ? (
        <p role="alert" className="mt-4 text-label text-rust">
          {lines.noteMissing} {email ? <Email address={email} /> : null}
        </p>
      ) : null}
    </div>
  );
}
