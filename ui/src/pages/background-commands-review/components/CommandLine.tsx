import { MapText } from '@/components/claude-input/components/agent-map/mapText';
import { BackgroundDemo } from '../lib/backgroundDemo';
import type { DemoCommand } from '../lib/interfaces/DemoCommand';
import { CommandMark } from './CommandMark';

// What the conversation would show under the step of a command that runs in the
// background, where today the step shows only claude's first answer, "Command running in
// background with ID: …": the command's mark and, in the chat's grey 11px, "Running in
// the background" with the last line it printed, in mono, or how it ended and after how
// long, "Exited 1 after 13s". It sits under the step's words, 2px above and below, as a
// subagent's line sits under its call (see AgentStep). Where the option has somewhere to
// open the command, a click opens it there (onOpen), and the line darkens while pointed
// at.
interface CommandLineProps {
  command: DemoCommand;
  onOpen?: () => void;
}

export function CommandLine({ command, onOpen }: CommandLineProps) {
  const last = BackgroundDemo.lastLine(command);
  const running = command.state === 'running';
  const text = running ? 'Running in the background' : `${BackgroundDemo.stateText(command)} after ${MapText.duration(command.ranMs)}`;

  function handleClick() {
    onOpen?.();
  }

  const content = (
    <>
      <CommandMark state={command.state} />
      <span className="shrink-0">{text}</span>
      {running && last ? <span className="min-w-0 truncate font-mono">· {last}</span> : null}
    </>
  );

  if (!onOpen) return <p className="my-0.5 flex max-w-full min-w-0 items-center gap-1.5 pl-5 text-caption text-chat-muted">{content}</p>;
  return (
    <button
      type="button"
      onClick={handleClick}
      className="my-0.5 flex max-w-full min-w-0 cursor-pointer items-center gap-1.5 rounded-sm pl-5 text-left text-caption text-chat-muted outline-none transition-colors duration-150 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
    >
      {content}
    </button>
  );
}
