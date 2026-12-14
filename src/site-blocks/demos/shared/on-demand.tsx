"use client";

import dynamic from "next/dynamic";

// The demo form is a client component only the blocks that hold a form show. Every page built from blocks shares one
// script entry, so it loads through next/dynamic (the same reason as src/components/hl/on-demand.tsx): a page downloads it
// only when it renders it, and the HTML is unchanged.
export const DemoForm = dynamic(() => import("./demo-form/DemoForm").then((m) => m.DemoForm));
