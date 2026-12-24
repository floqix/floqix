// The conversation's card, over the chat's map of its subagents (see AgentMap), as the
// Claude Code extension for VS Code draws its session's card, as the user asked. Our own
// code, written to work as the extension's card does, in the app's dialog, with its
// colours and text styles.

import type { RefObject } from 'react';
import { AgentDot } from '@/components/claude-input/components/AgentDot';
import type { MapSession } from '@/components/claude-input/components/agent-map/lib/interfaces/MapSession';
import { MapText } from '@/components/claude-input/components/agent-map/mapText';
import { Subagents, type AgentState } from '@/components/claude-input/subagents';
import type { Subagent } from '@/components/claude-input/lib/interfaces/Subagent';
import { Dialog } from '@/components/common/dialog/Dialog';

// The states the card counts, in the extension's order.
const STATES: AgentState[] = ['working', 'finished', 'failed', 'stopped'];

// The conversation (session) in a dialog over the map, titled with its dot and title,
// with whether Claude is working on it and how full its context window is under them in
// the grey, such as "Working · 20.0k tokens in context". Under that, how many subagents
// it has started, and how many of them are in each state, such as "2 working", in the
// grey. The back arrow, Escape or a click outside goes back to the map (onBack), and
// focus to its row there (returnFocusTo); the ✕ closes the map with it (onClose).
interface SessionCardProps {
  open: boolean;
  session: MapSession;
  subagents: Subagent[];
  returnFocusTo: RefObject<HTMLElement | null>;
  onBack: () => void;
  onClose: () => void;
}

export function SessionCard({ open, session, subagents, returnFocusTo, onBack, onClose }: SessionCardProps) {
  const count = subagents.length;
  const counts = STATES.map((state) => ({ state, count: subagents.filter((subagent) => subagent.state === state).length }));

  function handleOpenChange(next: boolean) {
    if (!next) onBack();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
      back
      onCloseBoth={onClose}
      returnFocusTo={returnFocusTo}
      title={
        <span className="flex min-w-0 items-center gap-2">
          <AgentDot state={session.working ? 'working' : 'finished'} />
          <span className="truncate">{session.title}</span>
        </span>
      }
      description={[session.working ? 'Working' : 'Idle', MapText.contextText(session.context)].filter(Boolean).join(' · ')}
    >
      <div className="px-5 pb-5">
        <p className="text-control text-foreground">
          {count} {count === 1 ? 'agent' : 'agents'}
        </p>
        {counts.map(({ state, count: inState }) =>
          inState > 0 ? (
            <p key={state} className="text-small text-muted-foreground">
              {inState} {Subagents.STATE_LABELS[state].toLowerCase()}
            </p>
          ) : null,
        )}
      </div>
    </Dialog>
  );
}
