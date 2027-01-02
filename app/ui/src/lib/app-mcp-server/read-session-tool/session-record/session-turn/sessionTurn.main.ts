// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a turn of a session's conversation, as Claude reads it (see SessionRecord): a
// message of yours, with all that came of it until your next one. What you steer into a turn is
// part of it, and so is what Claude goes on to by itself after it, as when a command in the
// background ends.
import { AgeWords } from '../../../../ageWords.ts';
import type { ChatMessage, Step, ToolStep } from '../../../../bridge.ts';
import type { ConversationNow } from '../../../../interfaces/ConversationNow.main.ts';
import { MessageRoles } from '../../../../messageRoles.ts';
import { StepKinds } from '../../../../stepKinds.ts';
import { ToolCallWords } from './toolCallWords.main.ts';
import { TurnEntryKinds } from './turn-entry-kind/turnEntryKinds.main.ts';
import { TurnEntry } from './turnEntry.main.ts';

export class SessionTurn {
  // How much of each thing said a page of the conversation has, in characters, so that it has
  // room for two at least (see Page.SIZE), and how many of the places that have the words
  // Claude searches for it's given.
  private static readonly MOST_OF_EACH = 8000;
  private static readonly MOST_MATCHES = 5;

  // Its number, from 1, the oldest.
  readonly number: number;
  // When you sent its message (a Date.now() time), if that's known, and whether Claude is
  // still at work on it.
  private readonly startedAt?: number;
  private readonly underWay: boolean;
  // All that's in it, in the order it came.
  private readonly entries: TurnEntry[];

  private constructor(number: number, messages: ChatMessage[], steps?: Step[]) {
    this.number = number;
    this.startedAt = messages[0]?.at;
    this.underWay = steps !== undefined;
    this.entries = [...messages.flatMap(SessionTurn.entriesOf), ...(steps ?? []).flatMap((step) => SessionTurn.entriesOfStep(step, false))];
  }

  // The turns of a conversation, the oldest first.
  static of({ messages, steps }: ConversationNow): SessionTurn[] {
    const turns: ChatMessage[][] = [];
    for (const message of messages) {
      const starts = message.role === 'user' && message.steerId === undefined;
      if (starts || turns.length === 0) turns.push([message]);
      else turns[turns.length - 1].push(message);
    }
    return turns.map((turn, index) => new SessionTurn(index + 1, turn, index === turns.length - 1 ? steps : undefined));
  }

  // What Claude is told of the turn first: its number, how long ago it started, and that
  // Claude is still at work on it, while it is.
  heading() {
    return {
      turn: this.number,
      ...(this.startedAt === undefined ? {} : { at: AgeWords.inWords(Date.now() - this.startedAt) }),
      ...(this.underWay ? { underWay: true } : {}),
    };
  }

  // The turn on a page of the conversation: what was said in it, and how much Claude wrote and
  // did on the way to its answer (onTheWay), which steps has.
  onPage() {
    const notes = this.entries.filter((entry) => entry.kind === TurnEntryKinds.NOTE).length;
    const toolCalls = this.entries.filter((entry) => entry.kind === TurnEntryKinds.CALL).length;
    return {
      ...this.heading(),
      said: this.entries.filter((entry) => entry.kind === TurnEntryKinds.SAID).map((entry) => entry.shown(SessionTurn.MOST_OF_EACH)),
      ...(notes + toolCalls > 0 ? { onTheWay: { notes, toolCalls } } : {}),
    };
  }

  // All that's in the turn, in the order it came, each with at most so many characters of its
  // text (most).
  steps(most: number) {
    return this.entries.map((entry) => entry.shown(most));
  }

  // The turn with only the places in it that have words, each with the text around it, or
  // undefined when none has.
  matching(words: string) {
    const matches = this.entries.map((entry) => entry.around(words)).filter((match) => match !== undefined);
    if (matches.length === 0) return undefined;
    const leftOut = matches.length - SessionTurn.MOST_MATCHES;
    return { ...this.heading(), matches: matches.slice(0, SessionTurn.MOST_MATCHES), ...(leftOut > 0 ? { matchesLeftOut: leftOut } : {}) };
  }

  // What's in a message: what you wrote, with the names of its files, or the steps Claude took
  // to an answer, and the answer, or what came in its place.
  private static entriesOf(message: ChatMessage): TurnEntry[] {
    if (MessageRoles.isUser(message)) {
      const files = (message.files ?? []).map((file) => file.name);
      return [TurnEntry.said('user', message.text, files.length > 0 ? { files } : {})];
    }
    const answered = MessageRoles.isClaude(message) && message.text.trim() !== '';
    const steps = (message.steps ?? []).flatMap((step) => SessionTurn.entriesOfStep(step, answered));
    if (message.role === 'stopped') return [...steps, TurnEntry.said('stopped', 'The user stopped Claude.')];
    if (MessageRoles.isError(message)) return [...steps, TurnEntry.said('error', message.text)];
    return MessageRoles.isClaude(message) && answered ? [...steps, TurnEntry.said('claude', message.text)] : steps;
  }

  // What's in a step: a text of Claude's, which is a note on the way when an answer followed
  // it (answered), and otherwise all that Claude has said; the questions it asked you, with
  // what you answered; or a call of a tool. A subagent's own steps are left out, as the call
  // that started it is there, and so are the summaries of Claude's thinking.
  private static entriesOfStep(step: Step, answered: boolean): TurnEntry[] {
    if (step.parent !== undefined) return [];
    if (StepKinds.isText(step)) return [answered ? TurnEntry.note(step.text) : TurnEntry.said('claude', step.text)];
    if (!StepKinds.isTool(step)) return [];
    if (step.kind === 'question') return SessionTurn.entriesOfQuestions(step);
    return [TurnEntry.call(ToolCallWords.of(step), ToolCallWords.state(step))];
  }

  // The questions Claude asked you in a call, each with your answer, once you gave one, or with
  // what you wrote in place of answering them after the last.
  private static entriesOfQuestions({ input, answers, reply }: ToolStep): TurnEntry[] {
    const questions: unknown[] = Array.isArray(input?.questions) ? input.questions : [];
    const asked = questions.flatMap((each) => {
      const question = typeof each === 'object' && each !== null && 'question' in each ? String(each.question) : '';
      const answer = answers?.[question];
      return [TurnEntry.said('claudeAsked', question), ...(answer === undefined ? [] : [TurnEntry.said('user', answer)])];
    });
    return reply === undefined ? asked : [...asked, TurnEntry.said('user', reply)];
  }
}
