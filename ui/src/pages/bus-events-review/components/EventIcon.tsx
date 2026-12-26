import { DangerTriangle, GitCommit, GitPullRequest, Lightning, Power, QuestionCircle, Spinner } from '@mynaui/icons-react';
import type { DemoEvent } from '../lib/interfaces/DemoEvent';

// The icon of each state of a session: the sidebar's indicators for the same thing, holding still,
// and one for a claude that has exited, which the sidebar has none for. Idle has the sidebar's dot.
const STATES: Record<string, { Icon: typeof Spinner; colour: string }> = {
  running: { Icon: Spinner, colour: 'text-working' },
  requires_action: { Icon: QuestionCircle, colour: 'text-needs-input' },
  exited: { Icon: Power, colour: 'text-muted-foreground' },
};

// The icon of each type of event that isn't a session's state.
const TYPES: Record<string, { Icon: typeof Spinner; colour: string }> = {
  ProcessEventLostEvent: { Icon: DangerTriangle, colour: 'text-warning' },
  CommitStatusChangedEvent: { Icon: GitCommit, colour: 'text-muted-foreground' },
  PullRequestStatusChangedEvent: { Icon: GitPullRequest, colour: 'text-muted-foreground' },
};

// An event's icon, at the start of its row: 14px, by the state its session went to, or by its
// type. One whose type the app doesn't know has a lightning bolt. The words after it say the same,
// so screen readers skip it.
interface EventIconProps {
  event: DemoEvent;
}

export function EventIcon({ event }: EventIconProps) {
  if (event.details.state === 'idle') {
    return (
      <span aria-hidden="true" className="grid size-3.5 shrink-0 place-items-center">
        <span className="size-1.5 rounded-full bg-status-quiet" />
      </span>
    );
  }
  const { Icon, colour } = STATES[String(event.details.state)] ?? TYPES[event.type] ?? { Icon: Lightning, colour: 'text-muted-foreground' };
  return <Icon size={14} aria-hidden="true" className={`shrink-0 ${colour}`} />;
}
