/** The files offer after Send (spec section 9): one request per file, a tick or a plain refusal for each. */
import { useRef, useState } from "react";
import { startUi } from "@/content/start";
import { START_FILE_LIMITS, type StartFile } from "@/lib/start-types";
import { beforeAddress } from "./answers";
import * as api from "./api";
import { Button, LinkButton } from "./ui";

type Item = { id: number; name: string; bytes: number; state: "sending" | "added" | "refused"; note?: string };

const size = (bytes: number): string => (bytes >= 1_000_000 ? `${(bytes / 1_000_000).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1000))} KB`);

export function Email({ address, className = "" }: { address: string; className?: string }) {
  return (
    <a href={`mailto:${address}`} className={`font-semibold text-green underline underline-offset-quarter-em ${className}`}>
      {address}
    </a>
  );
}

export function FilesOffer({
  offered,
  fileKey,
  email,
  files,
  onAdded,
  noteMissing,
  onNote,
}: {
  offered: boolean;
  fileKey: string | null;
  email: string;
  files: readonly StartFile[];
  onAdded: (file: StartFile) => void;
  /** True while files are in that Grant has not been told about. Kept by the flow, so it survives a change of screen. */
  noteMissing: boolean;
  onNote: (missing: boolean) => void;
}) {
  const [items, setItems] = useState<Item[]>([]);
  const [declined, setDeclined] = useState(false);
  const [reopened, setReopened] = useState(false);
  const [busy, setBusy] = useState(false);
  const counter = useRef(0);
  const words = startUi.files;

  if (!offered || !fileKey)
    return (
      <p className="text-body">
        {words.unavailable} {email ? <Email address={email} /> : null}
      </p>
    );

  async function add(list: FileList) {
    const key = fileKey as string;
    setBusy(true);
    let added = 0;
    for (const file of Array.from(list)) {
      const id = ++counter.current;
      const tooBig = file.size > START_FILE_LIMITS.fileBytes;
      setItems((all) => [...all, { id, name: file.name, bytes: file.size, state: tooBig ? "refused" : "sending", note: tooBig ? words.tooBig : undefined }]);
      if (tooBig) continue;
      const answer = await api.sendFile(key, file);
      setItems((all) =>
        all.map((item) => (item.id !== id ? item : answer.ok ? { ...item, state: "added" } : { ...item, state: "refused", note: answer.message ?? words.failed })),
      );
      if (answer.ok) {
        added += 1;
        onAdded(answer.file);
      }
    }
    setBusy(false);
    if (added === 0) return;
    const note = await api.filesDoneUntilHeard(key, window);
    if (note !== "left") onNote(note === "failed");
  }

  const earlier = files.filter((f) => !items.some((i) => i.name === f.name && i.state === "added"));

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
              className="inline-flex min-h-13.5 flex-1 cursor-pointer items-center justify-center rounded-btn border border-ink bg-ink px-5 font-ui text-btn font-semibold text-silver has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-rust"
            >
              {words.add}
              <input
                type="file"
                autoFocus={reopened}
                multiple
                disabled={busy}
                accept="image/jpeg,image/png,image/webp,image/heic,.heic,application/pdf"
                className="sr-only"
                onChange={(event) => {
                  const list = event.target.files;
                  if (list?.length) void add(list).then(() => (event.target.value = ""));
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
          ...earlier.map((f, i): Item => ({ id: -1 - i, name: f.name, bytes: f.bytes, state: "added" })),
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
          {words.noteMissing} {email ? <Email address={email} /> : null}
        </p>
      ) : null}
    </div>
  );
}
