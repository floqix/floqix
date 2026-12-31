import type { ClaudeCli } from '../../../claude-cli/claudeCli.ts';
import type { ClaudeInstaller } from '../../../claude-installer/claudeInstaller.ts';
import type { EventBus } from '../../../event-bus/eventBus.ts';

// Where the host server keeps its processes, and how it runs them (see processes.ts).
export interface ProcessesOptions {
  // The folder the processes' files are kept in, made if it isn't there.
  dataDir: string;
  // The claude each process runs: the one that's installed, unless a test gives another,
  // such as the mock.
  claude?: ClaudeCli;
  // What installs Claude Code: Anthropic's own installer, unless a test gives another, such
  // as the mock.
  claudeInstaller?: ClaudeInstaller;
  // The program a process whose links the app opens is given as its browser, which hands
  // them to the server (see openedLink.ts): the container's, unless another is given, as a
  // Linux host has its own.
  browser?: string;
  // The event bus that the state of each claude's session is published on (see
  // SessionStatePublisher), that an event is lost (see ProcessEventLostEvent), and each message
  // to Claude (see MessageReceivedEvent), which reaches claude only through a MessageDispatcher
  // that subscribes to it: the server's, unless a test has no use for it.
  eventBus?: EventBus;
  // Told what happens, for the server's log.
  log?: (message: string) => void;
}
