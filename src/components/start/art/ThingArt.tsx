/** One drawing for each "love it or leave it" card: the same little page, with the thing in question picked out. */
import { startUi } from "@/content/start";
import type { ReactNode } from "react";

const Line = ({ x, y, w, className = "fill-hairline" }: { x: number; y: number; w: number; className?: string }) => (
  <rect x={x} y={y} width={w} height="4" rx="2" className={className} />
);
const Box = ({ x, y, w, h, className = "fill-silver-2", r = 4 }: { x: number; y: number; w: number; h: number; className?: string; r?: number }) => (
  <rect x={x} y={y} width={w} height={h} rx={r} className={className} />
);
const Scene = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => (
  <g>
    <Box x={x} y={y} w={w} h={h} />
    <circle cx={x + w * 0.76} cy={y + h * 0.3} r={Math.min(w, h) * 0.12} className="fill-rust" />
    <path d={`M${x} ${y + h - 4}L${x + w * 0.3} ${y + h * 0.45}L${x + w * 0.55} ${y + h * 0.75}L${x + w * 0.72} ${y + h * 0.58}L${x + w} ${y + h - 4}V${y + h}H${x}Z`} className="fill-green-edge" />
  </g>
);
const Person = ({ x, y, className }: { x: number; y: number; className: string }) => (
  <g className={className}>
    <circle cx={x} cy={y} r="12" />
    <path d={`M${x - 20} ${y + 42}q0-26 20-26t20 26z`} />
  </g>
);
const star = (x: number, y: number) => `M${x} ${y - 9}l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6-4.5-4.1 6-.7z`;

