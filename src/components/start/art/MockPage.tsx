/**
 * The made-up page behind every this-or-that card: one sample page, drawn with a style switch so that only the style
 * differs between the two sides. Tokens only; decoration, so it is hidden from screen readers.
 */
import { startUi } from "@/content/start";

const W = 120;

function Picture({ x, y, w, h, r, sky, hill, sun }: { x: number; y: number; w: number; h: number; r: number; sky: string; hill: string; sun: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={r} className={sky} />
      <circle cx={x + w * 0.75} cy={y + h * 0.3} r={Math.min(w, h) * 0.12} className={sun} />
      <path d={`M${x} ${y + h * 0.82} Q${x + w * 0.3} ${y + h * 0.45} ${x + w * 0.55} ${y + h * 0.78} T${x + w} ${y + h * 0.7} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r}Z`} className={hill} />
    </g>
  );
}

function Lines({ x, y, widths, gap = 6, className }: { x: number; y: number; widths: number[]; gap?: number; className: string }) {
  return (
    <g>
      {widths.map((w, i) => (
        <rect key={i} x={x} y={y + i * gap} width={w} height="2.6" rx="1.3" className={className} />
      ))}
    </g>
  );
}

function Words({ x, y, size, children, className, anchor = "start" }: { x: number; y: number; size: number; children: string; className: string; anchor?: "start" | "middle" }) {
  return (
    <text x={x} y={y} fontSize={size} textAnchor={anchor} className={className}>
      {children}
    </text>
  );
}

