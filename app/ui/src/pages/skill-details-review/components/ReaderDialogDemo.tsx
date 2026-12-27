import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { BookOpen, X } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import { SidePanel, SidePanelSection } from '@/components/common/SidePanel';
import { PageButtons } from '@/components/common/lib/pageButtons';
import type { Skill } from '@/lib/bridge';
import { SampleSkills } from '../lib/sampleSkills';
import { DemoFrame } from './DemoFrame';
import { ListWithPanel } from './ListWithPanel';
import { SkillActions } from './SkillActions';
import { SkillFacts } from './SkillFacts';
import { SkillInstructions } from './SkillInstructions';
import { SkillOutline } from './SkillOutline';

// Option G: the side panel says what the skill is, and Read SKILL.md opens its
// instructions in a large dialog over the page, with the outline at its left where
// there's room, as a plugin browser shows a plugin's README. Its ✕, Escape or a click
// outside close it, with the focus back on the button.
export function ReaderDialogDemo() {
  const [selected, setSelected] = useState<string | undefined>(SampleSkills.FIRST);
  const [reading, setReading] = useState(false);
  const readRef = useRef<HTMLButtonElement>(null);
  const skill = selected ? SampleSkills.named(selected) : undefined;

  function handleClose() {
    setReading(false);
    requestAnimationFrame(() => readRef.current?.focus());
  }

  return (
    <DemoFrame hint="Click Read SKILL.md. Close the dialog with its ✕, Escape or a click outside it.">
      <ListWithPanel
        selected={selected}
        onSelect={setSelected}
        panel={(picked, covering) => (
          <SidePanel
            title={picked.name}
            subtitle={picked.place}
            storageKey="review-skill-details-g"
            covering={covering}
            onClose={() => setSelected(undefined)}
            actions={
              <>
                <button ref={readRef} type="button" onClick={() => setReading(true)} className={PageButtons.PRIMARY_SM}>
                  <BookOpen size={14} aria-hidden="true" />
                  Read SKILL.md
                </button>
                <SkillActions />
              </>
            }
          >
            <p className="text-reply text-foreground">{picked.description}</p>
            <SidePanelSection title="Details">
              <SkillFacts skill={picked} />
            </SidePanelSection>
          </SidePanel>
        )}
      />
      {reading && skill && <ReaderDialog skill={skill} onClose={handleClose} />}
    </DemoFrame>
  );
}

interface ReaderDialogProps {
  skill: Skill;
  onClose: () => void;
}

function ReaderDialog({ skill, onClose }: ReaderDialogProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
  }, []);

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    onClose();
  }

  return (
    <div onKeyDown={handleKeyDown} className="absolute inset-0 z-30 flex items-center justify-center bg-scrim p-4">
      <button type="button" aria-label="Close" tabIndex={-1} onClick={onClose} className="absolute inset-0 cursor-default" />
      <div role="dialog" data-skill-view aria-modal="true" aria-label={`${skill.name}'s SKILL.md`} className="relative flex h-full w-full max-w-[56rem] flex-col overflow-hidden rounded-[10px] border border-border bg-card shadow-popover">
        <div className="flex shrink-0 items-center gap-2 border-b border-border px-5 py-3">
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-label font-semibold text-foreground">{skill.name}</h2>
            <p className="truncate text-small text-muted-foreground">SKILL.md</p>
          </div>
          <IconButton ref={closeRef} label="Close, or press Escape" onClick={onClose}>
            <X size={14} aria-hidden="true" />
          </IconButton>
        </div>
        <div className="flex min-h-0 flex-1">
          <div className="hidden w-52 shrink-0 overflow-y-auto border-r border-border p-3 @2xl:block">
            <SkillOutline skill={skill} />
          </div>
          <div data-section-scroll className="min-w-0 flex-1 overflow-y-auto px-6 py-5 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
            <div className="max-w-[70ch]">
              <SkillInstructions skill={skill} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
