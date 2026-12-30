import type { FormEvent } from 'react';
import { useState } from 'react';
import { flushSync } from 'react-dom';
import { Tabs } from 'radix-ui';
import { TabStyles } from '@/components/common/lib/tabStyles';
import type { DemoApp } from '../../../lib/demo-app/demoApp';
import { FirstProblem } from '../../../lib/firstProblem';
import { PickWords } from '../../../lib/pickWords';
import type { ProjectDraft } from '../../../lib/projectDraft';
import { DemoDialog } from '../../DemoDialog';
import { DialogFoot } from '../../DialogFoot';
import { PickSummary } from '../../PickSummary';
import { ProjectFields } from '../../ProjectFields';
import { SkillChecklist } from './SkillChecklist';

// The tabs, by the value that Radix's Tabs takes.
const GENERAL = 'general';
const SKILLS = 'skills';

// Project settings, with New project's steps as tabs, but for where it runs, which can't change:
// General has its name, folder and Advanced settings, and Skills its skills. One Save saves both, and
// goes to General when something's wrong there.
interface TabsDialogProps {
  demo: DemoApp;
  draft: ProjectDraft;
}

export function TabsDialog({ demo, draft }: TabsDialogProps) {
  const [tab, setTab] = useState(SKILLS);

  function handleClose() {
    demo.cancel();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (demo.save()) return;
    // Drawn at once, so that its fields are there to focus.
    flushSync(() => setTab(GENERAL));
    FirstProblem.focusIn(event.currentTarget);
  }

  return (
    <DemoDialog title="Project settings" step="settings" takesFocus={demo.takesFocus()} onClose={handleClose}>
      <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-col">
        <Tabs.Root value={tab} onValueChange={setTab} className="flex min-h-0 flex-col">
          <Tabs.List aria-label="Project settings" className={`mx-5 mb-4 shrink-0 grid-cols-2 ${TabStyles.LIST}`}>
            <Tabs.Trigger value={GENERAL} className={TabStyles.TAB}>
              General
            </Tabs.Trigger>
            <Tabs.Trigger value={SKILLS} className={TabStyles.TAB}>
              Skills
            </Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content value={GENERAL} className="flex min-h-0 flex-col outline-none data-[state=inactive]:hidden">
            <div className="relative flex min-h-0 flex-col gap-5 overflow-y-auto px-5 pt-1 pb-2 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
              <ProjectFields draft={draft} />
            </div>
          </Tabs.Content>
          <Tabs.Content value={SKILLS} className="flex min-h-0 flex-col outline-none data-[state=inactive]:hidden">
            <p className="px-5 pb-3 text-control text-pretty text-muted-foreground">{PickWords.about(false)}</p>
            <SkillChecklist demo={demo} draft={draft} />
          </Tabs.Content>
        </Tabs.Root>
        <DialogFoot action="Save" onCancel={handleClose}>
          <PickSummary demo={demo} draft={draft} />
        </DialogFoot>
      </form>
    </DemoDialog>
  );
}
