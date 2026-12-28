// The film set: a copy of this site, outside the repo, whose Home is the bakery the asks were answered on (tests/asks/bakery.ts), built for real.
// Every word of the page, and so every request an ask sends, is the bakery's own as the tests have it. What the set changes is how it looks: the
// bakery wears its own colors and heading font (settings any site has) and its six drawn example pictures are the photographs of this site's own
// bakery sample. The header and footer are the sample site's, with the four pages the bakery has.
// `node scripts/film/set.mjs` makes and builds it; `--keep` only says where it is when it is already built.
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { makeCopy } from "../site-copy.mjs";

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
const PHOTOS = { "vase-and-pears": "bench", "bowl-and-lemons": "morning-bun", "jug-and-cups": "espresso", "stacked-books": "rye-loaves", "candle-and-plate": "pastry-box", "window-light": "bench" };

/** The states of the page the film uses: with the "Try it now" part Grant's sentence names, and without it. */
export const PAGES = { said: ["try-it-now"], plain: [], catered: [] };
/** `catered` is the plain page once the computer's ask is published: takes.mjs holds this section to the one the editor really published. */
export const CATERED = { after: "highlights", block: { type: "prose", variant: "default", content: { heading: "We cater office breakfasts", paragraphs: [{ text: "A box of pastries for the team, ready to pick up at 8." }] } } };

const route = (name) => `import { BlockRenderer } from "@/blocks/BlockRenderer";
import type { BlockInstance } from "@/blocks/schema";
import type { CollectionKind, LoadedItem } from "@/collections/schema";
import type { BusinessData } from "@/settings/business";
import data from "@/film/${name}.json";

export default function Page() {
  const items = data.items as unknown as LoadedItem[];
  return <BlockRenderer blocks={data.blocks as unknown as BlockInstance[]} path="/" own={{ business: data.business as unknown as BusinessData, items: (kind: CollectionKind) => items.filter((item) => item.kind === kind) }} />;
}
`;

const layout = `import { SiteChrome } from "@/components/layout/SiteChrome";
import { sampleSite } from "@/content/sample-site";

const menu = [{ label: "Home", href: "/" }, { label: "About", href: "/about" }, { label: "News", href: "/blog" }, { label: "Contact", href: "/contact" }];
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteChrome own={{ ...sampleSite.frame, home: "/", menu }}>{children}</SiteChrome>;
}
`;

function run(command, args) {
  const done = spawnSync(command, args, { cwd: SET, stdio: "inherit", env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" } });
  if (done.status !== 0) throw new Error(`${command} ${args.join(" ")} failed on the film set.`);
}

function photo(from, to) {
  const done = spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-i", from, "-vf", "scale=1600:1200:force_original_aspect_ratio=increase,crop=1600:1200", "-q:v", "3", to], { stdio: "inherit" });
  if (done.status !== 0) throw new Error(`ffmpeg could not make ${to}.`);
}

export async function build() {
  const { bakeryFiles } = await import(pathToFileURL(join(root, "tests/asks/bakery.ts")).href);
  rmSync(SET, { recursive: true, force: true });
  makeCopy({ from: root, to: SET });
  mkdirSync(join(SET, "src/film"), { recursive: true });
  for (const [name, states] of Object.entries(PAGES)) {
    const files = Object.fromEntries(Object.entries(bakeryFiles(states)).filter(([path]) => path.endsWith(".json")).map(([path, text]) => [path, JSON.parse(text)]));
    const items = Object.entries(files).flatMap(([path, { status, ...data }]) => {
      const found = /collections\/([^/]+)\/(.+)\.json$/.exec(path);
      return found ? [{ kind: found[1], slug: found[2], status, data }] : [];
    });
    const blocks = files["src/content/pages/home.json"].blocks;
    if (name === "catered") blocks.splice(blocks.findIndex((block) => block.type === CATERED.after) + 1, 0, CATERED.block);
    writeFileSync(join(SET, `src/film/${name}.json`), JSON.stringify({ blocks, business: files["src/content/business.json"], items }));
  }
  writeFileSync(join(SET, "src/app/(site)/page.tsx"), route("said"));
  for (const name of ["plain", "catered"]) {
    mkdirSync(join(SET, `src/app/(site)/film-${name}`), { recursive: true });
    writeFileSync(join(SET, `src/app/(site)/film-${name}/page.tsx`), route(name));
  }
  writeFileSync(join(SET, "src/app/(site)/layout.tsx"), layout);
  writeFileSync(join(SET, "src/content/brand.json"), `${JSON.stringify(BRAND, null, 2)}\n`);
  const css = join(SET, "src/app/hl.css");
  writeFileSync(css, Object.entries(TINTS).reduce((text, [ours, theirs]) => text.replaceAll(`rgba(${ours},`, `rgba(${theirs},`), readFileSync(css, "utf8")));
  for (const [name, stand] of Object.entries(PHOTOS)) photo(join(root, `public/images/demos/bakery/${stand}.webp`), join(SET, `public/images/examples/${name}.jpg`));
  copyFileSync(join(root, "scripts/film/set.mjs"), join(SET, "FILM-SET"));
  run("npm", ["run", "-s", "sync:config"]);
  run("npm", ["run", "-s", "build"]);
}

/** Whether the set is built and was made by this very file. */
export const ready = () => existsSync(join(SET, "out/index.html")) && existsSync(join(SET, "FILM-SET")) && readFileSync(join(SET, "FILM-SET"), "utf8") === readFileSync(join(root, "scripts/film/set.mjs"), "utf8");

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (!process.argv.includes("--keep") || !ready()) await build();
  console.log(`The film set is ${SET}`);
}
