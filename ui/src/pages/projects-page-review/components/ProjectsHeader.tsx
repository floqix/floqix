import { PageButtons } from '@/components/common/lib/pageButtons';
import { ToolbarSearch } from '@/components/common/ToolbarSearch';
import type { DemoSessions } from '../lib/demoSessions';

// The top of a demo's Projects page, laid out as the Hosts page's is: the heading, a line under
// it that says how many projects there are and what needs you (summary), and at its right the
// search, once there's more than one project, and New project.
interface ProjectsHeaderProps {
  demo: DemoSessions;
  summary: string;
  query: string;
  onQueryChange: (query: string) => void;
}

export function ProjectsHeader({ demo, summary, query, onQueryChange }: ProjectsHeaderProps) {
  function handleNewProject() {
    demo.say('Opens New project, as the + on the Projects heading does.');
  }

  return (
    <div className="centre-column pt-6 pb-3">
      <header className="@container">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-1">
          <h4 className="text-heading text-foreground">Projects</h4>
          <div className="flex items-center gap-1 @md:row-span-2">
            {demo.projects().length > 1 && <ToolbarSearch label="Search projects" query={query} onQueryChange={onQueryChange} />}
            <button type="button" onClick={handleNewProject} className={PageButtons.PRIMARY_SM}>
              New project
            </button>
          </div>
          <p className="text-control text-pretty text-muted-foreground @max-md:col-span-2">{summary}</p>
        </div>
      </header>
    </div>
  );
}
