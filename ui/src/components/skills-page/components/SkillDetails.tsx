import { Folder, Trash } from '@mynaui/icons-react';
import { SidePanel, SidePanelSection } from '@/components/common/SidePanel';
import type { Skill, SyncTarget } from '@/lib/bridge';
import { SyncedTo } from '@/components/skills-page/components/synced-to/SyncedTo';
import { UnavailableRemoveButton } from '@/components/skills-page/components/UnavailableRemoveButton';
import { PageButtons } from '@/components/common/lib/pageButtons';

// Where the panel's width is remembered between runs.
const WIDTH_KEY = 'skill-details-width';

// What Claude does with a skill, by where its folder is.
function whereClaudeUsesIt(skill: Skill) {
  if (skill.scope === 'system') return 'Claude loads it in every session, as it comes with Floqix.';
  if (skill.scope === 'personal') return "Claude loads it in every session, as it's in your personal skills.";
  if (skill.scope === 'project') return `Claude loads it in sessions in ${skill.place}, from that project's .claude/skills.`;
  return 'Claude loads it in each session you install it in, from the + menu under the text box.';
}

// The details of the skill picked in the Skills page's list, in a side panel beside it
// (SidePanel), whose left edge you drag to resize it, or over it where there isn't room
// for both (covering): its name and where it is, its ✕ (onClose), Show in folder, which
// opens its folder in the system's file manager, and Remove (onRemove), which asks first;
// then its description, where Claude uses it, where it's synced, of the containers and
// hosts it can be (targets; see SyncedTo), its instructions, the rest of its SKILL.md as
// written, its folder and its supporting files, the other files in it. For a skill whose
// folder is gone, it says so, with Remove alone. A system skill, which comes with the
// app, can't be removed: its Remove is disabled, and says why (see
// UnavailableRemoveButton).
//
// Its look is SidePanel's, with a grey Show in folder and a quiet Remove with a trash
// icon. The instructions are in a white box with the hairline edge and 8px corners, in
// 12px monospace, as a code block in a reply.
interface SkillDetailsProps {
  skill: Skill;
  targets: SyncTarget[];
  covering: boolean;
  onClose: () => void;
  onRemove: () => void;
}

export function SkillDetails({ skill, targets, covering, onClose, onRemove }: SkillDetailsProps) {
  function handleShowInFolder() {
    window.skills.showInFolder(skill.path).catch((error: unknown) => console.error("Couldn't show the skill's folder:", error));
  }

  function handleRemove() {
    onRemove();
  }

  return (
    <SidePanel
      title={skill.name}
      subtitle={skill.place}
      storageKey={WIDTH_KEY}
      covering={covering}
      onClose={onClose}
      actions={
        <>
          {!skill.missing && (
            <button type="button" onClick={handleShowInFolder} className={PageButtons.SECONDARY_SM}>
              <Folder size={14} aria-hidden="true" />
              Show in folder
            </button>
          )}
          {skill.scope === 'system' ? (
            <UnavailableRemoveButton />
          ) : (
            <button type="button" onClick={handleRemove} className={PageButtons.QUIET_SM}>
              <Trash size={14} aria-hidden="true" />
              Remove
            </button>
          )}
        </>
      }
    >
      {skill.missing ? (
        <SidePanelSection title="Not found">
          <p className="text-body text-foreground">
            Its folder isn't there anymore, at {skill.path}. Remove it from the list, or put the folder back.
          </p>
        </SidePanelSection>
      ) : (
        <>
          {skill.description && (
            <SidePanelSection title="Description">
              <p className="text-body text-foreground">{skill.description}</p>
            </SidePanelSection>
          )}
          <SidePanelSection title="Where Claude uses it">
            <p className="text-body text-foreground">{whereClaudeUsesIt(skill)}</p>
          </SidePanelSection>
          {skill.scope !== 'system' && targets.length > 0 && <SyncedTo skill={skill} targets={targets} />}
          {skill.instructions && (
            <SidePanelSection title="Instructions (SKILL.md)">
              <pre className="rounded-lg border border-border bg-card px-3 py-2.5 font-mono text-small-relaxed break-words whitespace-pre-wrap text-foreground">
                {skill.instructions}
              </pre>
            </SidePanelSection>
          )}
          <SidePanelSection title="Folder">
            <p className="font-mono text-caption break-all text-foreground">{skill.path}</p>
          </SidePanelSection>
          {skill.files.length > 0 && (
            <SidePanelSection title="Supporting files">
              <ul className="flex flex-col">
                {skill.files.map((file) => (
                  <li key={file} className="font-mono text-caption text-foreground">
                    {file}
                  </li>
                ))}
              </ul>
            </SidePanelSection>
          )}
        </>
      )}
    </SidePanel>
  );
}
