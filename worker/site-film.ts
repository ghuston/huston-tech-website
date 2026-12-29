// The showcase film's files, in parts (wrangler.jsonc runs the Worker first for them: `extraWorkerFirst` in site.config.ts). Cloudflare's
// static files answer a request for part of a file with all of it, and Safari asks for parts when it plays a video.
import { log } from "./env.ts";

const FILM = /^\/showcase\/film\/[^/]+\.(?:mp4|webm)$/;

export const isFilm = (request: Request, pathname: string): boolean => (request.method === "GET" || request.method === "HEAD") && FILM.test(pathname);

/** The one range a request asks for, as written. Null when the whole file is the answer: no range, several, or one that is not well formed (RFC 9110, 14.2). */
function askedRange(request: Request, etag: string | null): { from: string; to: string } | null {
  // A range means something on GET only, and only for the version of the file the browser already has a part of.
  const version = request.headers.get("if-range");
  if (request.method !== "GET" || (version !== null && version !== etag)) return null;
  const [, from = "", to = ""] = /^bytes=(\d*)-(\d*)$/i.exec(request.headers.get("range") ?? "") ?? [];
  if ((from === "" && to === "") || (from !== "" && to !== "" && Number(to) < Number(from))) return null;
  return { from, to };
}

/** One film file, or the part of it that was asked for, with every header the file has. A fault gives the file as Cloudflare sends it. */
export async function serveFilm(request: Request, assets: Pick<Fetcher, "fetch">): Promise<Response> {
  try {
    const plain = new Headers(request.headers);
    plain.delete("range");
    plain.delete("if-range");
    const file = await assets.fetch(new Request(request, { headers: plain }));
    if (file.status !== 200) return file;
    const headers = new Headers(file.headers);
    headers.set("accept-ranges", "bytes");
    const asked = askedRange(request, file.headers.get("etag"));
    if (!asked) return new Response(file.body, { headers });

    const bytes = await file.arrayBuffer();
    const size = bytes.byteLength;
    // "-500" is the last 500 bytes; "500-" is everything from there.
    const first = asked.from === "" ? Math.max(size - Number(asked.to), 0) : Number(asked.from);
    const last = asked.from === "" || asked.to === "" ? size - 1 : Math.min(Number(asked.to), size - 1);
    if (first > last) {
      headers.set("content-range", `bytes */${size}`);
      headers.set("content-length", "0");
      return new Response(null, { status: 416, headers });
    }
    headers.set("content-range", `bytes ${first}-${last}/${size}`);
    headers.set("content-length", String(last - first + 1));
    return new Response(bytes.slice(first, last + 1), { status: 206, headers });
  } catch {
    log("film_part_failed");
    return assets.fetch(request);
  }
}
