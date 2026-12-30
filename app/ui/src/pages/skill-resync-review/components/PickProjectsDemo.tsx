import { useEffect, useRef, useState } from 'react';
import { Refresh } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import type { DemoSync } from '../lib/demo-sync/demoSync';
import { SampleSkills } from '../lib/sample-skills/sampleSkills';
import { SyncWords } from '../lib/syncWords';
import { DemoFrame } from './DemoFrame';
import { ListWithPanel } from './ListWithPanel';
import { NoProjects } from './NoProjects';
import { PickProjectsDialog } from './PickProjectsDialog';
import { SkillPanel } from './SkillPanel';
import { SyncIcon } from './SyncIcon';

// Option J: the side panel says in one line how the skill's copies are, and Resync… opens a dialog
// with every project, where you pick which ones get your version (PickProjectsDialog), as Add skills
// has you pick skills.
export function PickProjectsDemo() {
  return (
    <DemoFrame sidePanel hint="It starts with the dialog open. Uncheck mobile-app to keep what was changed there, then resync the rest.">
      {(sync) => <PanelWithDialog sync={sync} />}
    </DemoFrame>
  );
}

// The list with the side panel, and the skill that the dialog is open for: the first, to start
// with, where it has something to resync. While the dialog is open, nothing behind it takes a click
// or the focus, which goes back to the button that opened it once it's closed.
interface PanelWithDialogProps {
  sync: DemoSync;
}

function PanelWithDialog({ sync }: PanelWithDialogProps) {
  const openerRef = useRef<Element>(null);
  const [dialog, setDialog] = useState<{ skill?: string; clicked: boolean }>(() => {
    const due = sync.summaryOf(SampleSkills.FIRST).due().length > 0;
    return due ? { skill: SampleSkills.FIRST, clicked: false } : { clicked: false };
  });

  useEffect(() => {
    if (!dialog.skill && openerRef.current instanceof HTMLElement) openerRef.current.focus({ preventScroll: true });
  }, [dialog.skill]);

  function handleOpen(skill: string) {
    openerRef.current = document.activeElement;
    setDialog({ skill, clicked: true });
  }

  function handleClose() {
    setDialog({ clicked: true });
  }

  return (
    <>
      <div inert={dialog.skill !== undefined} className="h-full">
        <ListWithPanel
          sync={sync}
          panel={(skill, covering, onClose) => (
            <SkillPanel key={skill.name} skill={skill} storageKey="review-skill-resync-j" covering={covering} onClose={onClose}>
              <SyncLine sync={sync} skill={skill.name} onOpen={() => handleOpen(skill.name)} />
            </SkillPanel>
          )}
        />
      </div>
      {dialog.skill && <PickProjectsDialog sync={sync} skill={sync.skill(dialog.skill)} focusOnOpen={dialog.clicked} onClose={handleClose} />}
    </>
  );
}

// The side panel's section on the skill's projects: one line, with the button that opens the
// dialog (onOpen): Resync… while any of them needs it, and See projects otherwise.
interface SyncLineProps {
  sync: DemoSync;
  skill: string;
  onOpen: () => void;
}

function SyncLine({ sync, skill, onOpen }: SyncLineProps) {
  const summary = sync.summaryOf(skill);
  const due = summary.due().length > 0;

  function handleClick() {
    onOpen();
  }

  return (
    <section aria-label="Projects" className="flex flex-col gap-1.5">
      <h3 className="text-small font-medium text-muted-foreground">Projects</h3>
      {summary.total() === 0 ? (
        <NoProjects skill={skill} />
      ) : (
        <div className="flex min-h-7 flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
          <p className="flex min-w-0 items-center gap-2 text-control text-foreground">
            <SyncIcon state={summary.state()} />
            {SyncWords.headline(summary)}
          </p>
          <button type="button" onClick={handleClick} className={PageButtons.SECONDARY_SM}>
            {due && <Refresh size={14} aria-hidden="true" />}
            {due ? 'Resync…' : 'See projects'}
          </button>
        </div>
      )}
    </section>
  );
}
