// What a request is answered with, as every handler of one returns it: its result, nothing
// unless one is given.
export class MockRequestOutput {
  readonly answer: { result: object } | { error: { message: string } };

  constructor(answer: MockRequestOutput['answer'] = { result: {} }) {
    this.answer = answer;
  }

  // Called just after the answer has been sent, for what the claude it's for does after it.
  afterReply() {}
}
