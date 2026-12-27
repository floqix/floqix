// The commands a chat has run in the background, for the pill under its text box (see
// CommandsPill), the dialog it opens (see CommandsDialog) and the line under each in the
// conversation (see BackgroundCommandStep). The types come by their path rather than
// through @/, so the test beside this file, which Node runs, can check them too.
import type { BackgroundCommand, ChatMessage, Step, ToolStep } from '../../../lib/bridge.ts';
import { StepKinds } from '../../../lib/stepKinds.ts';
import type { CommandsSummary } from './interfaces/CommandsSummary.ts';
import { SummaryStates } from './summary-state/summaryStates.ts';

// A command's step that ran in the background (see BackgroundCommand).
export type BackgroundCommandCall = ToolStep & { background: BackgroundCommand };

export class BackgroundCommands {
  // Where a command comes in a list of them (see inListOrder): those running first, then
  // those that failed, then the rest, as the agent map orders its subagents.
  private static readonly LIST_PLACE = new Map([
    ['running', 0],
    ['failed', 1],
  ]);
  // Where the rest come: finished or stopped, or a state a newer claude has that isn't above.
  private static readonly REST_PLACE = 2;

  // Whether step is a command that ran in the background, typed as exactly that.
  static isBackgroundCommandCall(step: Step): step is BackgroundCommandCall {
    return StepKinds.isTool(step) && step.kind === 'command' && step.background !== undefined;
  }

  // The commands a conversation (messages, each answer with the steps taken on the way)
  // and the turn Claude is on (live: its steps so far, left out when it's on none) have
  // run in the background, the first started first, a subagent's too.
  static ofChat(messages: ChatMessage[], live?: Step[]): BackgroundCommandCall[] {
    const steps = messages.flatMap((message) => (message.role === 'user' ? [] : (message.steps ?? [])));
    return [...steps, ...(live ?? [])].filter(BackgroundCommands.isBackgroundCommandCall);
  }

  // How many of a chat's commands (see ofChat) run, and their state as a whole, as the
  // agents pill sums up the subagents (see Subagents.summary): undefined while the chat has
  // run none in the background. One that was stopped didn't fail.
  static summary(commands: BackgroundCommandCall[]) {
    if (commands.length === 0) return undefined;
    const running = commands.filter((command) => command.background.state === 'running').length;
    const failed = commands.some((command) => command.background.state === 'failed');
    const summary: CommandsSummary = { running, state: SummaryStates.of(running, failed) };
    return summary;
  }

  // A chat's commands (see ofChat) in the order a list of them shows them, as the dialog
  // that lists them does (see CommandsDialog): those running first, the first started
  // first, then those that failed, then the rest, each the last to end first.
  static inListOrder(commands: BackgroundCommandCall[]): BackgroundCommandCall[] {
    return [...commands].sort(
      (a, b) => BackgroundCommands.placeOf(a) - BackgroundCommands.placeOf(b) || BackgroundCommands.byTime(a, b),
    );
  }

  // Where command comes in a list of them (see LIST_PLACE).
  private static placeOf(command: BackgroundCommandCall) {
    return BackgroundCommands.LIST_PLACE.get(command.background.state) ?? BackgroundCommands.REST_PLACE;
  }

  // What a command is called: the description Claude gave it, or else its command line.
  static nameOf(command: ToolStep) {
    const description = command.input.description;
    if (typeof description === 'string' && description.trim()) return description.trim();
    return BackgroundCommands.commandLine(command) || 'Command';
  }

  // The command line a command ran.
  static commandLine(command: ToolStep) {
    return typeof command.input.command === 'string' ? command.input.command : '';
  }

  // A command's state in words: "Running"; "Exited 1", or "Finished" when claude didn't
  // say how it exited; or "Stopped".
  static stateText(background: BackgroundCommand) {
    if (background.state === 'running') return 'Running';
    if (background.state === 'stopped') return 'Stopped';
    if (background.exitCode !== undefined) return `Exited ${background.exitCode}`;
    return background.state === 'failed' ? 'Failed' : 'Finished';
  }

  // How long a command has run, as of now (a Date.now() time), in ms: from its start to
  // now while it runs, or to its end once it has ended, or undefined when that isn't
  // known.
  static ranFor(background: BackgroundCommand, now: number) {
    if (background.state === 'running') return Math.max(0, now - background.startedAt);
    return background.endedAt === undefined ? undefined : Math.max(0, background.endedAt - background.startedAt);
  }

  // The conversation (messages) as a chat opens with it: each command that was running
  // in the background when it was saved is stopped, as it ended with the claude that ran
  // it. A message none of them is in stays the same object.
  static withStopped(messages: ChatMessage[]): ChatMessage[] {
    return messages.map((message) => {
      if (message.role === 'user' || !message.steps?.some(BackgroundCommands.isRunning)) return message;
      return { ...message, steps: message.steps.map(BackgroundCommands.stopped) };
    });
  }

  // Of two commands in the same place in a list of them, which comes first: of those
  // running, the first started; of the rest, the last to end.
  private static byTime(a: BackgroundCommandCall, b: BackgroundCommandCall) {
    if (a.background.state === 'running') return a.background.startedAt - b.background.startedAt;
    return (b.background.endedAt ?? 0) - (a.background.endedAt ?? 0);
  }

  // Whether step is a command running in the background.
  private static isRunning(step: Step) {
    return StepKinds.isTool(step) && step.background?.state === 'running';
  }

  // step as it is once the claude that ran it has ended: a command that was running in
  // the background is stopped.
  private static stopped(step: Step): Step {
    if (!StepKinds.isTool(step) || step.background?.state !== 'running') return step;
    const background: BackgroundCommand = { ...step.background, state: 'stopped' };
    const stopped: ToolStep = { ...step, background };
    return stopped;
  }
}
