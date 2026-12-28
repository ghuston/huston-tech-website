import { BlockView } from "@/blocks/BlockRenderer";
import { EnterObserver } from "@/blocks/EnterObserver";
import { registry } from "@/blocks/definitions";
import { regionHeading } from "@/blocks/region-heading";
import { pageSequence } from "@/blocks/sequence";
import type { AnyBlockDefinition, PageData } from "@/blocks/schema";
import { chrome } from "@/content/chrome";
import { EDIT_MARKERS } from "@/edit-mode/marker-flag";
import { goneMark, pageMark } from "@/edit-mode/markers";
import { demoOwn } from "@/lib/demo-own";
import { todayIn } from "@/settings/notice";
import { siteConfig } from "../../../site.config";
import { DEMO_FONT_CLASSES } from "./fonts";
import { OPENS_WITH_H1 } from "./opening";
import { DemoMotion } from "./shared/DemoMotion";
import { DemoNotice } from "./shared/DemoNotice";
import "./demos.css";

const definitions = new Map<string, AnyBlockDefinition>(registry.map((def) => [def.type, def]));

/**
 * A demo page (a page file with a `demo` key, docs/demos.md): no header, notice or footer of this site. The page's own
 * blocks draw the ribbon and the demo's header (`placement.demo: "top"`), then `main#main` holds the `main` blocks, then
 * the footer blocks (`"bottom"`). The wrapper carries `data-demo` so the demo's palette and fonts (one CSS file in its
 * folder) cover the page edge to edge. The page validator keeps the blocks in that order. A sample site is a business of its
 * own (src/content/demos/<id>.json): every block gets that business, and the announcement sits under the ribbon, the first block.
 */
export function DemoPage({ page }: { page: PageData & { demo: { id: string } } }) {
  const own = demoOwn(page.demo.id);
  // The same rules as this site's own pages (sequence.ts): a section the owner hid is left out, and one that repeats a heading is no second region.
  const slots = pageSequence(page.blocks, definitions, {
    today: todayIn(siteConfig.business.timeZone, new Date()),
    marks: EDIT_MARKERS,
    endedWord: chrome.endedWord,
    itemsOf: () => [],
    headingOf: (block, def) => regionHeading(block, def, {}),
  }).map((slot) => ({ slot, def: definitions.get(page.blocks["place" in slot ? slot.place.fileIndex : "gone" in slot ? slot.gone.fileIndex : slot.shown.fileIndex].type) }));
  const region = (name: "top" | "main" | "bottom") => slots.flatMap(({ slot, def }) => (def?.placement.demo === name ? [slot] : []));
  const opening = region("main").flatMap((slot) => ("shown" in slot ? [slot.shown] : []))[0];
  const [ribbon, ...top] = region("top");
  const view = (slot: (typeof slots)[number]["slot"]) => {
    if ("place" in slot) return <div key={`place-${slot.place.fileIndex}`} id={slot.place.anchor} className="scroll-mt-24" />;
    if ("gone" in slot) return <div key={`gone-${slot.gone.fileIndex}`} {...goneMark(slot.gone.fileIndex, slot.gone.name, slot.gone.ended)} />;
    const { block, fileIndex, index, previous, repeats } = slot.shown;
    return <BlockView key={fileIndex} block={block} index={index} fileIndex={fileIndex} previous={previous} repeats={repeats} primary={opening?.fileIndex === fileIndex} items={[]} business={own.business} marked />;
  };
  const main = region("main").map(view);
  return (
    <div data-demo={page.demo.id} className={`demo-root ${DEMO_FONT_CLASSES[page.demo.id] ?? ""}`} {...pageMark(page.path, true)}>
      {ribbon === undefined ? null : view(ribbon)}
      <DemoNotice notice={own.notice} />
      {top.map(view)}
      <main id="main" tabIndex={-1} className="demo-main">
        {opening !== undefined && OPENS_WITH_H1.includes(opening.block.type) ? main : [<h1 key="name" className="sr-only">{own.business.name}</h1>, ...main]}
      </main>
      {region("bottom").map(view)}
      <DemoMotion />
      {slots.some(({ slot, def }) => "shown" in slot && slot.shown.index > 0 && def?.motion.entrance !== "none") ? <EnterObserver /> : null}
    </div>
  );
}
