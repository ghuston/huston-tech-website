import { resolveHref } from "@/blocks/links";
import { field } from "@/edit-mode/markers";
import { Text } from "@/components/ui/Text";
import { Button } from "./Button";
import { Container } from "./Container";
import { Door } from "./Door";
import { Glow } from "./Glow";
import { TextLink } from "./TextLink";
import type { FieldMark } from "@/edit-mode/markers";

type DoorBandProps = {
  /** The block's doors (name, line, button): each door's H2 is the offering's name. */
  doors: readonly { name: string; line: string; button: string; href: string }[];
  /** The band's accessible name. It has no visible heading, so the two door titles carry the structure. */
  label: string;
  /** An optional text link under the doors (the Home band's "Try editing this site"). */
  link?: { label: string; href: string };
  /** Edit mode mark for the link's words. */
  linkMark?: FieldMark;
};

/**
 * The two doors (docs/STYLE-GUIDE.md §7.8), where "Say hello" lands (`id="hello"`). Each door's leaf swings open on
 * hover or keyboard focus to show the green behind it; on phones they stack and, instead of swinging, each leaf opens
 * a little once as each door comes into view (§9.4, Door). The seam glow straddles the band's top edge, so it blends
 * into the section above.
 */
export function DoorBand({ doors, label, link, linkMark }: DoorBandProps) {
  return (
    <section id="hello" aria-label={label} className="scroll-mt-6 md:scroll-mt-12">
      <Glow variant="seam" className="left-1/2 -top-65 -ml-162.5" />
      <Container className="hl-pairs hl-doors relative grid gap-4.5 md:grid-cols-2 md:gap-7">
        {doors.map((door, index) => (
          <Door key={index}>
            <h2 className="font-ui text-h3 font-bold" {...field(`/doors/${index}/name`)}>
              {door.name}
            </h2>
            <p className="mb-7 mt-3 text-blurb leading-compact md:pr-6" {...field(`/doors/${index}/line`)}>
              <Text>{door.line}</Text>
            </p>
            <Button href={resolveHref(door.href)} fullWidthOnMobile className="mt-auto" mark={field(`/doors/${index}/button`)}>
              {door.button}
            </Button>
          </Door>
        ))}
      </Container>
      {link ? (
        <Container className="relative mt-6 md:mt-8">
          <TextLink href={link.href} mark={linkMark}>
            {link.label}
          </TextLink>
        </Container>
      ) : null}
    </section>
  );
}
