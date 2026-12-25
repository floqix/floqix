import { MapText } from '@/components/claude-input/components/agent-map/mapText';
import { CommandIndicator } from '@/components/claude-input/components/CommandIndicator';
import { BackgroundCommands, type BackgroundCommandCall } from '@/components/claude-input/lib/backgroundCommands';
import { StepRow } from './step-run/components/step-row/StepRow';

// A command Claude ran in the background (step), on its own in the conversation, as a
// subagent is: its row, as the conversation draws a command (StepRow), which opens onto
// the command, and under the row's words the line that says how it's doing, as a
// subagent in the background has one under its call (see AgentStep): its indicator (see
// CommandIndicator) and, in the chat's grey 11px, "Running in the background" with the
// last line it printed, in mono, or how it ended and after how long, such as "Exited 1
// after 13s". The line opens the command's card (onOpen; see CommandCard), and darkens
// while pointed at; keyboard focus shows a 2px grey outline 2px out. A line too long for
// the conversation ends in an ellipsis.
interface BackgroundCommandStepProps {
  step: BackgroundCommandCall;
  onOpen?: () => void;
}

export function BackgroundCommandStep({ step, onOpen }: BackgroundCommandStepProps) {
  const { background } = step;
  const running = background.state === 'running';
  const ran = BackgroundCommands.ranFor(background, Date.now());
  const text = running
    ? 'Running in the background'
    : `${BackgroundCommands.stateText(background)}${ran === undefined ? '' : ` after ${MapText.duration(ran)}`}`;

  function handleClick() {
    onOpen?.();
  }

  const line = (
    <>
      <CommandIndicator state={background.state} />
      <span className="shrink-0">{text}</span>
      {running && background.lastLine ? <span className="min-w-0 truncate font-mono">· {background.lastLine}</span> : null}
    </>
  );

  return (
    <div className="flex min-w-0 max-w-full flex-col">
      <StepRow step={step} />
      {onOpen ? (
        <button
          type="button"
          onClick={handleClick}
          className="my-0.5 flex max-w-full min-w-0 cursor-pointer items-center gap-1.5 rounded-sm pl-5 text-left text-caption text-chat-muted outline-none transition-colors duration-150 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
        >
          {line}
        </button>
      ) : (
        <p className="my-0.5 flex max-w-full min-w-0 items-center gap-1.5 pl-5 text-caption text-chat-muted">{line}</p>
      )}
    </div>
  );
}
