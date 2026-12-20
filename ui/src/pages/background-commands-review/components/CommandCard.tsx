import { useState, type RefObject } from 'react';
import { MapText } from '@/components/claude-input/components/agent-map/mapText';
import { DIALOG_BUTTONS, Dialog } from '@/components/common/dialog/Dialog';
import { BackgroundDemo } from '../lib/backgroundDemo';
import type { DemoCommand } from '../lib/interfaces/DemoCommand';
import { CommandMark } from './CommandMark';
import { OutputTail } from './OutputTail';

// A command's card, over the list or map it was opened from, as a subagent's card opens
// over the agent map (see AgentCard): titled with its mark and the description Claude
// gave it; under the title, in the grey, its state and how long it has run, "Running ·
// 1m 12s" or "Exited 1 · 13s", and who started it, "Started by the main agent" or by the
// subagent that did. Then the end of what it printed, following as it prints (see
// OutputTail), and at the bottom "Copy command" and, while it runs, "Stop command", in
// the popup's red, as "Stop agent" is. The back arrow, Escape or a click outside goes back
// (onBack), and focus to where it was opened from (returnFocusTo).
interface CommandCardProps {
  open: boolean;
  command: DemoCommand;
  onStop: () => void;
  onBack: () => void;
  returnFocusTo?: RefObject<HTMLElement | null>;
}

export function CommandCard({ open, command, onStop, onBack, returnFocusTo }: CommandCardProps) {
  const [copied, setCopied] = useState(false);
  const running = command.state === 'running';

  function handleOpenChange(next: boolean) {
    if (!next) onBack();
  }

  function handleCopy() {
    window.clipboard.writeText(command.command).then(
      () => setCopied(true),
      () => setCopied(false),
    );
  }

  function handleStop() {
    onStop();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
      back
      returnFocusTo={returnFocusTo}
      title={
        <span className="flex min-w-0 items-center gap-2">
          <CommandMark state={command.state} large />
          <span className="truncate">{command.description}</span>
        </span>
      }
      description={
        <>
          <span className="block tabular-nums">
            {BackgroundDemo.stateText(command)} · {MapText.duration(command.ranMs)}
          </span>
          <span className="block">Started by {command.startedBy ?? 'the main agent'}</span>
        </>
      }
    >
      <div className="min-h-0 overflow-y-auto px-5 pb-5 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <div className="flex flex-col gap-3">
          <OutputTail command={command} tall />
          <div className="mt-1 grid auto-cols-fr grid-flow-col gap-2">
            <button type="button" onClick={handleCopy} className={DIALOG_BUTTONS.secondary}>
              {copied ? 'Copied' : 'Copy command'}
            </button>
            {running && (
              <button type="button" onClick={handleStop} className={DIALOG_BUTTONS.destructive}>
                Stop command
              </button>
            )}
          </div>
        </div>
      </div>
    </Dialog>
  );
}
