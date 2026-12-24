import { useState, type RefObject } from 'react';
import { MapText } from '@/components/claude-input/components/agent-map/mapText';
import { CopiedNote } from '@/components/claude-input/components/command-card/lib/copiedNote';
import { CommandIndicator } from '@/components/claude-input/components/CommandIndicator';
import { BackgroundCommands, type BackgroundCommandCall } from '@/components/claude-input/lib/backgroundCommands';
import { EachSecond } from '@/components/claude-input/lib/eachSecond';
import { DIALOG_BUTTONS, Dialog } from '@/components/common/dialog/Dialog';
import { OutputTail } from './components/OutputTail';

// A command Claude ran in the background (command), in a dialog, as a subagent's card is
// drawn over the agent map (see AgentCard): titled with its indicator (see
// CommandIndicator) and the description Claude gave it; under the title, in the grey, its
// state and how long it has run, counting up each second while it runs, such as "Running
// · 1m 12s" or "Exited 1 · 13s", and who started it, "Started by the main agent" or by
// the subagent that did (startedBy). Under them, the end of what it has printed,
// following as it prints (see OutputTail), from the tab's claude (tabId); and at the
// bottom, side by side and as wide as each other, "Copy command", in the dialog's grey,
// and while it runs, "Stop command", in its red, which asks claude to stop it, as "Stop
// agent" does, and says "Stopping…" until it has stopped. When it couldn't, a line in red
// under them says so.
//
// Opened from the chat's commands dialog (back), it goes back there with its back
// arrow, Escape or a click outside (onBack), and focus to its row (returnFocusTo), and
// its ✕ closes both (onClose). Opened from the conversation, Escape, a click outside or
// the ✕ closes it (onBack).
interface CommandCardProps {
  open: boolean;
  command: BackgroundCommandCall;
  startedBy: string | undefined;
  tabId: number;
  back?: boolean;
  returnFocusTo?: RefObject<HTMLElement | null>;
  onBack: () => void;
  onClose: () => void;
}

export function CommandCard({ open, command, startedBy, tabId, back = false, returnFocusTo, onBack, onClose }: CommandCardProps) {
  const { background } = command;
  const running = background.state === 'running';
  const now = EachSecond.useEachSecond(open && running);
  const ran = BackgroundCommands.ranFor(background, now);

  function handleOpenChange(next: boolean) {
    if (!next) onBack();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
      back={back}
      onCloseBoth={onClose}
      returnFocusTo={returnFocusTo}
      title={
        <span className="flex min-w-0 items-center gap-2">
          <CommandIndicator state={background.state} />
          <span className="truncate">{BackgroundCommands.nameOf(command)}</span>
        </span>
      }
      description={
        <>
          <span className="block tabular-nums">
            {BackgroundCommands.stateText(background)}
            {ran === undefined ? '' : ` · ${MapText.duration(ran)}`}
          </span>
          <span className="block">Started by {startedBy ?? 'the main agent'}</span>
        </>
      }
    >
      <div className="min-h-0 overflow-y-auto px-5 pb-5 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <div className="flex flex-col gap-3">
          <OutputTail tabId={tabId} taskId={background.taskId} running={running} command={BackgroundCommands.commandLine(command)} />
          <Actions command={command} tabId={tabId} />
        </div>
      </div>
    </Dialog>
  );
}

// The card's buttons, 16px under the rest, where its parts are 12px apart, as a
// subagent's card spaces them: "Copy command", which puts the command line on the
// clipboard and says "Copied" for a moment, and, while the command runs and claude has
// named its task, "Stop command", which asks the tab's claude (tabId) to stop it.
interface ActionsProps {
  command: BackgroundCommandCall;
  tabId: number;
}

function Actions({ command, tabId }: ActionsProps) {
  const [copied, setCopied] = useState(false);
  const [stopping, setStopping] = useState(false);
  const [failed, setFailed] = useState(false);
  const { taskId, state } = command.background;
  const line = BackgroundCommands.commandLine(command);
  CopiedNote.useForAMoment(copied, () => setCopied(false));

  function handleCopy() {
    window.clipboard.writeText(line).then(
      () => setCopied(true),
      () => setCopied(false),
    );
  }

  function handleStop() {
    if (!taskId) return;
    setStopping(true);
    setFailed(false);
    window.claude.stopTask({ tabId, taskId }).then((result) => {
      if (!result.error) return;
      setStopping(false);
      setFailed(true);
    });
  }

  return (
    <>
      <div className="mt-1 grid auto-cols-fr grid-flow-col gap-2">
        {line && (
          <button type="button" onClick={handleCopy} className={DIALOG_BUTTONS.secondary}>
            {copied ? 'Copied' : 'Copy command'}
          </button>
        )}
        {state === 'running' && taskId && (
          <button type="button" disabled={stopping} onClick={handleStop} className={DIALOG_BUTTONS.destructive}>
            {stopping ? 'Stopping…' : 'Stop command'}
          </button>
        )}
      </div>
      {failed && (
        <p role="alert" className="mt-2 text-small text-destructive">
          The command could not be stopped. It may have finished already.
        </p>
      )}
    </>
  );
}
