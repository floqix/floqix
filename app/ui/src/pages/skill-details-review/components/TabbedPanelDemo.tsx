import { useState } from 'react';
import { File, Folder } from '@mynaui/icons-react';
import { Tabs } from 'radix-ui';
import { SidePanel } from '@/components/common/SidePanel';
import { TabStyles } from '@/components/common/lib/tabStyles';
import type { Skill } from '@/lib/bridge';
import { SampleSkills } from '../lib/sampleSkills';
import { DemoFrame } from './DemoFrame';
import { ListWithPanel } from './ListWithPanel';
import { SkillActions } from './SkillActions';
import { SkillFacts } from './SkillFacts';
import { SkillInstructions } from './SkillInstructions';
import { SkillSourceText } from './SkillSourceText';

// Option D: the side panel in tabs, as an extension's page has Details, Features and
// Changelog: Overview, with the description and facts; Instructions, drawn from their
// Markdown, or as written with Source, as GitHub shows a Markdown file; and Files.
export function TabbedPanelDemo() {
  const [selected, setSelected] = useState<string | undefined>(SampleSkills.FIRST);
  return (
    <DemoFrame hint="Switch tabs with the mouse or the arrow keys. In Instructions, switch between Preview and Source.">
      <ListWithPanel
        selected={selected}
        onSelect={setSelected}
        panel={(skill, covering) => (
          <SidePanel title={skill.name} subtitle={skill.place} storageKey="review-skill-details-d" covering={covering} onClose={() => setSelected(undefined)} actions={<SkillActions />}>
            <TabbedDetails key={skill.name} skill={skill} />
          </SidePanel>
        )}
      />
    </DemoFrame>
  );
}

interface TabbedDetailsProps {
  skill: Skill;
}

function TabbedDetails({ skill }: TabbedDetailsProps) {
  return (
    <Tabs.Root defaultValue="overview" className="flex flex-col gap-4">
      <Tabs.List aria-label="What to show" className={`w-full grid-cols-3 ${TabStyles.LIST}`}>
        <Tabs.Trigger value="overview" className={`min-w-0 px-3 ${TabStyles.TAB}`}>
          Overview
        </Tabs.Trigger>
        <Tabs.Trigger value="instructions" className={`min-w-0 px-3 ${TabStyles.TAB}`}>
          Instructions
        </Tabs.Trigger>
        <Tabs.Trigger value="files" className={`min-w-0 px-3 ${TabStyles.TAB}`}>
          Files
        </Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="overview" className="flex flex-col gap-5 outline-none">
        <p className="text-reply text-foreground">{skill.description}</p>
        <SkillFacts skill={skill} />
      </Tabs.Content>
      <Tabs.Content value="instructions" className="outline-none">
        <Tabs.Root defaultValue="preview" className="flex flex-col gap-3">
          <Tabs.List aria-label="How to show them" className={`w-fit grid-cols-2 ${TabStyles.LIST}`}>
            <Tabs.Trigger value="preview" className={`px-3 ${TabStyles.TAB}`}>
              Preview
            </Tabs.Trigger>
            <Tabs.Trigger value="source" className={`px-3 ${TabStyles.TAB}`}>
              Source
            </Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content value="preview" className="outline-none">
            <SkillInstructions skill={skill} />
          </Tabs.Content>
          <Tabs.Content value="source" className="outline-none">
            <SkillSourceText skill={skill} />
          </Tabs.Content>
        </Tabs.Root>
      </Tabs.Content>
      <Tabs.Content value="files" className="flex flex-col gap-3 outline-none">
        <ul className="flex flex-col gap-1">
          {['SKILL.md', ...skill.files].map((file) => (
            <li key={file} className="flex items-center gap-2 text-body text-foreground">
              {file.endsWith('/') ? <Folder size={14} aria-hidden="true" className="text-muted-foreground" /> : <File size={14} aria-hidden="true" className="text-muted-foreground" />}
              <span className="font-mono text-caption">{file}</span>
            </li>
          ))}
        </ul>
        <p className="font-mono text-caption break-all text-muted-foreground">{skill.path}</p>
      </Tabs.Content>
    </Tabs.Root>
  );
}
