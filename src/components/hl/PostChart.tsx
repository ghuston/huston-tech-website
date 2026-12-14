import { resolveHref } from "@/blocks/links";
import { Text } from "@/components/ui/Text";
import { HlLink } from "./HlLink";

type ChartProps = {
  /** Unique on the page (the part's index), so the table can be named by its visible title. */
  id: string;
  title: string;
  unit?: string;
  bars: readonly { label: string; value: number }[];
  summary: string;
  source: { text: string; href?: string };
};

const format = (value: number, unit: string) => `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(value)}${unit}`;

/** A one-series horizontal bar chart drawn in code. The data is a real table; the bars are decorative and start at zero. */
export function PostChart({ id, title, unit = "", bars, summary, source }: ChartProps) {
  const max = Math.max(...bars.map((bar) => bar.value), 0);
  return (
    <figure className="mt-10 first:mt-0">
      <figcaption id={`${id}-title`} className="font-ui text-subhead font-bold">
        <Text>{title}</Text>
      </figcaption>
      <table aria-labelledby={`${id}-title`} className="mt-5 w-full border-separate border-spacing-y-0.5 text-left">
        <tbody>
          {bars.map((bar, index) => (
            <tr key={index}>
              <th scope="row" className="w-2/5 py-2 pr-4 align-middle text-small font-medium">
                <Text>{bar.label}</Text>
              </th>
              <td className="py-2 align-middle">
                <span className="flex items-center gap-3">
                  <svg className="block h-3 w-0 flex-1" aria-hidden="true" focusable="false">
                    <rect width={`${max === 0 ? 0 : (bar.value / max) * 100}%`} height="100%" rx="4" className="fill-green" />
                  </svg>
                  <span className="w-12 shrink-0 text-right font-ui text-small font-bold tabular-nums">{format(bar.value, unit)}</span>
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-4 text-small text-ink-2">
        <Text>{summary}</Text>
      </p>
      <p className="mt-2 text-small text-ink-2">
        Source:{" "}
        {source.href ? (
          <HlLink href={resolveHref(source.href)} className="text-inherit underline decoration-ink/35 underline-offset-quarter-em">
            <Text>{source.text}</Text>
          </HlLink>
        ) : (
          <Text>{source.text}</Text>
        )}
      </p>
    </figure>
  );
}
