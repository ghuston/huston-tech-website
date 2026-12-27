/** The controls of one question, by kind. The words all come from the questions file. */
import { startUi } from "@/content/start";
import { START_CAPS, type StartAnswer, type StartScreen } from "@/lib/start-types";
import { asChoice, asFields, asRows, asText, followShown, picked, type Row } from "./answers";
import { MockPage } from "./art/MockPage";
import { PickArt } from "./art/PickArt";
import { ThingArt } from "./art/ThingArt";
import { Follow } from "./Follows";
import { Sites } from "./Sites";
import { CardPick, ChipPick, focusNext, LinkButton, NoPasswords, TextBox } from "./ui";

type Of<K extends StartScreen["kind"]> = Extract<StartScreen, { kind: K }>;

type Props = {
  screen: StartScreen;
  answer: StartAnswer | undefined;
  onChange: (value: StartAnswer) => void;
  /** A tap that answers the whole screen moves on. */
  onAdvance: () => void;
  error?: string;
};

const HEADING = "start-question";
const MOVES_ON = "moves-on";

/** Said with the cards that move on by themselves, so the move is expected. */
const MovesOn = () => (
  <p id={MOVES_ON} className="sr-only">
    {startUi.movesOn}
  </p>
);

/** Radios or checkboxes named by the question itself. */
function Group({ radio, className, describedBy, children }: { radio?: boolean; className: string; describedBy?: string; children: React.ReactNode }) {
  return (
    <div role={radio ? "radiogroup" : "group"} aria-labelledby={HEADING} aria-describedby={describedBy} className={className}>
      {children}
    </div>
  );
}

function Text({ screen, answer, onChange, error }: Props & { screen: Of<"text"> }) {
  const describedBy = [screen.micHint ? "mic-hint" : "", screen.noPasswords ? "no-passwords" : ""].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <TextBox
        id={`q-${screen.id}`}
        label={screen.question}
        hideLabel
        value={asText(answer)}
        onChange={onChange}
        multiline={screen.size === "long"}
        rows={6}
        maxLength={screen.size === "long" ? START_CAPS.long : START_CAPS.short}
        required={screen.needed}
        describedBy={describedBy}
        error={error}
      />
      {screen.micHint ? (
        <p id="mic-hint" className="mt-2 flex items-center gap-2 text-small text-ink-2">
          <svg aria-hidden="true" viewBox="0 0 16 20" className="h-5 w-4 shrink-0 fill-none stroke-green" strokeWidth="1.75" strokeLinecap="round">
            <rect x="5" y="1.5" width="6" height="10" rx="3" />
            <path d="M2 9a6 6 0 0 0 12 0M8 15v4" />
          </svg>
          {startUi.micHint}
        </p>
      ) : null}
      {screen.noPasswords ? (
        <p id="no-passwords" className="mt-2 text-small text-ink-2">
          {startUi.noPasswords}
        </p>
      ) : null}
    </div>
  );
}

function Choice({ screen, answer, onChange }: Props & { screen: Of<"choice"> }) {
  const value = asChoice(answer);
  const picks = picked(answer);
  return (
    <div className="space-y-5">
      <Group radio className="grid gap-3">
        {screen.options.map((option) => (
          <CardPick
            key={option.id}
            type="radio"
            name={screen.id}
            value={option.id}
            checked={value.pick === option.id}
            onToggle={() => onChange({ ...value, pick: option.id })}
            className="min-h-14 items-center px-4 py-3 font-ui text-chip font-medium"
          >
            {option.label}
          </CardPick>
        ))}
      </Group>
      {(screen.follows ?? [])
        .filter((follow) => followShown(follow, picks))
        .map((follow) => (
          <Follow
            key={follow.id}
            follow={follow}
            id={`q-${screen.id}-${follow.id}`}
            value={value.more?.[follow.id]}
            onChange={(next) => onChange({ ...value, more: { ...value.more, [follow.id]: next } })}
          />
        ))}
    </div>
  );
}

