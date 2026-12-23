import { BlockView } from "@/blocks/BlockRenderer";
import { EnterObserver } from "@/blocks/EnterObserver";
import { registry } from "@/blocks/definitions";
import type { AnyBlockDefinition, BlockInstance, PageData } from "@/blocks/schema";
import { pageMark } from "@/edit-mode/markers";
import { demoOwn } from "@/lib/demo-own";
import { DEMO_FONT_CLASSES } from "./fonts";
import { DemoMotion } from "./shared/DemoMotion";
import { DemoNotice } from "./shared/DemoNotice";
import "./demos.css";

const definitions = new Map<string, AnyBlockDefinition>(registry.map((def) => [def.type, def]));

type Entry = { block: BlockInstance; fileIndex: number; index: number; def: AnyBlockDefinition };

/**
 * A demo page (a page file with a `demo` key, docs/demos.md): no header, notice or footer of this site. The page's own
 * blocks draw the ribbon and the demo's header (`placement.demo: "top"`), then `main#main` holds the `main` blocks, then
 * the footer blocks (`"bottom"`). The wrapper carries `data-demo` so the demo's palette and fonts (one CSS file in its
 * folder) cover the page edge to edge. The page validator keeps the blocks in that order. A sample site is a business of its
 * own (src/content/demos/<id>.json): every block gets that business, and the announcement sits under the ribbon, the first block.
 */
export function DemoPage({ page }: { page: PageData & { demo: { id: string } } }) {
  const known = page.blocks.flatMap((block, fileIndex) => {
    const def = definitions.get(block.type);
    return def === undefined ? [] : [{ block, fileIndex, def }];
  });
  const entries: Entry[] = known.map((entry, index) => ({ ...entry, index }));
  const region = (name: "top" | "main" | "bottom") => entries.filter(({ def }) => def.placement.demo === name);
  const firstMain = region("main")[0];
  const own = demoOwn(page.demo.id);
  const [ribbon, ...top] = region("top");
  const view = ({ block, fileIndex, index }: Entry) => (
    <BlockView
      key={fileIndex}
      block={block}
      index={index}
      fileIndex={fileIndex}
      previous={index > 0 ? entries[index - 1]?.def : undefined}
      primary={firstMain !== undefined && firstMain.fileIndex === fileIndex}
      items={[]}
      business={own.business}
      marked
    />
  );
  return (
    <div data-demo={page.demo.id} className={`demo-root ${DEMO_FONT_CLASSES[page.demo.id] ?? ""}`} {...pageMark(page.path, true)}>
      {ribbon === undefined ? null : view(ribbon)}
      <DemoNotice notice={own.notice} />
      {top.map(view)}
      <main id="main" tabIndex={-1} className="demo-main">
        {region("main").map(view)}
      </main>
      {region("bottom").map(view)}
      <DemoMotion />
      {entries.some(({ index, def }) => index > 0 && def.motion.entrance !== "none") ? <EnterObserver /> : null}
    </div>
  );
}
