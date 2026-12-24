// Reads a sample site's own file (src/site-blocks/demos/own.ts) at build time.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { DEMO_OWN_DIR, type DemoOwn } from "../site-blocks/demos/own.ts";

/** The business, announcement and Quick changes list of /demos/<id>. The content check judges the file first; a missing one stops the build. */
export function demoOwn(id: string, root: string = process.cwd()): DemoOwn {
  return JSON.parse(readFileSync(join(root, DEMO_OWN_DIR, `${id}.json`), "utf8")) as DemoOwn;
}
