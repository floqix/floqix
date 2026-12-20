import { useRef, useState, type ReactNode } from 'react';
import { ChevronRight } from '@mynaui/icons-react';
import { AgentDot } from '@/components/claude-input/components/AgentDot';
import { AgentCard } from '@/components/claude-input/components/agent-map/components/AgentCard';
import { MapText } from '@/components/claude-input/components/agent-map/mapText';
import type { Subagent } from '@/components/claude-input/lib/interfaces/Subagent';
import { Dialog } from '@/components/common/dialog/Dialog';
import type { TextStep, ThinkingStep } from '@/lib/bridge';
import { BackgroundDemo } from '../../../lib/backgroundDemo';
import type { DemoCommand } from '../../../lib/interfaces/DemoCommand';
import { CommandCard } from '../../CommandCard';
import { CommandMark } from '../../CommandMark';

// Where a command comes in the list: those running first, then those that failed, then
// the rest, as the agent map orders its subagents.
const ORDER = { running: 0, failed: 1, finished: 2, stopped: 2 };

// The card open over the map: the subagent's, or a command's, by its ID.
type Card = { kind: 'agent' } | { kind: 'command'; id: string };

// The chat's agent map with its commands in it, as the Claude Code extension for VS Code
// lists its background tasks: the tree of the conversation and its subagents as the agent
// map draws it (see AgentMap), and under it, past a hairline, "3 background commands" and
// a row for each, running first. A row has the command's filled terminal (see
// CommandMark) and its description, in the 13px of a name, medium, with its state and
// time at its right and an arrow, and under them its command line in mono, with who
// started it when a subagent did. Clicking a row opens its card over the map: the
// subagent's (AgentCard), or the command's (CommandCard), with its output and Stop
// command.
interface BackgroundMapProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subagent: Subagent;
  commands: DemoCommand[];
  renderText: (step: TextStep | ThinkingStep) => ReactNode;
  onStop: (id: string) => void;
}

