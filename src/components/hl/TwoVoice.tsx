import type { FieldMark } from "@/edit-mode/markers";

type TwoVoiceProps = {
  line1: string;
  line2: string;
  /** The heading level. The Home H1 is drawn by the home-hero block; this serves the two-voice H2s. */
  as?: "h2" | "h3";
  id?: string;
  className?: string;
  /** Edit mode marks for the two lines. */
  marks?: { line1?: FieldMark; line2?: FieldMark };
};

/**
 * The two-voice heading (docs/STYLE-GUIDE.md §3): line 1 in Outfit 700, line 2 in Newsreader italic in rust, on its own
 * line directly under it. It appears on exactly four headings. Never put rust on a whole heading or italicize one word.
 */
export function TwoVoice({ line1, line2, as: Tag = "h2", id, className = "", marks }: TwoVoiceProps) {
  return (
    <Tag id={id} className={`max-w-heading font-ui text-h2-two font-bold ${className}`}>
      <span className="block" {...marks?.line1}>{line1}</span>{" "}
      <span className="block font-voice text-hero-em font-normal italic leading-head tracking-title text-rust" {...marks?.line2}>{line2}</span>
    </Tag>
  );
}
