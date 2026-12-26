// What a request is answered with, as every handler of one returns it: its result, nothing
// unless one is given, or a promise of it, when it takes the mock a while.
export type MockAnswer = { result: object } | { error: { message: string } };

export class MockRequestOutput {
  readonly answer: MockAnswer | Promise<MockAnswer>;

  constructor(answer: MockRequestOutput['answer'] = { result: {} }) {
    this.answer = answer;
  }

  // Called just after the answer has been sent, for what the claude it's for does after it.
  afterReply() {}
}
