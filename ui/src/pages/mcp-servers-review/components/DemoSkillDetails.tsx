import { Folder, Trash } from '@mynaui/icons-react';
import { SidePanel, SidePanelSection } from '@/components/common/SidePanel';
import { PageButtons } from '@/components/skills-page/pageButtons';
import type { Skill } from '@/lib/bridge';
import { DemoWords } from '../lib/demoWords';
import { UnavailableRemoveButton } from './UnavailableRemoveButton';

// Where the details' width is remembered, the same for every demo.
const WIDTH_KEY = 'mcp-servers-review-details-width';

// Why a system skill's Remove can't be used, as its tooltip says.
const WHY_NOT_REMOVED = "It comes with Floqix, so it can't be removed.";

// The details of a skill picked in a demo's list, as the Skills page shows them
// (SkillDetails), in the side panel beside the list, with its ✕ (onClose): where it is,
// what it's for, where Claude uses it, its instructions and its folder. Its buttons do
// nothing here, as the skill is made up: a system skill's Remove is greyed out, and says
// why.
interface DemoSkillDetailsProps {
  skill: Skill;
  onClose: () => void;
}

export function DemoSkillDetails({ skill, onClose }: DemoSkillDetailsProps) {
  return (
    <SidePanel
      title={skill.name}
      subtitle={skill.place}
      storageKey={WIDTH_KEY}
      onClose={onClose}
      actions={
        <>
          <button type="button" className={PageButtons.SECONDARY_SM}>
            <Folder size={14} aria-hidden="true" />
            Show in folder
          </button>
          {skill.scope === 'system' ? (
            <UnavailableRemoveButton why={WHY_NOT_REMOVED} />
          ) : (
            <button type="button" className={PageButtons.QUIET_SM}>
              <Trash size={14} aria-hidden="true" />
              Remove
            </button>
          )}
        </>
      }
    >
      <SidePanelSection title="What it's for">
        <p className="text-body text-foreground">{skill.description}</p>
      </SidePanelSection>
      <SidePanelSection title="Where Claude uses it">
        <p className="text-body text-foreground">{DemoWords.whereClaudeUsesSkill(skill)}</p>
      </SidePanelSection>
      <SidePanelSection title="Instructions (SKILL.md)">
        <pre className="rounded-lg border border-border bg-card px-3 py-2.5 font-mono text-small-relaxed break-words whitespace-pre-wrap text-foreground">
          {skill.instructions}
        </pre>
      </SidePanelSection>
      <SidePanelSection title="Folder">
        <p className="font-mono text-caption break-all text-foreground">{skill.path}</p>
      </SidePanelSection>
    </SidePanel>
  );
}
