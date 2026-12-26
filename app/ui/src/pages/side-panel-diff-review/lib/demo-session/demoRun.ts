import type { ChatMessage, Step } from '../../../../lib/bridge.ts';
import type { Answer } from '../../../permission-diff-review/lib/interfaces/PromptedChatProps.ts';
import type { SampleChange } from '../../../permission-diff-review/lib/interfaces/SampleChange.ts';
import { AskedChanges } from '../asked-changes/askedChanges.ts';

const DESIGNED = `There's a mockup in the side panel, with the card in both sizes:

- **Large**, in a list: the photo, the name, then the time after a clock, and how many it serves.
- **Small**, in the week's plan: the same without the photo, so a day can hold several.

On a phone, a card takes the whole width, with no line at its sides.`;

// How far Claude is in what the demos have it do: make three changes to files, asking you before
// each, then commit them. It waits for your answer (asking), works on what's next (working), is
// done, or was stopped, as you denied a change or stopped it. Each method hands back the run as it
// is next.
export class DemoRun {
  // How long before now you sent the message Claude works on, and the one before, and how long it
  // worked on that.
  private static readonly SENT_MS = 12_000;
  private static readonly EARLIER_MS = 9 * 60_000;
  private static readonly EARLIER_WORKED_MS = 94_000;

  readonly phase: 'asking' | 'working' | 'stopped' | 'done';
  // Your answers to the changes so far, in order.
  readonly answers: Answer[];
  // When you sent the message, and when Claude ended its turn.
  private readonly sentAt: number;
  private readonly endedAt: number;

  private constructor(phase: DemoRun['phase'], answers: Answer[], sentAt: number, endedAt = sentAt) {
    this.phase = phase;
    this.answers = answers;
    this.sentAt = sentAt;
    this.endedAt = endedAt;
  }

  // Claude, as it asks about the first change.
  static start() {
    return new DemoRun('asking', [], Date.now() - DemoRun.SENT_MS);
  }

  answered(answer: Answer) {
    return new DemoRun(answer === 'allow' ? 'working' : 'stopped', [...this.answers, answer], this.sentAt, Date.now());
  }

  stopped() {
    return new DemoRun('stopped', this.answers, this.sentAt, Date.now());
  }

  // Once Claude is through with what it works on: it asks about the next change, or has committed
  // them all.
  wentOn() {
    const phase = this.answers.length < AskedChanges.ALL.length ? 'asking' : 'done';
    return new DemoRun(phase, this.answers, this.sentAt, Date.now());
  }

  // The change Claude asks about, or last asked about.
  latestChange(): SampleChange {
    return AskedChanges.ALL[this.asked() - 1];
  }

  // How you answered it, once you have.
  latestAnswer(): Answer | undefined {
    return this.phase === 'asking' ? undefined : this.answers.at(-1);
  }

  // How many changes Claude has asked about.
  asked() {
    return this.answers.length + (this.phase === 'asking' ? 1 : 0);
  }

  // When you sent the message Claude works on, or null when it doesn't work any more.
  workingSince() {
    return this.phase === 'asking' || this.phase === 'working' ? this.sentAt : null;
  }

  // The conversation, but for the steps of the turn under way.
  messages(): ChatMessage[] {
    const earlierAt = this.sentAt - DemoRun.EARLIER_MS;
    const messages: ChatMessage[] = [
      { role: 'user', text: 'Design a recipe card that shows how long a recipe takes.', at: earlierAt, restored: true },
      { role: 'claude', text: DESIGNED, at: earlierAt + DemoRun.EARLIER_WORKED_MS, workedMs: DemoRun.EARLIER_WORKED_MS, answerId: 'designed', restored: true },
      { role: 'user', text: AskedChanges.MESSAGE, at: this.sentAt, restored: true },
    ];
    const ended = { workedMs: this.endedAt - this.sentAt, steps: this.steps() };
    if (this.phase === 'done') messages.push({ role: 'claude', text: AskedChanges.CLOSING, at: this.endedAt, answerId: 'built', ...ended });
    if (this.phase === 'stopped') messages.push({ role: 'stopped', answerId: 'stopped', ...ended });
    return messages;
  }

  // The steps Claude took in this turn: what it wrote before each change, and the change.
  steps(): Step[] {
    return AskedChanges.ALL.slice(0, this.asked()).flatMap((change, index) => [
      { id: `reply-${index}`, type: 'text', text: change.reply },
      this.write(change, index),
    ]);
  }

  // The change at index as a step: running while Claude waits for your answer to it, then made,
  // or stopped.
  private write({ path, made }: SampleChange, index: number): Step {
    const call = { id: `write-${index}`, type: 'tool', tool: 'Edit', kind: 'write', input: { file_path: path } } as const;
    switch (this.answers.at(index)) {
      case 'allow':
        return { ...call, status: 'done', file: made };
      case 'deny':
        return { ...call, status: 'stopped' };
      default:
        return { ...call, status: 'running' };
    }
  }
}
