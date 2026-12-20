import { MapText } from '@/components/claude-input/components/agent-map/mapText';
import { Dialog } from '@/components/common/dialog/Dialog';
import { BackgroundDemo } from '../../../lib/backgroundDemo';
import type { DemoCommand } from '../../../lib/interfaces/DemoCommand';
import { CommandMark } from '../../CommandMark';

// Where a command comes in the list: those running first, then those that failed, then
// the rest, as the agent map orders its subagents.
const ORDER = { running: 0, failed: 1, finished: 2, stopped: 2 };

// The chat's commands in the background, in a popup titled "Background commands", as
// the agents pill opens the agent map: how many there are and "click one for its output"
// under the title, then a row for each, running first. A row has the command's mark and
// the description Claude gave it, in the 13px of a name on a card, medium, with its state
// and time at its right, and under them the command line in mono and, while it runs, the
// last line it printed, both in the grey's 11px. A row too narrow for its words ends them
// in an ellipsis. Clicking a row opens its card over the popup (onSelect).
interface CommandsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  commands: DemoCommand[];
  onSelect: (id: string) => void;
}

export function CommandsDialog({ open, onOpenChange, commands, onSelect }: CommandsDialogProps) {
  const sorted = [...commands].sort((a, b) => ORDER[a.state] - ORDER[b.state]);
  const count = commands.length;

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Background commands"
      description={`${count} ${count === 1 ? 'command' : 'commands'} · click one for its output`}
    >
      <ul className="flex min-h-0 flex-col gap-2 overflow-y-auto px-5 pt-1 pb-5 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        {sorted.map((command) => (
          <li key={command.id}>
            <CommandRow command={command} onSelect={() => onSelect(command.id)} />
          </li>
        ))}
      </ul>
    </Dialog>
  );
}

// A command's row in the list, a button that opens its card through onSelect: a hairline
// box with 6px corners, 10px in at the sides and 6px at the top and bottom, as the agent
// map's rows are, but as wide as the popup. While pointed at, a soft grey fills it; keyboard
// focus shows a 2px grey outline 2px out.
interface CommandRowProps {
  command: DemoCommand;
  onSelect: () => void;
}

function CommandRow({ command, onSelect }: CommandRowProps) {
  const last = command.state === 'running' ? BackgroundDemo.lastLine(command) : undefined;

  function handleClick() {
    onSelect();
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="isolate relative flex w-full cursor-pointer flex-col gap-0.5 rounded-md border border-border px-2.5 py-1.5 text-left outline-none before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-opacity before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:before:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:before:bg-interactive-active active:before:opacity-100 motion-reduce:before:transition-none"
    >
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
      {last ? <span className="truncate pl-[18px] font-mono text-caption text-chat-passive">{last}</span> : null}
    </button>
  );
}