export function BackgroundMap({ open, onOpenChange, subagent, commands, renderText, onStop }: BackgroundMapProps) {
  const [card, setCard] = useState<Card | null>(null);
  const [cardOpen, setCardOpen] = useState(false);
  const openedFrom = useRef<HTMLButtonElement | null>(null);
  const now = Date.now();
  const sorted = [...commands].sort((a, b) => ORDER[a.state] - ORDER[b.state]);
  const shownCommand = card?.kind === 'command' ? commands.find((command) => command.id === card.id) : undefined;
  const count = `${commands.length} background ${commands.length === 1 ? 'command' : 'commands'}`;

  function openCard(next: Card, row: HTMLButtonElement) {
    openedFrom.current = row;
    setCard(next);
    setCardOpen(true);
  }

  function handleOpenChange(next: boolean) {
    if (!next) setCardOpen(false);
    onOpenChange(next);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
      wide
      title="Agent map"
      description={`1 agent · ${count} · click one for details`}
    >
      <div className="min-h-0 overflow-auto px-5 pt-1 pb-5 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <div className="flex items-center">
          <MapRow main mark={<AgentDot state="finished" />} name="Get the recipe page working again" figures="46.2k tokens in context" />
          <div className="relative ml-8 before:absolute before:top-1/2 before:-left-8 before:h-px before:w-8 before:bg-border">
            <MapRow
              mark={<AgentDot state={subagent.state} />}
              name={MapText.agentName(subagent)}
              figures={MapText.agentFigures(subagent, now)}
              onSelect={(row) => openCard({ kind: 'agent' }, row)}
            />
          </div>
        </div>
        {commands.length > 0 && (
          <section aria-label={count} className="mt-4 border-t border-border pt-3">
            <h3 className="text-small font-medium text-muted-foreground">{count}</h3>
            <ul className="mt-2 flex flex-col gap-0.5">
              {sorted.map((command) => (
                <li key={command.id}>
                  <CommandRow command={command} onSelect={(row) => openCard({ kind: 'command', id: command.id }, row)} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      {card?.kind === 'agent' && (
        <AgentCard
          open={cardOpen}
          subagent={subagent}
          parent={undefined}
          now={now}
          runId={null}
          renderText={renderText}
          returnFocusTo={openedFrom}
          onBack={() => setCardOpen(false)}
          onClose={() => handleOpenChange(false)}
        />
      )}
      {shownCommand && (
        <CommandCard
          key={shownCommand.id}
          open={cardOpen}
          command={shownCommand}
          onStop={() => onStop(shownCommand.id)}
          onBack={() => setCardOpen(false)}
          returnFocusTo={openedFrom}
        />
      )}
    </Dialog>
  );
}

// A command's row in the list under the tree, a button that opens its card through
// onSelect, 8px in at the sides and 6px at the top and bottom, with 6px corners: its
// mark, its description and, at the right, its state and time and an arrow; under them
// its command line in mono, and who started it when a subagent did, in the grey's 11px.
// While pointed at, a soft grey fills it; keyboard focus shows a 2px grey outline 2px out.
interface CommandRowProps {
  command: DemoCommand;
  onSelect: (row: HTMLButtonElement) => void;
}

function CommandRow({ command, onSelect }: CommandRowProps) {
  return (
    <button
      type="button"
      onClick={(event) => onSelect(event.currentTarget)}
      className="isolate relative flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left outline-none before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-opacity before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:before:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:before:bg-interactive-active active:before:opacity-100 motion-reduce:before:transition-none"
    >
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex min-w-0 items-center gap-1.5">
          <CommandMark state={command.state} />
          <span className="min-w-0 flex-1 truncate text-control font-medium text-foreground">{command.description}</span>
          <span className="shrink-0 text-caption text-muted-foreground tabular-nums">
            {BackgroundDemo.stateText(command)} · {MapText.duration(command.ranMs)}
          </span>
        </span>
        <span className="truncate pl-[18px] font-mono text-caption text-muted-foreground">
          {command.command}
          {command.startedBy ? <span className="font-sans"> · started by {command.startedBy}</span> : null}
        </span>
      </span>
      <ChevronRight size={12} stroke={2} aria-hidden="true" className="shrink-0 text-muted-foreground" />
    </button>
  );
}

// A row of the agent map, as it draws one: its mark before its name, in the 13px of a
// name on a card, medium, and under them its figures in the grey's 11px, in line with the
// name; a 220px box with a hairline edge and 6px corners, or 240px for the conversation's
// row (main), whose name is semibold. One that opens a card (onSelect) is a button, filled
// with a soft grey while pointed at, with a 2px grey outline 2px out for keyboard focus.
interface MapRowProps {
  mark: ReactNode;
  name: string;
  figures: string;
  main?: boolean;
  onSelect?: (row: HTMLButtonElement) => void;
}

function MapRow({ mark, name, figures, main = false, onSelect }: MapRowProps) {
  const inner = (
    <>
      <span className="flex min-w-0 items-center gap-1.5">
        {mark}
        <span className={`truncate text-control text-foreground ${main ? 'font-semibold' : 'font-medium'}`}>{name}</span>
      </span>
      {figures && <span className="truncate pl-3.5 text-caption text-muted-foreground tabular-nums">{figures}</span>}
    </>
  );
  const box = ['flex shrink-0 flex-col gap-0.5 rounded-md border border-border px-2.5 py-1.5 text-left', main ? 'w-60' : 'w-[220px]'].join(' ');
  if (!onSelect) return <div className={box}>{inner}</div>;
  return (
    <button
      type="button"
      title={name}
      onClick={(event) => onSelect(event.currentTarget)}
      className={[
        box,
        'isolate relative cursor-pointer outline-none before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-opacity before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:before:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:before:bg-interactive-active active:before:opacity-100 motion-reduce:before:transition-none',
      ].join(' ')}
    >
      {inner}
    </button>
  );
}
