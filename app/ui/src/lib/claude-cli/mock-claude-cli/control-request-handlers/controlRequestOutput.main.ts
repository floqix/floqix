// What the mock claude answers a control request with (response), as every handler of one
// returns it, and what it prints of the session after it (messages). A request without a
// response has been answered already.
export class ControlRequestOutput {
  readonly response: object | undefined;
  readonly messages: object[];

  constructor(response: object | undefined, messages: object[] = []) {
    this.response = response;
    this.messages = messages;
  }
}
