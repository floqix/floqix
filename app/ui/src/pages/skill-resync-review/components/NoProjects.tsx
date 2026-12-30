// What a list of a skill's projects says when there are none, and how to have some, in 13px grey.
interface NoProjectsProps {
  skill: string;
}

export function NoProjects({ skill }: NoProjectsProps) {
  return <p className="text-control text-pretty text-muted-foreground">No projects yet. Floqix copies {skill} to each project you add, into its .floqix folder.</p>;
}
