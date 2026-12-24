import { Container } from "@/components/hl/Container";
import { MarkSprite } from "@/components/hl/Marks";
import { getMenu } from "@/lib/pages";
import { HeaderNav } from "./HeaderNav";
import { Logo } from "./Logo";
import type { OwnFrame } from "./own-frame";

/** Sticky site header (docs/STYLE-GUIDE.md §7.1): logo on the left, the header menu's links (six at most) on the right. */
export function Header({ own }: { own?: OwnFrame }) {
  return (
    <header className="hl-header sticky top-0 z-40">
      <MarkSprite />
      <Container className="grid grid-cols-[auto_1fr] items-center">
        <div className="flex h-[60px] items-center md:h-[72px]">
          <Logo own={own} />
        </div>
        <HeaderNav items={own?.menu ?? getMenu("header")} />
      </Container>
    </header>
  );
}
