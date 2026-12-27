import { useState } from 'react';
import { SidePanel, SidePanelSection } from '@/components/common/SidePanel';
import { SampleSkills } from '../lib/sampleSkills';
import { DemoFrame } from './DemoFrame';
import { ListWithPanel } from './ListWithPanel';
import { SkillActions } from './SkillActions';
import { SkillFacts } from './SkillFacts';
import { SkillInstructions } from './SkillInstructions';

// Option A: the side panel as it is, with the instructions drawn from their Markdown as
// Claude's replies are, and the facts gathered at the end.
export function RenderedPanelDemo() {
  const [selected, setSelected] = useState<string | undefined>(SampleSkills.FIRST);
  return (
    <DemoFrame hint="Scroll the panel. Drag its left edge to widen it. Pick another skill.">
      <ListWithPanel
        selected={selected}
        onSelect={setSelected}
        panel={(skill, covering) => (
          <SidePanel title={skill.name} subtitle={skill.place} storageKey="review-skill-details-a" covering={covering} onClose={() => setSelected(undefined)} actions={<SkillActions />}>
            <SidePanelSection title="Description">
              <p className="text-body text-foreground">{skill.description}</p>
            </SidePanelSection>
            <SidePanelSection title="Instructions">
              <SkillInstructions skill={skill} />
            </SidePanelSection>
            <SidePanelSection title="Details">
              <SkillFacts skill={skill} />
            </SidePanelSection>
          </SidePanel>
        )}
      />
    </DemoFrame>
  );
}
