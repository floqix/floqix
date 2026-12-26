import type { Host, Project, Skill } from '@/lib/bridge';
import { ProjectLabel } from './ProjectLabel';

// A skill in the Skills page's list: its name, and what it's for under it. A skill whose
// folder is gone says so in place of what it's for. A skill in a project's own
// .claude/skills ends with its project's name (project, with the host it's on; see
// ProjectLabel), as the user picked from a design review; yours say nothing of where they
// are, which their details say. A click opens its details, or closes them while they're
// open (selected), through onSelect.
//
// Its look: 8px in and 10px above and below, 8px corners, the name in 13px medium
// near-black and the line under it in 11px grey, the 4% fill while pointed at, focused
// or open.
interface SkillRowProps {
  skill: Skill;
  project?: { project: Project; host: Host | undefined };
  selected: boolean;
  onSelect: () => void;
}

export function SkillRow({ skill, project, selected, onSelect }: SkillRowProps) {
  function handleClick() {
    onSelect();
  }

  return (
    <button
      type="button"
      aria-expanded={selected}
      onClick={handleClick}
      className={[
        'flex w-full min-w-0 cursor-pointer items-center gap-3 rounded-md px-2 py-2.5 text-left outline-none focus-visible:bg-interactive-hover',
        selected ? 'bg-interactive-hover' : 'hover:bg-interactive-hover',
      ].join(' ')}
    >
      <div className="min-w-0 flex-1">
        <p className="truncate text-control font-medium text-foreground">{skill.name}</p>
        <p className="truncate text-caption text-muted-foreground">
          {skill.missing ? "Its folder isn't there anymore." : skill.description || 'Its SKILL.md has no description.'}
        </p>
      </div>
      {project && <ProjectLabel project={project.project} host={project.host} />}
    </button>
  );
}
