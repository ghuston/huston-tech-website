/** Line drawings for the three gut picks: a place, an outfit and a ride. Green line, rust dot, as the style guide draws. */
import type { ReactNode } from "react";

const art: Record<string, ReactNode> = {
  coffee: (
    <>
      <path d="M22 28h30v12a15 15 0 0 1-30 0z" />
      <path d="M52 31h4a6 6 0 0 1 0 12h-5M18 58h40" />
      <path d="M31 22q-4-5 0-10M42 22q-4-5 0-10" />
      <circle cx="37" cy="40" r="3" data-dot />
    </>
  ),
  lobby: (
    <>
      <path d="M14 50h52M18 50a22 22 0 0 1 44 0M40 28v-6M34 22h12M14 58h52" />
      <circle cx="40" cy="18" r="3" data-dot />
    </>
  ),
  workshop: (
    <>
      <path d="M12 38h56M18 38v22M62 38v22M26 50h28" />
      <path d="M24 30l16-16M36 10l10 10M50 38V22h8v16" />
      <circle cx="54" cy="16" r="3" data-dot />
    </>
  ),
  market: (
    <>
      <path d="M14 26l6-12h40l6 12q-6.5 8-13 0q-6.5 8-13 0q-6.5 8-13 0q-6.5 8-13 0zM20 34v26M60 34v26M14 46h52" />
      <circle cx="30" cy="42" r="4" data-dot />
      <circle cx="42" cy="42" r="4" />
    </>
  ),
  library: (
    <>
      <path d="M12 58h56M18 58V18h10v40M28 58V26h9v32M42 58l8-36 10 2-8 36M12 66h56" />
      <circle cx="23" cy="28" r="2.5" data-dot />
    </>
  ),
  "sports-bar": (
    <>
      <path d="M12 14h56v34H12zM30 58h20M40 48v10" />
      <circle cx="40" cy="31" r="10" />
      <path d="M40 27l4 3-2 5h-4l-2-5z" data-dot />
    </>
  ),
  suit: (
    <>
      <path d="M28 12l-14 8v44h52V20l-14-8M28 12l12 24 12-24M28 12h24" />
      <path d="M40 36l-3 8 3 20 3-20z" data-dot />
    </>
  ),
  jeans: (
    <>
      <path d="M20 10h30l4 52H42l-6-34-4 34H20zM20 18h30" />
      <path d="M58 40v18h12v-5q-8 0-6-13z" data-dot />
    </>
  ),
  sneakers: (
    <>
      <path d="M12 54V30l14 4 8 10 28 6q8 2 6 10H12zM12 52h56" />
      <path d="M32 40l6-4M38 45l6-4" />
      <circle cx="20" cy="46" r="3" data-dot />
    </>
  ),
  linen: (
    <>
      <path d="M28 10l-14 9 6 11 6-3v26h28V27l6 3 6-11-14-9q-6 8-12 8t-12-8z" />
      <path d="M22 62h16M46 62h16" />
      <circle cx="40" cy="34" r="2.5" data-dot />
    </>
  ),
  jacket: (
    <>
      <path d="M28 12l-14 10v42h52V22l-14-10-12 10zM40 22v42M14 46h16M50 46h16" />
      <circle cx="45" cy="34" r="2.5" data-dot />
      <circle cx="45" cy="46" r="2.5" data-dot />
    </>
  ),
  black: (
    <>
      <path d="M28 10l-16 10 7 13 7-4v35h28V29l7 4 7-13-16-10q-5 6-12 6t-12-6z" className="fill-ink stroke-ink" />
    </>
  ),
  truck: (
    <>
      <path d="M10 50V34h26V20h18l10 14 8 4v12H62M46 50H30M10 50h4M40 34h22M36 34v16" />
      <circle cx="22" cy="52" r="8" />
      <circle cx="54" cy="52" r="8" />
      <circle cx="22" cy="52" r="2.5" data-dot />
      <circle cx="54" cy="52" r="2.5" data-dot />
    </>
  ),
  electric: (
    <>
      <path d="M8 50V40q4-6 14-8l10-12h20l12 12q10 2 10 10v8h-8M28 50h24M8 50h6M24 34h40" />
      <circle cx="21" cy="52" r="7" />
      <circle cx="59" cy="52" r="7" />
      <path d="M43 6l-8 11h6l-3 9 10-13h-6z" data-dot />
    </>
  ),
  scooter: (
    <>
      <path d="M18 52q2-18 22-14v14h14l6-30h-8M32 34h16" />
      <path d="M40 52H30" />
      <circle cx="20" cy="56" r="8" />
      <circle cx="60" cy="56" r="8" />
      <circle cx="60" cy="20" r="3" data-dot />
    </>
  ),
  suv: (
    <>
      <path d="M8 50V28q0-8 8-8h34l12 14 10 4v12h-8M28 50h22M8 50h6M8 34h54M34 20v14" />
      <circle cx="21" cy="52" r="8" />
      <circle cx="57" cy="52" r="8" />
      <circle cx="68" cy="42" r="2.5" data-dot />
    </>
  ),
  "sports-car": (
    <>
      <path d="M6 50v-8q10-6 24-8l12-8h14l8 10 10 6v8h-8M28 50h24M6 50h8M38 34h28" />
      <circle cx="21" cy="52" r="7" />
      <circle cx="59" cy="52" r="7" />
      <path d="M4 26h14M8 18h14" />
      <circle cx="21" cy="52" r="2" data-dot />
      <circle cx="59" cy="52" r="2" data-dot />
    </>
  ),
  camper: (
    <>
      <path d="M8 50V20q0-6 6-6h40q14 2 18 24v12h-8M30 50h20M8 50h6M14 22h14v12H14zM34 22h12v28M52 22h8l5 12H52z" />
      <circle cx="22" cy="52" r="8" />
      <circle cx="58" cy="52" r="8" />
      <circle cx="42" cy="38" r="2" data-dot />
    </>
  ),
};

export function PickArt({ name }: { name: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 80 72"
      className="block h-auto w-full fill-none stroke-green stroke-[2.25] [stroke-linecap:round] [stroke-linejoin:round] [&_[data-dot]]:fill-rust [&_[data-dot]]:stroke-none"
    >
      {art[name] ?? null}
    </svg>
  );
}
