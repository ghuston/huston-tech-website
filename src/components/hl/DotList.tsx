import { Text } from "@/components/ui/Text";
import { field } from "@/edit-mode/markers";

/** A list with a 7px green dot as its bullet, 12px from the text (docs/STYLE-GUIDE.md §7.28, §7.30). Items take **bold** and [[placeholders]]. */
/**
 * `pointer` is the list field's pointer (for example "/items"): each item is then marked for Edit mode with its index, plus
 * `itemField` when the list holds objects ("/text" marks "/items/0/text").
 */
export function DotList({ items, className = "", pointer, itemField = "" }: { items: readonly string[]; className?: string; pointer?: string; itemField?: string }) {
  return (
    <ul className={`space-y-3 text-control leading-list ${className}`}>
      {items.map((item, index) => (
        <li key={index} className="flex gap-3">
          <span aria-hidden="true" className="mt-dot size-1.75 shrink-0 rounded-pill bg-green" />
          <span {...(pointer ? field(`${pointer}/${index}${itemField}`) : {})}>
            <Text>{item}</Text>
          </span>
        </li>
      ))}
    </ul>
  );
}