export function MockPage({ art }: { art: string }) {
  const { mock } = startUi;
  const is = (name: string) => art === name;
  const dark = is("dark");
  const colorful = is("colorful");
  const quiet = is("quiet");
  const r = is("square") ? 0 : is("rounded") ? 10 : 4;
  const bg = dark ? "fill-ink" : colorful ? "fill-tint" : quiet ? "fill-silver" : "fill-white";
  const text = dark ? "fill-silver" : "fill-ink";
  const soft = dark ? "fill-ink-2" : quiet ? "fill-hairline" : "fill-hairline";
  const accent = dark ? "fill-mint" : colorful ? "fill-rust" : quiet ? "fill-ink-2" : "fill-green";
  const sky = dark ? "fill-ink-2" : colorful ? "fill-glow" : "fill-silver-2";
  const hill = dark ? "fill-green-edge" : colorful ? "fill-green" : quiet ? "fill-hairline" : "fill-green-edge";
  const sun = colorful || dark ? "fill-rust" : quiet ? "fill-silver" : "fill-rust";

  const head = `font-ui font-bold ${text}`;
  const nav = (
    <g>
      <circle cx="13" cy="12" r="4" className={accent} />
      <Words x={21} y={15} size={8} className={head}>
        {mock.name}
      </Words>
      <Lines x={88} y={11} widths={[24]} className={soft} />
    </g>
  );
  const button = (x: number, y: number, w = 40) => (
    <g>
      <rect x={x} y={y} width={w} height="14" rx={is("square") ? 0 : is("rounded") ? 7 : 3} className={accent} />
      <Words x={x + w / 2} y={y + 10} size={7.5} anchor="middle" className={`font-ui font-semibold ${dark ? "fill-ink" : "fill-white"}`}>
        {mock.button}
      </Words>
    </g>
  );

  let body = (
    <g>
      {nav}
      <Picture x={8} y={24} w={104} h={56} r={r} sky={sky} hill={hill} sun={sun} />
      <Words x={8} y={96} size={13} className={head}>
        {mock.headline}
      </Words>
      <Words x={8} y={108} size={8} className={`font-text ${text}`}>
        {mock.line}
      </Words>
      {button(8, 116)}
      <Lines x={8} y={137} widths={[104, 88]} className={soft} />
    </g>
  );

  if (is("airy"))
    body = (
      <g>
        {nav}
        <Words x={60} y={56} size={11} anchor="middle" className={head}>
          {mock.headline}
        </Words>
        <Picture x={34} y={70} w={52} h={36} r={r} sky={sky} hill={hill} sun={sun} />
        {button(42, 122, 36)}
      </g>
    );
  if (is("packed"))
    body = (
      <g>
        {nav}
        <rect x="8" y="21" width="104" height="9" className={accent} />
        <Words x={8} y={41} size={10} className={head}>
          {mock.headline}
        </Words>
        <Lines x={8} y={46} widths={[104, 96]} gap={5} className={soft} />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <Picture x={8 + i * 36} y={58} w={32} h={26} r={2} sky={sky} hill={hill} sun={sun} />
            <Lines x={8 + i * 36} y={88} widths={[32, 24, 30]} gap={5} className={soft} />
            <Picture x={8 + i * 36} y={106} w={32} h={22} r={2} sky={sky} hill={hill} sun={sun} />
            <Lines x={8 + i * 36} y={132} widths={[30, 20]} gap={5} className={soft} />
          </g>
        ))}
        {button(72, 33, 40)}
      </g>
    );
  if (is("photos-lead"))
    body = (
      <g>
        <Picture x={0} y={0} w={W} h={112} r={0} sky={sky} hill={hill} sun={sun} />
        <rect x="8" y="8" width="62" height="13" rx="6.5" className="fill-white" />
        <circle cx="15" cy="14.5" r="3" className="fill-green" />
        <Words x={21} y={17.5} size={7.5} className="font-ui font-bold fill-ink">
          {mock.name}
        </Words>
        <Words x={8} y={129} size={11} className={head}>
          {mock.headline}
        </Words>
        {button(8, 134, 34)}
      </g>
    );
  if (is("words-lead"))
    body = (
      <g>
        {nav}
        <Words x={8} y={48} size={22} className={head}>
          {mock.headline.split(" ")[0] ?? ""}
        </Words>
        <Words x={8} y={70} size={22} className={head}>
          {mock.headline.split(" ")[1] ?? ""}
        </Words>
        <Words x={8} y={84} size={9} className={`font-text ${text}`}>
          {mock.line}
        </Words>
        <Lines x={8} y={92} widths={[104, 96, 102, 64]} className={soft} />
        {button(8, 120)}
        <Picture x={82} y={118} w={30} h={22} r={3} sky={sky} hill={hill} sun={sun} />
      </g>
    );
  if (is("rounded"))
    body = (
      <g>
        {nav}
        <Picture x={8} y={24} w={104} h={56} r={18} sky={sky} hill={hill} sun={sun} />
        <Words x={60} y={96} size={13} anchor="middle" className={head}>
          {mock.headline}
        </Words>
        {button(38, 104, 44)}
        <circle cx="30" cy="136" r="9" className={soft} />
        <circle cx="60" cy="136" r="9" className={soft} />
        <circle cx="90" cy="136" r="9" className={soft} />
      </g>
    );
  if (is("square"))
    body = (
      <g>
        <rect x="0" y="22" width={W} height="1.5" className={text} />
        {nav}
        <Picture x={0} y={23.5} w={W} h={56} r={0} sky={sky} hill={hill} sun={sun} />
        <Words x={8} y={96} size={13} className={head}>
          {mock.headline}
        </Words>
        {button(8, 104)}
        {[0, 1, 2].map((i) => (
          <rect key={i} x={8 + i * 36} y="127" width="32" height="18" className="fill-none stroke-ink" strokeWidth="1.5" />
        ))}
      </g>
    );
  if (is("classic"))
    body = (
      <g>
        <Words x={60} y={16} size={11} anchor="middle" className="font-voice italic fill-ink">
          {mock.name}
        </Words>
        <rect x="14" y="22" width="92" height="1" className="fill-ink" />
        <rect x="14" y="25" width="92" height="0.5" className="fill-ink" />
        <Words x={60} y={50} size={20} anchor="middle" className="font-voice italic fill-ink">
          {mock.headline}
        </Words>
        <Words x={60} y={66} size={10} anchor="middle" className="font-voice italic fill-rust">
          {mock.line}
        </Words>
        <Picture x={26} y={76} w={68} h={46} r={0} sky={sky} hill={hill} sun={sun} />
        <Lines x={26} y={130} widths={[68, 68, 46]} className={soft} />
      </g>
    );
  if (is("modern"))
    body = (
      <g>
        {nav}
        <Words x={8} y={44} size={14.5} className="font-ui font-bold fill-ink">
          {mock.headline}
        </Words>
        <Words x={8} y={58} size={8} className="font-ui fill-ink-2">
          {mock.line}
        </Words>
        {button(8, 66)}
        <Picture x={8} y={90} w={104} h={52} r={2} sky={sky} hill={hill} sun={sun} />
      </g>
    );
  if (is("colorful"))
    body = (
      <g>
        <rect x="0" y="0" width={W} height="22" className="fill-green" />
        <circle cx="13" cy="11" r="4" className="fill-rust" />
        <Words x={21} y={14} size={8} className="font-ui font-bold fill-white">
          {mock.name}
        </Words>
        <Picture x={8} y={29} w={104} h={52} r={6} sky={sky} hill={hill} sun={sun} />
        <Words x={8} y={97} size={13} className="font-ui font-bold fill-rust">
          {mock.headline}
        </Words>
        {button(8, 105)}
        <rect x="8" y="126" width="32" height="20" rx="5" className="fill-rust" />
        <rect x="44" y="126" width="32" height="20" rx="5" className="fill-green" />
        <rect x="80" y="126" width="32" height="20" rx="5" className="fill-glow" />
      </g>
    );
  if (is("playful"))
    body = (
      <g>
        {nav}
        <g transform="rotate(-4 60 52)">
          <Picture x={14} y={26} w={92} h={50} r={14} sky="fill-glow" hill="fill-green" sun="fill-rust" />
        </g>
        <circle cx="100" cy="28" r="15" className="fill-rust" />
        <path d="M93 28q7 8 14 0" className="fill-none stroke-white" strokeWidth="2" strokeLinecap="round" />
        <Words x={8} y={98} size={14} className="font-ui font-bold fill-ink">
          {mock.headline}
        </Words>
        <path d="M8 105q6 -6 12 0t12 0t12 0t12 0t12 0" className="fill-none stroke-rust" strokeWidth="2.5" strokeLinecap="round" />
        <g transform="rotate(3 36 122)">{button(12, 115, 48)}</g>
        <circle cx="76" cy="132" r="8" className="fill-mint" />
        <rect x="90" y="124" width="17" height="17" rx="4" transform="rotate(14 98 132)" className="fill-tint stroke-green" strokeWidth="1.5" />
      </g>
    );
  if (is("serious"))
    body = (
      <g>
        {nav}
        <rect x="8" y="23" width="104" height="1" className="fill-ink" />
        <Words x={8} y={42} size={11} className="font-ui font-semibold fill-ink">
          {mock.headline}
        </Words>
        <Lines x={8} y={50} widths={[64, 60, 52]} className="fill-hairline" />
        <rect x="80" y="30" width="32" height="42" className="fill-ink-2" />
        <rect x="8" y="80" width="104" height="1" className="fill-ink" />
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <Lines x={8} y={90 + i * 14} widths={[34]} className="fill-ink" />
            <Lines x={54} y={90 + i * 14} widths={[58]} className="fill-hairline" />
            <rect x="8" y={98 + i * 14} width="104" height="0.6" className="fill-hairline" />
          </g>
        ))}
      </g>
    );
  if (is("loud"))
    body = (
      <g>
        <rect x="0" y="0" width={W} height="150" className="fill-rust" />
        <Words x={6} y={16} size={8} className="font-ui font-bold fill-white">
          {mock.name}
        </Words>
        <Words x={4} y={58} size={34} className="font-ui font-bold fill-white">
          {(mock.headline.split(" ")[0] ?? "").toUpperCase()}
        </Words>
        <Words x={4} y={92} size={34} className="font-ui font-bold fill-white">
          {(mock.headline.split(" ")[1] ?? "").toUpperCase()}
        </Words>
        <rect x="6" y="104" width="108" height="34" rx="4" className="fill-ink" />
        <Words x={60} y={126} size={14} anchor="middle" className="font-ui font-bold fill-white">
          {mock.button.toUpperCase()}
        </Words>
      </g>
    );
  if (is("understated"))
    body = (
      <g>
        <Words x={8} y={15} size={6.5} className="font-ui fill-ink-2">
          {mock.name}
        </Words>
        <Words x={8} y={66} size={9} className="font-ui fill-ink">
          {mock.headline}
        </Words>
        <Lines x={8} y={74} widths={[52, 40]} className="fill-hairline" />
        <Words x={8} y={102} size={7} className="font-ui fill-green">
          {mock.button}
        </Words>
        <rect x="8" y="105" width="17" height="0.8" className="fill-green" />
        <rect x="72" y="52" width="40" height="54" className="fill-silver-2" />
      </g>
    );
  if (is("moving"))
    body = (
      <g>
        {nav}
        <rect x="2" y="24" width="96" height="52" rx="4" className="fill-silver-2" />
        <rect x="10" y="28" width="96" height="52" rx="4" className="fill-mint" />
        <Picture x={18} y={32} w={96} h={52} r={4} sky={sky} hill={hill} sun={sun} />
        <path d="M3 90h22M3 97h14" className="stroke-rust" strokeWidth="2.5" strokeLinecap="round" />
        <Words x={30} y={100} size={12} className={head}>
          {mock.headline}
        </Words>
        {button(8, 112)}
        <path d="M76 120q18 -8 30 6M106 126l-1 -9M106 126l-9 1" className="fill-none stroke-rust" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M60 134v12M55 141l5 5 5-5" className="fill-none stroke-ink" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );
  if (is("handmade"))
    body = (
      <g>
        <circle cx="13" cy="12" r="4" className="fill-rust" />
        <Words x={21} y={15} size={9} className="font-voice italic fill-ink">
          {mock.name}
        </Words>
        <g transform="rotate(-2 60 52)">
          <path d="M10 26q30-3 52-1t48 0q3 28 0 55q-28 3-52 1t-49 1q-2-30 1-56z" className="fill-white stroke-ink" strokeWidth="1.4" />
          <Picture x={15} y={31} w={90} h={45} r={2} sky="fill-silver-2" hill="fill-green-edge" sun="fill-rust" />
          <rect x="46" y="21" width="28" height="9" transform="rotate(-5 60 25)" className="fill-mint" opacity="0.9" />
        </g>
        <Words x={8} y={100} size={17} className="font-voice italic fill-ink">
          {mock.headline}
        </Words>
        <path d="M9 106q34 5 68-1" className="fill-none stroke-rust" strokeWidth="2" strokeLinecap="round" />
        <path d="M10 118q20-3 44-1q3 7 0 14q-22 3-44 1q-3-8 0-14z" className="fill-none stroke-green" strokeWidth="1.6" strokeDasharray="5 3" />
        <Words x={32} y={128} size={9} anchor="middle" className="font-voice italic fill-green">
          {mock.button}
        </Words>
        <path d="M76 126q10-14 24-4t6 16M106 138l-1-8M106 138l-8 0" className="fill-none stroke-ink" strokeWidth="1.4" strokeLinecap="round" />
      </g>
    );

  return (
    <svg aria-hidden="true" viewBox={`0 0 ${W} 150`} className="block h-auto w-full rounded-field">
      <rect width={W} height="150" className={bg} />
      {body}
    </svg>
  );
}
