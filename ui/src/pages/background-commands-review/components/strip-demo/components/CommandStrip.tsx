import { useState } from 'react';
import { StopCircle, X } from '@mynaui/icons-react';
import { MapText } from '@/components/claude-input/components/agent-map/mapText';
import { IconButton } from '@/components/common/IconButton';
import { BackgroundDemo } from '../../../lib/backgroundDemo';
import type { DemoCommand } from '../../../lib/interfaces/DemoCommand';
import { CommandMark } from '../../CommandMark';
import { OutputTail } from '../../OutputTail';

// A strip just above the text box with a row for each command in the background, while
// there's one to show: a white card with a hairline edge and 12px corners. A row has the
// command's mark, the description Claude gave it in 12px medium, then the last line it
// printed in mono, or how it ended, in the chat's grey 11px, its time at the right, and a
// quiet stop button while it runs, or a ✕ that clears it once it has ended. Clicking a
// row opens the end of what the command printed under it (see OutputTail), and again
// folds it. A command opened from the conversation (open) opens there.
interface CommandStripProps {
  commands: DemoCommand[];
  open: string | null;
  onOpenChange: (id: string | null) => void;
  onStop: (id: string) => void;
}

export function CommandStrip({ commands, open, onOpenChange, onStop }: CommandStripProps) {
  // The commands you've cleared from the strip. One opened from the conversation comes
  // back.
  const [cleared, setCleared] = useState<ReadonlySet<string>>(new Set());
  const shown = commands.filter((command) => !cleared.has(command.id) || command.id === open);
  if (shown.length === 0) return null;

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-border bg-card px-1 py-1">
      {shown.map((command) => (
        <div key={command.id} className="flex flex-col">
          <StripRow
            command={command}
            open={open === command.id}
            onToggle={() => onOpenChange(open === command.id ? null : command.id)}
            onStop={() => onStop(command.id)}
            onClear={() => setCleared((set) => new Set(set).add(command.id))}
          />
          {open === command.id && (
            <div className="px-2 pt-1 pb-2">
              <OutputTail command={command} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// A command's row in the strip, 28px tall: a button that opens or folds its output
// (onToggle), and beside it the stop button while it runs (onStop), or the ✕ that clears
// it once it has ended (onClear). While pointed at, a soft grey fills the row.
interface StripRowProps {
  command: DemoCommand;
  open: boolean;
  onToggle: () => void;
  onStop: () => void;
  onClear: () => void;
}

function StripRow({ command, open, onToggle, onStop, onClear }: StripRowProps) {
  const running = command.state === 'running';
  const last = BackgroundDemo.lastLine(command);
  const detail = running ? last : `${BackgroundDemo.stateText(command)} after ${MapText.duration(command.ranMs)}`;

  function handleToggle() {
    onToggle();
  }

  function handleStop() {
    onStop();
  }

  function handleClear() {
    onClear();
  }

  return (
    <div className="flex h-7 min-w-0 items-center gap-1 rounded-lg pr-0.5 transition-colors duration-150 hover:bg-interactive-hover motion-reduce:transition-none">
      <button
        type="button"
        aria-expanded={open}
        onClick={handleToggle}
        className="flex h-full min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-lg pl-2 text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <CommandMark state={command.state} />
        <span className="max-w-[45%] shrink-0 truncate text-small font-medium text-foreground">{command.description}</span>
        {detail ? <span className={`min-w-0 flex-1 truncate text-caption text-chat-muted ${running ? 'font-mono' : ''}`}>{detail}</span> : <span className="flex-1" />}
        <span className="shrink-0 text-caption text-chat-muted tabular-nums">{running ? MapText.duration(command.ranMs) : ''}</span>
      </button>
      {running ? (
        <IconButton label="Stop command" tooltip="Stop command" onClick={handleStop}>
          <StopCircle size={14} aria-hidden="true" />
        </IconButton>
      ) : (
        <IconButton label="Clear" tooltip="Clear" onClick={handleClear}>
          <X size={14} aria-hidden="true" />
        </IconButton>
      )}
    </div>
  );
}
