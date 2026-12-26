import type { DemoHost } from '../lib/interfaces/DemoHost';

// The projects on a host (host), each with its name and its folder in 12px grey after it.
interface ProjectListProps {
  host: DemoHost;
}

export function ProjectList({ host }: ProjectListProps) {
  if (host.projects.length === 0) return <p className="px-2 text-control text-muted-foreground">None yet.</p>;
  return (
    <ul className="flex flex-col">
      {host.projects.map((project) => (
        <li key={project.id} className="flex h-8 min-w-0 items-center gap-3 px-2">
          <span className="min-w-0 truncate text-control text-foreground">{project.name}</span>
          <span title={project.path} className="ml-auto min-w-0 truncate text-small text-muted-foreground">
            {project.path}
          </span>
        </li>
      ))}
    </ul>
  );
}
