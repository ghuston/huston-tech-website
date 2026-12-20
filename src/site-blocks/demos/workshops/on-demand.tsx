"use client";

import dynamic from "next/dynamic";

// The two working flows are client components only this page needs. Every page built from blocks shares one script entry, so
// they load through next/dynamic (the same reason as shared/on-demand.tsx): the HTML is unchanged and the code downloads only
// when the page renders them.
export const Booker = dynamic(() => import("./book/Booker").then((m) => m.Booker));
export const Gifter = dynamic(() => import("./gift/Gifter").then((m) => m.Gifter));
