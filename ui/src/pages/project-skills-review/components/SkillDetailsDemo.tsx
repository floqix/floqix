import { Folder, Trash } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { DemoSkills } from '@/pages/project-skills-review/lib/demoSkills';
import type { DemoSkill } from '@/pages/project-skills-review/lib/interfaces/DemoSkill';
import { DetailsPanel } from './DetailsPanel';
import { DetailsSection } from './DetailsSection';
import { ProjectIcon } from './ProjectIcon';

// Where Claude uses skill, by whose it is.
function whereClaudeUsesIt(skill: DemoSkill) {
  if (skill.scope === 'system') return 'Claude loads it in every session, as it comes with Floqix.';
  if (skill.place === 'Personal') return "Claude loads it in every session, as it's in your personal skills.";
  if (skill.scope === 'yours') return 'Claude loads it in each session you install it in, from the + menu under the text box.';
  const project = DemoSkills.projectOf(skill);
  const where = project?.host ? `, in the container ${project.host}` : '';
  return `Claude loads it in every session in ${skill.place}${where}, from that project's .claude/skills. It's part of the project, so whoever works on it has it too.`;
}

// A skill's details, the same in every option: its name, and under it whose it is, with
// its project's icon for a project skill; Show in folder and Remove; then where Claude
// uses it, a note when a personal skill of the same name takes its place, and its
// folder. A project skill can't be taken off the list, as it's listed because it's in
// the project: its Remove is faded, and a line says how to remove it.
interface SkillDetailsDemoProps {
  skill: DemoSkill;
  onClose: () => void;
}

export function SkillDetailsDemo({ skill, onClose }: SkillDetailsDemoProps) {
  const project = DemoSkills.projectOf(skill);
  const shadowing = DemoSkills.shadowing(skill);
  const removable = skill.scope === 'yours';

  return (
    <DetailsPanel
      title={skill.name}
      subtitle={
        project ? (
          <>
            <ProjectIcon project={project} />
            <span className="truncate">Project skill in {project.name}</span>
          </>
        ) : (
          <span className="truncate">{skill.place}</span>
        )
      }
      actions={
        <>
          <button type="button" className={PageButtons.SECONDARY_SM}>
            <Folder size={14} aria-hidden="true" />
            Show in folder
          </button>
          <button type="button" aria-disabled={!removable} className={removable ? PageButtons.QUIET_SM : PageButtons.QUIET_SM_UNAVAILABLE}>
            <Trash size={14} aria-hidden="true" />
            Remove
          </button>
        </>
      }
      onClose={onClose}
    >
      {skill.scope === 'project' && (
        <p className="text-caption text-muted-foreground">It's listed because it's in {skill.place}'s .claude/skills. To remove it, delete its folder there.</p>
      )}
      <DetailsSection title="Description">
        <p className="text-body text-foreground">{skill.description}</p>
      </DetailsSection>
      <DetailsSection title="Where Claude uses it">
        <p className="text-body text-foreground">{whereClaudeUsesIt(skill)}</p>
        {shadowing && (
          <p className="text-body text-warning">Your personal {shadowing.name} has the same name, and Claude Code loads yours in its place.</p>
        )}
      </DetailsSection>
      <DetailsSection title="Folder">
        <p className="font-mono text-caption break-all text-foreground">{skill.path}</p>
      </DetailsSection>
    </DetailsPanel>
  );
}
