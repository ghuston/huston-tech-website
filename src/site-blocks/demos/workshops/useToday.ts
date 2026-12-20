"use client";

import { useSyncExternalStore } from "react";
import { todayStamp } from "./logic";

const noop = () => () => {};
const stampNow = () => todayStamp(new Date());
const serverStamp = () => null;

/** Today's date as a number such as 20261214, known only in the browser (the server cannot know the visitor's day), so null while the page is rendered on the server. */
export function useToday(): number | null {
  return useSyncExternalStore<number | null>(noop, stampNow, serverStamp);
}
