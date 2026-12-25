import { DemoHostList } from '../lib/demoHostList';
import type { HostMarkProps } from '../lib/interfaces/HostMarkProps';

// Option C's Version column: the version of each host's host server, grey when it's the
// latest, and under one that isn't, a link that opens its update. The local machine runs
// the app's own, and one too old to connect to can't say which it runs.
export function VersionCell({ host, onUpdate }: HostMarkProps) {
  const update = DemoHostList.updateOf(host);

  function handleUpdate() {
    onUpdate();
  }

  if (host.kind === 'local') return <Unknown words="The local machine runs the app's own host server" />;
  if (update === 'needed') return <Unknown words="Too old for the app to connect to" />;
  if (update === 'none') return <span className="text-small text-muted-foreground tabular-nums">{host.version}</span>;
  return (
    <span className="flex min-w-0 flex-col items-start">
      <span className="text-small text-foreground tabular-nums">{host.version}</span>
      <button
        type="button"
        aria-label={`Update ${host.name} to ${DemoHostList.LATEST}`}
        onClick={handleUpdate}
        className="max-w-full cursor-pointer truncate rounded-sm text-caption text-link underline decoration-link-underline underline-offset-2 outline-none hover:text-link-hover focus-visible:outline-2 focus-visible:outline-ring"
      >
        Update to {DemoHostList.LATEST}
      </button>
    </span>
  );
}

// A dash where there's no version to show, with why for a tooltip and a screen reader
// (words).
interface UnknownProps {
  words: string;
}

function Unknown({ words }: UnknownProps) {
  return (
    <span title={words} className="text-small text-passive">
      <span aria-hidden="true">–</span>
      <span className="sr-only">{words}</span>
    </span>
  );
}
