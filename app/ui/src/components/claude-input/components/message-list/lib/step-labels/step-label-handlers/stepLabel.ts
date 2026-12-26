// A tool call's name, as every handler returns it: done for its row once the step is over
// ("Read") and live while it runs ("Reading"), with the icon beside it; and what it acted on
// (target, "a.ts"), with the whole of a target that's shortened (targetTitle).

// The icon beside each kind of step (see StepRow).
export type StepIcon = 'run' | 'write' | 'file-new' | 'read' | 'search' | 'find' | 'list' | 'web' | 'tool' | 'todos';

export class StepLabel {
  readonly done: string;
  readonly live: string;
  readonly icon: StepIcon;
  readonly target: string | undefined;
  readonly targetTitle: string | undefined;

  constructor(words: { done: string; live: string; icon: StepIcon }, target?: string, targetTitle?: string) {
    this.done = words.done;
    this.live = words.live;
    this.icon = words.icon;
    this.target = target;
    this.targetTitle = targetTitle;
  }
}
