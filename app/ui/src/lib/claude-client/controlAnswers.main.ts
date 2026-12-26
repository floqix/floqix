// The app's answers to the requests that claude makes of it (a control_response each), which
// name the request they answer by its ID.
export class ControlAnswers {
  private readonly write: (message: object) => void;

  // write writes claude a message.
  constructor(write: (message: object) => void) {
    this.write = write;
  }

  // Answers claude's request with the ID id with what it asked for (response).
  give(id: string, response: object) {
    this.write({ type: 'control_response', response: { subtype: 'success', request_id: id, response } });
  }

  // Refuses claude's request with the ID id, of a kind (subtype) the app doesn't answer, as the
  // Claude Agent SDK refuses one it doesn't know, so claude doesn't wait on it for ever.
  refuse(id: string, subtype: string | undefined) {
    const error = `The app doesn't answer ${subtype ?? 'such'} requests.`;
    this.write({ type: 'control_response', response: { subtype: 'error', request_id: id, error } });
  }
}
