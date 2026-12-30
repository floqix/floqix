import type { DemoSync } from '../lib/demo-sync/demoSync';
import { NoProjects } from './NoProjects';
import { ProjectLine } from './ProjectLine';
import { ResyncAllButton } from './ResyncAllButton';

// The section of a skill's side panel that lists every project with how its copy is
// (ProjectLine), those that need something first, with the button that resyncs all of those at the
// end of its heading. With no projects it says so.
interface ProjectsSectionProps {
  sync: DemoSync;
  skill: string;
}

export function ProjectsSection({ sync, skill }: ProjectsSectionProps) {
  const copies = sync.copiesOf(skill);
  return (
    <section data-sync-area tabIndex={-1} aria-label="Projects" className="flex flex-col gap-1 outline-none">
      <div className="flex min-h-7 flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h3 className="text-small font-medium text-muted-foreground">Projects</h3>
        <ResyncAllButton sync={sync} skill={skill} beside />
      </div>
      {copies.length === 0 ? (
        <NoProjects skill={skill} />
      ) : (
        <ul className="flex flex-col">
          {copies.map((copy) => (
            <ProjectLine key={copy.project.name} copy={copy} onResync={() => sync.resync(skill, [copy.project.name])} />
          ))}
        </ul>
      )}
    </section>
  );
}
