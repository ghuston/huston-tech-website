// Field helpers for the Overprint Studio blocks. Import-free apart from relative .ts imports.

/** A line of words on the page. */
export const t = (label: string, max: number) => ({ kind: "text", label, max }) as const;

/** Words that only exist after the visitor does something (a message, a confirmation) or are built from a count: Edit mode leaves them alone. */
export const tn = (label: string, max: number) => ({ kind: "text", label, max, editInPlace: false }) as const;
