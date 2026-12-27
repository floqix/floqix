import { useState } from 'react';
import { BookOpen } from '@mynaui/icons-react';
import { SidePanel, SidePanelSection } from '@/components/common/SidePanel';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { SampleSkills } from '../lib/sampleSkills';
import { DemoFrame } from './DemoFrame';
import { ListWithPanel } from './ListWithPanel';
import { SkillActions } from './SkillActions';
import { SkillFacts } from './SkillFacts';
import { SkillReader } from './SkillReader';

// Option B, the user's own idea: the side panel says what the skill is, its description
// and facts, and the sections its instructions have; Read SKILL.md, or a section's name,
// opens the instructions on a page of their own in the list's place, and Back, or
// Escape, comes back to the list as you left it.
export function PeekThenReadDemo() {
  const [selected, setSelected] = useState<string | undefined>(SampleSkills.FIRST);
  const [reading, setReading] = useState<string | undefined>(undefined);
  const skill = selected ? SampleSkills.named(selected) : undefined;

  function handleRead(section?: string) {
    setReading(section ?? '');
  }

  return (
    <DemoFrame hint="Read SKILL.md, or click a section, to open the instructions as a page. Back or Escape returns to the list.">
      <div hidden={reading !== undefined} className="h-full">
        <ListWithPanel
          selected={selected}
          onSelect={setSelected}
          panel={(picked, covering) => (
            <SidePanel
              title={picked.name}
              subtitle={picked.place}
              storageKey="review-skill-details-b"
              covering={covering}
              onClose={() => setSelected(undefined)}
              actions={
                <>
                  <button type="button" onClick={() => handleRead()} className={PageButtons.PRIMARY_SM}>
                    <BookOpen size={14} aria-hidden="true" />
                    Read SKILL.md
                  </button>
                  <SkillActions />
                </>
              }
            >
              <p className="text-reply text-foreground">{picked.description}</p>
              <SidePanelSection title="Instructions">
                <ul className="-mx-2 flex flex-col">
                  {SampleSkills.source(picked)
                    .outline()
                    .map((section) => (
                      <li key={section.id}>
                        <button type="button" onClick={() => handleRead(section.id)} className="w-full cursor-pointer truncate rounded-md px-2 py-1 text-left text-body text-foreground outline-none hover:bg-interactive-hover focus-visible:bg-interactive-hover">
                          {section.title}
                        </button>
                      </li>
                    ))}
                </ul>
              </SidePanelSection>
              <SidePanelSection title="Details">
                <SkillFacts skill={picked} />
              </SidePanelSection>
            </SidePanel>
          )}
        />
      </div>
      {reading !== undefined && skill && <SkillReader skill={skill} backLabel="Skills" focusOnOpen startAt={reading} onBack={() => setReading(undefined)} />}
    </DemoFrame>
  );
}
