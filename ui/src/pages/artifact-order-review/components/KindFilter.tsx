import type { DemoArtifact } from '../lib/demoArtifact';

export type Kind = DemoArtifact['kind'] | 'all';

const KINDS: { kind: Kind; label: string }[] = [
  { kind: 'all', label: 'All' },
  { kind: 'preview', label: 'Previews' },
  { kind: 'pull_request', label: 'Pull requests' },
  { kind: 'commit', label: 'Commits' },
];

// The filter over option D's list: a button for each kind and one for all of them, with
// how many of artifacts it shows, the chosen one (chosen) filled in.
interface KindFilterProps {
  artifacts: DemoArtifact[];
  chosen: Kind;
  onChoose: (kind: Kind) => void;
}

export function KindFilter({ artifacts, chosen, onChoose }: KindFilterProps) {
  return (
    <div role="group" aria-label="Filter by kind" className="-ml-2 flex flex-wrap gap-0.5">
      {KINDS.map(({ kind, label }) => {
        const count = artifacts.filter((artifact) => kind === 'all' || artifact.kind === kind).length;

        function handleClick() {
          onChoose(kind);
        }

        return (
          <button
            key={kind}
            type="button"
            aria-pressed={chosen === kind}
            onClick={handleClick}
            className={[
              'flex h-6 cursor-pointer items-center gap-1 rounded-md px-2 text-small whitespace-nowrap focus-visible:outline-2 focus-visible:outline-ring',
              chosen === kind ? 'bg-interactive-active text-foreground' : 'text-muted-foreground hover:bg-interactive-hover',
            ].join(' ')}
          >
            {label}
            <span className="tabular-nums">{count}</span>
          </button>
        );
      })}
    </div>
  );
}
