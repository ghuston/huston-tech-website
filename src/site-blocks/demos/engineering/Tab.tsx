import { field } from "@/edit-mode/markers";

/** The margin tab every section opens with: the sheet code, like the number in a drawing set. Its words are the block's `/sheet` field. */
export function Tab({ sheet }: { sheet: string }) {
  return (
    <p className="fc-tab">
      <span className="fc-tab-label" aria-hidden="true">
        Sheet
      </span>
      <span className="fc-tab-code" {...field("/sheet")}>
        {sheet}
      </span>
    </p>
  );
}
