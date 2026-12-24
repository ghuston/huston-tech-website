/** A price text such as "$68" with its dollar sign set small. The words stay exactly the text, so it can be typed over. */
export function PriceText({ text }: { text: string }) {
  const cut = text.startsWith("$") ? 1 : 0;
  return (
    <>
      {cut === 1 ? <span className="op-cur">$</span> : null}
      <span>{text.slice(cut)}</span>
    </>
  );
}
