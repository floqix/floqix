import { useState } from 'react';
import { ChevronRight } from '@mynaui/icons-react';
import { ReplyMarkdown } from '@/components/claude-input/components/message-list/components/reply-markdown/ReplyMarkdown';
import { SidePanel, SidePanelSection } from '@/components/common/SidePanel';
import { PageButtons } from '@/components/common/lib/pageButtons';
import type { Skill } from '@/lib/bridge';
import { SampleSkills } from '../lib/sampleSkills';
import { DemoFrame } from './DemoFrame';
import { ListWithPanel } from './ListWithPanel';
import { SkillActions } from './SkillActions';
import { SkillFacts } from './SkillFacts';

// Option F: the side panel, with the instructions as their outline: a fold for each
// section, closed at first, that opens to show it drawn from its Markdown, and Open all.
export function FoldedSectionsDemo() {
  const [selected, setSelected] = useState<string | undefined>(SampleSkills.FIRST);
  return (
    <DemoFrame hint="Open a section with a click, or Enter or Space. Open all opens every section.">
      <ListWithPanel
        selected={selected}
        onSelect={setSelected}
        panel={(skill, covering) => (
          <SidePanel title={skill.name} subtitle={skill.place} storageKey="review-skill-details-f" covering={covering} onClose={() => setSelected(undefined)} actions={<SkillActions />}>
            <p className="text-reply text-foreground">{skill.description}</p>
            <FoldedInstructions key={skill.name} skill={skill} />
            <SidePanelSection title="Details">
              <SkillFacts skill={skill} />
            </SidePanelSection>
          </SidePanel>
        )}
      />
    </DemoFrame>
  );
}

interface FoldedInstructionsProps {
  skill: Skill;
}

function FoldedInstructions({ skill }: FoldedInstructionsProps) {
  const sections = SampleSkills.source(skill).sections();
  const [open, setOpen] = useState<Set<string>>(new Set());
  const allOpen = open.size === sections.length;

  function handleToggle(id: string) {
    const next = new Set(open);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setOpen(next);
  }

  function handleToggleAll() {
    setOpen(allOpen ? new Set() : new Set(sections.map((section) => section.id)));
  }

  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <h3 className="text-small font-medium text-muted-foreground">Instructions</h3>
        <button type="button" onClick={handleToggleAll} className={PageButtons.QUIET_SM}>
          {allOpen ? 'Close all' : 'Open all'}
        </button>
      </div>
      <div className="flex flex-col divide-y divide-border rounded-lg border border-border bg-card">
        {sections.map((section) => (
          <div key={section.id}>
            <button
              type="button"
              aria-expanded={open.has(section.id)}
              onClick={() => handleToggle(section.id)}
              className="flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-control font-medium text-foreground outline-none hover:bg-interactive-hover focus-visible:bg-interactive-hover"
            >
              <ChevronRight size={14} aria-hidden="true" className={`shrink-0 text-muted-foreground transition-transform duration-150 motion-reduce:transition-none ${open.has(section.id) ? 'rotate-90' : ''}`} />
              <span className="truncate">{section.title || 'Introduction'}</span>
            </button>
            {open.has(section.id) && (
              <div className="px-3 pb-3 pl-8">
                <ReplyMarkdown text={section.text} cwd={undefined} />
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
