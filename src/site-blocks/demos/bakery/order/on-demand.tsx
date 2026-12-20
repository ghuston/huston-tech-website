"use client";

import dynamic from "next/dynamic";

// The order form is a client component only the order block shows. Every page built from blocks shares one script entry, so it
// loads through next/dynamic (the same reason as shared/on-demand.tsx): a page downloads it only when it renders it, and the HTML is unchanged.
export const OrderForm = dynamic(() => import("./OrderForm").then((m) => m.OrderForm));
