import { useRef, useState } from 'react';
import { ChevronRight } from '@mynaui/icons-react';
import { MapText } from '@/components/claude-input/components/agent-map/mapText';
import { CommandCard } from '@/components/claude-input/components/command-card/CommandCard';
import { CommandMark } from '@/components/claude-input/components/CommandMark';
import { BackgroundCommands, type BackgroundCommandCall } from '@/components/claude-input/lib/backgroundCommands';
import { EachSecond } from '@/components/claude-input/lib/eachSecond';
import { Dialog } from '@/components/common/dialog/Dialog';

// Where a command comes in the list: those running first, then those that failed, then
// the rest, as the agent map orders its subagents.
const ORDER: Record<BackgroundCommandCall['background']['state'], number> = { running: 0, failed: 1, finished: 2, stopped: 2 };

// The commands the chat has run in the background (commands), in a popup titled
// "Background commands", which the commands pill under the text box opens (see
// CommandsPill), as the agents pill opens the agent map: how many there are and "click
// one for its output" under the title, then a row for each, those running first, then
// those that failed, then the rest, the last to end first. A row has the command's mark
// (see CommandMark) and the description Claude gave it, with its state and how long it
// has run at its right, counting up each second while it runs, and under them its
// command line, with who started it when a subagent did (startedBy), and while it runs,
// the last line it printed. Clicking a row opens its card over the popup (see
// CommandCard), with its output and Stop command, from the tab's claude (tabId); the
// card's back arrow, Escape or a click outside goes back to the list, and its ✕ closes
// both.
interface CommandsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  commands: BackgroundCommandCall[];
  startedBy: (command: BackgroundCommandCall) => string | undefined;
  tabId: number;
}

export function CommandsDialog({ open, onOpenChange, commands, startedBy, tabId }: CommandsDialogProps) {
  // The command whose card is open, which stays while the card closes, so it fades out
  // whole, and whether it's open.
  const [cardId, setCardId] = useState<string | null>(null);
  const [cardOpen, setCardOpen] = useState(false);
  // The row whose card is open, for focus to go back to when it closes.
  const openedFrom = useRef<HTMLButtonElement | null>(null);
  const now = EachSecond.useEachSecond(open && commands.some((command) => command.background.state === 'running'));
  const sorted = [...commands].sort((a, b) => ORDER[a.background.state] - ORDER[b.background.state] || order(a, b));
  const card = commands.find((command) => command.id === cardId);
  const count = commands.length;

  function openCard(id: string, row: HTMLButtonElement) {
    openedFrom.current = row;
    setCardId(id);
    setCardOpen(true);
  }

  // Closing the popup closes its card too, so it opens on the list next time.
  function handleOpenChange(next: boolean) {
    if (!next) setCardOpen(false);
    onOpenChange(next);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
      title="Background commands"
      description={`${count} ${count === 1 ? 'command' : 'commands'} · click one for its output`}
    >
      <ul className="flex min-h-0 flex-col gap-2 overflow-y-auto px-5 pt-1 pb-5 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        {sorted.map((command) => (
          <li key={command.id}>
            <CommandRow command={command} startedBy={startedBy(command)} now={now} onSelect={(row) => openCard(command.id, row)} />
          </li>
        ))}
      </ul>
      {card && (
        <CommandCard
          key={card.id}
          open={cardOpen}
          command={card}
          startedBy={startedBy(card)}
          tabId={tabId}
          back
          returnFocusTo={openedFrom}
          onBack={() => setCardOpen(false)}
          onClose={() => handleOpenChange(false)}
        />
      )}
    </Dialog>
  );
}

// Of two commands in the same place in the list, which comes first: of those running,
// the first started; of the rest, the last to end.
function order(a: BackgroundCommandCall, b: BackgroundCommandCall) {
  if (a.background.state === 'running') return a.background.startedAt - b.background.startedAt;
  return (b.background.endedAt ?? 0) - (a.background.endedAt ?? 0);
}

// A command's row in the list, a button that opens its card through onSelect: its mark,
// 6px before its name, in the 13px of a name on a card, medium, with its state and time
// in the grey's 11px at the right, as of now (a Date.now() time), and an arrow; under
// them, in line with the name, its command line in mono and who started it when a
// subagent did (startedBy), and while it runs, the last line it printed in mono, in the
// chat's lighter grey. Each is a box with a hairline edge and 6px corners, 10px in at the
// sides and 6px at the top and bottom, as the agent map's rows are, but as wide as the
// popup; words too long for it end in an ellipsis. While pointed at, a soft grey fills
// it; keyboard focus shows a 2px grey outline 2px out.
interface CommandRowProps {
  command: BackgroundCommandCall;
  startedBy: string | undefined;
  now: number;
  onSelect: (row: HTMLButtonElement) => void;
}

function CommandRow({ command, startedBy, now, onSelect }: CommandRowProps) {
  const { background } = command;
  const ran = BackgroundCommands.ranFor(background, now);
  const line = BackgroundCommands.commandLine(command);
  const last = background.state === 'running' ? background.lastLine : undefined;

  return (
    <button
      type="button"
      onClick={(event) => onSelect(event.currentTarget)}
      className="isolate relative flex w-full cursor-pointer items-center gap-2 rounded-md border border-border px-2.5 py-1.5 text-left outline-none before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-opacity before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:before:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:before:bg-interactive-active active:before:opacity-100 motion-reduce:before:transition-none"
    >
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex min-w-0 items-center gap-1.5">
          <CommandMark state={background.state} />
          <span className="min-w-0 flex-1 truncate text-control font-medium text-foreground">{BackgroundCommands.nameOf(command)}</span>
          <span className="shrink-0 text-caption text-muted-foreground tabular-nums">
            {BackgroundCommands.stateText(background)}
            {ran === undefined ? '' : ` · ${MapText.duration(ran)}`}
          </span>
        </span>
        {(line || startedBy) && (
          <span className="truncate pl-3.5 text-caption text-muted-foreground">
            {line && <span className="font-mono">{line}</span>}
            {line && startedBy ? ' · ' : ''}
            {startedBy && `started by ${startedBy}`}
          </span>
        )}
        {last && <span className="truncate pl-3.5 font-mono text-caption text-chat-passive">{last}</span>}
      </span>
      <ChevronRight size={12} stroke={2} aria-hidden="true" className="shrink-0 text-muted-foreground" />
    </button>
  );
}
