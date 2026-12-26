import { PageButtons } from '@/components/common/lib/pageButtons';
import { ToolbarSearch } from '@/components/common/ToolbarSearch';
import type { DemoSessions } from '../lib/demoSessions';

// The top of a demo's Projects page: the heading, where the Hosts page's is, and at its right the
// search, once there's more than one project, and New project. As the user asked, there's no line
// under the heading that says what needs you.
interface ProjectsHeaderProps {
  demo: DemoSessions;
  query: string;
  onQueryChange: (query: string) => void;
}

export function ProjectsHeader({ demo, query, onQueryChange }: ProjectsHeaderProps) {
  function handleNewProject() {
    demo.say('Opens New project, as the + on the Projects heading does.');
  }

  return (
    <header className="centre-column flex items-center justify-between gap-4 pt-6 pb-3">
      <h4 className="min-w-0 truncate text-heading text-foreground">Projects</h4>
      <div className="flex min-w-0 items-center gap-1">
        {demo.projects().length > 1 && <ToolbarSearch label="Search projects" query={query} onQueryChange={onQueryChange} />}
        <button type="button" onClick={handleNewProject} className={PageButtons.PRIMARY_SM}>
          New project
        </button>
      </div>
    </header>
  );
}
