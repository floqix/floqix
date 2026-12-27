import type { HostListing } from '../lib/interfaces/HostListing';
import { LocalMachineKind } from '../lib/listing-kind/localMachineKind';

// A host's Version, in the Hosts page's table and at the top of the host's own page, as the
// user picked from a design review: the version of its host server (listing's said), grey
// when it's the latest, and under one that isn't, a link that opens its update (onUpdate).
// Where there's no version to show, a dash says why: the local machine runs the app's own host
// server, a host that hasn't connected yet hasn't said, and one built by hand has none. One
// from before versions has an update all the same.
interface HostVersionCellProps {
  listing: HostListing;
  onUpdate: () => void;
}

export function HostVersionCell({ listing, onUpdate }: HostVersionCellProps) {
  const { kind, said, update, name } = listing;

  function handleUpdate() {
    onUpdate();
  }

  if (kind instanceof LocalMachineKind) return <NoVersion words="The local machine runs the app's own host server" />;
  if (said === undefined) return <NoVersion words="Known once the app connects to it" />;
  const { version } = said;
  if (version === '') return <NoVersion words="Its host server was built by hand, without a version" />;
  if (!update) return <span className="text-small text-muted-foreground tabular-nums">{version}</span>;
  return (
    <span className="flex min-w-0 flex-col items-start">
      {version === undefined ? <NoVersion words="From before host servers had versions" /> : <span className="text-small text-foreground tabular-nums">{version}</span>}
      <button
        type="button"
        aria-label={`Update ${name} to ${update}`}
        onClick={handleUpdate}
        className="max-w-full cursor-pointer truncate rounded-sm text-caption text-link underline decoration-link-underline underline-offset-2 outline-none hover:text-link-hover focus-visible:outline-2 focus-visible:outline-ring"
      >
        Update to {update}
      </button>
    </span>
  );
}

// A dash where there's no version to show, with why for a tooltip and a screen reader
// (words).
interface NoVersionProps {
  words: string;
}

function NoVersion({ words }: NoVersionProps) {
  return (
    <span title={words} className="text-small text-passive">
      <span aria-hidden="true">–</span>
      <span className="sr-only">{words}</span>
    </span>
  );
}
