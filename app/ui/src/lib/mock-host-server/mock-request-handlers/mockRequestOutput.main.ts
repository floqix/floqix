// What a request is answered with, as every handler of one returns it: its answer, which is
// sent at once, nothing unless one is given; or, for a request that takes the mock a while, a
// promise of it, which that request's own output gives.
import type { MockAnswer } from './MockAnswer.main.ts';

export class MockRequestOutput {
  // The answer, which is sent at once.
  readonly answer: MockAnswer;

  // Or, for a request that takes the mock a while, a promise of the answer, which the requests
  // after it don't wait for.
  readonly later?: Promise<MockAnswer>;

  constructor(answer: MockAnswer = { result: {} }) {
    this.answer = answer;
  }

  // Called just after the answer has been sent, for what the claude it's for does after it.
  afterReply() {}
}
