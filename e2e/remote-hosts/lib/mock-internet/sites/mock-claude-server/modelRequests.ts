import type { ModelRequest } from './interfaces/ModelRequest.ts';

// What claude asked the model for its replies with, by the message each was to, so that a test
// can tell whether the model and the effort level that the app shows are those that claude
// really works with.
export class ModelRequests {
  private readonly requests = new Map<string, ModelRequest>();

  // Keeps what claude asks for a reply to message with, in place of what it did before.
  add(message: string, request: ModelRequest) {
    this.requests.set(message, request);
  }

  // What claude last asked for a reply to message with, or undefined when it hasn't asked.
  to(message: string) {
    return this.requests.get(message);
  }
}
