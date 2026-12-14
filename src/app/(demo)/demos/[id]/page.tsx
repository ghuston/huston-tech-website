import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { PageData } from "@/blocks/schema";
import { getPage, getPages } from "@/lib/pages";
import { pageMetadata } from "@/lib/metadata";
import { DemoPage } from "@/site-blocks/demos/DemoPage";

type Props = { params: Promise<{ id: string }> };

// A sample site (docs/demos.md): a live page file with a `demo` key, at /demos/<id>. It sits outside the (site) group, so it
// has none of this site's chrome, and it is never indexed. The catch-all route skips these pages.
export const dynamicParams = false;

const demoPages = () => getPages().filter((page) => page.demo !== undefined);

export function generateStaticParams() {
  return demoPages().map((page) => ({ id: (page.demo as { id: string }).id }));
}

function demoPage(id: string): (PageData & { demo: { id: string } }) | undefined {
  const page = getPage(`/demos/${id}`);
  return page?.demo === undefined ? undefined : (page as PageData & { demo: { id: string } });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = demoPage((await params).id);
  if (!page) return {};
  return pageMetadata({ title: page.title, description: page.description, path: page.path, noindex: true });
}

export default async function DemoRoute({ params }: Props) {
  const page = demoPage((await params).id);
  if (!page) notFound();
  return <DemoPage key={page.path} page={page} />;
}