function Chips({ screen, answer, onChange }: Props & { screen: Of<"chips"> }) {
  const value = asChoice(answer);
  const picks = value.picks ?? [];
  const count = picks.length + (value.own?.trim() ? 1 : 0);
  const full = screen.max !== undefined && count >= screen.max;
  return (
    <div className="space-y-5">
      <Group className="flex flex-wrap gap-2.5">
        {screen.options.map((option) => {
          const on = picks.includes(option.id);
          return (
            <ChipPick
              key={option.id}
              type="checkbox"
              name={screen.id}
              value={option.id}
              checked={on}
              disabled={full && !on}
              onToggle={(next) => onChange({ ...value, picks: next ? [...picks, option.id] : picks.filter((p) => p !== option.id) })}
            >
              {option.label}
            </ChipPick>
          );
        })}
      </Group>
      {screen.max !== undefined ? (
        <p id={`q-${screen.id}-max`} role="status" className="min-h-5 text-small text-ink-2">
          {full ? startUi.max.replace("{max}", String(screen.max)) : ""}
        </p>
      ) : null}
      {screen.ownWord ? (
        <TextBox
          id={`q-${screen.id}-own`}
          label={screen.ownWord}
          value={value.own ?? ""}
          maxLength={START_CAPS.own}
          autoComplete="off"
          // At the limit a new word cannot be started (one already there can still be edited or cleared). The box says
          // so rather than taking the letters and dropping them.
          readOnly={full && !value.own?.trim()}
          describedBy={full && !value.own?.trim() ? `q-${screen.id}-max` : undefined}
          onChange={(own) => onChange({ ...value, own })}
        />
      ) : null}
      {(screen.follows ?? [])
        .filter((follow) => followShown(follow, picks))
        .map((follow) => (
          <Follow
            key={follow.id}
            follow={follow}
            id={`q-${screen.id}-${follow.id}`}
            value={value.more?.[follow.id]}
            onChange={(next) => onChange({ ...value, more: { ...value.more, [follow.id]: next } })}
          />
        ))}
    </div>
  );
}

function Pair({ screen, answer, onChange, onAdvance }: Props & { screen: Of<"pair"> }) {
  const value = asText(answer);
  return (
    <Group radio describedBy={MOVES_ON} className="space-y-4">
      <MovesOn />
      <div className="grid grid-cols-2 gap-3 split:gap-5">
        {[screen.a, screen.b].map((side) => (
          <CardPick key={side.id} type="radio" name={screen.id} value={side.id} checked={value === side.id} onToggle={() => onChange(side.id)} onTap={onAdvance} className="flex-col gap-2 p-2">
            <span className="block overflow-hidden rounded-field border border-hairline">
              <MockPage art={side.art} />
            </span>
            <span className="block min-h-10 text-center font-ui text-chip font-semibold leading-fine">{side.label}</span>
          </CardPick>
        ))}
      </div>
      <CardPick type="radio" name={screen.id} value="either" checked={value === "either"} onToggle={() => onChange("either")} onTap={onAdvance} className="min-h-13 items-center justify-center px-4 font-ui text-chip font-medium">
        {screen.either}
      </CardPick>
    </Group>
  );
}

function Verdict({ screen, answer, onChange, onAdvance }: Props & { screen: Of<"verdict"> }) {
  const value = asText(answer);
  return (
    <div className="space-y-5">
      <div className="mx-auto max-w-note overflow-hidden rounded-panel border border-hairline bg-white shadow-card">
        <ThingArt name={screen.art} />
      </div>
      <MovesOn />
      <Group radio describedBy={MOVES_ON} className="grid grid-cols-3 gap-2.5">
        {(["love", "meh", "no"] as const).map((id) => (
          <CardPick key={id} type="radio" name={screen.id} value={id} checked={value === id} onToggle={() => onChange(id)} onTap={onAdvance} className="min-h-16 items-center justify-center px-2 text-center font-ui text-chip font-semibold">
            {startUi.verdicts[id]}
          </CardPick>
        ))}
      </Group>
    </div>
  );
}

function Swatches({ screen, answer, onChange }: Props & { screen: Of<"swatches"> }) {
  const value = asChoice(answer);
  const picks = value.picks ?? [];
  const toggle = (id: string, on: boolean) => onChange({ ...value, picks: on ? [...picks, id] : picks.filter((p) => p !== id) });
  return (
    <div className="space-y-5">
      <Group className="grid grid-cols-2 gap-3">
        {screen.moods
          .filter((mood) => mood.colors.length > 0)
          .map((mood) => (
            <CardPick key={mood.id} type="checkbox" name={screen.id} value={mood.id} checked={picks.includes(mood.id)} onToggle={(on) => toggle(mood.id, on)} className="flex-col gap-2 p-2">
              <span aria-hidden="true" className="flex h-11 overflow-hidden rounded-field border border-hairline">
                {mood.colors.map((color) => (
                  <span key={color} className="flex-1" style={{ backgroundColor: color }} />
                ))}
              </span>
              <span className="block text-center font-ui text-label font-semibold leading-fine">{mood.label}</span>
            </CardPick>
          ))}
      </Group>
      <Group className="flex flex-wrap gap-2.5">
        {screen.moods
          .filter((mood) => mood.colors.length === 0)
          .map((mood) => (
            <ChipPick key={mood.id} type="checkbox" name={screen.id} value={mood.id} checked={picks.includes(mood.id)} onToggle={(on) => toggle(mood.id, on)}>
              {mood.label}
            </ChipPick>
          ))}
      </Group>
      {screen.follows
        .filter((follow) => followShown(follow, picks))
        .map((follow) => (
          <Follow
            key={follow.id}
            follow={follow}
            id={`q-${screen.id}-${follow.id}`}
            value={value.more?.[follow.id]}
            onChange={(next) => onChange({ ...value, more: { ...value.more, [follow.id]: next } })}
          />
        ))}
    </div>
  );
}

