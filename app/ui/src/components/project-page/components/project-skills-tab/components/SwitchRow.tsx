import { useRef } from 'react';
import { Switch } from '@/components/common/Switch';
import { CopyStatus } from '@/components/CopyStatus';
import { ResyncButton } from '@/components/ResyncButton';
import type { ProjectCopy } from '@/components/skills-page/lib/project-copies/interfaces/ProjectCopy';
import { ProjectSkillsWords } from '../lib/projectSkillsWords';
import type { SwitchableCustomization } from '../lib/SwitchableCustomization';

// A skill, an MCP server or a plugin on a project's page (item), with the switch that turns it on or
// off in the project at once (on, onTurn): its name over what it's for, and while it's on, how its
// copy there is (copy; see CopyStatus), with Resync where that would put it right (onResync), or why
// it has no copy. One that isn't available has a switch that's off and disabled, and says why in
// place of what it's for.
//
// Resync goes as it starts, so the row takes the focus from it, for the keyboard to go on from there.
//
// Its look: the name in 13px medium near-black, truncated where it's long, over up to two lines of
// 12px grey, with all of each as you point at it, and the copy under them in 11px. The switch is at
// the end of the first line, 12px after Resync. While the row has the keyboard's focus, it's tinted
// 4%.
interface SwitchRowProps {
  item: SwitchableCustomization;
  on: boolean;
  copy?: ProjectCopy;
  onTurn: (on: boolean) => void;
  onResync: () => void;
}

export function SwitchRow({ item, on, copy, onTurn, onResync }: SwitchRowProps) {
  const rowRef = useRef<HTMLLIElement>(null);
  const { name, line, isCopied, isAvailable } = item;

  function handleCheckedChange(checked: boolean) {
    onTurn(checked);
  }

  function handleResync() {
    rowRef.current?.focus({ preventScroll: true });
    onResync();
  }

  return (
    <li ref={rowRef} tabIndex={-1} className="flex items-start gap-3 px-4 py-2.5 outline-none focus-visible:bg-interactive-hover">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p title={name} className="truncate text-control font-medium text-foreground">
          {name}
        </p>
        <p title={line} className="line-clamp-2 text-small text-pretty wrap-anywhere text-muted-foreground">
          {line}
        </p>
        {copy && <CopyStatus copy={copy} />}
        {on && !isCopied && <p className="text-caption text-pretty text-muted-foreground">{ProjectSkillsWords.CONNECTOR}</p>}
      </div>
      <span className="flex h-7 shrink-0 items-center gap-3">
        {copy?.state.needsResync && <ResyncButton state={copy.state} name={name} onResync={handleResync} />}
        <Switch checked={on} disabled={!isAvailable} onCheckedChange={handleCheckedChange} aria-label={name} />
      </span>
    </li>
  );
}
