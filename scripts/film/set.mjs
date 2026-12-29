// The film set: a copy of this site, outside the repo, whose Home is the bakery the asks were answered on (tests/asks/bakery.ts), built for real.
// Every word of the page, and so every request an ask sends, is the bakery's own as the tests have it. What the set changes is how it looks: the
// bakery wears its own colors and heading font (settings any site has) and its six drawn example pictures are the photographs of this site's own
// bakery sample. The header and footer are the sample site's, with the four pages the bakery has.
// `node scripts/film/set.mjs` makes and builds it; `--keep` only says where it is when it is already built.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { makeCopy } from "../site-copy.mjs";
import { casesOf, kept } from "./kept.mjs";

const root = fileURLToPath(new URL("../..", import.meta.url));
export const SET = process.env.FILM_SET ?? join(tmpdir(), "huston-film-set");

/** The bakery's look: cream paper, dark crust and brick. Checked by sync:config against the site's contrast pairs. */
const BRAND = {
  colors: { silver: "#fbf5ea", silver2: "#f3e7d4", white: "#ffffff", ink: "#33200f", ink2: "#6a4c38", green: "#a03c1c", greenDeep: "#74290f", greenEdge: "#c8714c", tint: "#f8e6d0", glow: "#f6cf9d", mint: "#f6dcba", rust: "#8a4a12", line: "#e5d3bb" },
  fonts: { display: "fraunces", body: "inter", accent: "newsreader" },
  logo: null,
  approved: { brand: ["#a03c1c"], accent: ["#8a4a12"] },
};

/** This site's own stylesheet writes a few tints of its palette out as numbers (the header bar, the two glows): the bakery's stand in for them. */
const TINTS = { "243, 245, 244": "251, 245, 234", "180, 222, 200": "246, 207, 157", "176, 220, 197": "246, 207, 157", "205, 230, 216": "248, 226, 196" };

/** The photograph that stands in each example picture's place. */
const PHOTOS = { "vase-and-pears": "bench", "bowl-and-lemons": "morning-bun", "jug-and-cups": "espresso", "stacked-books": "rye-loaves", "candle-and-plate": "pastry-box", "window-light": "hero-case" };

/** The states of the page the film uses: with the "Try it now" part Grant's sentence names, and without it. */
export const PAGES = { said: ["try-it-now"], plain: [] };
/** The same pages once an ask of kept.json is published: their files are what the editor's own build put on `main`, so a visitor's page is never made by hand. */
export const PUBLISHED = { done: "31", catered: "catering" };

const route = (name, path) => `import { BlockRenderer } from "@/blocks/BlockRenderer";
import type { BlockInstance } from "@/blocks/schema";
import type { CollectionKind, LoadedItem } from "@/collections/schema";
import type { BusinessData } from "@/settings/business";
import data from "@/film/${name}.json";

export default function Page() {
  const items = data.items as unknown as LoadedItem[];
  return <BlockRenderer blocks={data.blocks as unknown as BlockInstance[]} path="${path}" own={{ business: data.business as unknown as BusinessData, items: (kind: CollectionKind) => items.filter((item) => item.kind === kind) }} />;
}
`;

/** The header's links: the four pages the bakery has, and any page an ask put in the menu since. */
const LINKS = [{ label: "Home", href: "/" }, { label: "About", href: "/about" }, { label: "News", href: "/blog" }, { label: "Contact", href: "/contact" }];
const linksOf = (files) => [...LINKS, ...Object.values(files).filter((file) => file.menu && file.blocks && !LINKS.some(({ href }) => href === file.path)).sort((a, b) => a.menu.order - b.menu.order).map((file) => ({ label: file.menu.label, href: file.path }))];

const layout = (menu, notice) => `import { SiteChrome } from "@/components/layout/SiteChrome";
import { sampleSite } from "@/content/sample-site";

const menu = ${JSON.stringify(menu)};
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteChrome own={{ ...sampleSite.frame, home: "/", menu${notice ? `, notice: ${JSON.stringify(notice)}` : ""} }}>{children}</SiteChrome>;
}
`;

const load = (path) => import(pathToFileURL(join(root, path)).href);

/** What the set was made from: every file of the site and of its content, and this one. A port of the editor makes a new set. */
function stamp() {
  const git = (...args) => spawnSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 2 ** 28 }).stdout;
  const parts = ["src", "worker", "public", "tests/asks", "site.config.ts", "next.config.ts", "package-lock.json", "scripts/film/set.mjs", "scripts/film/kept.mjs", "scripts/film/kept.json", "scripts/finish-build.mjs"];
  return createHash("sha256").update(git("ls-files", "-s", ...parts)).update(git("diff", ...parts)).digest("hex");
}

