// Tiny static server for the exported site in ./out (mimics Cloudflare Workers static assets: clean URLs,
// auto-trailing-slash redirects, static _redirects rules and 404.html).
// Run directly (`npm run preview`) it serves ./out. scripts/change-report.mjs imports startPreviewServer to serve a
// before and an after build side by side.
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";

const defaultOutDir = new URL("../out", import.meta.url).pathname;
const defaultPort = Number(process.env.PORT ?? 4822);
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".vcf": "text/vcard; charset=utf-8",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};
const compressible = /\.(html|css|js|json|txt|xml|svg)$/;

// Apply the site-wide `/*` block of _headers so CSP problems show up locally, not only on Cloudflare, plus blocks for
// one exact path (such as /grant.vcf). Wildcard paths other than `/*` and absolute-URL blocks are skipped.
function loadHeaderBlocks(outDir) {
  const file = join(outDir, "_headers");
  const blocks = {};
  if (!existsSync(file)) return blocks;
  let current = null;
  for (const line of readFileSync(file, "utf8").split("\n")) {
    if (line.startsWith("#") || line.trim() === "") continue;
    if (!line.startsWith(" ")) {
      const pattern = line.trim();
      current = pattern === "/*" || (pattern.startsWith("/") && !pattern.includes("*")) ? (blocks[pattern] = {}) : null;
      continue;
    }
    if (!current) continue;
    const idx = line.indexOf(":");
    current[line.slice(0, idx).trim().toLowerCase()] = line.slice(idx + 1).trim();
  }
  return blocks;
}

function resolveFile(outDir, pathname) {
  const safe = normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, "");
  const candidates = [safe, `${safe}.html`, join(safe, "index.html")];
  for (const c of candidates) {
    const full = join(outDir, c);
    if (full.startsWith(outDir) && existsSync(full) && statSync(full).isFile()) return full;
  }
  return null;
}

/** Gzipped bytes of a file, kept per path while its bytes stay the same. */
const zipCache = new Map();
function zippedOnce(path, body) {
  const held = zipCache.get(path);
  if (held && held.body.equals(body)) return held.zipped;
  const zipped = gzipSync(body);
  zipCache.set(path, { body, zipped });
  return zipped;
}

/**
 * The static rules of `_redirects` ("from to [status]", no `*` or `:name`), as Cloudflare applies them: the first rule for a
 * path wins, and the status defaults to 302. Dynamic rules are not used on this site and are ignored here.
 */
function loadRedirects(outDir) {
  const file = join(outDir, "_redirects");
  const rules = new Map();
  if (!existsSync(file)) return rules;
  for (const raw of readFileSync(file, "utf8").split("\n")) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const [from, to, status] = line.split(/\s+/);
    if (!from || !to || from.includes("*") || from.includes(":") || rules.has(from)) continue;
    rules.set(from, { to, status: Number(status) || 302 });
  }
  return rules;
}

/**
 * Where Cloudflare's default `html_handling` ("auto-trailing-slash") sends a path that is not the canonical form of a page:
 * `/about/`, `/about.html` and `/about/index.html` go to `/about` when `about.html` exists, and `/folder` goes to `/folder/`
 * when only `folder/index.html` exists. Null when the path is already canonical or names no page.
 */
export function canonicalRedirect(outDir, pathname) {
  if (pathname === "/" || pathname.split("/").includes("..")) return null;
  const isFile = (rel) => {
    const full = join(outDir, rel);
    return full.startsWith(outDir + sep) && existsSync(full) && statSync(full).isFile();
  };
  let base = null;
  if (pathname.endsWith("/index.html")) base = pathname.slice(0, -"index.html".length);
  else if (pathname.endsWith(".html")) base = pathname.slice(0, -".html".length);
  else if (pathname.length > 1 && pathname.endsWith("/")) base = pathname;
  if (base !== null) {
    const bare = base.replace(/\/+$/, "");
    if (bare && isFile(`${bare}.html`)) return bare;
    if (isFile(join(base.endsWith("/") ? base : `${base}/`, "index.html"))) {
      const folder = base.endsWith("/") ? base : `${base}/`;
      return folder === pathname ? null : folder;
    }
    return null;
  }
  if (!isFile(pathname) && !isFile(`${pathname}.html`) && isFile(join(pathname, "index.html"))) return `${pathname}/`;
  return null;
}

/**
 * Starts the server. `port: 0` picks a free port. `host` defaults to every address; tests pass "127.0.0.1" so the port
 * they connect to cannot be one another process holds on 127.0.0.1 only. Resolves to { port, close() } once listening.
 */
export function startPreviewServer({ outDir = defaultOutDir, port = defaultPort, host = undefined } = {}) {
  const headerBlocks = loadHeaderBlocks(outDir);
  const redirects = loadRedirects(outDir);
  const server = createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://localhost");
    const { pathname } = url;
    let decoded;
    try {
      decoded = decodeURIComponent(pathname);
    } catch {
      res.writeHead(400, { "content-type": "text/plain; charset=utf-8" }).end("Bad address.");
      return;
    }
    const rule = redirects.get(pathname);
    if (rule) {
      res.writeHead(rule.status, { ...headerBlocks["/*"], location: rule.to }).end();
      return;
    }
    const canonical = canonicalRedirect(resolve(outDir), decoded);
    if (canonical) {
      res.writeHead(307, { ...headerBlocks["/*"], location: `${encodeURI(canonical)}${url.search}` }).end();
      return;
    }
    const file = resolveFile(outDir, pathname);
    const status = file ? 200 : 404;
    const target = file ?? join(outDir, "404.html");
    if (!existsSync(target)) {
      res.writeHead(500).end("Run `npm run build` first.");
      return;
    }
    // Cloudflare compresses text files on the live site; the Lighthouse check measures this server, so it does too
    // (docs/PROCESS.md rule 17). Images and fonts are already compressed and are sent as they are.
    const body = readFileSync(target);
    const canZip = compressible.test(target);
    const zip = canZip && /\bgzip\b/.test(req.headers["accept-encoding"] ?? "");
    // The a11y run loads the same files hundreds of times on a busy runner: each file is compressed once, and again only when
    // its bytes change (a rebuild), so the answer is the same as compressing it every time.
    const zipped = zip ? zippedOnce(target, body) : null;
    res.writeHead(status, {
      ...headerBlocks["/*"],
      "content-type": types[extname(target)] ?? "application/octet-stream",
      ...(file ? headerBlocks[pathname] : undefined),
      ...(canZip ? { vary: "Accept-Encoding" } : {}),
      ...(zip ? { "content-encoding": "gzip" } : {}),
    });
    res.end(zipped ?? body);
  });
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, host, () => {
      resolve({ port: server.address().port, close: () => new Promise((done) => server.close(done)) });
    });
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { port } = await startPreviewServer();
  console.log(`Previewing ./out at http://localhost:${port}`);
}