function Picks({ screen, answer, onChange }: Props & { screen: Of<"picks"> }) {
  const value = asText(answer);
  return (
    <Group radio className="grid grid-cols-2 gap-3 split:grid-cols-3">
      {screen.options.map((option) => (
        <CardPick key={option.id} type="radio" name={screen.id} value={option.id} checked={value === option.id} onToggle={() => onChange(option.id)} className="flex-col items-center gap-1 px-2 py-2.5">
          <span className="block w-20">
            <PickArt name={option.art} />
          </span>
          <span className="block text-center font-ui text-label font-semibold leading-fine">{option.label}</span>
        </CardPick>
      ))}
    </Group>
  );
}

function List({ screen, answer, onChange }: Props & { screen: Of<"list"> }) {
  const stored = asRows(answer);
  const rows: Row[] = stored.length ? stored : [{}];
  const set = (i: number, key: string, value: string | string[]) => onChange(rows.map((row, at) => (at === i ? { ...row, [key]: value } : row)));
  const single = screen.fields.length === 1;
  const rowId = (i: number) => `q-${screen.id}-row-${i}`;
  const firstBox = (i: number) => `#${rowId(i)} :is(input, textarea)`;
  const addId = `q-${screen.id}-add`;
  return (
    <div className="space-y-3">
      {rows.map((row, i) => {
        const name = `${screen.rowLabel} ${i + 1}`;
        const removable = rows.length > 1;
        const remove = (
          <LinkButton
            onClick={() => {
              onChange(rows.filter((_, at) => at !== i));
              // The row that moves up into this place, else the Add button.
              focusNext(...(i < rows.length - 1 ? [firstBox(i)] : []), `#${addId}`);
            }}
            label={`${startUi.remove} ${name}`}
          >
            {startUi.remove}
          </LinkButton>
        );
        const only = screen.fields[0];
        if (single && only)
          return (
            <div key={i} id={rowId(i)} className="flex items-end gap-3">
              <div className="min-w-0 flex-1">
                <TextBox
                  id={`q-${screen.id}-${i}`}
                  label={name}
                  value={typeof row[only.id] === "string" ? (row[only.id] as string) : ""}
                  maxLength={only.kind === "link" ? START_CAPS.link : START_CAPS.short}
                  autoComplete="off"
                  onChange={(value) => set(i, only.id, value)}
                />
              </div>
              {removable ? remove : null}
            </div>
          );
        return (
          <fieldset key={i} id={rowId(i)} className="space-y-4 rounded-card border border-hairline bg-white p-4">
            <legend className="sr-only">{name}</legend>
            <div aria-hidden="true" className="font-ui text-chip font-semibold">
              {name}
            </div>
            {screen.fields.map((field) => (
              <Follow key={field.id} follow={{ ...field, noPasswords: undefined }} id={`q-${screen.id}-${i}-${field.id}`} value={row[field.id]} groupLabel={name} onChange={(value) => set(i, field.id, value)} />
            ))}
            {removable ? remove : null}
          </fieldset>
        );
      })}
      {screen.fields.some((field) => field.noPasswords) ? <NoPasswords /> : null}
      {rows.length < screen.max ? (
        <button
          type="button"
          id={addId}
          onClick={() => {
            onChange([...rows, {}]);
            // The last Add takes the button with it.
            if (rows.length + 1 >= screen.max) focusNext(firstBox(rows.length));
          }}
          className="min-h-13 w-full rounded-btn border border-dashed border-ink-2 font-ui text-chip font-medium text-ink"
        >
          + {screen.addLabel}
        </button>
      ) : null}
    </div>
  );
}

function Facts({ screen, answer, onChange }: Props & { screen: Of<"facts"> }) {
  const fields = asFields(answer);
  return (
    <div className="space-y-4">
      {screen.fields.map((field) => (
        <Follow
          key={field.id}
          follow={field}
          id={`q-${screen.id}-${field.id}`}
          value={fields[field.id]}
          onChange={(value) => onChange({ fields: { ...fields, [field.id]: String(value) } })}
        />
      ))}
    </div>
  );
}

export function ScreenBody(props: Props) {
  const { screen } = props;
  switch (screen.kind) {
    case "text":
      return <Text {...props} screen={screen} />;
    case "choice":
      return <Choice {...props} screen={screen} />;
    case "chips":
      return <Chips {...props} screen={screen} />;
    case "pair":
      return <Pair {...props} screen={screen} />;
    case "verdict":
      return <Verdict {...props} screen={screen} />;
    case "swatches":
      return <Swatches {...props} screen={screen} />;
    case "picks":
      return <Picks {...props} screen={screen} />;
    case "sites":
      return <Sites screen={screen} answer={props.answer} onChange={props.onChange} />;
    case "list":
      return <List {...props} screen={screen} />;
    case "facts":
      return <Facts {...props} screen={screen} />;
  }
}
