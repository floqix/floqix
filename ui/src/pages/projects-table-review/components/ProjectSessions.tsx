import { SessionCounts } from '@/components/hosts-page/components/SessionCounts';
import type { ProjectListing } from '../lib/interfaces/ProjectListing';

// A project's sessions (listing), counted by what Claude is doing in them, as the Hosts page
// counts a host's, or a dash while the app can't reach the project's host, as it can't tell then,
// which pointing at the dash, or a screen reader, says.
interface ProjectSessionsProps {
  listing: ProjectListing;
}

export function ProjectSessions({ listing }: ProjectSessionsProps) {
  const { host, sessions } = listing;
  if (!host?.offline) return <SessionCounts sessions={sessions} />;

  const why = `The app can't reach ${host.name}, so it can't tell what Claude is doing there`;
  return (
    <span title={why} className="text-small text-passive">
      <span aria-hidden="true">–</span>
      <span className="sr-only">{why}</span>
    </span>
  );
}
