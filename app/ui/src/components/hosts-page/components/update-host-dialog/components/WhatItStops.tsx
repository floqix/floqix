import { DangerTriangle } from '@mynaui/icons-react';
import type { HostListing } from '../../../lib/interfaces/HostListing';

// What updating a host (listing) stops, in amber while Claude is working there, and what it
// keeps: whether it recreates the host's container (recreates), or only restarts the host
// server, in a container or on an SSH host.
interface WhatItStopsProps {
  listing: HostListing;
  recreates: boolean;
}

export function WhatItStops({ listing, recreates }: WhatItStopsProps) {
  const { name, sessions } = listing;
  const working = sessions.filter((session) => session.working).length;
  const how = recreates ? 'recreates the container' : 'restarts the host server';

  return (
    <div className="flex flex-col gap-2">
      {working > 0 && (
        <p className="flex items-start gap-2 rounded-lg border border-border bg-card px-3 py-2 text-control text-foreground">
          <DangerTriangle size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-caution" />
          <span>
            Claude is working in {working} {working === 1 ? 'session' : 'sessions'} on {name}. Updating {how}, which stops {working === 1 ? 'it' : 'them'}, so you
            may want to wait until Claude is done.
          </span>
        </p>
      )}
      <p className="text-small text-muted-foreground">
        Updating {how}. It keeps its projects, and Claude’s sign-in and history.{recreates && ' What Claude installed there with sudo is lost.'}
      </p>
    </div>
  );
}