const art: Record<string, ReactNode> = {
  "thing-huge-photo": (
    <>
      <Scene x={10} y={28} w={220} h={126} />
      <Box x={56} y={84} w={128} h={14} className="fill-white" />
      <Box x={90} y={106} w={60} h={18} className="fill-ink" r={5} />
    </>
  ),
  "thing-video": (
    <>
      <Box x={10} y={28} w={220} h={126} className="fill-ink" />
      <path d="M10 130q40-30 80-6t80-14t60 6v38H10z" className="fill-ink-2" />
      <circle cx="120" cy="84" r="27" className="fill-white" />
      <path d="M112 70l24 14-24 14z" className="fill-rust" />
      <Box x={22} y={140} w={196} h={5} className="fill-ink-2" />
      <Box x={22} y={140} w={76} h={5} className="fill-mint" />
    </>
  ),
  "thing-reviews": (
    <>
      <Box x={24} y={34} w={192} h={92} className="fill-tint" r={10} />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={star(76 + i * 22, 56)} className="fill-rust" />
      ))}
      <Line x={52} y={76} w={136} className="fill-ink" />
      <Line x={66} y={88} w={108} className="fill-ink" />
      <circle cx="96" cy="110" r="8" className="fill-green" />
      <Line x={112} y={108} w={44} className="fill-ink-2" />
      <Line x={24} y={140} w={192} />
      <Line x={24} y={150} w={150} />
    </>
  ),
  "thing-prices": (
    <>
      <Line x={24} y={34} w={80} className="fill-ink" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <Line x={24} y={58 + i * 25} w={[86, 66, 96, 74][i] as number} className="fill-ink-2" />
          <path d={`M${120} ${62 + i * 25}H174`} className="stroke-hairline" strokeWidth="2" strokeDasharray="2 5" />
          <Box x={180} y={50 + i * 25} w={38} h={19} className="fill-green" r={9} />
          <text x={199} y={64 + i * 25} fontSize="12" textAnchor="middle" className="fill-white font-ui font-semibold">
            $
          </text>
        </g>
      ))}
    </>
  ),
  "thing-team": (
    <>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <Box x={16 + i * 72} y={38} w={64} h={82} className={i === 1 ? "fill-tint" : "fill-silver-2"} r={10} />
          <Person x={48 + i * 72} y={68} className={["fill-green", "fill-rust", "fill-ink-2"][i] as string} />
          <Line x={28 + i * 72} y={130} w={40} className="fill-ink" />
          <Line x={34 + i * 72} y={140} w={28} />
        </g>
      ))}
    </>
  ),
  "thing-chat": (
    <>
      <Scene x={20} y={32} w={200} h={60} />
      <Line x={20} y={106} w={130} className="fill-ink" />
      <Line x={20} y={118} w={108} />
      <Line x={20} y={128} w={118} />
      <Box x={120} y={74} w={92} h={40} className="fill-white stroke-ink" r={14} />
      <Line x={134} y={86} w={62} className="fill-ink" />
      <Line x={134} y={98} w={40} />
      <circle cx="202" cy="138" r="20" className="fill-rust" />
      <path d="M192 132h20v13h-10l-6 6v-6h-4z" className="fill-white" />
    </>
  ),
  "thing-popup": (
    <>
      <Scene x={14} y={30} w={212} h={66} />
      <Line x={14} y={108} w={150} />
      <Line x={14} y={120} w={190} />
      <rect x="0" y="0" width="240" height="180" className="fill-ink" opacity="0.45" />
      <Box x={50} y={44} w={140} h={100} className="fill-white" r={12} />
      <path d="M170 56l10 10M180 56l-10 10" className="stroke-ink" strokeWidth="3" strokeLinecap="round" />
      <text x={120} y={92} fontSize="28" textAnchor="middle" className="fill-rust font-ui font-bold">
        %
      </text>
      <Line x={80} y={102} w={80} className="fill-ink" />
      <Box x={76} y={116} w={88} h={18} className="fill-green" r={9} />
    </>
  ),
  "thing-book": (
    <>
      <Scene x={14} y={30} w={212} h={46} />
      <Line x={14} y={88} w={170} />
      <Line x={14} y={100} w={196} />
      <Line x={14} y={112} w={150} />
      <Box x={14} y={132} w={212} h={32} className="fill-ink" r={9} />
      <text x={120} y={153} fontSize="14" textAnchor="middle" className="fill-white font-ui font-semibold">
        {startUi.mock.book}
      </text>
      <path d="M216 84v36M210 113l6 8 6-8" className="fill-none stroke-rust" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  "thing-before-after": (
    <>
      <Box x={12} y={34} w={108} h={108} className="fill-hairline" />
      <path d="M12 130l34-34 26 26 18-14 30 24v10H12z" className="fill-ink-2" />
      <Scene x={120} y={34} w={108} h={108} />
      <rect x="118" y="28" width="4" height="120" className="fill-ink" />
      <circle cx="120" cy="88" r="15" className="fill-white stroke-ink" strokeWidth="2" />
      <path d="M115 82l-6 6 6 6M125 82l6 6-6 6" className="fill-none stroke-ink" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  "thing-slide": (
    <>
      <Line x={20} y={32} w={120} className="fill-ink" />
      <Box x={20} y={48} w={130} h={28} className="fill-mint" />
      <Box x={78} y={86} w={142} h={28} className="fill-glow" />
      <Box x={20} y={124} w={130} h={28} className="fill-mint" />
      <path d="M160 62h34M166 55l-8 7 8 7" className="fill-none stroke-rust" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M32 100h34M60 93l8 7-8 7" className="fill-none stroke-rust" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M160 138h34M166 131l-8 7 8 7" className="fill-none stroke-rust" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  "thing-feed": (
    <>
      <Line x={52} y={30} w={90} className="fill-ink" />
      {[0, 1, 2].flatMap((col) =>
        [0, 1, 2].map((row) => (
          <g key={`${col}-${row}`}>
            <Box x={52 + col * 47} y={44 + row * 40} w={43} h={36} className={["fill-silver-2", "fill-tint", "fill-mint"][(col + row) % 3] as string} />
            <circle cx={66 + col * 47 + (row % 2) * 12} cy={60 + row * 40} r="8" className={["fill-green-edge", "fill-rust", "fill-ink-2"][(col * 2 + row) % 3] as string} />
          </g>
        )),
      )}
    </>
  ),
  "thing-one-page": (
    <>
      <Box x={66} y={24} w={108} h={150} className="fill-white stroke-ink" r={8} />
      <Scene x={74} y={32} w={92} h={34} />
      <Line x={74} y={74} w={70} className="fill-ink" />
      <Line x={74} y={84} w={92} />
      <Box x={74} y={96} w={44} h={28} />
      <Box x={122} y={96} w={44} h={28} />
      <Box x={74} y={132} w={92} h={20} className="fill-tint" />
      <Line x={74} y={160} w={60} />
      <path d="M196 40v112M188 142l8 10 8-10" className="fill-none stroke-rust" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
};

export function ThingArt({ name }: { name: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 240 180" className="block h-auto w-full">
      <rect width="240" height="180" className="fill-white" />
      <rect width="240" height="16" className="fill-silver-2" />
      <circle cx="10" cy="8" r="3" className="fill-rust" />
      <circle cx="20" cy="8" r="3" className="fill-hairline" />
      <circle cx="30" cy="8" r="3" className="fill-hairline" />
      {art[name] ?? null}
    </svg>
  );
}
