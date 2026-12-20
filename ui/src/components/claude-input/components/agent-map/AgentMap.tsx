// The chat's map of its subagents, which the agents pill under the text box opens (see
// AgentsPill), as the Claude Code extension for VS Code draws its agent map, as the user
// asked. Our own code, written to work as the extension's map does, in the app's popup,
// with its colours and text styles.

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AgentDot } from '@/components/claude-input/components/AgentDot';
import type { AgentState } from '@/components/claude-input/subagents';
import type { Subagent } from '@/components/claude-input/lib/interfaces/Subagent';
import { Dialog } from '@/components/common/dialog/Dialog';
import type { TextStep, ThinkingStep } from '@/lib/bridge';
import { AgentTree } from './agentTree';
import type { AgentNode } from './lib/interfaces/AgentNode';
import { AgentCard } from './components/AgentCard';
import { SessionCard } from './components/SessionCard';
import { MapText } from './mapText';
import type { MapSession } from './lib/interfaces/MapSession';

// The card open over the map: the conversation's, or a subagent's, by its call's ID.
type Card = { kind: 'session' } | { kind: 'agent'; id: string };

// The chat's subagents (see Subagents.ofChat) as a tree, in a popup titled "Agent map",
// with how many there are and "click an agent for details" under the title: the
// conversation's row (session) on the left, the subagents Claude started to its right,
// and those a subagent started to that one's right, joined by hairlines (AgentMap.css),
// in the extension's order (see AgentTree.of). A row has its dot in the colour of its state
// (see AgentDot) and its name, and under them its figures: for a subagent how long it
// has worked and the tokens it has used, counting up each second while one works, and
// for the conversation how full its context window is.
//
// Clicking a row opens its card over the map (see AgentCard and SessionCard), whose back
// arrow, Escape or a click outside goes back to the map, and whose ✕ closes the map with
// it. The map scrolls when the tree
// is bigger than the popup, and the conversation's row stays in view as it scrolls up
// and down. runId is the claude run working now, which a subagent at work can be stopped
// in, and renderText draws a subagent's text and thinking in its transcript, as the
// conversation draws Claude's own.
interface AgentMapProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subagents: Subagent[];
  session: MapSession;
  runId: string | null;
  renderText: (step: TextStep | ThinkingStep) => ReactNode;
}

export function AgentMap({ open, onOpenChange, subagents, session, runId, renderText }: AgentMapProps) {
  // The card shown over the map, which stays while it closes, so it fades out whole, and
  // whether it's open.
  const [card, setCard] = useState<Card | null>(null);
  const [cardOpen, setCardOpen] = useState(false);
  // The row whose card is open, for focus to go back to when it closes.
  const openedFrom = useRef<HTMLButtonElement | null>(null);
  const tree = AgentTree.of(subagents);
  const working = session.working || subagents.some((subagent) => subagent.state === 'working');
  const now = useEachSecond(open && working);

  function openCard(next: Card, row: HTMLButtonElement) {
    openedFrom.current = row;
    setCard(next);
    setCardOpen(true);
  }

  // Closing the map closes its card too, so it opens on the map next time.
  function handleOpenChange(next: boolean) {
    if (!next) setCardOpen(false);
    onOpenChange(next);
  }

  const shown = card?.kind === 'agent' ? subagents.find((subagent) => subagent.call.id === card.id) : undefined;
  const count = subagents.length;
  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
      wide
      title="Agent map"
      description={`${count} ${count === 1 ? 'agent' : 'agents'} · click an agent for details`}
    >
      <div className="min-h-0 overflow-auto px-5 pt-1 pb-5 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <div className="agent-map-node">
          <MapRow
            main
            state={session.working ? 'working' : 'finished'}
            name={session.title}
            figures={MapText.contextText(session.context)}
            onSelect={(row) => openCard({ kind: 'session' }, row)}
          />
          {tree.length > 0 && (
            <div className="agent-map-children">
              {tree.map((node) => (
                <Branch key={node.subagent.call.id} node={node} now={now} onSelect={(subagent, row) => openCard({ kind: 'agent', id: subagent.call.id }, row)} />
              ))}
            </div>
          )}
        </div>
      </div>
      {card?.kind === 'session' && (
        <SessionCard
          open={cardOpen}
          session={session}
          subagents={subagents}
          returnFocusTo={openedFrom}
          onBack={() => setCardOpen(false)}
          onClose={() => handleOpenChange(false)}
        />
      )}
      {shown && (
        <AgentCard
          key={shown.call.id}
          open={cardOpen}
          subagent={shown}
          parent={subagents.find((each) => each.call.id === shown.parent)}
          now={now}
          runId={runId}
          renderText={renderText}
          returnFocusTo={openedFrom}
          onBack={() => setCardOpen(false)}
          onClose={() => handleOpenChange(false)}
        />
      )}
    </Dialog>
  );
}

