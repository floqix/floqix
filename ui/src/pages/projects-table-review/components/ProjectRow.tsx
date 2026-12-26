import { useState, type MouseEvent, type ReactNode } from 'react';
import type { DemoSessions } from '../lib/demoSessions';
import type { ProjectListing } from '../lib/interfaces/ProjectListing';
import { ProjectActions } from './ProjectActions';
import { ProjectName } from './ProjectName';

// A project's row in an option's table (listing): its name, then what the option's columns say of
// it (children, each a TableCell), and at its end its + and ⋮, which are gone while you rename
// it, as in the sidebar. A click on the name, or anywhere on the row but its buttons, as on the
// Tasks page, opens the project, which the demo only says.
//
// Its look: 52px tall, as the Hosts page's rows are, with a second line under the name (underName),
// or without one, 40px, as the Tasks page's are; a hairline under it, a stronger one under the last
// of a host's (endsHost), and a 4% tint while you point at it. hostCell is the cell before the name
// that option B4 has in the first row of each host, for all of the host's rows, so it takes neither
// the click nor the tint.
interface ProjectRowProps {
  demo: DemoSessions;
  listing: ProjectListing;
  underName?: ReactNode;
  endsHost?: boolean;
  hostCell?: ReactNode;
  children: ReactNode;
}

export function ProjectRow({ demo, listing, underName, endsHost = false, hostCell, children }: ProjectRowProps) {
  const { project } = listing;
  const [renaming, setRenaming] = useState(false);

  function handleOpen() {
    demo.sayOpensProject(project.name);
  }

  // A click in the row's menu or dialogs comes through here too, though they're drawn elsewhere.
  function handleRowClick(event: MouseEvent<HTMLTableRowElement>) {
    if (!(event.target instanceof Element) || !event.currentTarget.contains(event.target)) return;
    if (event.target.closest('button, input, th') === null) handleOpen();
  }

  function handleRename() {
    setRenaming(true);
  }

  function handleRenamed() {
    setRenaming(false);
  }

  return (
    <tr
      onClick={handleRowClick}
      className={[
        'cursor-pointer border-b has-[>td:hover]:bg-interactive-hover',
        underName ? 'h-13' : 'h-10',
        endsHost ? 'border-border' : 'border-divider',
      ].join(' ')}
    >
      {hostCell}
      <td className="py-1.5 pr-3 pl-1.5">
        <div className="@container">
          <ProjectName demo={demo} project={project} renaming={renaming} onOpen={handleOpen} onRenamed={handleRenamed} />
          {underName}
        </div>
      </td>
      {children}
      <td>{!renaming && <ProjectActions demo={demo} listing={listing} onRename={handleRename} />}</td>
    </tr>
  );
}
