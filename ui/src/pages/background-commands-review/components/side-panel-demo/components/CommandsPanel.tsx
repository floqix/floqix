import { useEffect, useRef, useState } from 'react';
import { StopCircle, X } from '@mynaui/icons-react';
import { MapText } from '@/components/claude-input/components/agent-map/mapText';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { IconButton } from '@/components/common/IconButton';
import { BackgroundDemo } from '../../../lib/backgroundDemo';
import type { DemoCommand } from '../../../lib/interfaces/DemoCommand';
import { CommandMark } from '../../CommandMark';
import { OutputTail } from '../../OutputTail';

// The chat's side panel (see ChatSidePanel) open on its commands in the background, as
// the app's side panels draw a page's details (see SidePanel): "Background commands" in
// 15px semibold with how many run under it in the grey, and its ✕ (onClose). Under them a
// part for each command, the first started first: a row with its fold arrow, its mark and
// the description Claude gave it, its state and time at the right, and while it runs a
// stop button (onStop); and under the row, unless folded, who started it and the end of
// what it printed, following as it prints (see OutputTail). Those running, and one that
// failed, start open, and the rest folded. A command opened from the conversation
// (focus) opens and comes into view.
interface CommandsPanelProps {
  commands: DemoCommand[];
  focus: { id: string; at: number } | null;
  onStop: (id: string) => void;
  onClose: () => void;
}

export function CommandsPanel({ commands, focus, onStop, onClose }: CommandsPanelProps) {
  // The parts you've folded or opened yourself, which keep as you left them.
  const [chosen, setChosen] = useState<ReadonlyMap<string, boolean>>(new Map());
  const parts = useRef(new Map<string, HTMLElement>());
  const running = BackgroundDemo.running(commands);

  useEffect(() => {
    if (!focus) return;
    setChosen((map) => new Map(map).set(focus.id, true));
    parts.current.get(focus.id)?.scrollIntoView({ block: 'nearest' });
  }, [focus]);

  function isOpen(command: DemoCommand) {
    return chosen.get(command.id) ?? (command.state === 'running' || command.state === 'failed');
  }

  function handleClose() {
    onClose();
  }

  return (
    <aside aria-label="Background commands" className="flex h-full w-[340px] shrink-0 flex-col border-l border-border bg-background">
      <header className="flex items-start gap-2 p-4 pb-3">
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-subtitle text-foreground">Background commands</h2>
          <p className="truncate text-small text-muted-foreground">
            {running} of {commands.length} running
          </p>
        </div>
        <IconButton label="Close" tooltip="Close" onClick={handleClose}>
          <X size={16} aria-hidden="true" />
        </IconButton>
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        {commands.map((command) => (
          <section
            key={command.id}
            ref={(element) => {
              if (element) parts.current.set(command.id, element);
              else parts.current.delete(command.id);
            }}
            className="flex flex-col gap-2"
          >
            <PartRow
              command={command}
              open={isOpen(command)}
              onToggle={() => setChosen((map) => new Map(map).set(command.id, !isOpen(command)))}
              onStop={() => onStop(command.id)}
            />
            {isOpen(command) && (
              <>
                <p className="pl-[34px] text-caption text-muted-foreground">Started by {command.startedBy ?? 'the main agent'}</p>
                <OutputTail command={command} />
              </>
            )}
          </section>
        ))}
      </div>
    </aside>
  );
}

// A command's row in the panel: a button that folds or opens its part (onToggle), with
// the fold arrow, the command's mark and its description, in 13px medium, its state and
// time in the grey's 11px at the right, and while it runs, a quiet stop button (onStop).
interface PartRowProps {
  command: DemoCommand;
  open: boolean;
  onToggle: () => void;
  onStop: () => void;
}

function PartRow({ command, open, onToggle, onStop }: PartRowProps) {
  function handleToggle() {
    onToggle();
  }

  function handleStop() {
    onStop();
  }

  return (
    <div className="flex min-w-0 items-center gap-1">
      <button
        type="button"
        aria-expanded={open}
        onClick={handleToggle}
        className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 rounded-sm text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <CollapseChevron open={open} tone="muted" />
        <CommandMark state={command.state} />
        <span className="min-w-0 flex-1 truncate text-control font-medium text-foreground">{command.description}</span>
        <span className="shrink-0 text-caption text-muted-foreground tabular-nums">
          {BackgroundDemo.stateText(command)} · {MapText.duration(command.ranMs)}
        </span>
      </button>
      {command.state === 'running' ? (
        <IconButton label="Stop command" tooltip="Stop command" onClick={handleStop}>
          <StopCircle size={14} aria-hidden="true" />
        </IconButton>
      ) : (
        <span aria-hidden="true" className="size-6 shrink-0" />
      )}
    </div>
  );
}
