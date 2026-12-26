import { StatusIndicator } from '@/components/status-indicator/StatusIndicator';
import { SessionStates } from '@/lib/sessionStates';
import { SessionWords } from '@/lib/sessionWords';
import type { DemoSessions } from '../lib/demoSessions';
import type { ProjectListing } from '../lib/interfaces/ProjectListing';
import { ProjectListings } from '../lib/projectListings';

// The session you were last in there (listing), by name, a button that opens its chat, after the
// indicator the sidebar has for what Claude is doing in it, which pointing at the name says in
// words, and before how many more sessions the project has, such as +2. While the app can't reach
// the project's host, it has no indicator, as the app can't tell then, but keeps its room, so every
// name starts at the same place. In a column of its own, where it may take two lines (lines), a
// name with less than 10rem goes on two, and a project with no session says None. On the one line
// under the project's name, it's truncated, and says No sessions yet, as no header says of what.
interface LatestSessionProps {
  demo: DemoSessions;
  listing: ProjectListing;
  lines: 1 | 2;
}

export function LatestSession({ demo, listing, lines }: LatestSessionProps) {
  const { host, sessions } = listing;
  const latest = ProjectListings.latest(sessions);
  if (!latest) return <span className="block text-small text-passive">{lines === 2 ? 'None' : 'No sessions yet'}</span>;

  const { id, title } = latest;
  const more = sessions.length - 1;
  const words = host?.offline ? `As the app last had it, before ${host.name} went offline` : SessionWords.of(latest);

  function handleClick() {
    demo.selectTab(id);
  }

  return (
    <span className="@container block">
      <span className="-ml-1 flex min-w-0 items-center">
        {/* As tall as a line of the name, as the hourglass's hit target is as tall as a sidebar's row. */}
        <span className="flex h-4 w-5 shrink-0 items-center">
          {!host?.offline && <StatusIndicator state={SessionStates.of(latest)} positionInLine={demo.positionInLineOf(latest)} />}
        </span>
        <button
          type="button"
          title={`${title}\n${words}`}
          onClick={handleClick}
          className={[
            'min-w-0 cursor-pointer text-left text-small text-foreground decoration-link-underline underline-offset-2 outline-none hover:underline focus-visible:underline',
            lines === 2 ? '@min-[10rem]:truncate @max-[10rem]:line-clamp-2' : 'truncate',
          ].join(' ')}
        >
          {title}
        </button>
        {more > 0 && (
          <span title={`${more} more ${more === 1 ? 'session' : 'sessions'}`} className="ml-1.5 shrink-0 text-small text-passive tabular-nums">
            +{more}
          </span>
        )}
      </span>
    </span>
  );
}
