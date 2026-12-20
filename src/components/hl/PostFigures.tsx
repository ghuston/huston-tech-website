import { Text } from "@/components/ui/Text";

type Figure = { value: string; label: string; source?: string };

/** One to three pulled-out numbers, side by side from sm up and stacked on phones. Plain text, no motion. */
export function PostFigures({ items }: { items: readonly Figure[] }) {
  return (
    <dl className="mt-10 grid gap-8 border-y border-hairline py-8 first:mt-0 sm:grid-flow-col sm:auto-cols-fr sm:gap-10">
      {items.map((item, index) => (
        <div key={index} className="flex flex-col">
          <dt className="order-2 mt-2 text-body">
            <Text>{item.label}</Text>
          </dt>
          <dd className="order-1 font-ui text-h2 font-bold text-green">{item.value}</dd>
          {item.source ? (
            <dd className="order-3 mt-2 text-small text-ink-2">
              <span className="sr-only">Source: </span>
              <Text>{item.source}</Text>
            </dd>
          ) : null}
        </div>
      ))}
    </dl>
  );
}