// The time now (a Date.now() time), read again each second while on is set, for the
// times of subagents at work to count up, as the extension's do.
function useEachSecond(on: boolean) {
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!on) return;
    const timer = setInterval(() => setTick((tick) => tick + 1), 1000);
    return () => clearInterval(timer);
  }, [on]);
  return Date.now();
}

// A subagent in the map (node), with those it started to its right. onSelect opens its
// card, or one of theirs, given the row clicked.
interface BranchProps {
  node: AgentNode;
  now: number;
  onSelect: (subagent: Subagent, row: HTMLButtonElement) => void;
}

function Branch({ node, now, onSelect }: BranchProps) {
  const { subagent, children } = node;
  return (
    <div className="agent-map-child">
      <div className="agent-map-node">
        <MapRow state={subagent.state} name={MapText.agentName(subagent)} figures={MapText.agentFigures(subagent, now)} onSelect={(row) => onSelect(subagent, row)} />
        {children.length > 0 && (
          <div className="agent-map-children">
            {children.map((child) => (
              <Branch key={child.subagent.call.id} node={child} now={now} onSelect={onSelect} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// A row of the map, a button that opens its card through onSelect: its dot in the colour
// of its state, 6px before its name, in the 13px of a name on a card, medium, and under
// them, 2px down, its figures in the grey's 11px, in line with the name. Each is a 220px
// box with a hairline edge and 6px corners, 10px in at the sides and 6px at the top and
// bottom, as the extension's are, if narrower, as our popup is; a name too long for it
// ends in an ellipsis, and shows whole when pointed at. The conversation's row (main) is
// 240px, its name semibold, as the extension sets it apart, and it stays in view as the
// map scrolls up and down, on the popup's white.
//
// While pointed at, a soft grey fills it; keyboard focus shows a 2px grey outline 2px
// out, as the popup's buttons do.
interface MapRowProps {
  state: AgentState;
  name: string;
  figures: string;
  main?: boolean;
  onSelect: (row: HTMLButtonElement) => void;
}

function MapRow({ state, name, figures, main = false, onSelect }: MapRowProps) {
  return (
    <button
      type="button"
      title={name}
      onClick={(event) => onSelect(event.currentTarget)}
      className={[
        'isolate flex shrink-0 cursor-pointer flex-col gap-0.5 rounded-md border border-border px-2.5 py-1.5 text-left outline-none before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-opacity before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:before:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:before:bg-interactive-active active:before:opacity-100 motion-reduce:before:transition-none',
        main ? 'agent-map-main sticky top-0 bottom-0 z-[1] w-60 bg-popover' : 'relative w-[220px]',
      ].join(' ')}
    >
      <span className="flex min-w-0 items-center gap-1.5">
        <AgentDot state={state} />
        <span className={`truncate text-control text-foreground ${main ? 'font-semibold' : 'font-medium'}`}>{name}</span>
      </span>
      {figures && <span className="truncate pl-3.5 text-caption text-muted-foreground tabular-nums">{figures}</span>}
    </button>
  );
}
