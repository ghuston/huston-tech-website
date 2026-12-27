/**
 * The owner's page for the questionnaire's files (spec section 9): GET /owner/start lists them by business, and
 * GET /owner/start/file/<hash>/<id> sends one as a download that can run nothing. Both check the owner's sign-in and
 * the editor's rate limit on every request. The hash in the address is not the client's key and opens nothing alone.
 */
import { siteConfig } from "../site.config.ts";
import { workerConfig, type WorkerConfig } from "./config.ts";
import { ownerFromRequest } from "./editor/access.ts";
import { log } from "./env.ts";
import { escapeHtml } from "./html.ts";
import { BASE_HEADERS, plainText } from "./http.ts";
import type { StartEnv } from "./site-start-env.ts";
import { FILE_PREFIX, fileOf, listObjects } from "./site-start-files.ts";
import { sha256 } from "./site-start-store.ts";

const PATH = "/owner/start";
const FILE_PATH = /^\/owner\/start\/file\/([0-9a-f]{64})\/([a-z0-9]{8})$/;
const CSP = "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'";
const TYPES = { jpeg: ["image/jpeg", "jpg", "jpeg"], png: ["image/png", "png"], webp: ["image/webp", "webp"], heic: ["image/heic", "heic", "heif"], pdf: ["application/pdf", "pdf"] } as const;

export const isStartOwnerPath = (pathname: string): boolean => pathname === PATH || pathname.startsWith(`${PATH}/`);

function page(body: string): Response {
  const c = siteConfig.editor.pageColors;
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Questionnaire files</title>
<style>
body{margin:0;padding:24px 16px;background:${c.silver};color:${c.ink};font:16px/1.5 system-ui,sans-serif}
main{max-width:40rem;margin:0 auto}
section{background:${c.white};border:1px solid ${c.line};border-radius:14px;padding:4px 16px;margin:16px 0}
h1{font-size:1.5rem}h2{font-size:1.125rem}
ul{list-style:none;margin:0;padding:0}
li{border-top:1px solid ${c.line};padding:8px 0}
a{display:inline-block;min-height:44px;line-height:44px;color:${c.greenDeep};overflow-wrap:anywhere}
p.about{margin:0;color:${c.ink2};font-size:0.875rem}
</style>
</head>
<body>
<main>
<p><a href="/owner">Back to your site</a></p>
<h1>Questionnaire files</h1>
${body}
</main>
</body>
</html>
`;
  return new Response(html, { status: 200, headers: { ...BASE_HEADERS, "content-type": "text/html; charset=utf-8", "referrer-policy": "no-referrer", "content-security-policy": CSP } });
}

const size = (bytes: number): string => (bytes >= 1_000_000 ? `${(bytes / 1_000_000).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

async function list(bucket: R2Bucket | undefined): Promise<Response> {
  const objects = bucket ? await listObjects(bucket, FILE_PREFIX) : [];
  const groups = new Map<string, { business: string; files: (ReturnType<typeof fileOf> & { href: string })[] }>();
  for (const object of objects) {
    const [, hash] = object.key.split("/");
    const file = fileOf(object);
    const group = groups.get(hash) ?? { business: file.business || "No name", files: [] };
    group.files.push({ ...file, href: `${PATH}/file/${hash}/${file.id}` });
    groups.set(hash, group);
  }
  if (groups.size === 0) return page("<p>No files yet.</p>");
  const newest = (files: { at: string }[]): string => files.reduce((latest, file) => (file.at > latest ? file.at : latest), "");
  const sections = [...groups.values()]
    .sort((a, b) => newest(b.files).localeCompare(newest(a.files)))
    .map((group) => {
      const rows = group.files
        .sort((a, b) => a.at.localeCompare(b.at))
        .map((file) => `<li><a href="${escapeHtml(file.href)}">${escapeHtml(file.name)}</a><p class="about">${escapeHtml(file.kind.toUpperCase())}, ${size(file.bytes)}, ${escapeHtml(file.at.slice(0, 10))}</p></li>`);
      return `<section><h2>${escapeHtml(group.business)}</h2><ul>${rows.join("")}</ul></section>`;
    });
  return page(sections.join("\n"));
}

/** The name in a header: plain ASCII for the old form, percent-encoded UTF-8 for the new one. */
function disposition(name: string, kind: keyof typeof TYPES): string {
  const [, ...extensions] = TYPES[kind] ?? TYPES.pdf;
  const full = (extensions as readonly string[]).some((ext) => name.toLowerCase().endsWith(`.${ext}`)) ? name : `${name}.${extensions[0]}`;
  const ascii = full.replace(/["\\]/g, "").replace(/[^\x20-\x7e]/g, "_");
  const encoded = encodeURIComponent(full.toWellFormed()).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encoded}`;
}

async function download(bucket: R2Bucket, hash: string, id: string): Promise<Response> {
  const object = await bucket.get(`${FILE_PREFIX}${hash}/${id}`);
  if (!object) return plainText(404, "Not found.\n");
  const file = fileOf(object);
  return new Response(await object.arrayBuffer(), {
    status: 200,
    headers: {
      ...BASE_HEADERS,
      "content-type": TYPES[file.kind]?.[0] ?? "application/octet-stream",
      "content-disposition": disposition(file.name, file.kind),
      "content-security-policy": "default-src 'none'; sandbox",
    },
  });
}

export async function handleStartOwner(
  request: Request,
  env: StartEnv,
  url: URL,
  config: WorkerConfig = workerConfig,
  fetchFn?: typeof fetch,
): Promise<Response> {
  const owner = await ownerFromRequest(request, config.editor, fetchFn);
  if (owner instanceof Response) return owner;
  if (env.EDITOR_RATE_LIMIT) {
    const { success } = await env.EDITOR_RATE_LIMIT.limit({ key: `start-owner:${await sha256(owner.email)}` });
    if (!success) return plainText(429, "Slow down for a minute, then try again.\n");
  }
  if (request.method !== "GET") return plainText(405, "Not allowed.\n", { allow: "GET" });
  try {
    if (url.pathname === PATH) return await list(env.UPLOADS);
    const match = FILE_PATH.exec(url.pathname);
    if (match && env.UPLOADS) return await download(env.UPLOADS, match[1], match[2]);
    return plainText(404, "Not found.\n");
  } catch {
    log("start_owner_error");
    return plainText(502, "Your files didn't load. Try again in a minute.\n");
  }
}
