import type { Metadata } from "next";
import { Badge, MarkSprite } from "@/components/hl/Marks";
import { StartFlow } from "@/components/start/StartFlow";
import { startUi } from "@/content/start";
import { pageMetadata } from "@/lib/metadata";
import { getBusiness } from "@/lib/settings";

export const metadata: Metadata = pageMetadata({ title: startUi.meta.title, description: startUi.meta.description, path: "/start", noindex: true });

/**
 * The client questionnaire (FR-27). Like /card it sits outside the (site) group, so it has no site menu or footer and
 * renders its own `main#main` for the root layout's skip link. Linked from nowhere, never in the sitemap.
 */
export default function StartPage() {
  return (
    <main id="main" tabIndex={-1} className="flex min-h-dvh flex-col outline-none">
      <MarkSprite />
      <StartFlow email={getBusiness().email.trim()} badge={<Badge className="size-8 text-ink" />} />
    </main>
  );
}
