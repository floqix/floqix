import { useCallback, useRef, useState } from 'react';
import { SidePanelRoom } from '@/lib/sidePanelRoom';
import type { DemoSync } from '../lib/demo-sync/demoSync';
import type { DemoSkill } from '../lib/interfaces/DemoSkill';
import { SampleSkills } from '../lib/sample-skills/sampleSkills';
import { DemoFrame } from './DemoFrame';
import { SkillPanel } from './SkillPanel';
import { SkillsPageShell } from './SkillsPageShell';
import { SkillSyncLabel } from './SkillSyncLabel';
import { StatusPopover } from './StatusPopover';

// Option E: the status at the end of a skill's row is a button of its own, which opens the skill's
// projects in a popover (StatusPopover). The rest of the row opens the side panel, as it does now.
export function StatusPopoverDemo() {
  return (
    <DemoFrame sidePanel hint="It starts with code-review's popover open. Click another skill's status to open its own, or the rest of a row for the side panel as it is today.">
      {(sync) => <ListWithPopovers sync={sync} />}
    </DemoFrame>
  );
}

// The list, with the skill whose popover is open, and the one whose side panel is.
interface ListWithPopoversProps {
  sync: DemoSync;
}

function ListWithPopovers({ sync }: ListWithPopoversProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const covering = SidePanelRoom.useTooNarrow(rowRef);
  const [status, setStatus] = useState<{ skill?: string; clicked: boolean }>({ skill: SampleSkills.FIRST, clicked: false });
  const [details, setDetails] = useState<string>();

  const handleCloseStatus = useCallback(() => setStatus({ clicked: true }), []);

  function handleToggleStatus(skill: string) {
    setStatus(status.skill === skill ? { clicked: true } : { skill, clicked: true });
  }

  function handleSelect(skill: string) {
    setStatus({ clicked: true });
    setDetails(details === skill ? undefined : skill);
  }

  return (
    <div ref={rowRef} className="relative flex h-full min-h-0">
      <div inert={covering && details !== undefined} className="min-w-0 flex-1">
        <SkillsPageShell>
          <div className="-mx-2 flex flex-col gap-0.5">
            {sync.skills().map((skill) => (
              <RowWithStatus
                key={skill.name}
                sync={sync}
                skill={skill}
                selected={details === skill.name}
                open={status.skill === skill.name}
                focusOnOpen={status.clicked}
                onSelect={() => handleSelect(skill.name)}
                onToggle={() => handleToggleStatus(skill.name)}
                onClose={handleCloseStatus}
              />
            ))}
          </div>
        </SkillsPageShell>
      </div>
      {details && <SkillPanel key={details} skill={sync.skill(details)} storageKey="review-skill-resync-e" covering={covering} onClose={() => setDetails(undefined)} />}
    </div>
  );
}

// A skill's row in two parts: the skill, which opens its side panel (onSelect), and its status,
// which opens and closes its popover (open, onToggle, onClose). A skill with no projects to copy it
// to has no status.
interface RowWithStatusProps {
  sync: DemoSync;
  skill: DemoSkill;
  selected: boolean;
  open: boolean;
  focusOnOpen: boolean;
  onSelect: () => void;
  onToggle: () => void;
  onClose: () => void;
}

function RowWithStatus({ sync, skill, selected, open, focusOnOpen, onSelect, onToggle, onClose }: RowWithStatusProps) {
  const statusRef = useRef<HTMLButtonElement>(null);
  const summary = sync.summaryOf(skill.name);

  const handleClose = useCallback(
    (returnFocus: boolean) => {
      onClose();
      if (returnFocus) statusRef.current?.focus({ preventScroll: true });
    },
    [onClose],
  );

  return (
    <div className={`flex items-center rounded-md pr-1 ${selected ? 'bg-interactive-hover' : 'hover:bg-interactive-hover'}`}>
      <button type="button" onClick={onSelect} className="min-w-0 flex-1 cursor-pointer rounded-md px-2 py-2.5 text-left outline-none focus-visible:bg-interactive-hover">
        <span className="block truncate text-control font-medium text-foreground">{skill.name}</span>
        <span className="block truncate text-caption text-muted-foreground">{skill.description}</span>
      </button>
      {summary.total() > 0 && (
        <div className="relative shrink-0">
          <button
            ref={statusRef}
            type="button"
            aria-expanded={open}
            aria-label={`${skill.name}'s projects: ${summary.text()}`}
            onClick={onToggle}
            className={`flex h-7 cursor-pointer items-center rounded-md border px-2 outline-none hover:bg-interactive-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${open ? 'border-border bg-interactive-active' : 'border-border bg-card'}`}
          >
            <SkillSyncLabel summary={summary} />
          </button>
          {open && <StatusPopover sync={sync} skill={skill.name} focusOnOpen={focusOnOpen} onClose={handleClose} />}
        </div>
      )}
    </div>
  );
}
