import { Folder, Trash } from '@mynaui/icons-react';
import { Tooltip } from 'radix-ui';
import { SidePanel, SidePanelSection } from '@/components/common/SidePanel';
import type { Skill } from '@/lib/bridge';
import { PageButtons } from '@/components/skills-page/pageButtons';

// Where the panel's width is remembered between runs.
const WIDTH_KEY = 'skill-details-width';

// Why a system skill's Remove can't be used, as its tooltip says.
const WHY_NOT_REMOVED = "It comes with Floqix, so it can't be removed.";

// What Claude does with a skill, by where its folder is.
function whereClaudeUsesIt(skill: Skill) {
  if (skill.scope === 'system') return 'Claude loads it in every session, as it comes with Floqix.';
  if (skill.scope === 'personal') return "Claude loads it in every session, as it's in your personal skills.";
  if (skill.scope === 'project') return `Claude loads it in sessions in ${skill.place}, from that project's .claude/skills.`;
  return 'Claude loads it in each session you install it in, from the + menu under the text box.';
}

// The details of the skill picked in the Skills page's list, in a side panel beside it
// (SidePanel), whose left edge you drag to resize it: its name and where it is, its ✕
// (onClose), Show in folder, which opens its folder in the system's file manager, and
// Remove (onRemove), which asks first; then what it's for, where Claude uses it, its
// instructions, the rest of its SKILL.md as written, its folder and the other files in
// it. For a skill whose folder is gone, it says so, with Remove alone. A system skill,
// which comes with the app, can't be removed: its Remove is greyed out, and says why
// (see UnavailableRemoveButton).
//
// Its look is SidePanel's, with a grey Show in folder and a quiet Remove with a trash
// icon. The instructions are in a white box with the hairline edge and 8px corners, in
// 12px monospace, as a code block in a reply.
interface SkillDetailsProps {
  skill: Skill;
  onClose: () => void;
  onRemove: () => void;
}

export function SkillDetails({ skill, onClose, onRemove }: SkillDetailsProps) {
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
            <SidePanelSection title="What it's for">
              <p className="text-body text-foreground">{skill.description}</p>
            </SidePanelSection>
          )}
          <SidePanelSection title="Where Claude uses it">
            <p className="text-body text-foreground">{whereClaudeUsesIt(skill)}</p>
          </SidePanelSection>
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
            <SidePanelSection title="Other files">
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

// A system skill's Remove, greyed out, as the user asked. It does nothing, but after
// 400ms on it, or at once with keyboard focus, a tooltip under it says
// why, in the look of the Fork button's: white, 12px text, 8px corners, with a small
// pointed tip, fading and growing in over 150ms.
function UnavailableRemoveButton() {
  return (
    <Tooltip.Provider delayDuration={400} disableHoverableContent>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <button type="button" aria-disabled="true" className={PageButtons.QUIET_SM_UNAVAILABLE}>
            <Trash size={14} aria-hidden="true" />
            Remove
          </button>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            side="bottom"
            sideOffset={0}
            className="pointer-events-none z-50 w-fit origin-(--radix-tooltip-content-transform-origin) animate-in rounded-md bg-popover px-3 py-1.5 text-small text-wrap text-foreground shadow-popover fade-in-0 zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
          >
            {WHY_NOT_REMOVED}
            <Tooltip.Arrow className="z-50 size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px] bg-popover fill-popover" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}
