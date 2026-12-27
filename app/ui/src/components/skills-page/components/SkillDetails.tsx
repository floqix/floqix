import type { createRef } from 'react';
import { BookOpen } from '@mynaui/icons-react';
import { SidePanel, SidePanelSection } from '@/components/common/SidePanel';
import { PageButtons } from '@/components/common/lib/pageButtons';
import type { Host, Project, Skill } from '@/lib/bridge';
import { InstructionSections } from '../lib/instructionSections';
import { SkillActions } from './SkillActions';
import { SkillFacts } from './SkillFacts';

// Where the panel's width is remembered between runs.
const WIDTH_KEY = 'skill-details-width';

// The details of the skill picked in the Skills page's list, in a side panel beside it
// (SidePanel), whose left edge you drag to resize it, or over it where there isn't room
// for both (covering), as the user picked from a design review: a short summary of the
// skill, to see at a glance what each skill does as you click down the list, with its
// instructions on a page of their own (SkillPage). At its top are the skill's name and
// where it is, its ✕ (onClose), and Read SKILL.md (onRead), which opens that page, with
// Show in folder and Remove (see SkillActions). readButton gets Read SKILL.md, for the
// focus to come back to from the page. Under them are its description, the sections its
// instructions have, each of which opens the page at that section (onRead with its id),
// and what it's made of (SkillFacts). A project skill (project, with the host it's on)
// whose name one of your personal skills has too (shadowedBy) says that Claude Code loads
// yours in its place. For a skill whose folder is gone, it says so, with Remove alone.
//
// Its look is SidePanel's, with Read SKILL.md in near-black, as the panel's main action.
// The description is in the chat's reading size, 15px near-black, as it's what you came
// for, and the sections are rows of 14px near-black text, filled while pointed at or
// focused, as the list's rows are.
interface SkillDetailsProps {
  skill: Skill;
  project?: { project: Project; host?: Host };
  shadowedBy?: Skill;
  covering: boolean;
  readButton: ReturnType<typeof createRef<HTMLButtonElement>>;
  onRead: (section?: string) => void;
  onClose: () => void;
  onRemove: () => void;
}

export function SkillDetails({ skill, project, shadowedBy, covering, readButton, onRead, onClose, onRemove }: SkillDetailsProps) {
  const sections = InstructionSections.outline(skill.instructions);

  function handleRead() {
    onRead();
  }

  return (
    <SidePanel
      title={skill.name}
      subtitle={project ? `Project skill in ${project.project.name}` : skill.place}
      storageKey={WIDTH_KEY}
      covering={covering}
      onClose={onClose}
      actions={
        <>
          {!skill.missing && skill.instructions.trim() && (
            <button ref={readButton} type="button" onClick={handleRead} className={PageButtons.PRIMARY_SM}>
              <BookOpen size={14} aria-hidden="true" />
              Read SKILL.md
            </button>
          )}
          <SkillActions skill={skill} project={project} onRemove={onRemove} />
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
          {(skill.description || shadowedBy) && (
            <div className="flex flex-col gap-3">
              {skill.description && <p className="text-reply text-foreground">{skill.description}</p>}
              {shadowedBy && <p className="text-body text-warning">Your personal {shadowedBy.name} has the same name, and Claude Code loads yours in its place.</p>}
            </div>
          )}
          {sections.length > 0 && (
            <SidePanelSection title="Instructions">
              <ul className="-mx-2 flex flex-col">
                {sections.map((section) => (
                  <li key={section.id}>
                    <button
                      type="button"
                      onClick={() => onRead(section.id)}
                      className="w-full cursor-pointer truncate rounded-md px-2 py-1 text-left text-body text-foreground outline-none hover:bg-interactive-hover focus-visible:bg-interactive-hover"
                    >
                      {section.title}
                    </button>
                  </li>
                ))}
              </ul>
            </SidePanelSection>
          )}
          <SidePanelSection title="Details">
            <SkillFacts skill={skill} />
          </SidePanelSection>
        </>
      )}
    </SidePanel>
  );
}