function run(command, args) {
  const done = spawnSync(command, args, { cwd: SET, stdio: "inherit", env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" } });
  if (done.status !== 0) throw new Error(`${command} ${args.join(" ")} failed on the film set.`);
}

function photo(from, to) {
  const done = spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-i", from, "-vf", "scale=1600:1200:force_original_aspect_ratio=increase,crop=1600:1200", "-q:v", "3", to], { stdio: "inherit" });
  if (done.status !== 0) throw new Error(`ffmpeg could not make ${to}.`);
}

/** The bakery's files after each of the film's asks: the kept answer, through the ask box, the draft, Publish and the merge, as asks:judge does it. */
async function published() {
  const { judge } = await load("tests/asks/judge.ts");
  const out = [];
  for (const [name, id] of Object.entries(PUBLISHED)) {
    const { problems, judged } = await judge((await casesOf(id)).at(-1), kept[id].calls.at(-1).answer);
    if (problems.length > 0) throw new Error(`The kept answer to ask ${id} no longer does what was asked: ${problems.join("; ")}`);
    out.push([name, judged.after]);
  }
  return out;
}

export async function build() {
  rmSync(SET, { recursive: true, force: true });
  makeCopy({ from: root, to: SET });
  mkdirSync(join(SET, "src/film"), { recursive: true });
  const { bakeryFiles } = await load("tests/asks/bakery.ts");
  const states = Object.entries(PAGES).map(([name, which]) => [name, Object.fromEntries(Object.entries(bakeryFiles(which)).filter(([path]) => path.endsWith(".json")).map(([path, text]) => [path.replace("src/content/", ""), JSON.parse(text)]))]);
  for (const [name, files] of [...states, ...(await published())]) {
    const items = Object.entries(files).flatMap(([path, { status, ...data }]) => {
      const found = /^collections\/([^/]+)\/(.+)\.json$/.exec(path);
      return found ? [{ kind: found[1], slug: found[2], status, data }] : [];
    });
    /** One page of these files, in the set at `folder`. */
    const put = (folder, file, page) => {
      writeFileSync(join(SET, `src/film/${file}.json`), JSON.stringify({ blocks: page.blocks, business: files["business.json"], items }));
      mkdirSync(join(SET, folder), { recursive: true });
      writeFileSync(join(SET, folder, "page.tsx"), route(file, page.path));
      writeFileSync(join(SET, folder, "layout.tsx"), layout(linksOf(files), name === "said" ? undefined : files["notice.json"]));
    };
    put(name === "said" ? "src/app/(site)" : `src/app/(film)/film-${name}`, name, files["pages/home.json"]);
    if (files["pages/catering.json"]) put("src/app/(film)/film-catering", "catering", files["pages/catering.json"]);
  }
  // The 404 page, which a page that is not published yet is drawn on, wears the bakery's header and footer like every other page of the set.
  const missing = join(SET, "src/app/not-found.tsx");
  writeFileSync(missing, readFileSync(missing, "utf8").replace("<SiteChrome>", `<SiteChrome own={{ ...sampleSite.frame, home: "/", menu: ${JSON.stringify(LINKS)} }}>`).replace("export const metadata", 'import { sampleSite } from "@/content/sample-site";\n\nexport const metadata'));
  writeFileSync(join(SET, "src/content/brand.json"), `${JSON.stringify(BRAND, null, 2)}\n`);
  const css = join(SET, "src/app/hl.css");
  // The header is 97% solid, which on a large screen lets a faint line of what passes behind it through: here it is solid.
  // The warm glow behind the first section would lie over the dark announcement bar and pale its last words: the bar stands above it.
  writeFileSync(css, `${Object.entries(TINTS).reduce((text, [ours, theirs]) => text.replaceAll(`rgba(${ours},`, `rgba(${theirs},`), readFileSync(css, "utf8"))}\nsection.bg-ink.text-small { position: relative; z-index: 1; }\n.hl-header { background: rgb(251, 245, 234); }\n`);
  for (const [name, stand] of Object.entries(PHOTOS)) photo(join(root, `public/images/demos/bakery/${stand}.webp`), join(SET, `public/images/examples/${name}.jpg`));
  run("npm", ["run", "-s", "sync:config"]);
  run("npm", ["run", "-s", "build"]);
  writeFileSync(join(SET, "FILM-SET"), stamp());
}

/** Whether the set is built, and from the code as it is now. */
export const ready = () => existsSync(join(SET, "out/index.html")) && existsSync(join(SET, "FILM-SET")) && readFileSync(join(SET, "FILM-SET"), "utf8") === stamp();

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (!process.argv.includes("--keep") || !ready()) await build();
  console.log(`The film set is ${SET}`);
}
