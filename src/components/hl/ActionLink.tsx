import { actionLook } from "@/blocks/action-look";
import { resolveHref } from "@/blocks/links";
import type { ActionStyle } from "@/blocks/schema";
import { lookMark, type FieldMark } from "@/edit-mode/markers";
import { Button } from "./Button";
import { TextLink } from "./TextLink";

type ActionLinkProps = {
  action: { label: string; href: string; style?: ActionStyle };
  /** The look the block gives its action when the page says nothing. */
  fallback: ActionStyle;
  mark?: FieldMark;
  /** This site's button fills the width on a phone where a block asks; the Text link ignores it. */
  fullWidthOnMobile?: boolean;
};

/** A block's action as the filled Button or the Text link: the page's `style`, else the block's own choice. */
export function ActionLink({ action, fallback, mark, fullWidthOnMobile = false }: ActionLinkProps) {
  const look = actionLook(action, fallback);
  const href = resolveHref(action.href);
  const mine = lookMark(look, action.style !== undefined);
  return look === "link" ? (
    <TextLink href={href} mark={mark} look={mine}>
      {action.label}
    </TextLink>
  ) : (
    <Button href={href} mark={mark} look={mine} fullWidthOnMobile={fullWidthOnMobile}>
      {action.label}
    </Button>
  );
}
