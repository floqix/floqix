// The kinds a list of both can be narrowed to, with what each button says.
const KINDS = [
  { value: 'all', label: 'All' },
  { value: 'skills', label: 'Skills' },
  { value: 'servers', label: 'MCP servers' },
] as const;

export type Kind = (typeof KINDS)[number]['value'];

// The buttons over option C's list that narrow it to one kind (kind, said through
// onKindChange), each with how many of yours it shows (counts).
//
// Its look: a row of 28px buttons, 10px in, in 12px medium text, grey until picked, then
// near-black on the 7% tint, as a picked row in the sidebar; pointing at one darkens its
// text and tints it 4%. The counts are in light grey.
interface KindFilterProps {
  kind: Kind;
  counts: Record<Kind, number>;
  onKindChange: (kind: Kind) => void;
}

export function KindFilter({ kind, counts, onKindChange }: KindFilterProps) {
  return (
    <div role="group" aria-label="Show" className="flex items-center gap-1 px-1">
      {KINDS.map((each) => (
        <KindButton key={each.value} label={each.label} count={counts[each.value]} picked={each.value === kind} onPick={() => onKindChange(each.value)} />
      ))}
    </div>
  );
}

// One of the filter's buttons: its kind (label), how many it shows (count), whether it's
// picked (picked), and a click picks it (onPick).
interface KindButtonProps {
  label: string;
  count: number;
  picked: boolean;
  onPick: () => void;
}

function KindButton({ label, count, picked, onPick }: KindButtonProps) {
  function handleClick() {
    onPick();
  }

  return (
    <button
      type="button"
      aria-pressed={picked}
      onClick={handleClick}
      className={[
        'flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-small font-medium outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        picked ? 'bg-interactive-active text-foreground' : 'text-muted-foreground hover:bg-interactive-hover hover:text-foreground',
      ].join(' ')}
    >
      {label}
      <span className="text-passive tabular-nums">{count}</span>
    </button>
  );
}
