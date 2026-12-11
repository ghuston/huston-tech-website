import { field, type FieldMark } from "@/edit-mode/markers";

/** `field(base + path)` for a shared component: `base` is its content's pointer in the block ("" for the root), and no mark when it is undefined. */
export function fieldAt(base: string | undefined, path: string): FieldMark {
  return base === undefined ? {} : field(`${base}${path}`);
}
