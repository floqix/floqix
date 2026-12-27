import { useState } from 'react';
import { Maximize } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import { SidePanel, SidePanelSection } from '@/components/common/SidePanel';
import { SampleSkills } from '../lib/sampleSkills';
import { DemoFrame } from './DemoFrame';
import { ListWithPanel } from './ListWithPanel';
import { SkillActions } from './SkillActions';
import { SkillFacts } from './SkillFacts';
import { SkillInstructions } from './SkillInstructions';
import { SkillReader } from './SkillReader';

// Option E: the side panel of option A, with an Expand button, as a peek in a database
// opens as a full page: the same skill takes the whole page, with its outline, until
// Collapse or Escape puts the panel back.
export function ExpandablePanelDemo() {
  const [selected, setSelected] = useState<string | undefined>(SampleSkills.FIRST);
  const [expanded, setExpanded] = useState(false);
  const skill = selected ? SampleSkills.named(selected) : undefined;

  return (
    <DemoFrame hint="Click Expand, beside the skill's actions, to read it on the whole page. Collapse or Escape puts the panel back.">
      <div hidden={expanded} className="h-full">
        <ListWithPanel
          selected={selected}
          onSelect={setSelected}
          panel={(picked, covering) => (
            <SidePanel
              title={picked.name}
              subtitle={picked.place}
              storageKey="review-skill-details-e"
              covering={covering}
              onClose={() => setSelected(undefined)}
              actions={
                <>
                  <SkillActions />
                  <span className="flex-1" />
                  <IconButton label="Expand to the whole page" tooltip="Expand" onClick={() => setExpanded(true)}>
                    <Maximize size={14} aria-hidden="true" />
                  </IconButton>
                </>
              }
            >
              <SidePanelSection title="Description">
                <p className="text-body text-foreground">{picked.description}</p>
              </SidePanelSection>
              <SidePanelSection title="Instructions">
                <SkillInstructions skill={picked} />
              </SidePanelSection>
              <SidePanelSection title="Details">
                <SkillFacts skill={picked} />
              </SidePanelSection>
            </SidePanel>
          )}
        />
      </div>
      {expanded && skill && <SkillReader skill={skill} backLabel="Collapse" focusOnOpen onBack={() => setExpanded(false)} />}
    </DemoFrame>
  );
}
