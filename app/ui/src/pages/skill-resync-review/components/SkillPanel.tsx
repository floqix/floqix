import type { ReactNode } from 'react';
import { SidePanel, SidePanelSection } from '@/components/common/SidePanel';
import { InstructionSections } from '@/components/skills-page/lib/instructionSections';
import type { DemoSkill } from '../lib/interfaces/DemoSkill';
import { SampleSkills } from '../lib/sample-skills/sampleSkills';
import { SkillActions } from './SkillActions';

// A skill's side panel as it is now (SkillDetails), with what the option adds to it: over the
// description (lead), or after it (children), before the sections of its instructions and what
// it's made of. With quietActions, Read SKILL.md gives way to a main button of the option's. Each
// option's panel remembers its own width (storageKey).
interface SkillPanelProps {
  skill: DemoSkill;
  storageKey: string;
  covering: boolean;
  quietActions?: boolean;
  lead?: ReactNode;
  children?: ReactNode;
  onClose: () => void;
}

export function SkillPanel({ skill, storageKey, covering, quietActions = false, lead, children, onClose }: SkillPanelProps) {
  const instructions = SampleSkills.instructions(skill);
  const sections = InstructionSections.outline(instructions);
  const facts = [
    { label: 'Instructions', value: `${InstructionSections.lineCount(instructions)} lines, ${sections.length} sections` },
    { label: 'Folder', value: `~/.claude/skills/${skill.name}` },
    { label: 'Files', value: skill.versions[0].files.map((file) => file.name).join(', ') },
  ];

  return (
    <SidePanel title={skill.name} subtitle="Personal" storageKey={storageKey} covering={covering} onClose={onClose} actions={<SkillActions quiet={quietActions} />}>
      {lead}
      <p className="text-reply text-foreground">{skill.description}</p>
      {children}
      <SidePanelSection title="Instructions">
        <ul className="flex flex-col">
          {sections.map((section) => (
            <li key={section.id} className="truncate py-1 text-body text-foreground">
              {section.title}
            </li>
          ))}
        </ul>
      </SidePanelSection>
      <SidePanelSection title="Details">
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-small">
          {facts.map((fact) => (
            <div key={fact.label} className="contents">
              <dt className="text-muted-foreground">{fact.label}</dt>
              <dd className="break-words text-foreground">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </SidePanelSection>
    </SidePanel>
  );
}
