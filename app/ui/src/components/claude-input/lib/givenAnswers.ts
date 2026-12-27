// Its imports come by their path rather than through @/, and with their extension, so the
// test beside this file, which Node runs, can load it.
import type { PermissionRequest, Step } from '../../../lib/bridge.ts';
import type { HeldAnswer } from '../../../lib/interfaces/HeldAnswer.ts';
import type { MessageToQueue } from '../../../lib/interfaces/MessageToQueue.ts';
import { StepKinds } from '../../../lib/stepKinds.ts';
import { RequestAnswers } from './requestAnswers.ts';

// Your answers to what Claude waits on you for in a chat, such as to allow a tool, from
// when you give each until claude has it (see giveAnswer in ClaudeInput.tsx). Most go to claude
// at once, and are only on their way for a moment. While the session's project runs as many
// sessions as it may, an answer Claude would go on from is held instead, until it's the
// session's turn to run (see ConcurrencyLimit).
//
// Each of its methods that takes claude's requests (requests) reads them as claude has them
// now, as it can drop one by itself, such as when its turn ends. It never changes: what
// becomes of an answer gives another, for the chat to keep in its place.
export class GivenAnswers {
  // The answers held, those that have gone since among them until claude has them, and the
  // IDs of the requests whose answers are on their way, held before or not. Then why the last
  // answer to each request couldn't go, by the request's ID, for those that couldn't.
  private readonly held: HeldAnswer[];
  private readonly onTheirWay: string[];
  private readonly errors: ReadonlyMap<string, string>;

  constructor(held: HeldAnswer[] = [], onTheirWay: string[] = [], errors: ReadonlyMap<string, string> = new Map()) {
    this.held = held;
    this.onTheirWay = onTheirWay;
    this.errors = errors;
  }

  // The requests that still wait on you: those you haven't answered.
  unanswered(requests: PermissionRequest[]): PermissionRequest[] {
    return requests.filter(({ id }) => !this.isHeld(id) && !this.onTheirWay.includes(id));
  }

  // The requests to ask you about: those you haven't answered, and those whose answer went
  // straight to claude, whose card stays until claude has it, to say so if it can't go.
  toAsk(requests: PermissionRequest[]): PermissionRequest[] {
    return requests.filter(({ id }) => !this.isHeld(id));
  }

  // Whether your answer to the request with the ID id is on its way to claude, so you can't
  // give another.
  isOnItsWay(id: string) {
    return this.onTheirWay.includes(id);
  }

  // Why your last answer to the request with the ID id couldn't go, if it couldn't.
  errorOf(id: string) {
    return this.errors.get(id);
  }

  // The answers that wait for the session's turn to run.
  waiting(requests: PermissionRequest[]): HeldAnswer[] {
    return this.unsent().filter(({ answer }) => requests.some(({ id }) => id === answer.requestId));
  }

  // The answers held that haven't gone, for the chat to keep.
  unsent(): HeldAnswer[] {
    return this.held.filter(({ answer }) => !this.onTheirWay.includes(answer.requestId));
  }

  // What you wrote in answers held for a request claude has dropped, which has nowhere to go
  // but the queue.
  undelivered(requests: PermissionRequest[]): MessageToQueue[] {
    const waiting = this.waiting(requests);
    return GivenAnswers.messagesOf(this.unsent().filter((each) => !waiting.includes(each)));
  }

  // The steps Claude has taken in its turn (steps), with each call whose questions you've
  // answered, while the answer is held, as it will be once Claude has it, so the
  // conversation shows what you answered meanwhile.
  inSteps(steps: Step[], requests: PermissionRequest[]): Step[] {
    return steps.map((step) => {
      const request = requests.find(({ toolUseId }) => toolUseId === step.id);
      const answer = this.held.find((each) => each.answer.requestId === request?.id)?.answer;
      if (!StepKinds.isTool(step) || !answer || !RequestAnswers.isQuestionsAnswer(answer)) return step;
      const { answers, reply } = answer;
      return { ...step, status: 'done', answers, reply };
    });
  }

  // What you wrote in the answers that wait.
  messages(): MessageToQueue[] {
    return GivenAnswers.messagesOf(this.unsent());
  }

  // Once answer is held.
  holding(answer: HeldAnswer): GivenAnswers {
    return new GivenAnswers([...this.held, answer], this.onTheirWay, this.errorsBut([answer.answer.requestId]));
  }

  // Once the answers to the requests with the IDs ids are on their way to claude.
  sending(ids: string[]): GivenAnswers {
    return new GivenAnswers(this.held, [...this.onTheirWay, ...ids], this.errorsBut(ids));
  }

  // Once the answer to the request with the ID id couldn't go, because of error, so it's yours
  // to answer again, if claude still waits on it.
  notSent(id: string, error: string): GivenAnswers {
    return new GivenAnswers(
      this.held.filter(({ answer }) => answer.requestId !== id),
      this.onTheirWay.filter((each) => each !== id),
      new Map([...this.errors, [id, error]]),
    );
  }

  // Once what you wrote in the answers that wait is back in the text box, so it doesn't go
  // to the queue as well.
  withoutMessages(): GivenAnswers {
    return new GivenAnswers(this.held.map(({ answer }) => ({ answer })), this.onTheirWay, this.errors);
  }

  // Once claude has dropped every request that isn't in requests, or has its answer: the
  // same ones when it hasn't, so the chat doesn't render for nothing.
  withoutGone(requests: PermissionRequest[]): GivenAnswers {
    const isThere = (id: string) => requests.some((request) => request.id === id);
    const held = this.held.filter(({ answer }) => isThere(answer.requestId));
    const onTheirWay = this.onTheirWay.filter(isThere);
    const errors = this.errorsBut([...this.errors.keys()].filter((id) => !isThere(id)));
    if (held.length === this.held.length && onTheirWay.length === this.onTheirWay.length && errors.size === this.errors.size) return this;
    return new GivenAnswers(held, onTheirWay, errors);
  }

  private isHeld(id: string) {
    return this.held.some(({ answer }) => answer.requestId === id);
  }

  // Why answers couldn't go, but for those to the requests with the IDs ids.
  private errorsBut(ids: string[]) {
    return new Map([...this.errors].filter(([id]) => !ids.includes(id)));
  }

  private static messagesOf(answers: HeldAnswer[]) {
    return answers.flatMap(({ message }) => (message ? [message] : []));
  }
}
