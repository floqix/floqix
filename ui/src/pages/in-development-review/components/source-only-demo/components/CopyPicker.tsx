import { TabStyles } from '@/components/common/lib/tabStyles';

// The kinds of copy of Floqix option A's demo can pretend to be: one run from source, an
// installed one, or an installed one started with --in-development.
export type CopyKind = 'source' | 'installed' | 'flagged';

// Which kind of copy option A's demo pretends to be (copy), picked from three side by
// side: a click on another reports it through onPick. Its look is the app's tabs across
// the top (TabStyles): a grey track 560px wide with the picked one white, after "This
// copy" in 12px grey.
interface CopyPickerProps {
  copy: CopyKind;
  onPick: (copy: CopyKind) => void;
}

export function CopyPicker({ copy, onPick }: CopyPickerProps) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-small text-muted-foreground">This copy</span>
      <div role="group" aria-label="This copy" className={`${TabStyles.LIST} w-[560px] grid-cols-3`}>
        <CopyButton kind="source" label="Run from source" picked={copy === 'source'} onPick={onPick} />
        <CopyButton kind="installed" label="Installed" picked={copy === 'installed'} onPick={onPick} />
        <CopyButton kind="flagged" label="Installed, --in-development" picked={copy === 'flagged'} onPick={onPick} />
      </div>
    </div>
  );
}

// One kind of copy (kind) in the picker, named label, white while picked (picked).
interface CopyButtonProps {
  kind: CopyKind;
  label: string;
  picked: boolean;
  onPick: (copy: CopyKind) => void;
}

function CopyButton({ kind, label, picked, onPick }: CopyButtonProps) {
  function handleClick() {
    onPick(kind);
  }

  return (
    <button
      type="button"
      aria-pressed={picked}
      data-state={picked ? 'active' : 'inactive'}
      onClick={handleClick}
      className={TabStyles.TAB}
    >
      {label}
    </button>
  );
}
